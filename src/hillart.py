"""The walk to school: one long strip of hills, 3600 x 300, with a path the boy really follows."""
import math, random
N,M,S,A,W,D='#192559','#88B7E1','#A0BCA5','#EBA546','#FFFDF9','#BEA68E'
def base(x): return 168-34*math.sin(x/330+.2)-17*math.sin(x/151+1.1)
def gy(x):
    k=min(1,max(0,(x-2900)/260)); k=k*k*(3-2*k); return base(x)*(1-k)+128*k
HILLY=','.join(f'{gy(x):.0f}' for x in range(0,3601,30))
def build():
    r=random.Random(5); top=' '.join(f'{x} {gy(x):.1f}' for x in range(0,3601,20)); o=[]
    st=lambda d,f='none',w=4,c=N:f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
    far=' '.join(f'{x} {gy(x*.8+700)-52+14*math.sin(x/90):.1f}' for x in range(0,3601,30)); o.append(f'<path d="M0 300L{far} 3600 300Z" fill="{S}" opacity=".45"/>')
    def tree(x,h=92,kind=0):
        y=gy(x)+4; o.append(st(f'M{x} {y}V{y-h*.62:.0f}M{x} {y-h*.3:.0f}l{h*.13:.0f} {-h*.13:.0f}',w=6))
        if kind==0: o.append(st(f'M{x} {y-h:.0f}c{h*.34:.0f} 0 {h*.44:.0f} {h*.3:.0f} {h*.3:.0f} {h*.46:.0f}-{h*.12:.0f} {h*.14:.0f}-{h*.48:.0f} {h*.14:.0f}-{h*.6:.0f} 0c-{h*.14:.0f}-{h*.16:.0f}-{h*.04:.0f}-{h*.46:.0f} {h*.3:.0f}-{h*.46:.0f}Z','#8FB096')); o.append(st(f'M{x-h*.12:.0f} {y-h*.78:.0f}c{h*.04:.0f}-{h*.07:.0f} {h*.08:.0f}-{h*.09:.0f} {h*.14:.0f}-{h*.1:.0f}',w=3.4,c=W))
        else: o.append(st(f'M{x} {y-h:.0f}l{h*.27:.0f} {h*.7:.0f}h-{h*.54:.0f}Z','#8FB096'))
    for x,h,k in((120,96,0),(430,80,1),(485,104,1),(980,98,0),(1430,88,1),(1870,102,0),(1950,74,0),(2380,96,1),(2440,78,1),(2790,92,0),(3420,100,0),(3510,82,1)): tree(x,h,k)
    # fence
    for a,b in((620,860),(2080,2290)):
        xs=list(range(a,b+1,40)); o.append(st('M'+' L'.join(f'{x-14 if x==a else x+14 if x==xs[-1] else x} {gy(x)-26:.1f}' for x in xs),w=5,c=N)); 
        for x in xs: y=gy(x)+5; o.append(st(f'M{x-7} {y:.0f}V{y-42:.0f}l7-8 7 8V{y:.0f}Z',W,3.6))
    # signpost
    y=gy(1210)+4; o.append(st(f'M1210 {y:.0f}v-86',w=6)); o.append(st(f'M1172 {y-84:.0f}h70l16 16-16 16h-70Z',A)); o.append(f'<path d="M1192 {y-68:.0f}h36m-11-8 11 8-11 8" fill="none" stroke="{N}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
    # school
    X,Y=3130,gy(3130)+6
    o.append(f'<g transform="translate({X-130} {Y-172:.0f}) scale(1.7 1.72)" >'+''.join([st('M4 100V52h40v48ZM108 100V52h40v48Z',W,2.6),st('M42 100V38l34-26 34 26v62Z',M,2.6),st('M34 44 76 11l42 33',w=4.4),st('M65 100V78c1-15 21-15 22 0v22Z',A,2.6),st('M76 100V68',w=2),st('M12 62h9v12h-9ZM29 62h9v12h-9ZM114 62h9v12h-9ZM131 62h9v12h-9ZM51 56h10v13H51ZM91 56h10v13H91Z','#2F468C',2.2),st('M76 28c1.200 8.400 4.400 11.800 13 13-8.600 1.200-11.800 4.600-13 13-1.200-8.400-4.400-11.800-13-13 8.600-1.200 11.800-4.600 13-13Z',A,2.2),st('M76 11V-4',w=2.6),st('M76-4h16l-5 5 5 5H76Z',A,2.2)])+'</g>')
    # ground: grass, then a trodden path right under his feet, then the ink line
    o.append(f'<path d="M0 300L{top} 3600 300Z" fill="{S}"/>'); o.append(f'<path d="M-10 {gy(0)+11:.0f}L'+' '.join(f'{x} {gy(x)+11:.1f}' for x in range(0,3621,20))+f'" fill="none" stroke="#E9D3AE" stroke-width="20"/>'); o.append(st('M-10 '+f'{gy(0):.0f}L{top}',w=4.6)); o.append(st('M-10 '+f'{gy(0)+22:.0f}L'+' '.join(f'{x} {gy(x)+22:.1f}' for x in range(0,3621,20)),w=3))
    for _ in range(70): x=r.uniform(0,3600); o.append(f'<ellipse cx="{x:.0f}" cy="{gy(x)+r.uniform(7,16):.0f}" rx="{r.uniform(2,4.5):.1f}" ry="{r.uniform(1.4,2.2):.1f}" fill="{D}"/>')
    for _ in range(80): x=r.uniform(0,3600); y=gy(x)+r.uniform(38,100); o.append(st(f'M{x:.0f} {y:.0f}l-5-12M{x:.0f} {y:.0f}l1-16M{x:.0f} {y:.0f}l7-11',w=3,c='#6F9478'))
    for x in(230,560,905,1100,1330,1620,1740,2020,2330,2620,2720,2920,3330):
        y=gy(x)+r.uniform(40,64); c=r.choice((A,W,M)); o.append(st(f'M{x} {y+26:.0f}v-22',w=3.6)); o.append(''.join(f'<circle cx="{x+7.500*math.cos(k*1.2566):.1f}" cy="{y+7.500*math.sin(k*1.2566):.1f}" r="5.400" fill="{c}" stroke="{N}" stroke-width="2.400"/>' for k in range(5))+f'<circle cx="{x}" cy="{y:.1f}" r="4" fill="{A if c!=A else W}" stroke="{N}" stroke-width="2.200"/>')
    return '<svg class="hill" viewBox="0 0 3600 300" aria-hidden="true">'+''.join(o)+'</svg>'
HILL2=build()
