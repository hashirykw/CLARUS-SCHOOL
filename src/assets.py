# makes the V3 photo crops and the crayon-grain tiles
import cv2, numpy as np
from PIL import Image
D='/home/claude/refs-day1/'; A='assets/v2/pg/'; out='assets/v3/photo/'
def save(im,name,w=1200,q=80):
    im=im.convert('RGB')
    for s,W in(('',w),('-m',640)):
        r=min(1,W/im.width); im.resize((round(im.width*r),round(im.height*r)),Image.LANCZOS).save(f'{out}{name}{s}.webp',quality=q,method=6)
    print(name,im.size)
def crop(f,box=None):
    im=Image.open(f); W,H=im.size
    return im if not box else im.crop([round(box[0]*W),round(box[1]*H),round(box[2]*W),round(box[3]*H)])
save(crop(D+'slide1-photo.png',(0,.24,1,.97)),'drawing-together',1122)
save(crop(D+'slide2-photo.png',(0,.18,1,.95)),'family-drawing',1122)
save(crop(D+'slide3-photo.png',(0,.3,1,.98)),'show-and-tell',1122)
save(crop(D+'slide4-photo.png',(0,.2,1,1)),'at-the-table',1122)
save(crop(D+'1-classroom.jpg'),'reading-circle',1500)
save(crop(A+'adm-blocks.webp'),'blocks'); save(crop(A+'adm-puzzle.webp'),'puzzle'); save(crop(A+'adm-hero.webp',(.35,.05,1,1)),'magnifier')
save(crop(A+'adm-parents.webp'),'story'); save(crop(A+'adm-class.webp'),'classroom',900); save(crop(A+'adm-play.webp'),'play-room',900)
save(crop(A+'adm-g-books.webp'),'library-wall',900); save(crop(A+'adm-g-stage.webp'),'little-theatre',900); save(crop(A+'adm-g-circle.webp'),'story-corner',900)
# crayon grain: strokes at 38 degrees, tileable
rng=np.random.default_rng(3); N=512
n=rng.normal(size=(N,N)).astype(np.float32); big=np.tile(n,(3,3))
k=np.zeros((61,61),np.float32); cv2.line(k,(4,56),(56,4),1,1); k/=k.sum()
s=cv2.filter2D(big,-1,k)[N:2*N,N:2*N]; s=(s-s.mean())/s.std()
f=cv2.GaussianBlur(big,(0,0),.7)[N:2*N,N:2*N]; f/=f.std()
v=np.clip((s*.75+f*.55-.35)*.5,0,1)
for name,rgb,mx in(('grain-light',(255,250,240),34),('grain-dark',(25,37,89),26)):
    o=np.zeros((N,N,4),np.uint8); o[...,:3]=rgb; o[...,3]=np.uint8(v*mx); Image.fromarray(o).save(f'assets/v3/tex/{name}.webp',quality=55,alpha_quality=60,method=6)
