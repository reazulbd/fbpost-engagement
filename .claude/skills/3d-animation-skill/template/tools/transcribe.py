"""python3 tools/transcribe.py voice.mp3 [language, default bn]
Writes voice48.wav (for the mix) and words.json: {"duration", "pauses": [[from, to]], "words": [[word, start, end]]}.
The voice is cut at its pauses and each piece is read on its own: Whisper skips whole sentences when it gets one long
file with music-like energy, and that shows up as titles that never appear."""
import sys,json,wave,platform,numpy as np
from ff import run
src=sys.argv[1];lang=sys.argv[2] if len(sys.argv)>2 else 'bn'
run(['-v','error','-y','-i',src,'-ar','48000','-ac','2','-c:a','pcm_s16le','voice48.wav']);run(['-v','error','-y','-i',src,'-ar','16000','-ac','1','-c:a','pcm_s16le','voice16.wav'])
w=wave.open('voice16.wav');a=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float32)/32768;D=len(a)/16000
e=np.array([np.sqrt((a[i:i+160]**2).mean()) for i in range(0,len(a)-160,160)]);q=e<max(.004,.06*np.percentile(e,95));P=[];s=None
for i,v in enumerate(list(q)+[False]):
    if v and s is None:s=i
    if not v and s is not None:
        if i-s>=12:P.append([round(s/100,2),round(i/100,2)])
        s=None
cuts=[0.]
for x,y in P:
    m=(x+y)/2
    if m-cuts[-1]>=2.5 and D-m>1 and (y-x>.25 or m-cuts[-1]>6):cuts.append(m)
cuts.append(D);out=[]
try:
    import mlx_whisper
    def read(c): return [(w['word'],w['start'],w['end']) for g in mlx_whisper.transcribe(c,path_or_hf_repo='mlx-community/whisper-large-v3-mlx',language=lang,word_timestamps=True,condition_on_previous_text=False)['segments'] for w in g['words']]
except ImportError:
    try: from faster_whisper import WhisperModel
    except ImportError: sys.exit('Install a speech reader first: '+('pip install mlx-whisper' if platform.machine()=='arm64' and sys.platform=='darwin' else 'pip install faster-whisper'))
    W=WhisperModel('large-v3',compute_type='auto')
    def read(c): return [(w.word,w.start,w.end) for g in W.transcribe(c,language=lang,word_timestamps=True,condition_on_previous_text=False)[0] for w in g.words]
for x,y in zip(cuts,cuts[1:]):
    r=[[w.strip(),round(s+x,2),round(e+x,2)] for w,s,e in read(a[int(x*16000):int(y*16000)])];out+=r;print(f'[{x:.2f}-{y:.2f}]',' '.join(f'{w}@{s}' for w,s,_ in r) or '(nothing heard: listen to this part)')
json.dump({'duration':round(D,2),'pauses':P,'words':out},open('words.json','w'),ensure_ascii=False,indent=0)
print('duration',round(D,2),'pauses',P)
