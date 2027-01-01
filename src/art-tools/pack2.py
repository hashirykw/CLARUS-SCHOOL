"""python3 pack2.py : every child -> loop (full, phone -s, still -p) + 16-frame strips for the walker and the runner"""
import alive as A, rig2 as W, cv2, numpy as np, json, os, sys
from PIL import Image
OUT='/home/claude/clarus-v2/assets/v3/kids/'; only=sys.argv[1:]; K=json.load(open('/home/claude/clarus-v2/src/v3/kids.json')) if only else {}; PREV=[]; os.makedirs(OUT,exist_ok=True)
STILL=dict(read=0,build=9,draw=4,look=10,reach=8,paint=6,water=14,wave=0,fly=3)
def save(n,F,fps):
    B=np.max([f[...,3] for f in F],0); ys,xs=np.where(B>12); y0,y1,x0,x1=max(0,ys.min()-1),ys.max()+2,max(0,xs.min()-1),xs.max()+2; F=[f[y0:y1,x0:x1] for f in F]; h,w=F[0].shape[:2]; r=[]
    for f in F:
        c,cc,st,_=cv2.connectedComponentsWithStats(np.uint8(f[...,3]>30))
        for k in range(1,c):
            if st[k,4]<420: f[cv2.dilate(np.uint8(cc==k),np.ones((7,7),np.uint8))>0]=0
    for suf,H,q in(('',min(h,640),54),('-s',400,48)):
        I=[Image.fromarray(cv2.resize(f,(round(w*H/h),H),interpolation=cv2.INTER_AREA)) for f in F]; p=OUT+n+suf+'.avif'; I[0].save(p,save_all=True,append_images=I[1:],duration=round(1000/fps),quality=q,speed=3); r.append(os.path.getsize(p)//1024)
        if not suf: I[STILL[n]].save(OUT+n+'-p.webp',quality=82,method=6); K[n]=dict(w=I[0].width,h=I[0].height); PREV.append((n,I))
    print(n,K[n],r,'KB',len(F),'frames',flush=True)
for n in A.ALL:
    if only and n not in only: continue
    save(n,[A.straight(f) for f in A.frames(n)],12)
for kind,n,strip in(('walk','wave','walker'),('run','fly','runner')):
    if only and n not in only: continue
    fr,st,gy=W.cycle(kind); o,sc,x0,y0=W.ringed(fr,gy,360); w=o[0].shape[1]; Image.fromarray(np.hstack(o)).save(OUT+strip+'.webp',quality=72,method=6,alpha_quality=85); hip=620 if kind=='walk' else 560
    K[strip]=dict(w=w,h=360,st=round(st*sc/360,4),ft=round((gy-y0)*sc/360,4),cx=round((hip-x0)*sc/w,4)); print(strip,K[strip],os.path.getsize(OUT+strip+'.webp')//1024,'KB')
    save(n,W.ringed(fr,gy,640)[0],14)
json.dump(K,open('/home/claude/clarus-v2/src/v3/kids.json','w'),indent=0,default=float)
