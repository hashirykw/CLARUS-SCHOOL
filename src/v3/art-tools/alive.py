"""Brings the drawn children to life: soft joints bend the original ink drawings, overlapping parts are cut out and painted in behind, and the white sticker edge is redrawn on every frame."""
import cv2, numpy as np, math, sys, os
from PIL import Image
pi=math.pi; TAU=2*pi; sn=lambda x: math.sin(TAU*x); cs=lambda x: math.cos(TAU*x)
PAL=dict(ink=(0x19,0x25,0x59),polo=(0x2f,0x46,0x8c),mist=(0x88,0xb7,0xe1),amber=(0xeb,0xa5,0x46),sage=(0xa0,0xbc,0xa5),paper=(255,253,249))
PAD=70; sm=lambda t:(lambda q:q*q*(3-2*q))(min(1,max(0,t))); seg=lambda t,a,b: sm((t-a)/(b-a))
def load(n):
    a=cv2.cvtColor(cv2.imread(f'/home/claude/v3art/out/{n}.png',-1),cv2.COLOR_BGRA2RGBA); s=800/a.shape[0] if a.shape[0]>=a.shape[1]*.85 else 900/a.shape[1]
    a=a.astype(np.float32); a[...,:3]*=a[...,3:]/255; a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); return cv2.copyMakeBorder(a,PAD,PAD,PAD,PAD,cv2.BORDER_CONSTANT,value=0)
def pm(shape,poly,soft=.8):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.int32((np.array(poly)+PAD)*16)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255; return cv2.GaussianBlur(m,(0,0),soft) if soft else m
class Rot:
    def __init__(s,poly,soft,piv,fn,shape): s.m=pm(shape,poly,soft); s.p=np.array(piv,np.float32)+PAD; s.f=fn
    def back(s,X,Y,t):
        v=s.f(t); a,dx,dy=(v if isinstance(v,tuple) else (v,0,0)); a=math.radians(a); c,q=math.cos(a)-1,math.sin(a)
        if abs(a)<1e-5 and not dx and not dy: return X,Y
        x,y=X,Y
        for _ in range(5): w=cv2.remap(s.m,x,y,1); u,v_=x-s.p[0],y-s.p[1]; x,y=X-w*(c*u-q*v_+dx),Y-w*(q*u+c*v_+dy)
        return x,y
class Fn:
    def __init__(s,f): s.f=f
    def back(s,X,Y,t): x,y=s.f(X-PAD,Y-PAD,t); return np.float32(x+PAD),np.float32(y+PAD)
def over(a,b): return b+a*(1-b[...,3:]/255)
class Rig:
    def __init__(s,n): s.n=n; s.base=load(n); s.sh=s.base.shape; s.L=[]
    def rot(s,poly,soft,piv,fn): return Rot(poly,soft,piv,fn,s.sh)
    def cut(s,poly,hole=None,soft=.8):
        """take a part out of the base; hole: None leaves nothing behind, 'paint' fills in from its edges"""
        m=pm(s.sh,poly,soft)[...,None]; part=s.base*m
        if hole=='paint':
            u=np.uint8(np.clip(s.base[...,:3]/np.maximum(s.base[...,3:],1)*255,0,255)); mk=np.uint8(cv2.dilate(np.uint8(m[...,0]>.02),np.ones((3,3),np.uint8))); f=cv2.inpaint(u,mk,5,cv2.INPAINT_TELEA).astype(np.float32); al=s.base[...,3:]; s.base=np.dstack([f*(al/255)*(mk[...,None])+s.base[...,:3]*(1-mk[...,None]),al])
        else: s.base=s.base*(1-m)
        return part
    def copy(s,poly,soft=.8): return s.base*pm(s.sh,poly,soft)[...,None]
    def rgb(s,img): return img
def poly_(img,pts,col,edge=0,closed=True):
    """flat shape with an ink line, painted on a premultiplied layer"""
    P=np.int32((np.array(pts,float)+PAD)*16); m=np.zeros(img.shape[:2],np.uint8)
    if col: cv2.fillPoly(m,[P],255,cv2.LINE_AA,4); a=m[...,None].astype(np.float32)/255; img[:]=img*(1-a)+np.array([*PAL[col],255],np.float32)*a
    if edge: line_(img,pts+([pts[0]] if closed else []),edge)
