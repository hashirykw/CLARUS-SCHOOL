"""Graphite and wax-crayon brush on paper tooth, transparent output."""
import numpy as np, cv2
from PIL import Image
OUT='/home/claude/clarus-v2/assets/v3/pad/'
import os; os.makedirs(OUT,exist_ok=True)
class Pad:
    def __init__(s,W,H,seed,tooth=1.1): s.W,s.H=W,H; s.r=np.random.default_rng(seed); t=cv2.GaussianBlur(s.r.normal(0,1,(H,W)).astype(np.float32),(0,0),tooth); s.t=t/t.std(); s.rgb=np.zeros((H,W,3),np.float32); s.a=np.zeros((H,W),np.float32)
    def path(s,P,wob,n=30):
        P=np.array(P,float)
        if len(P)<3: t=np.linspace(0,1,max(n,int(np.hypot(*(P[1]-P[0]))/7)))[:,None]; p=P[0]*(1-t)+P[1]*t
        else:
            Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
            for i in range(1,len(Q)-2):
                t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=Q[i-1:i+3]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
            p=np.vstack(o+[P[-1:]])
        m=len(p); k=max(3,m//9); return p+np.stack([np.interp(np.arange(m),np.linspace(0,m-1,k),s.r.normal(0,wob,k)) for _ in(0,1)],1)
    def draw(s,P,col,w,press=1.,wob=1.5,kind='wax'):
        p=s.path(P,wob); n=len(p); k=max(3,n//8); f=lambda sd:np.interp(np.arange(n),np.linspace(0,n-1,k),s.r.normal(0,sd,k)); wd=w*(1+f(.14)); pr=np.clip(press+f(.14),.3,1.4); m=np.zeros((s.H,s.W),np.float32)
        q=(p*8).round().astype(int)
        for i in range(n-1): cv2.line(m,tuple(int(v) for v in q[i]),tuple(int(v) for v in q[i+1]),float(pr[i]),max(1,int(round(wd[i]))),cv2.LINE_AA,3)
        m=cv2.GaussianBlur(m,(0,0),1.3 if kind=='wax' else .75); a=np.clip((m*1.75-.62-s.t*.42)*np.clip(m*1.4,0,1),0,.95) if kind=='wax' else np.clip((m*1.35-.36-s.t*.3)*np.clip(m*1.5,0,1),0,.86)
        A=a+s.a*(1-a); C=np.array(col,np.float32); s.rgb=np.where(A[...,None]>1e-3,(C*a[...,None]+s.rgb*(s.a*(1-a))[...,None])/np.maximum(A,1e-3)[...,None],C); s.a=A
    def ring(s,x,y,rx,ry,col,w,over=.5,**k): t0=s.r.uniform(-2,-1); t=np.linspace(t0,t0+2*np.pi+over,11); r=1+s.r.normal(0,.05,11); s.draw([(x+rx*r[i]*np.cos(t[i]),y+ry*r[i]*np.sin(t[i])) for i in range(11)],col,w,wob=2,**k)
    def scrib(s,poly,col,step,ang,w,press=.8,out=8):
        c=np.mean(poly,0); d=np.array([np.cos(ang),np.sin(ang)]); nr=np.array([-d[1],d[0]]); P=np.array(poly,float)-c; u,v=P@d,P@nr; o=[]; k=0; y=v.min()+3
        while y<v.max()-2:
            xs=[u[i]+(y-v[i])*(u[(i+1)%len(P)]-u[i])/(v[(i+1)%len(P)]-v[i]) for i in range(len(P)) if (v[i]-y)*(v[(i+1)%len(P)]-y)<0]
            if len(xs)>1: o.append(c+d*((max(xs)+s.r.normal(1,out)) if k%2 else (min(xs)-s.r.normal(1,out)))+nr*(y+s.r.normal(0,step*.18)))
            k+=1; y+=step*s.r.uniform(.6,1.35)
        if len(o)>2: s.draw(o,col,w,press,1)
    def save(s,n,q=82): Image.fromarray(np.dstack([np.clip(s.rgb,0,255),s.a*255]).astype(np.uint8)).save(OUT+n+'.webp',quality=q,alpha_quality=88,method=6)
NAVY=(25,37,89); G=(52,54,68); AMB=(235,165,70); MIST=(110,164,216); SAGE=(120,158,124); SAND=(176,146,112); RED=(206,92,80)
def box(name,seed,col,w,kind,passes,j,W=1200,H=200):
    p=Pad(W,H,seed,.9); i=16
    for k in range(passes):
        r=lambda a=j: p.r.normal(0,a); o=lambda: p.r.uniform(2,11)
        for A,B in(((i-o(),i+r()),(W-i+o(),i+r())),((W-i+r(),i-o()),(W-i+r(),H-i+o())),((W-i+o(),H-i+r()),(i-o(),H-i+r())),((i+r(),H-i+o()),(i+r(),i-o()))): p.draw([A,B],col,w,1.02 if k==0 else .8,.9,kind)
    p.save(name)
for n,sd in(('box1',3),('box2',9),('box3',15)): box(n,sd,G,4,'pen',2,1.5)
box('boxbad',4,(176,52,44),5,'pen',2,1.6); box('boxon',5,AMB,11,'wax',2,1.6)
for n,sd in(('fill1',2),('fill2',7)):
    p=Pad(700,190,sd); p.scrib([(22,18),(678,16),(680,172),(20,174)],AMB,17,-1.02,13,.86,6); p.save(n)
p=Pad(1600,40,3); p.draw([(12,21),(1588,19)],G,4,.9,1.2,'pen'); p.draw([(16,24),(1580,22)],G,3,.6,1.2,'pen'); p.save('line')
p=Pad(1600,40,5); [p.draw([(12,20+d),(1588,20-d)],AMB,14,1.05,1.6) for d in(-3,2)]; p.save('lineon')
# child's drawings for the pad corners
p=Pad(520,420,11,1.4); p.ring(430,86,74,70,AMB,14,.9); p.scrib([(376,30),(488,32),(490,140),(372,138)],AMB,19,.9,12)
for a,l in((1.9,92),(2.3,70),(2.72,104),(3.14,84),(1.5,76)): p.draw([(430+94*np.cos(a),86+92*np.sin(a)),(430+(94+l)*np.cos(a),86+(92+l)*np.sin(a))],AMB,13)
for x,y,c in((128,120,MIST),): p.draw([(x-70,y+30),(x-84,y-6),(x-46,y-34),(x-14,y-22),(x+10,y-54),(x+58,y-40),(x+66,y-4),(x+92,y+16),(x+60,y+36),(x-70,y+32)],c,12,1,3); p.scrib([(x-60,y-20),(x+60,y-24),(x+66,y+26),(x-62,y+24)],c,17,.12,10,.7)
p.save('kid-sun')
p=Pad(900,330,21,1.4); base=286
for x in range(18,890,1):
    if p.r.random()<.032: p.draw([(x,base+p.r.normal(0,4)),(x+p.r.uniform(-9,12),base-p.r.uniform(20,46))],SAGE,11)
p.draw([(10,290),(240,282),(520,292),(890,284)],SAGE,12)
p.draw([(90,280),(92,150),(228,146),(232,280)],NAVY,12,1,4); p.draw([(70,158),(160,64),(254,150)],RED,13,1,4); p.scrib([(92,146),(160,74),(232,144)],RED,16,.2,11); p.draw([(144,280),(142,212),(182,210),(184,280)],SAND,11); p.ring(118,186,14,14,AMB,9); p.ring(206,184,14,14,AMB,9)
for x,c,h_ in((372,AMB,150),(470,MIST,120),(560,RED,164)):
    p.draw([(x,282),(x+6,282-h_*.5),(x,282-h_)],SAGE,11,1,3); y=282-h_
    for k in range(6): a=k*1.047; p.ring(x+27*np.cos(a),y+27*np.sin(a),13,12,c,10,.4)
    p.ring(x,y,9,9,AMB if c!=AMB else NAVY,10)
    p.draw([(x+4,282-h_*.35),(x+30,282-h_*.5),(x+8,282-h_*.2)],SAGE,9)
for x,c in((690,NAVY),(790,NAVY)):
    p.ring(x,150,27,27,NAVY,9); p.draw([(x-10,146),(x-9,148)],NAVY,9); p.draw([(x+10,146),(x+11,148)],NAVY,9); p.draw([(x-13,158),(x,168),(x+13,157)],RED,8)
    p.draw([(x,178),(x,236)],NAVY,10); p.draw([(x,236),(x-18,280)],NAVY,10); p.draw([(x,236),(x+18,280)],NAVY,10); p.draw([(x-32 if x<700 else x-50,206),(x,194),(x+50 if x<700 else x+32,206 if x<700 else 172)],NAVY,10)
p.scrib([(674,180),(706,180),(708,232),(672,232)],MIST,13,.2,10); p.scrib([(774,180),(806,180),(812,234),(768,234)],AMB,13,.2,10)
p.save('kid-garden')
# finished-step tick, in crayon
p=Pad(120,120,8,1.2); p.draw([(16,64),(44,96),(106,18)],SAGE,17,1.1,2); p.save('tick')
# paper: cold white with tooth
r=np.random.default_rng(6); N=512; n=np.tile(r.normal(0,1,(N,N)).astype(np.float32),(3,3)); a=cv2.GaussianBlur(n,(0,0),1.1)[N:2*N,N:2*N]; b=cv2.GaussianBlur(n,(0,0),7)[N:2*N,N:2*N]; h=a/a.std()*1.7+b/b.std()*1.0; Image.fromarray(np.uint8(np.clip(np.array([252,249,242])+h[...,None],0,255))).save(OUT+'paper.webp',quality=72,method=6)
# 3D pieces
D='/home/claude/v3art/r3d/'
im=np.array(Image.open(D+'rings.png').convert('RGBA')).astype(np.float32); ref=im[-12:,:,:3].mean((0,1)); im[...,:3]=np.clip(im[...,:3]/ref*np.array([252,249,242]),0,255); row=np.arange(im.shape[0]); al=im[...,3]; al[290:]*=np.clip((330-row[290:])/40,0,1)[:,None]; im[...,3]=al; Image.fromarray(im.astype(np.uint8)).save(OUT+'rings.webp',quality=88,method=6)
for c in('amber','mist','sage','sand','ivory','navy'): i=Image.open(D+f'cray-{c}.png'); i=i.crop((0,0,230,1500)).resize((184,1200),Image.LANCZOS); i.save(OUT+f'crayon-{c}.webp',quality=84,method=6)
i=Image.open(D+'box.png'); bb=i.getbbox(); i=i.crop(bb); i.resize((1100,round(i.height*1100/i.width)),Image.LANCZOS).save(OUT+'box.webp',quality=80,method=6)
i=Image.open(D+'pencil.png'); i=i.crop(i.getbbox()); i.resize((420,round(i.height*420/i.width)),Image.LANCZOS).save(OUT+'pencil.webp',quality=86,method=6)
for c in('amber','mist','sage'): i=Image.open(D+f'lay-{c}.png'); i=i.crop(i.getbbox()); i.save(OUT+f'lay-{c}.webp',quality=82,method=6)
