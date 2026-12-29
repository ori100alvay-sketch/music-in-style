from PIL import Image, ImageDraw, ImageFilter
import math,sys
S=4096; k=S/512
def P(x,y): return ((x-296)*1.15*k+S/2,(y-232)*1.15*k+S/2)
# background: dark radial
bg=Image.new('RGB',(S,S),(9,9,11)); d=ImageDraw.Draw(bg)
for i in range(60,0,-1):
    t=i/60; c=tuple(int(9+(27-9)*(1-t)) for _ in range(3))
    r=S*0.85*t; d.ellipse((S/2-r,S*0.38-r,S/2+r,S*0.38+r),fill=(c[0],c[1],c[2]+int(5*(1-t))))
mask=Image.new('L',(S,S),0); m=ImageDraw.Draw(mask)
def head(cx,cy):
    pts=[]
    for a in range(0,360,2):
        r=math.radians(a); x=58*math.cos(r); y=42*math.sin(r); rot=math.radians(-22)
        pts.append(P(cx+x*math.cos(rot)-y*math.sin(rot), cy+x*math.sin(rot)+y*math.cos(rot)))
    m.polygon(pts,fill=255)
head(240,330); head(356,298)
m.polygon([P(256,150),P(292,150),P(292,326),P(256,326)],fill=255)
m.polygon([P(372,118),P(408,118),P(408,294),P(372,294)],fill=255)
m.polygon([P(256,140),P(408,108),P(408,160),P(256,192)],fill=255)
# gold gradient
gold=Image.new('RGB',(S,S)); g=ImageDraw.Draw(gold)
for y in range(0,S,8):
    t=y/S; c=(int(246-(246-200)*t),int(217-(217-146)*t),int(141-(141-46)*t)); g.rectangle((0,y,S,y+8),fill=c)
glow=mask.filter(ImageFilter.GaussianBlur(S/60)).point(lambda v:int(v*.35))
bg.paste(Image.new('RGB',(S,S),(226,176,72)),(0,0),glow)
bg.paste(gold,(0,0),mask)
out=bg.resize((1024,1024),Image.LANCZOS); out.save(sys.argv[1])