def line_(img,pts,w,col='ink'):
    P=np.array(pts,float); m=np.zeros(img.shape[:2],np.uint8); cv2.polylines(m,[np.int32((P+PAD)*16)],False,255,max(1,round(w)),cv2.LINE_AA,4); a=m[...,None].astype(np.float32)/255; img[:]=img*(1-a)+np.array([*PAL[col],255],np.float32)*a
def ell(img,c,r,col,a=0):
    m=np.zeros(img.shape[:2],np.uint8); cv2.ellipse(m,(round((c[0]+PAD)*16),round((c[1]+PAD)*16)),(max(1,round(r[0]*16)),max(1,round(r[1]*16))),a,0,360,255,-1,cv2.LINE_AA,4); q=m[...,None].astype(np.float32)/255; img[:]=img*(1-q)+np.array([*PAL[col],255],np.float32)*q
def eyes(img,E,t,at,look=(0,0),bg='paper'):
    """blink and glance: E = [(x,y,rx,ry)]"""
    k=max([0]+[1-abs(t-a)/.034 for a in at])
    if k<.05 and look==(0,0): return
    for x,y,rx,ry in E:
        ell(img,(x,y),(rx+4,ry+4),bg)
        if k>.5: q=[(x+u*(rx+4),y+3+4.5*(1-u*u)) for u in np.linspace(-1,1,12)]; line_(img,q,5)
        else: ell(img,(x+look[0],y+look[1]),(rx,ry*(1-.5*k)),'ink')
def warp(img,chain,t):
    h,w=img.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    for c in chain: X,Y=c.back(X,Y,t)      # outermost first
    return cv2.remap(img,np.float32(X),np.float32(Y),cv2.INTER_LINEAR)
def edge(o,k=17):
    a=o[...,3]; r=cv2.GaussianBlur(cv2.dilate(a,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))),(0,0),1.0); r=np.maximum(r,a); return np.dstack([o[...,:3]+np.array([255,253,249.],np.float32)*((r-a)/255)[...,None],r])
ALL={}
def kid(n,N=24):
    def d(f): ALL[n]=(f,N); return f
    return d
@kid('read',36)
def read():
    R=Rig('read'); far=R.cut([(640,40),(798,40),(794,104),(750,146),(743,165),(748,196),(766,212),(763,246),(764,352),(735,346),(690,338),(675,250),(640,200)]); 
    ext=np.zeros_like(far); poly_(ext,[(694,246),(790,246),(790,352),(694,345)],'mist',7); poly_(ext,[(706,222),(772,222),(772,244),(706,244)],'paper',6); far=over(ext,far)
    cover=[(20,405),(60,408),(195,486),(240,498),(300,488),(464,455),(478,500),(490,548),(510,560),(600,560),(520,660),(520,740),(0,740),(0,500)]; front=R.copy(cover)
    body=Fn(lambda x,y,t:(x,y+1.6*sn(t*2)*np.clip((520-y)/300,0,1)))
    near=R.rot([(735,60),(905,60),(905,330),(860,362),(762,352),(757,215),(738,195),(738,160)],9,(820,372),lambda t:(9*sn(t*2)-1,0,0)); fr=R.rot([(600,0),(900,0),(900,500),(600,500)],1,(728,352),lambda t:-7*sn(t*2)-3)
    head=R.rot([(235,0),(600,0),(590,230),(560,270),(500,318),(420,352),(350,345),(280,300),(245,250)],13,(420,372),lambda t:2.1*sn(t)); br=R.rot([(505,255),(600,280),(590,560),(495,560)],7,(545,275),lambda t:3.4*sn(t-.12)); bl=R.rot([(230,280),(318,275),(312,500),(215,500)],7,(292,285),lambda t:3.8*sn(t-.12))
    def f(t):
        u=seg(t,.52,.80); b=R.base.copy(); L=(-5+10*((t/.5*3)%1) if t<.5 else -5) if t<.52 else mix(5,-5,seg(t,.62,.84)); eyes(b,[(325,248,11.5,15.5),(423,248,11.5,15.5)],t,(.50,.90),(L,2))
        o=over(warp(far,[body,fr],t),warp(b,[body,near,head,br,bl],t))
        if 0<u<1:
            a=pi*u; E=(238+198*math.cos(a)-52*math.sin(a),452-104*math.sin(a)-(14 if u>.5 else 0)*abs(math.cos(a))); S=(226,490); q=[S]+[((1-k)**2*S[0]+2*k*(1-k)*(S[0]+(E[0]-S[0])*.35)+k*k*E[0],(1-k)**2*S[1]+2*k*(1-k)*(E[1]-22)+k*k*E[1]) for k in np.linspace(.08,1,14)]; pg=np.zeros_like(o); poly_(pg,q+[(E[0]*.92+18,E[1]+170),(240,640)],'paper',5); o=over(o,pg)
        return over(o,warp(front,[body],t))
    return f
