"""python3 tools/finish.py "My Ad.mp4"  ->  raw.mp4 + mix.wav at social loudness (-14 LUFS), then checks the result:
size, length, loudness, unexpected jumps between frames, frozen frames, and overview sheets check_0.jpg / check_1.jpg."""
import sys,json,re,glob,os,tempfile,numpy as np
from PIL import Image,ImageDraw
from ff import run
O=sys.argv[1];ln='loudnorm=I=-14:TP=-1.5:LRA=11'
x=run(['-hide_banner','-y','-i','mix.wav','-af',ln+':print_format=json','-f','wav',os.devnull]);d=json.loads(x[x.rindex('{'):x.rindex('}')+1])
run(['-v','error','-y','-i','raw.mp4','-i','mix.wav','-map','0:v','-map','1:a','-af',f"{ln}:linear=true:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}",'-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-shortest',O])
i=json.loads(run(['-v','error','-show_streams','-of','json',O],'ffprobe'));v,a=[next(s for s in i['streams'] if s['codec_type']==k) for k in('video','audio')]
n,m=map(int,v['r_frame_rate'].split('/'));fps=n/m;print(f"{v['width']}x{v['height']} {fps:g} fps, picture {float(v['duration']):.2f} s, sound {float(a['duration']):.2f} s, {os.path.getsize(O)/1e6:.0f} MB")
print(' '.join(re.findall(r'Input (?:Integrated|True Peak):\s+\S+ \S+',run(['-hide_banner','-y','-i',O,'-vn','-af','loudnorm=print_format=summary','-f','wav',os.devnull]))))
with tempfile.TemporaryDirectory() as t:
    w=240;h=round(w*v['height']/v['width']/2)*2;run(['-v','error','-i','raw.mp4','-vf',f'scale={w}:{h}','-q:v','4',t+'/%05d.jpg']);fs=sorted(glob.glob(t+'/*.jpg'));P=None;q=[]
    for f in fs:
        g=np.asarray(Image.open(f).convert('L').resize((w//2,h//2)),float);q.append(0 if P is None else abs(g-P).mean());P=g
    q=np.array(q);print('jumps at',[round(k/fps,2) for k in range(2,len(q)-1) if q[k]>5 and q[k]>2.5*max(q[k-1],q[k+1])],'(each should be one of your scene cuts); frozen frames:',int((q[1:]<.01).sum()))
    ts=np.linspace(.1,len(fs)/fps-.1,64)
    for k in range(2):
        s=Image.new('RGB',(8*w,4*h))
        for j,x in enumerate(ts[k*32:k*32+32]):
            im=Image.open(fs[min(len(fs)-1,int(x*fps))]);ImageDraw.Draw(im).text((4,4),f'{x:.2f}',fill='red');s.paste(im,((j%8)*w,(j//8)*h))
        s.save(f'check_{k}.jpg',quality=88)
print('look at check_0.jpg and check_1.jpg')
