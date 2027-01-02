"""Contact sheets from a folder of stills named by hundredths of a second."""
import sys,glob,os
from PIL import Image,ImageDraw
d=sys.argv[1];fs=sorted(glob.glob(d+'/*.jpeg'));w,h=Image.open(fs[0]).size;W=480;H=W*h//w
for o in glob.glob('sheet_*.jpg'):os.remove(o)
for q in range(0,len(fs),12):
    g=fs[q:q+12];S=Image.new('RGB',(W*4,H*((len(g)+3)//4)))
    for i,f in enumerate(g):
        im=Image.open(f).resize((W,H),1);ImageDraw.Draw(im).text((4,4),'%.2f'%(int(os.path.basename(f)[:-5])/100),fill='red');S.paste(im,((i%4)*W,(i//4)*H))
    S.save(f'sheet_{q//12:02d}.jpg',quality=88);print(f'sheet_{q//12:02d}.jpg')