def mix(a,b,t): return a+(b-a)*t
@kid('build',30)
def build():
    R=Rig('build'); arm=R.cut([(40,190),(170,190),(262,300),(270,306),(270,388),(240,382),(200,352),(163,304),(50,304)])
    ext=np.zeros_like(arm); poly_(ext,[(258,312),(300,318),(300,382),(262,381)],'paper'); line_(ext,[(258,312),(300,318)],7); line_(ext,[(262,381),(300,384)],7); arm=over(arm,ext)
    lift=lambda t: seg(t,.05,.34)-seg(t,.46,.60)
    A=R.rot([(-60,-60),(700,-60),(700,800),(-60,800)],1,(300,348),lambda t:(17*lift(t)+1.2*math.sin(TAU*3*t)*seg(t,.3,.36)*(1-seg(t,.42,.5)),0,0)); jig=lambda t: math.exp(-max(0,t-.60)*14)*math.sin(max(0,t-.60)*70)*(t>.60)
    tw=Fn(lambda x,y,t:(x-np.where((x<186)&(y>302)&(y<470),jig(t)*3.2*np.clip((480-y)/170,0,1),0),y)); head=R.rot([(200,0),(600,0),(590,300),(470,322),(400,296),(330,294),(250,280),(215,200)],13,(390,322),lambda t:-3.0*lift(t)+1.2*sn(t)); hair=R.rot([(415,160),(580,160),(580,330),(415,330)],14,(470,150),lambda t:2.6*sn(t-.18)+3*jig(t)); shoe=R.rot([(505,625),(660,625),(660,800),(512,800),(505,720)],8,(522,690),lambda t:7*sn(t*3)*(.5+.5*cs(t+.4))-2)
    bob=Fn(lambda x,y,t:(x,y+np.where(x>190,1,0)*np.clip((620-y)/260,0,1)*(3.0*sn(t)-4*lift(t))))
    def f(t): b=R.base.copy(); eyes(b,[(274,171,9.5,15),(347,190,9.5,15)],t,(.42,.86),(-2*lift(t),-4*lift(t))); return over(warp(b,[tw,bob,head,hair,shoe],t),warp(arm,[bob,A],t))
    return f
@kid('draw',30)
def draw():
    R=Rig('draw'); P=[(192,350),(250,352),(262,430),(300,396),(328,372),(395,400),(372,436),(318,478),(272,512),(282,540),(305,600),(292,655),(272,650),(240,600),(228,552),(200,520),(196,470),(208,455)]
    slv=R.copy([(300,280),(450,280),(450,470),(405,440),(392,412),(330,388),(300,372)]); arm=R.cut(P,'paint'); b0=R.base
    poly_(b0,[(262,512),(300,468),(345,462),(330,520),(300,558),(290,560)],'mist'); line_(b0,[(248,505),(300,466),(352,461)],7); sun=R.cut([(352,632),(436,632),(436,722),(352,722)],'paint')
    A=R.rot([(0,0),(700,0),(700,800),(0,800)],1,(372,392),lambda t:(7*math.sin(TAU*3*t)*(.55+.45*cs(t)),0,2.5*math.sin(TAU*6*t))); S=R.rot([(352,632),(436,632),(436,722),(352,722)],1,(394,677),lambda t:45*t)
    head=R.rot([(300,0),(600,0),(585,245),(520,262),(450,292),(390,286),(330,240)],12,(440,300),lambda t:2.6*sn(t)-1); shoe=R.rot([(500,600),(620,600),(620,720),(490,720),(488,640)],8,(500,630),lambda t:6*sn(t*2)); bob=Fn(lambda x,y,t:(x,y+2.2*sn(t*2)*np.clip((470-y)/200,0,1)))
    def f(t):
        b=b0.copy(); eyes(b,[(371,207,8.5,13),(446,204,8.5,13)],t,(.34,.82),(3*math.sin(TAU*3*t),1.5)); b=over(b,warp(sun,[S],t)); o=warp(b,[bob,head,shoe],t); return over(over(o,warp(arm,[bob,A],t)),warp(slv,[bob],t))
    return f
