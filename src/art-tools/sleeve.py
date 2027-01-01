from PIL import Image, ImageDraw, ImageFilter
import numpy as np
C=dict(amber='#EBA546',mist='#88B7E1',sage='#A0BCA5',sand='#BEA68E',ivory='#F4EBE2',navy='#2C4186')
rng=np.random.default_rng(1)
def wavy(d,y,w,W,col,amp=5,per=7):
    pts=[(x,y+amp*np.sin(x/W*2*np.pi*per)) for x in range(0,W+1,4)]; d.polygon(pts+[(x,yy+w) for x,yy in pts[::-1]],fill=col)
for n,c in C.items():
    W,H=1024,2600; base=np.array([int(c[i:i+2],16) for i in(1,3,5)]); im=Image.new('RGB',(W,H),tuple(int(v) for v in base)); d=ImageDraw.Draw(im); ink='#192559' if n!='navy' else '#F4EBE2'
    for y in(110,H-190): wavy(d,y,62,W,ink); 
    for y in(210,H-240): wavy(d,y,13,W,ink)
    a=np.array(im).astype(float); a*=1+rng.normal(0,.012,(H,W,1)); Image.fromarray(np.uint8(np.clip(a,0,255))).save(f'sl-{n}.png')
W,H=1800,900; im=Image.new('RGB',(W,H),'#EBA546'); d=ImageDraw.Draw(im); d.rounded_rectangle((60,60,W-60,H-60),40,outline='#192559',width=12); im.save('box.png')
