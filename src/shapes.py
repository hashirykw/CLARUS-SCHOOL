"""Hand-cut shapes for V3: torn photo edges, section edges, stickers, the hill. All drawn from noise, nothing traced."""
import math, random
def noise(r, n, amp):
    a=[r.uniform(-1,1) for _ in range(n)]
    return lambda t:(lambda i,f:amp*(a[i%n]*(1-f*f*(3-2*f))+a[(i+1)%n]*f*f*(3-2*f)))(int(t*n),t*n-int(t*n))
def pts(p,close=True):  # smooth path through points
    s=f'M{p[0][0]:.1f} {p[0][1]:.1f}'; n=len(p); rng=range(n if close else n-1)
    for i in rng:
        a,b,c,d=(p[(i-1)%n] if close or i else p[i]),p[i],p[(i+1)%n],(p[(i+2)%n] if close or i+2<n else p[(i+1)%n])
        s+=f'C{b[0]+(c[0]-a[0])/6:.1f} {b[1]+(c[1]-a[1])/6:.1f} {c[0]-(d[0]-b[0])/6:.1f} {c[1]-(d[1]-b[1])/6:.1f} {c[0]:.1f} {c[1]:.1f}'
    return s+('Z' if close else '')
def torn(seed,skew=2.2,amp=5):
    """torn rectangle in a 1000x700 box; long sides ragged, short sides nearly clean, a little skewed"""
    r=random.Random(seed); W,H=1000,700; q=[(r.uniform(6,22),r.uniform(8,26)),(W-r.uniform(6,22),r.uniform(8,26)),(W-r.uniform(6,22),H-r.uniform(8,26)),(r.uniform(6,22),H-r.uniform(8,26))]
    p=[]
    for s,(a,b) in enumerate(zip(q,q[1:]+q[:1])):
        rag=s%2==0; n=26 if rag else 9; big=noise(r,5,amp*1.2 if rag else 3); sm=noise(r,24,amp if rag else 1.6)
        for i in range(n):
            t=i/n; e=big(t)+sm(t)*min(1,6*t,6*(1-t)); x=a[0]+(b[0]-a[0])*t; y=a[1]+(b[1]-a[1])*t; p.append((x,y+e) if rag else (x+e,y))
    return pts(p)
def edge(seed,H=60,big=11,small=3.2):
    r=random.Random(seed); b=noise(r,6,big); s=noise(r,40,small); p=[(1440*i/70,H*.45+b(i/70)+s(i/70)) for i in range(71)]
    return pts(p,False)+f'V{H+4}H0Z'
def splat(seed,n=13,spread=.17):
    r=random.Random(seed); p=[]
    for i in range(n*2):
        a=math.tau*i/(n*2); R=1-(r.uniform(.6,1)*spread if i%2 else r.uniform(0,.05)); p.append((100+92*R*math.cos(a),100+92*R*math.sin(a)))
    return pts(p)
def patch(seed):  # menu sticker: straight on two sides, ragged on the other two
    r=random.Random(seed); p=[(200,-10)]
    for i in range(9): p.append((186-i*4.4-(7 if i%2 else 0)+r.uniform(-2,2) if False else 30-(12 if i%2 else 0)+r.uniform(-4,4),-4+i*11))
    for i in range(1,15): p.append((30+i*12.4,98-(11 if i%2 else 0)+r.uniform(-4,4)))
    return pts(p,False)+'V-10Z'
def side(seed): # wobbly left edge of the menu paper
    r=random.Random(seed); b=noise(r,5,7); s=noise(r,30,2.4); p=[(16+b(i/40)+s(i/40),1000*i/40) for i in range(41)]
    return pts(p,False)+'H400V0Z'
def hill_y(t): return 210-165*math.sin(math.pi*(.02+.96*t))**.8
def hill(seed):
    r=random.Random(seed); s=noise(r,34,3); b=noise(r,7,4); p=[(1440*i/80,hill_y(i/80)+s(i/80)+b(i/80)) for i in range(81)]
    return pts(p,False)+'V240H0Z'
def box(seed): # pencil box for form fields, two passes that don't quite meet
    out=[]
    for k in range(2):
        r=random.Random(seed*7+k); f=lambda v:v+r.uniform(-1.6,1.6); W,H=600,60; p=[(f(3),f(4))]
        for x in(150,300,450): p.append((x,f(3)))
        p+= [(f(597),f(3)),(f(597),f(30)),(f(597),f(57))]
        for x in(450,300,150): p.append((x,f(57)))
        p+= [(f(3),f(57)),(f(3),f(30)),(f(3)+r.uniform(-2,2),f(2)-2)]
        d=f'M{p[0][0]:.1f} {p[0][1]:.1f}'
        for a,b in zip(p,p[1:]): d+=f'Q{(a[0]+b[0])/2+r.uniform(-1,1):.1f} {(a[1]+b[1])/2+r.uniform(-1,1):.1f} {b[0]:.1f} {b[1]:.1f}'
        out.append(d)
    return out
def wob(seed,W=400,amp=2.6): # underline, drawn twice as long as needed so it can slide and wiggle
    r=random.Random(seed); a=noise(r,9,amp); s=noise(r,24,amp*.35); n=40; f=lambda t:7+a(t)+s(t)
    p=[(W*i/n,f((i%n)/n)) for i in range(2*n+1)]; p=[(x*1.0,y) for x,y in p]; return pts([(x,y) for x,y in p],False)