@kid('look',30)
def look():
    R=Rig('look'); k=lambda t:(.5-.5*cs(t*2))
    KL=R.rot([(-20,540),(120,555),(190,610),(190,700),(60,720),(-20,680)],20,(215,645),lambda t:7.5*k(t)); KR=R.rot([(480,540),(350,560),(290,610),(330,700),(400,720),(480,680)],20,(250,640),lambda t:-7.5*k(t+.12))
    up=R.rot([(0,-60),(470,-60),(470,470),(350,480),(340,340),(150,340),(130,480),(0,480)],22,(245,430),lambda t:3.4*sn(t)); sh=R.rot([(212,672),(345,672),(350,800),(200,800)],7,(258,690),lambda t:7*sn(t*2)); tuft=R.rot([(190,-20),(350,-20),(340,60),(200,60)],9,(270,62),lambda t:7*sn(t*2-.1)); bob=Fn(lambda x,y,t:(x,y+2.5*sn(t*2)*np.clip((560-y)/220,0,1)))
    def f(t):
        b=R.base.copy(); ell(b,(204,223),(18,23),'amber'); z=max([0]+[1-abs(t-a)/.034 for a in(.84,)]); g=1+.35*seg(t,.30,.42)*(1-seg(t,.62,.74))
        if z>.5: line_(b,[(204+u*20,224+7*(1-u*u)) for u in np.linspace(-1,1,12)],6)
        else: ell(b,(204+12*sn(t),221+6*cs(t)),(13.5*g,18*g*(1-.5*z)),'ink')
        eyes(b,[(314,216,9.5,14)],t,(.84,.30),(4*sn(t),2*cs(t))); return warp(b,[bob,KL,KR,sh,up,tuft],t)
    return f
@kid('reach',24)
def reach():
    R=Rig('reach')
    def jump(t):
        u=(t*2)%1; cr=math.sin(pi*seg(u,0,.36))+.7*math.sin(pi*seg(u,.80,1)); a=max(0,math.sin(pi*(u-.30)/.52)) if .30<u<.82 else 0; return cr,a
    big=lambda t:1 if (t*2)%2<1 else .62
    def body(x,y,t): cr,a=jump(t); a*=big(t); y=y+52*a; return x,(y-26*cr*np.clip((725-y)/170,0,1))
    arms=R.rot([(262,170),(330,0),(460,0),(460,110),(368,232),(300,238)],12,(300,226),lambda t:(3.5*sn(t*2)-5*jump(t)[1],0,-5*jump(t)[1])); tail=R.rot([(10,85),(92,92),(100,140),(128,300),(60,330),(0,280)],9,(97,118),lambda t:9*sn(t*2+.30)+4*sn(t))
    leg=R.rot([(60,600),(212,585),(226,640),(200,800),(60,800)],16,(205,560),lambda t:17*jump(t)[1]*big(t)); s1=R.rot([(70,695),(170,705),(200,800),(60,800)],8,(148,708),lambda t:13*jump(t)[1]); s2=R.rot([(215,712),(350,705),(350,800),(215,800)],8,(252,712),lambda t:14*jump(t)[1]); head=R.rot([(95,0),(300,0),(318,95),(270,185),(205,222),(100,200)],13,(225,215),lambda t:-3*jump(t)[1]+1.5*sn(t*2))
    def f(t): b=R.base.copy(); eyes(b,[(243,121,8,11.5),(289,95,7,10.5)],t,(.04,.93)); return warp(b,[Fn(body),leg,s1,s2,arms,head,tail],t)
    return f
