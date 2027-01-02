"""python3 tools/mouth.py voice.mp3  ->  src/mouth.json: how open and how wide the mouth is, 60 times a second.
Loudness opens the mouth; bright sounds (ee, s) pull it wide, dark ones (o, u) make it round."""
import sys,json,wave,tempfile,os,numpy as np
from scipy.ndimage import gaussian_filter1d as g
from ff import run
with tempfile.TemporaryDirectory() as t:
    f=os.path.join(t,'v.wav');run(['-v','error','-y','-i',sys.argv[1],'-ar','16000','-ac','1','-c:a','pcm_s16le',f]);w=wave.open(f);a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
F=60;n=int(len(a)/16000*F);a=np.pad(a,512);W=np.hanning(1024);fr=np.fft.rfftfreq(1024,1/16000);voice=(fr>90)&(fr<5000);E=[];C=[]
for i in range(n):
    c=int(i*16000/F)+512;s=np.abs(np.fft.rfft(a[c-512:c+512]*W))*voice;E.append(np.sqrt((s**2).sum()));C.append((s*fr).sum()/(s.sum()+1e-9))
E=np.array(E);C=np.array(C);top=np.percentile(E,95)+1e-9;o=np.clip((E/top-.06)/.8,0,1)**.7;loud=E>.12*top;mid,sp=(np.median(C[loud]),np.std(C[loud])+1e-9) if loud.any() else (0,1)
o=np.clip(g(o,1.3),0,1);wd=np.clip(g(np.where(loud,(C-mid)/(1.6*sp),0),2.2),-1,1);json.dump({'fps':F,'open':[round(float(x),3) for x in o],'wide':[round(float(x),3) for x in wd]},open('src/mouth.json','w'));print(f'{n/F:.2f} s, mouth moving {100*(o>.1).mean():.0f}% of the time')
