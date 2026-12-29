"""Share pictures for V3: python3 src/v3/og.py -> v3/og-art.html (temporary page, ?p=<name>), photographed at 1.5x and reduced to 1200x630.
Everything that must be read sits inside the middle 630px square, so square crops keep the message."""
import os, sys; sys.path.insert(0, os.path.dirname(__file__))
from build import *; from pages3 import LET
def K(n,w,x,b,flip=0): return f'<div class="k" style="left:{x}px;bottom:{b}px;width:{w}px{";scale:-1 1" if flip else ""}">{re.sub("<source[^>]*>","",kid(n)).replace(" loading=","  data-l=")}</div>'
def P(n,w,x,y,r,t,ar=''): return f'<div class="p" style="left:{x}px;top:{y}px;width:{w}px">{ph(n,"",t,r,ar=ar,eager=True)}<i class="tape t{t%3}"></i></div>'
def D(n,x,y,w=64,r=0): return f'<div class="dc" style="left:{x}px;top:{y}px;width:{w}px;rotate:{r}deg">{icon(n)}</div>'
def lay(c,x,y,w,r=0): return f'<img class="lay" src="/assets/v3/pad/lay-{c}.webp" style="left:{x}px;top:{y}px;width:{w}px;rotate:{r}deg">'
TAB=f'<div class="tab"><svg viewBox="0 0 300 190" preserveAspectRatio="none"><path d="M6 -10 292 -10 296 60 291 120 297 176 270 181 236 175 204 182 168 177 130 183 96 176 60 182 28 176 4 180 9 118 3 60Z"/></svg><img src="/assets/v2/brand/logo.svg?v=9"></div>'
def band(t,c,s): return f'<div class="bd bg-{c}">{edge_(s,"c-"+c)}<b>{t}</b></div>'
def card(id,bg,inner,cls=''): return f'<section class="og bg-{bg} {cls}" id="{id}">{inner}</section>'
let=''.join(f'<text x="{x}" y="304" style="fill:var(--{c});transform-origin:{x}px 250px;rotate:{r}deg">{l}</text>' for l,x,c,r in LET)
home=card('home','navy',f'<div class="hm"><img src="/assets/v2/brand/mark-dark.svg?v=9"><svg viewBox="0 0 1200 470"><g filter="url(#cut)"><text class="the" x="611" y="62">THE</text><g class="big">{let}</g><text class="sch" x="606" y="448">SCHOOL</text></g></svg></div>'+K('wave',236,34,46)+K('reach',242,930,46)+band('Admissions open 1 January 2027','amber',61))
school=card('our-school','mist',TAB+'<h1 class="cut">Our<br>school</h1>'+K('look',300,20,70)+K('build',292,896,74)+D('star',318,60,58,-10)+D('sun',846,52,66,8)+band('Every child has a spark','navy',52))
cr=''.join(f'<div class="cy" style="left:{373+i*94}px;top:{y}px"><img src="/assets/v3/pad/crayon-{c}.webp"></div>' for i,((n,s,c,*_),y) in enumerate(zip(CLS,(352,330,308,330,352))))
classes_=card('classes','blue',TAB+'<h1 class="cut one">Our classes</h1>'+cr+K('read',340,-6,86)+K('fly',290,900,92)+'<div class="bx"></div>'+band('Pre-Nursery to Grade 2','amber',61),'cl')
life_=card('life','sage',TAB+'<h1 class="cut">Life at<br>Clarus</h1>'+K('paint',306,10,70)+K('fly',312,884,96)+D('palette',330,52,62,-12)+D('ball',838,50,62,10)+band('Lessons, play and big days','navy',52))
gal=card('gallery','ivory',P('drawing-together',300,-22,40,-5,1,'1/1.02')+P('show-and-tell',300,924,34,4,2,'1.1')+P('magnifier',290,934,308,-5,3,'1.1')+P('blocks',300,-34,352,4,4,'1.2')+TAB+'<h1 class="cut md">Our<br>scrapbook</h1>'+band('Drawing, building, exploring','amber',61))
adm=card('admissions','amber',lay('mist',905,-20,330)+lay('sage',-40,-30,300,20)+f'<div class="pd">{RINGS}<img src="/assets/v2/brand/logo.svg?v=9"><h1 class="cut">Come and<br>join us</h1><i></i><p>Admissions open</p><p><b>1 January 2027</b></p></div>'+K('draw',330,-8,20)+K('reach',226,952,-14))
find=card('find-us','mist-l',TAB+'<h1 class="cut one" style="font-size:128px;top:190px">Find us</h1><div class="hl"><img src="/assets/v3/hill.svg?v=5"></div><div class="wk"></div>'+D('sun',96,64,116,0)+D('star',1010,96,70,8)+band('Sector 11-B, North Karachi','navy',52))
CSS='''*{animation:none!important;transition:none!important}html,body{margin:0;overflow:hidden;background:#000}
.og{display:none;position:relative;width:1200px;height:630px;overflow:hidden;zoom:var(--z,1);font-family:var(--font);color:var(--navy);background-size:512px}.og.on{display:block}
.bg-mist,.bg-sage,.bg-amber,.bg-ivory,.bg-mist-l{color:var(--navy)}.bg-navy,.bg-blue{color:var(--paper)}
.k,.p,.dc,.lay,.cy,.tab,.bd,.hm,.pd,.og h1,.sb,.hl,.bx,.wk{position:absolute}.k{z-index:4}.k .kid{--kw:100%;width:100%}.dc .ico{width:100%;height:auto}
.tab{left:455px;top:0;width:290px;height:176px;z-index:3}.tab svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 4px 0 rgb(17 27 69/.18))}.tab path{fill:var(--paper)}.tab img{position:absolute;left:36px;top:19px;width:218px;height:auto}
.og h1{left:285px;width:630px;top:202px;margin:0;z-index:3;text-align:center;font-size:140px;line-height:.92;letter-spacing:.005em;text-transform:uppercase;overflow-wrap:normal;white-space:nowrap}.og h1.one{top:200px;font-size:96px}.og h1.md{font-size:101px;top:206px;line-height:1}
.bd{left:0;right:0;bottom:0;height:104px;z-index:5;display:grid;place-items:center}.bd .edge{height:34px}.bd b{font-size:40px;line-height:1;letter-spacing:.005em;translate:0 -4px;white-space:nowrap}
.hm{left:285px;top:26px;width:630px;display:grid;justify-items:center;z-index:5}.hm img{width:156px;height:auto;margin-bottom:4px}.hm svg{width:624px;height:auto;overflow:visible}.hm text{font-family:var(--font);font-weight:700;text-anchor:middle;fill:var(--paper)}.hm .big text{font-size:322px}
.cy{width:78px;height:300px;overflow:hidden;z-index:2}.cy img{width:100%;height:auto;display:block}.cy b{position:absolute;left:50%;top:128px;writing-mode:vertical-rl;translate:-50% 0;font-size:23px;letter-spacing:.03em;text-transform:uppercase;color:var(--navy);white-space:nowrap;line-height:1}
.p .tape{left:50%}.og .ph{margin:0}.ph-l{display:none}.ph-c,.ph-e{filter:none}.p{filter:drop-shadow(0 6px 10px rgb(25 37 89/.22))}
.pd{left:300px;top:44px;width:600px;height:640px;background:#FCF9F2 url(/assets/v3/pad/paper.webp);background-size:384px;box-shadow:0 26px 50px -12px rgb(25 37 89/.5);z-index:3;text-align:center}.pd .rings{top:-26px;height:92px}.pd img{position:relative;z-index:3;width:196px;height:auto;margin:58px auto 0;display:block}.pd h1{position:static;width:auto;font-size:112px;line-height:.95;margin-top:12px}.pd p{margin:0;font-size:38px;line-height:1.12;font-weight:600}.pd p b{font-size:58px;font-weight:700;color:var(--blue)}.pd i{display:block;width:260px;height:8px;margin:16px auto 14px;background:var(--amber);border-radius:9px;filter:url(#crayon)}
.hl{left:0;right:0;bottom:0;height:300px;z-index:2}.hl img{position:absolute;right:-190px;bottom:0;width:3600px;height:360px;max-width:none}vercel-live-feedback{display:none!important}.wk{left:150px;bottom:150px;width:WKWpx;height:250px;background:url(/assets/v3/kids/walker.webp) 0 0/WKSpx 250px no-repeat;z-index:4}
.sb{left:285px;width:630px;top:304px;margin:0;text-align:center;font-size:42px;font-weight:700;z-index:3}
'''
w_=KID['walker']['w']/KID['walker']['h']*250; CSS=CSS.replace('WKW',f'{w_:.2f}').replace('WKS',f'{w_*16:.2f}')+'.kid::after{display:none}'
JS="const q=new URLSearchParams(location.search);document.getElementById(q.get('p')||'home').classList.add('on');document.documentElement.style.setProperty('--z',q.get('z')||1)"
open('v3/og-art.html','w').write(head('Share pictures','Working page','/').replace(" media=\"print\" onload=\"this.media='all'\"",'')+f'<style>{CSS}</style><body>{FILTERS}{home}{school}{classes_}{life_}{gal}{adm}{find}<script>{JS}</script></body></html>')