@kid('paint',36)
def paint():
    R=Rig('paint'); R.base*=(1-pm(R.sh,[(125,360),(163,360),(163,398),(125,398)],.5))[...,None]*1; poly_(R.base,[(125,360),(163,360),(163,398),(125,398)],'paper')
    c=(172,289); m=np.zeros(R.sh[:2],np.uint8); poly=[(95,210),(250,210),(262,300),(200,330),(180,352),(95,352)]
    u=R.base[...,:3]; am=(np.abs(u-np.array(PAL['amber'],np.float32)).sum(-1)<150)&(pm(R.sh,poly,0)>.5); yy,xx=np.mgrid[:R.sh[0],:R.sh[1]]; far=np.hypot(xx-c[0]-PAD,yy-c[1]-PAD)>44; am=cv2.dilate(np.uint8(am&far),np.ones((5,5),np.uint8))&np.uint8(np.hypot(xx-c[0]-PAD,yy-c[1]-PAD)>43); R.base[am>0]=(*PAL['paper'],255)
    arm=R.cut([(150,345),(200,322),(205,300),(240,298),(290,286),(296,300),(262,330),(318,352),(322,392),(290,398),(245,372),(205,356),(170,382),(150,380)],'paint')
    lum=arm[...,:3].min(-1)/np.maximum(arm[...,3],1); xx2=np.mgrid[:R.sh[0],:R.sh[1]][1]-PAD; arm*=(1-cv2.GaussianBlur(np.float32((lum>.82)&(xx2<208)),(0,0),.6))[...,None]
    A=R.rot([(0,0),(600,0),(600,800),(0,800)],1,(312,378),lambda t:(6.5*math.sin(TAU*3*t)*(.5+.5*seg(math.sin(TAU*t+1.2),-.4,.3)),0,0)); slv=R.copy([(285,250),(440,250),(440,480),(318,480),(318,352),(285,345)])
    head=R.rot([(270,0),(570,0),(560,130),(480,200),(470,255),(420,240),(340,250),(280,240)],13,(375,262),lambda t:3.2*sn(t)); b1=R.rot([(280,0),(365,5),(350,85),(285,90)],8,(345,75),lambda t:6*sn(t*2-.15)); b2=R.rot([(470,40),(560,40),(560,135),(480,115)],8,(478,75),lambda t:6*sn(t*2-.05)); toe=R.rot([(395,722),(510,722),(510,800),(385,800)],7,(480,745),lambda t:9*max(0,sn(t*3))*(t<.67)); pal=R.rot([(262,385),(385,385),(470,400),(470,440),(400,470),(262,470)],14,(470,390),lambda t:2.4*sn(t+.2))
    sway=Fn(lambda x,y,t:(x-np.where(x>262,1,0)*3.5*sn(t)*np.clip((720-y)/500,0,1)*np.clip((x-262)/60,0,1),y))
    def f(t):
        b=R.base.copy(); p=1+.05*sn(t*2)
        for i in range(10): a=TAU*(i+t)/10; line_(b,[(c[0]+r*p*math.sin(a),c[1]-r*p*math.cos(a)) for r in(53,69)],8,'amber')
        ell(b,c,(40*p,40*p),'amber'); eyes(b,[(331,168,8,11.5),(397,178,8,11.5)],t,(.30,.74),(-3*seg(math.sin(TAU*t+1.2),-.4,.3),1)); o=warp(b,[sway,head,b1,b2,toe,pal],t); return over(o,over(warp(arm,[sway,A],t),warp(slv,[sway,pal],t)*1))
    return f
