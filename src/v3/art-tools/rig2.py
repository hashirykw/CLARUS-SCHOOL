"""Jointed legs for the two boys: drawn legs + their own shoes, foot locked to the ground during the step."""
import cv2, numpy as np, cairocffi as C, math, json
import alive as A
from PIL import Image
INK=(0x19/255,0x25/255,0x59/255); MIST=(0x88/255,0xb7/255,0xe1/255); FAR=(0x72/255,0xa3/255,0xd2/255)
def load(n): return cv2.cvtColor(cv2.imread(f'out/{n}.png',-1),cv2.COLOR_BGRA2RGBA)
def cut(im,poly):
    m=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(poly)],255); m=cv2.GaussianBlur(m,(0,0),.8); o=im.copy(); o[...,3]=np.uint8(o[...,3]/255.*m); return o
def surf(a):
    a=a.astype(np.float32); al=a[...,3:]/255; b=np.dstack([a[...,2:3]*al,a[...,1:2]*al,a[...,0:1]*al,a[...,3:]]).astype(np.uint8).copy(order='C'); h,w=b.shape[:2]; return C.ImageSurface.create_for_data(memoryview(bytearray(b.tobytes())),C.FORMAT_ARGB32,w,h,w*4)
def capsule(cx,pts,wid,col,ink=14):
    # tapered limb through hip, knee, ankle
    P=np.array(pts,float); t=np.linspace(0,1,90); q=[]
    for v in t:
        a=P[0]*(1-v)**2+2*v*(1-v)*(2*P[1]-.5*P[0]-.5*P[2])+P[2]*v*v; b=P[0]+(P[1]-P[0])*min(1,2*v) if v<.5 else P[1]+(P[2]-P[1])*(2*v-1); q.append(a*.4+b*.6)
    q=np.array(q); d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-6; w=np.interp(t,[0,.5,1],wid)/2; e,de=q[-1],d[-1]; n=np.array([-de[1],de[0]])
    for grow,c in((ink/2,INK),(-ink/2,col)):
        cx.save(); f=e+de*(grow); A,B=f+n*400,f-n*400; cx.new_path(); [getattr(cx,'line_to' if i else 'move_to')(*p) for i,p in enumerate((A,B,B-de*900,A-de*900))]; cx.close_path(); cx.clip(); cx.set_source_rgb(*c)
        for p,r in zip(q,w): cx.new_path(); cx.arc(p[0],p[1],max(1,r+grow),0,6.3); cx.fill()
        cx.restore()
    c=e-de*34; m=n*(w[-1]-18); cx.set_source_rgb(*INK); cx.new_path(); cx.move_to(*(c+m)); cx.line_to(*(c-m)); cx.set_line_width(6); cx.set_line_cap(C.LINE_CAP_ROUND); cx.stroke()
def ik(h,a,l1,l2,fwd=1):
    d=np.subtract(a,h); D=min(np.hypot(*d),l1+l2-1); d=d/np.hypot(*d); x=(l1*l1-l2*l2+D*D)/(2*D); y=math.sqrt(max(0,l1*l1-x*x)); return np.array(h)+d*x+np.array([d[1],-d[0]])*y*fwd
WAVE=load('wave'); FLY=load('fly')
def pose(im,k,sc,bones,E,t,at):
    a=im.astype(np.float32); a[...,:3]*=a[...,3:]/255; a=cv2.copyMakeBorder(a,A.PAD,A.PAD,A.PAD,A.PAD,cv2.BORDER_CONSTANT,value=0); Q=lambda p:[(x/sc,y/sc) for x,y in p]
    b=max([0]+[1-abs(t-q)/.045 for q in at])
    if b>.4:
        for x,y,rx,ry in E: x,y,rx,ry=x/sc,y/sc,rx/sc,ry/sc; A.ell(a,(x,y),(rx+6,ry+6),'paper'); A.line_(a,[(x+u*(rx+6),y+4+7*(1-u*u)) for u in np.linspace(-1,1,12)],9)
    a=A.warp(a,[A.Rot(Q(p),sf/sc,Q([pv])[0],f,a.shape) for p,sf,pv,f in bones],t); a=a[A.PAD:-A.PAD,A.PAD:-A.PAD]; return A.straight(a)
WB=[([(320,268),(322,60),(440,60),(440,260),(336,300)],5,(318,256),lambda t:13*A.sn(t*2)-2),([(60,350),(135,345),(125,540),(40,540)],8,(105,350),lambda t:7*A.sn(t)),([(80,0),(320,0),(318,200),(200,232),(100,205)],10,(195,232),lambda t:2*A.sn(t))]
FB=[([(-60,200),(205,232),(215,312),(-60,360)],8,(214,272),lambda t:8*A.sn(t)+3*A.sn(t*2)),([(482,222),(720,190),(720,320),(482,304)],8,(480,264),lambda t:8*A.sn(t)-3*A.sn(t*2)),([(220,0),(490,0),(480,220),(390,258),(300,235),(230,200)],10,(370,255),lambda t:2.4*A.sn(t+.2))]
TW=lambda t:pose(WAVE,0,.536,WB,[(196,153,8,11),(262,143,7,11)],t,(.56,)); TF=lambda t:pose(FLY,0,.638,FB,[(367,166,7.5,11),(435,161,7,11)],t,(.56,))
shoe=cut(WAVE,[(432,1376),(478,1338),(520,1318),(600,1312),(660,1340),(660,1500),(420,1500)]); SH=surf(shoe); SH0=(478,1352); SH_ANG=math.radians(-24)
def put_shoe(cx,ank,ang,s=1.0):
    cx.save(); cx.translate(*ank); cx.rotate(ang-SH_ANG); cx.scale(s,s); cx.translate(-SH0[0],-SH0[1]); cx.set_source_surface(SH); cx.paint(); cx.restore()
