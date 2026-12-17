import sys
from PIL import Image, ImageDraw
f,x0,y0,x1,y1,out=sys.argv[1],*map(int,sys.argv[2:6]),sys.argv[6]
step=int(sys.argv[7]) if len(sys.argv)>7 else 20
im=Image.open(f).convert('RGB').crop((x0,y0,x1,y1))
s=max(1,1000//(x1-x0)); im=im.resize(((x1-x0)*s,(y1-y0)*s),Image.LANCZOS)
d=ImageDraw.Draw(im)
for x in range((x0//step+1)*step,x1,step):
    X=(x-x0)*s; d.line([(X,0),(X,im.height)],fill=(255,0,0) if x%(step*5)==0 else (0,160,255),width=1); 
    if x%(step*5)==0: d.text((X+2,2),str(x),fill=(255,0,0))
for y in range((y0//step+1)*step,y1,step):
    Y=(y-y0)*s; d.line([(0,Y),(im.width,Y)],fill=(255,0,0) if y%(step*5)==0 else (0,160,255),width=1)
    if y%(step*5)==0: d.text((2,Y+2),str(y),fill=(255,0,0))
im.save(out)