@kid('water',30)
def water():
    R=Rig('water'); n,cc,st,_=cv2.connectedComponentsWithStats(np.uint8(R.base[...,3]>40)); 
    for i in range(1,n):
        if st[i,4]<1500: R.base[cv2.dilate(np.uint8(cc==i),np.ones((5,5),np.uint8))>0]=0
    can=[(160,405),(205,405),(262,444),(258,405),(278,392),(296,352),(338,340),(352,345),(385,372),(402,388),(420,405),(420,470),(402,480),(410,515),(395,540),(300,556),(270,548),(262,498),(200,468),(165,462)]
    slv=None; hand=R.copy([(332,338),(420,338),(440,395),(405,408),(372,400),(348,385)]); C_=R.cut(can,'paint'); R.base*=(1-pm(R.sh,[(100,380),(204,380),(214,412),(236,428),(262,470),(250,500),(200,490),(100,490)],.6)*(np.hypot(*(np.mgrid[:R.sh[0],:R.sh[1]]-np.array([430+PAD,190+PAD])[:,None,None]))<62))[...,None]; T=lambda t:(6.5*(seg(t,.02,.16)-seg(t,.72,.88))-3.5+.8*sn(t*4),0,0)
    A=R.rot([(0,0),(700,0),(700,800),(0,800)],1,(385,372),lambda t:(-T(t)[0],0,0)); pl=R.rot([(0,480),(230,480),(230,640),(140,668),(100,668),(0,640)],8,(115,668),lambda t:(3.2*sn(t*2)*(.6+.4*sn(t)),0,0)); lf=R.rot([(120,505),(200,505),(200,600),(125,615)],7,(118,618),lambda t:4*sn(t*2+.3)); ll=R.rot([(45,490),(118,490),(118,600),(60,590)],7,(116,610),lambda t:-3.5*sn(t*2+.1))
    head=R.rot([(120,0),(400,0),(388,200),(340,245),(300,270),(240,284),(180,260),(150,200)],13,(320,262),lambda t:2.6*sn(t)-1); shoe=R.rot([(448,575),(560,575),(560,730),(455,730)],8,(462,660),lambda t:6*sn(t*2)); bob=Fn(lambda x,y,t:(x,y+2.2*sn(t)*np.clip((520-y)/250,0,1)*(x>205)))
    def f(t):
        b=R.base.copy(); eyes(b,[(200,209,8.5,13),(271,196,8.5,13)],t,(.46,.90)); o=warp(b,[bob,pl,lf,ll,head,shoe],t); d=np.zeros_like(o); on=lambda q:.10<q<.78
        for i in range(9):
            q=(t*3+i/9)%1; bt=t-q/3
            if not on(bt%1) or q>.93: continue
            x=172-26*q+((i*7)%5-2)*7*(.4+q); y=448+112*q*q+20*q; r=6.6+1.4*((i*3)%3)/2; pts=[(x+r*1.0*math.sin(a)*(1-.45*max(0,math.cos(a))),y-r*1.9*math.cos(a)) for a in np.linspace(0,TAU,18)[:-1]]; poly_(d,pts,'mist',3)
        o=over(o,warp(C_,[bob,A],t)); return over(over(o,d),warp(hand,[bob,Rot([(0,0),(700,0),(700,800),(0,800)],1,(385,372),lambda t:0,R.sh)],t))
    return f
def frames(n):
    f,N=ALL[n]; f=f(); return [np.clip(edge(f(i/N)),0,255) for i in range(N)]
def straight(o): a=o[...,3:]; return np.uint8(np.clip(np.dstack([o[...,:3]/np.maximum(a,1)*255,a]),0,255))
def sheet(n,F,ids,H=330,bg=(0x88,0xb7,0xe1)):
    r=[]
    for i in ids: o=F[i%len(F)]; r.append(cv2.resize(np.uint8(np.clip(o[...,:3]+np.array(bg)*(1-o[...,3:]/255),0,255)),None,fx=H/o.shape[0],fy=H/o.shape[0],interpolation=cv2.INTER_AREA))
    return np.hstack(r)
if __name__=='__main__':
    out=sys.argv[1]; R=[]
    for n in sys.argv[2:]:
        F=frames(n); N=len(F); s=sheet(n,F,[0,N//6,N//3,N//2,N*2//3,N*5//6]); R.append(s)
    w=max(r.shape[1] for r in R); cv2.imwrite(out,cv2.cvtColor(np.vstack([cv2.copyMakeBorder(r,0,0,0,w-r.shape[1],cv2.BORDER_CONSTANT) for r in R]),cv2.COLOR_RGB2BGR))