def cycle(kind,N=16):
    W,H=1180,1640; GY=1560; fr=[]
    if kind=='walk':
        TP=(TW,[(0,0),(799,0),(799,560),(535,640),(532,838),(512,852),(440,868),(360,876),(230,866),(236,890),(215,985),(80,985),(0,900)]); org=(370,850); hip=(620,968); l1,l2=276,262; st=520; duty=.6; lift=92; wid=[196,146,124]; hw=128; bob=16; lean=0
    else:
        TP=(TF,[(0,0),(1031,0),(1031,470),(700,500),(620,640),(592,712),(560,722),(470,726),(380,708),(318,662),(300,640),(330,500),(0,520)]); org=(462,700); hip=(560,930); l1,l2=276,262; st=960; duty=.34; lift=210; wid=[190,144,122]; hw=96; bob=44; lean=.06
    foot=74 # ankle height above ground
    for i in range(N):
        ph=i/N; top=surf(cut(TP[0](ph),TP[1])); s=C.ImageSurface(C.FORMAT_ARGB32,W,H); cx=C.Context(s)
        if kind=='walk': dy=bob*math.cos(4*math.pi*(ph-.05)); rk=.018*math.sin(2*math.pi*ph)
        else: dy=-bob*(.5-.5*math.cos(4*math.pi*(ph-.02)))+14; rk=.03*math.sin(2*math.pi*ph)
        hp=np.array(hip)+(0,dy); legs=[]
        for k,off in((0,.5),(1,0)):
            p=(ph+off)%1; a=st*duty/2
            if p<duty: u=p/duty; x=a-2*a*u; y=0; ang=(-.42*(1-min(1,u*5)) if kind=='walk' else -.15*(1-min(1,u*4)))+(max(0,(u-.68)/.32)**1.5)*(.72 if kind=='walk' else .95); y=(max(0,(u-.68)/.32)**1.5)*(26 if kind=='walk' else 40)
            else:
                u=(p-duty)/(1-duty); e=u*u*(3-2*u); x=-a+2*a*e
                if kind=='walk': y=26*(1-u)+lift*math.sin(math.pi*u)**1.1; ang=.72*(1-u)**1.4-.42*u**2
                else: y=40*(1-u)+lift*math.sin(math.pi*min(1,u*1.05))**.9*(1.25 if u<.5 else 1); x-= 120*math.sin(math.pi*u)*(1-u); ang=1.25*(1-u)**.8*math.cos(u*.9)-.2*u
            legs.append((hp+((-hw if k==0 else hw)*.35,0),np.array([hip[0]+x+(-10 if k==0 else 10),GY-foot-y]),ang,k))
        for h,an,ang,k in legs:
            kn=ik(h,an,l1,l2,1); D=an-kn; an2=kn+D/np.hypot(*D)*l2 if np.hypot(*(an-h))>l1+l2 else an
            put_shoe(cx,an2+np.array([0,2]),ang); capsule(cx,[h,kn,an2],wid,FAR if k==0 else MIST)
        cx.save(); cx.translate(hp[0],hp[1]+(52 if kind=='walk' else 40)); cx.rotate(rk+lean); cx.translate(-org[0],-org[1]); cx.set_source_surface(top); cx.paint(); cx.restore()
        a=np.frombuffer(s.get_data(),np.uint8).reshape(H,W,4).astype(np.float32); al=a[...,3:]/255; rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0); fr.append(np.dstack([np.clip(rgb,0,255),a[...,3:]]).astype(np.uint8))
    return fr,st,GY
def ringed(fr,gy,H,extra=48,p=30):
    M=np.max([f[...,3] for f in fr],0); ys,xs=np.where(M>0); x0,x1,y0=max(0,xs.min()-p),min(M.shape[1],xs.max()+p),max(0,ys.min()-p); y1=min(M.shape[0],gy+extra); sc=H/(y1-y0); out=[]
    for f in fr:
        f=f[y0:y1,x0:x1]; ring=cv2.GaussianBlur(cv2.dilate(f[...,3],cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27))),(0,0),1.6); al=f[...,3:]/255.; rgb=f[...,2::-1]*al+np.array([255,253,249.])*(1-al); out.append(cv2.resize(np.dstack([np.uint8(rgb),ring]),(round((x1-x0)*sc),H),interpolation=cv2.INTER_AREA))
    return out,sc,x0,y0
