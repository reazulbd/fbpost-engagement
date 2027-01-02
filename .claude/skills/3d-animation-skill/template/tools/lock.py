"""Keeps the approved design approved.
python3 tools/lock.py status             what is locked, and what differs from it now
python3 tools/lock.py approve "words"    lock the design as it is; "words" = what the person actually said when approving
python3 tools/lock.py master "words"     make the cast the permanent master cast: the same people in every later film, even in a new project
python3 tools/lock.py check              exit 1 if anything differs from the approved design (npm run render does this first)
Locked: every value in design.json, the character and product models, the shop details, and all files listed in design.json.
master.lock.json holds the master cast. A new character may be added; an existing master may not change, and approve refuses while one does.
Not locked: a character's name, role and description, so tools/rename.py works at any time. The look stays locked."""
import sys,json,hashlib,os,datetime,re
L='design.lock.json';ML='master.lock.json';BODY=['src/character.ts','src/head.ts','src/hair.ts','src/cloth.ts','src/props.ts'];CODE=['src/character.ts','src/head.ts','src/hair.ts','src/cloth.ts','src/props.ts','src/product.ts','src/config.ts'];FREE=re.compile(r'cast\.[^.]+\.(name|role|about)$')
def flat(o,k=''):
    if isinstance(o,dict):return {a:b for x in o for a,b in flat(o[x],f'{k}.{x}' if k else x).items()}
    if isinstance(o,list):return {k+'[]':json.dumps(o,ensure_ascii=False)}
    return {k:o}
def now():
    d=json.load(open('design.json',encoding='utf-8'));v={k:x for k,x in flat(d).items() if not FREE.match(k)}
    for f in CODE+d.get('files',[]):v['file '+f]=hashlib.sha256(open(f,'rb').read()).hexdigest()[:16] if os.path.exists(f) else 'MISSING'
    return v
def masters(v):return {k:x for k,x in v.items() if k.startswith('cast.') or k=='look.outline' or k in ['file '+f for f in BODY]}
def used_text():
    """titles in the film that are not in design.json"""
    s=open('src/timeline.ts',encoding='utf-8').read();ok=set(json.load(open('design.json',encoding='utf-8')).get('text',[]));return [t for t in re.findall(r"\bs: '([^']+)'",s) if t not in ok and re.sub(r'\{\w+\}|[\s*,.|&-]','',t)]
cmd=sys.argv[1] if len(sys.argv)>1 else 'status';n=now();old=json.load(open(L,encoding='utf-8')) if os.path.exists(L) else None
def diff():return [(k,old['values'].get(k,'(new)'),n.get(k,'(gone)')) for k in sorted(set(n)|set(old['values'])) if old['values'].get(k)!=n.get(k)]
mold=json.load(open(ML,encoding='utf-8')) if os.path.exists(ML) else None
def mdiff():return [(k,x,n.get(k,'(gone)')) for k,x in sorted(mold['values'].items()) if n.get(k)!=x]+[(k,'(new)',n[k]) for k in sorted(masters(n)) if k not in mold['values'] and k.startswith('cast.') and k.split('.')[1] in mold['cast']] if mold else []
if cmd in('approve','master'):
    w=' '.join(sys.argv[2:]).strip()
    if not w:sys.exit('Add what the person said when approving. No approval, no lock.')
    if cmd=='master':
        ids=list(json.load(open('design.json',encoding='utf-8'))['cast'])
        for k,a,b in mdiff():print(f'changed master: {k}: {a} -> {b}')
        h=(mold or {}).get('history',[])+[{'when':datetime.datetime.now().isoformat(timespec='minutes'),'said':w}];json.dump({'cast':ids,'values':masters(n),'history':h},open(ML,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('master cast:',', '.join(ids));sys.exit()
    if mdiff():sys.exit('A master character differs: '+', '.join(k for k,_,_ in mdiff())+'\nUndo it. Only when the person asked for this change to the master: lock.py master "their words"')
    if 'MISSING' in n.values():sys.exit('Missing file: '+', '.join(k for k,v in n.items() if v=='MISSING'))
    for k,a,b in (diff() if old else []):print(f'approved change: {k}: {a} -> {b}')
    h=(old or {}).get('history',[])+[{'when':datetime.datetime.now().isoformat(timespec='minutes'),'said':w}];json.dump({'values':n,'history':h},open(L,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print('locked',len(n),'values');sys.exit()
bad=False
for k,a,b in mdiff():print(f'MASTER CHANGED {k}: {a} -> {b}');bad=True
if mold and not mdiff():print('Master cast unchanged:',', '.join(mold['cast']))
if not old:print('NOT APPROVED YET: show the design sheet, wait for a yes, then run approve.');bad=True
else:
    print('approved:',old['history'][-1]['when'],'-',old['history'][-1]['said'])
    for k,a,b in diff():print(f'CHANGED {k}: {a} -> {b}');bad=True
for t in used_text():print(f'TEXT NOT IN design.json: {t}');bad=True
if not bad:print('Design is exactly what was approved.')
elif old or mold:print('Undo the change, or show it and ask. Approve again only after a yes.')
sys.exit(bad if cmd=='check' else 0)
