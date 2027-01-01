import cv2, numpy as np, sys
# palette: ink, polo (navy tint), mist, amber, sage, paper
P={'ink':(0x19,0x25,0x59),'polo':(0x2f,0x46,0x8c),'mist':(0x88,0xb7,0xe1),'amber':(0xeb,0xa5,0x46),'sage':(0xa0,0xbc,0xa5),'paper':(255,253,249)}
SRC={'ink':[(6,18,40),(15,28,58)],'polo':[(24,60,118),(28,62,120)],'mist':[(108,164,214),(120,170,215)],'amber':[(222,142,60),(245,187,115),(240,150,100)],'sage':[(142,165,132),(150,200,195),(160,210,205)],'paper':[(252,252,252)]}
names=[];pts=[]
for k,v in SRC.items():
    for c in v: names.append(k);pts.append(c)
pts=np.float32(cv2.cvtColor(np.uint8([pts]),cv2.COLOR_RGB2LAB)[0]); out=np.float32([P[n] for n in names])
keep=('water',)
MASK={'fly':[(415,480,548,705)],'draw':[(822,190,935,596)],'water':[(855,175,935,520)]}
def sheet(f,boxes):
    im=cv2.cvtColor(cv2.imread(f),cv2.COLOR_BGR2RGB)
    for name,(x0,y0,x1,y1) in boxes.items():
        im2=im.copy()
        for (a,b,cx,d) in MASK.get(name,[]): im2[b:d,a:cx]=252
        c=im2[y0:y1,x0:x1]; c=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4); c=cv2.bilateralFilter(c,9,40,7)
        lab=np.float32(cv2.cvtColor(c,cv2.COLOR_RGB2LAB)); d=((lab[:,:,None]-pts)**2).sum(-1); idx=d.argmin(-1)
        col=out[idx]
        # clean each flat area
        lbl=np.uint8([list(P).index(names[i]) for i in range(len(names))])[idx]; lbl=cv2.medianBlur(lbl,7)
        # ink stays crisp from luminance
        L=lab[...,0]; lblink=(L<62); lbl[lblink]=0; lbl[(lbl==0)&(L>95)]=5
        lbl=cv2.medianBlur(lbl,3)
        for k in (4,2,3):
            mk=np.uint8(lbl==k); op=cv2.dilate(cv2.morphologyEx(mk,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)),np.ones((5,5),np.uint8)); thin=(mk>0)&(op==0); lbl[thin&(L<205)]=0; lbl[thin&(L>=205)]=5
        lbl=cv2.medianBlur(lbl,3)
        pal=np.uint8(list(P.values())); col=pal[lbl]
        h,w=lbl.shape; pad=np.full((h+2,w+2),5,np.uint8); pad[1:-1,1:-1]=lbl; m=np.zeros((h+4,w+4),np.uint8); cv2.floodFill(pad,m,(0,0),9); bg=(pad==9)[1:-1,1:-1]
        fg=np.uint8(~bg)*255
        n,cc,st,_=cv2.connectedComponentsWithStats(fg); 
        for i in range(1,n):
            if st[i,4]<260 or (st[i,4]<.10*st[1:,4].max() and name not in keep): fg[cc==i]=0
        col[fg==0]=P['ink']
        a=cv2.GaussianBlur(fg,(0,0),1.1); col=cv2.GaussianBlur(col,(0,0),.8)
        ys,xs=np.where(fg>0); p=26; Y0,Y1,X0,X1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        o=np.zeros((Y1-Y0+2*p,X1-X0+2*p,4),np.uint8); o[...,:3]=P['ink']; o[p:-p,p:-p,:3]=col[Y0:Y1,X0:X1]; o[p:-p,p:-p,3]=a[Y0:Y1,X0:X1]
        cv2.imwrite(f'out/{name}.png',cv2.cvtColor(o,cv2.COLOR_RGBA2BGRA)); print(name,o.shape)
sheet('s1.jpg',{'fly':(30,70,548,705),'read':(418,300,918,712),'draw':(822,190,1310,760)})
sheet('s2.jpg',{'reach':(85,95,475,800),'look':(440,180,806,815),'build':(815,250,1270,812)})
sheet('s3.jpg',{'wave':(40,60,428,800),'paint':(385,65,900,800),'water':(855,175,1285,818)})
