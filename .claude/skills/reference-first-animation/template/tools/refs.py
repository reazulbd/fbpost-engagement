"""Look at the references properly.
python3 tools/refs.py photo.jpg                      size and main colours
python3 tools/refs.py photo.jpg 120,300 410,220      exact colour at these pixels (median of a 9x9 patch)
python3 tools/refs.py clip.mp4 [frames, default 16]  evenly spaced frames -> refs_clip.jpg, to read poses, timing and camera"""
import sys,os,json,glob,tempfile,numpy as np
from PIL import Image,ImageDraw,ImageOps
from ff import run
f=sys.argv[1];rest=sys.argv[2:];hx=lambda c:'#%02x%02x%02x'%tuple(int(round(v)) for v in c)
if f.lower().endswith(('.mp4','.mov','.webm','.mkv','.avi','.gif')):
    n=int(rest[0]) if rest else 16;i=json.loads(run(['-v','error','-show_format','-show_streams','-of','json',f],'ffprobe'));v=next(s for s in i['streams'] if s['codec_type']=='video');d=float(i['format']['duration']);print(f"{v['width']}x{v['height']}, {v['avg_frame_rate']} fps, {d:.2f} s")
    with tempfile.TemporaryDirectory() as t:
        ims=[]
        for k in range(n):
            s=d*(k+.5)/n;o=f'{t}/{k}.jpg';run(['-v','error','-ss',f'{s:.3f}','-i',f,'-frames:v','1','-vf','scale=360:-2',o])
            if os.path.exists(o):im=Image.open(o).convert('RGB');ImageDraw.Draw(im).text((6,6),f'{s:.2f} s',fill='red');ims.append(im)
        w,h=ims[0].size;c=4;S=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)));[S.paste(m,((k%c)*w,(k//c)*h)) for k,m in enumerate(ims)];S.save('refs_clip.jpg',quality=90);print('refs_clip.jpg')
    sys.exit()
im=ImageOps.exif_transpose(Image.open(f)).convert('RGB');a=np.asarray(im,float);print(f'{im.width}x{im.height}')
if rest:
    for p in rest:
        x,y=map(int,p.split(','));q=a[max(0,y-4):y+5,max(0,x-4):x+5].reshape(-1,3)
        if not len(q):sys.exit(f'{p} is outside the picture')
        print(p,hx(np.median(q,0)))
else:
    q=im.copy();q.thumbnail((300,300));q=q.quantize(10,kmeans=3);pal=np.array(q.getpalette()[:30]).reshape(-1,3);n=np.bincount(np.asarray(q).ravel(),minlength=10)
    for k in np.argsort(-n):
        if n[k]:print(hx(pal[k]),f'{100*n[k]/n.sum():.0f}%')
