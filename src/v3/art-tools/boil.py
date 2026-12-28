import cv2,numpy as np,glob,os,json
from PIL import Image
rng=np.random.default_rng(4); os.makedirs('web',exist_ok=True); meta={}
for f in sorted(glob.glob('out/*.png')):
    n=os.path.basename(f)[:-4]
    if n in('bug',): continue
    o=cv2.imread(f,-1); p=22; o=cv2.copyMakeBorder(o,p,p,p,p,cv2.BORDER_CONSTANT,value=(0x59,0x25,0x19,0)); 
    H=720; s=min(H/o.shape[0],760/o.shape[1]); o=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=o.shape[:2]
    a=o[...,3]; k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)); ring=cv2.GaussianBlur(cv2.dilate(a,k),(0,0),1.0)
    A=a[...,None]/255.; R=ring[...,None]/255.; pre=o[...,:3]*A+np.array([249,253,255.])*(1-A)
    st=np.dstack([np.uint8(np.clip(pre,0,255)),ring])
    for kind,im in(('s',st),):
        strip=[]
        for i in range(3):
            q=[cv2.resize(rng.normal(size=(int(h/38)+2,int(w/38)+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*1.05 for _ in(0,1)] if i else [np.zeros((h,w),np.float32)]*2
            X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); strip.append(cv2.remap(im,X+q[0],Y+q[1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE))
        S=np.hstack(strip); Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(f'web/{n}-{kind}.webp',quality=72,method=6,alpha_quality=88)
    meta[n]=[w,h]
print(json.dumps(meta))
S=np.full((1000,2000,3),(0xe1,0xb7,0x88),np.uint8); S[500:]=(0x59,0x25,0x19)
x=5
for n,(w,h) in meta.items():
    im=cv2.cvtColor(np.array(Image.open(f'web/{n}-s.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA)[:,w:2*w]; s=min(212/w,480/h); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); hh,ww=im.shape[:2]; al=im[...,3:]/255.
    for y in(5,505): S[y:y+hh,x:x+ww]=S[y:y+hh,x:x+ww]*(1-al)+im[...,:3]*al
    x+=220
cv2.imwrite('/tmp/s/st.png',S)
