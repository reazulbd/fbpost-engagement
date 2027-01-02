"""Gives a character another name. The id (rahim, shiuli ...) stays, so nothing in the film breaks, and the look stays approved.
python3 tools/rename.py                      list everybody
python3 tools/rename.py rahim "করিম মিস্ত্রি"     new name
python3 tools/rename.py rahim "করিম" --role "মাঝি" --about "one line about them"
Titles written as {rahim} in src/timeline.ts and the design sheet follow by themselves."""
import sys,json,argparse
P=argparse.ArgumentParser();P.add_argument('id',nargs='?');P.add_argument('name',nargs='?');P.add_argument('--role');P.add_argument('--about');A=P.parse_args()
d=json.load(open('design.json',encoding='utf-8'));c=d.get('cast',{})
if not A.id:
    for k,v in c.items():print(f"{k:10} {v.get('name','')}  ({v.get('role','')})")
    sys.exit()
if A.id not in c:sys.exit(f'nobody called "{A.id}". Known: '+', '.join(c))
old=c[A.id].get('name','')
for k in ('name','role','about'):
    if getattr(A,k):c[A.id][k]=getattr(A,k)
json.dump(d,open('design.json','w',encoding='utf-8'),ensure_ascii=False,indent=1);print(f"{A.id}: {old} -> {c[A.id]['name']}")
hits=[t for t in d.get('text',[]) if old and old in t]
if hits and A.name:print('Old name still written out in text (ask before changing):',*hits,sep='\n  ')
