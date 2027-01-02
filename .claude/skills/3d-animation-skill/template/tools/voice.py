"""Speaks the story with ElevenLabs. Each character keeps one voice for ever (voices.json).
python3 tools/voice.py list [word]              voices in the account; word = search in name and labels
python3 tools/voice.py try <id> <voice_id> "text"   one sample -> voice/try_<id>_<voice>.mp3, to listen to before choosing
python3 tools/voice.py set <id> <voice_id> "words"  keep this voice; "words" = what the person said when choosing it
python3 tools/voice.py change <id> <voice_id> "words"  replace a voice that is already kept; only when the person asked for it
python3 tools/voice.py make lines.json          every line -> voice/, joined to voice.mp3, times in voice.json
lines.json: [{"who": "nuri", "say": "...", "at": 1.5}, {"who": "bhoba", "say": "...", "gap": 0.4}]   at = second in the film, or gap = pause after the line before
Add pitch=3 to try or set for a child's voice: 3 half tones higher, same speed, no extra credits. Between -4 and 6 sounds natural.
"narrator" is the commentator who tells the story: not a character, no lip sync. Speaks with Moti's voice until the person chooses one with set narrator.
A line already spoken with the same words and voice is taken from voice/ and costs no credits.
The key is never in a file: it is a network secret for api.elevenlabs.io (header xi-api-key), or the variable ELEVENLABS_API_KEY."""
import sys,json,os,hashlib,urllib.request,urllib.error,wave,tempfile,datetime
import numpy as np
from ff import run
API='https://api.elevenlabs.io/v1/';VF='voices.json';R=44100
def call(path,body=None):
    q=urllib.request.Request(API+path,json.dumps(body).encode() if body is not None else None,{'xi-api-key':os.environ.get('ELEVENLABS_API_KEY','set-by-the-proxy'),'content-type':'application/json'})
    try:return urllib.request.urlopen(q,timeout=90).read()
    except urllib.error.HTTPError as e:sys.exit(f'ElevenLabs answered {e.code}: {e.read().decode(errors="replace")[:400]}')
    except urllib.error.URLError as e:sys.exit(f'cannot reach ElevenLabs: {e.reason}')
def cast():return json.load(open('design.json',encoding='utf-8'))['cast']
def voices():return json.load(open(VF,encoding='utf-8')) if os.path.exists(VF) else {}
def known(i):
    if i!='narrator' and i not in cast():sys.exit(f'no character "{i}": '+', '.join(cast()))
def speak(text,v):
    """v: {voice, model, settings}. Returns the mp3 made for exactly these words"""
    os.makedirs('voice',exist_ok=True);b={'text':text,'model_id':v.get('model','eleven_v3')}
    if v.get('settings'):b['voice_settings']=v['settings']
    f='voice/'+hashlib.sha256(json.dumps([v['voice'],b],sort_keys=True).encode()).hexdigest()[:14]+'.mp3'
    if not os.path.exists(f):
        d=call(f"text-to-speech/{v['voice']}?output_format=mp3_44100_128",b);open(f+'.part','wb').write(d);os.replace(f+'.part',f);print('spoken, %d letters'%len(text))
    return f
PITCH=[float(x[6:]) for x in sys.argv if x.startswith('pitch=')];sys.argv=[x for x in sys.argv if not x.startswith('pitch=')]
def shift(p):k=2**(p/12);return ['-af',f'aresample={R},asetrate={int(R*k)},aresample={R},atempo={1/k:.5f}'] if p else []
def pcm(f,p=0):
    with tempfile.TemporaryDirectory() as t:
        o=os.path.join(t,'a.wav');run(['-v','error','-y','-i',f,*shift(p),'-ar',str(R),'-ac','1','-c:a','pcm_s16le',o]);w=wave.open(o);a=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768
    loud=np.where(np.abs(a)>.012)[0]
    if not len(loud):sys.exit(f+' is silent')
    a=a[max(0,loud[0]-int(.03*R)):loud[-1]+int(.12*R)].copy();return a*.11/(np.sqrt((a**2).mean())+1e-9)
if __name__=='__main__':
    c=sys.argv[1] if len(sys.argv)>1 else ''
    if c=='list':
        w=' '.join(sys.argv[2:]).lower()
        for v in json.loads(call('voices'))['voices']:
            l=v.get('labels') or {};s=f"{v['voice_id']}  {v['name']}  "+', '.join(str(x) for x in l.values() if x)
            if w in s.lower():print(s)
    elif c=='try' and len(sys.argv)>4:
        known(sys.argv[2]);f=speak(' '.join(sys.argv[4:]),{'voice':sys.argv[3]});p=PITCH[0] if PITCH else 0;o=f'voice/try_{sys.argv[2]}_{sys.argv[3][:8]}'+(f'_p{p:g}' if p else '')+'.mp3';run(['-v','error','-y','-i',f,*shift(p),'-b:a','128k',o]);print(o)
    elif c in('set','change') and len(sys.argv)>4:
        i=sys.argv[2];known(i);v=voices();old=v.get(i,{}).get('voice');new=[sys.argv[3],PITCH[0] if PITCH else 0]
        if c=='set' and old and [old,v[i].get('pitch',0)]!=new:sys.exit(f'{i} already has a locked voice, chosen with: "{v[i].get("said")}". Only when the person asked for another one: voice.py change ...')
        v[i]={**v.get(i,{}),'voice':sys.argv[3],'model':v.get(i,{}).get('model','eleven_v3'),'pitch':PITCH[0] if PITCH else 0,'said':' '.join(sys.argv[4:]),'when':datetime.date.today().isoformat()};json.dump(v,open(VF,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print(i,':',old or 'no voice','->',sys.argv[3])
    elif c=='make' and len(sys.argv)>2:
        L=json.load(open(sys.argv[2],encoding='utf-8'));v=voices()
        if 'moti' in v:v.setdefault('narrator',v['moti'])
        miss=sorted({l['who'] for l in L}-set(v))
        if miss:sys.exit('no voice chosen for: '+', '.join(miss))
        t=0.;P=[];T=[]
        for l in L:
            a=pcm(speak(l['say'],v[l['who']]),v[l['who']].get('pitch',0));s=float(l['at']) if 'at' in l else t+float(l.get('gap',.35))*(1 if T else 0)
            if T and s<t-.02:print(f"OVERLAP: {l['who']} starts at {s:.2f}, the line before ends at {t:.2f}")
            P.append((s,a));t=s+len(a)/R;T.append({'who':l['who'],'from':round(s,2),'to':round(t,2),'say':l['say']})
        m=np.zeros(int((max(s+len(a)/R for s,a in P)+.3)*R))
        for s,a in P:k=int(s*R);m[k:k+len(a)]+=a
        m*=min(1,.89/np.abs(m).max())
        with tempfile.TemporaryDirectory() as q:
            o=os.path.join(q,'v.wav');w=wave.open(o,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((m*32767).astype('<i2').tobytes());w.close();run(['-v','error','-y','-i',o,'-b:a','192k','voice.mp3'])
        json.dump(T,open('voice.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
        for x in T:print(f"{x['from']:6.2f} - {x['to']:6.2f}  {x['who']}: {x['say']}")
        if all(x['who']=='narrator' for x in T):print('voice.mp3 written. Only the commentator speaks: no speak in timeline.ts, no mouth.py')
        else:print("voice.mp3 written. In timeline.ts give each actor speak: [[from, to], ...], then run tools/mouth.py voice.mp3")
    else:print(__doc__)
