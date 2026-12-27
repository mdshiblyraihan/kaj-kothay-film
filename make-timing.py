# Estimated sentence times until the real voice exists: words / rate + pauses.
import json,re,sys
md=open(sys.argv[1],encoding='utf8').read().split('## ভিডিওর বর্ণনায়')[0]
parts=re.split(r'\n## (?=[০-৯]+\. )',md)[1:]
out=[];t=0.4;RATE=2.18
for pi,p in enumerate(parts,1):
    v=p.split('**ভয়েস:**')[1].strip();n=0
    for para in v.split('\n\n'):
        for s in re.findall(r'[^।?!]+[।?!]?',para):
            s=s.strip()
            if not s: continue
            n+=1;d=max(.55,len(s.split())/RATE)
            out.append(dict(id=f'p{pi:02d}s{n:02d}',part=pi,text=s,start=round(t,3),end=round(t+d,3)));t+=d+.18
        t+=.35
    t+=.7
json.dump(dict(estimated=True,length=round(t+2.5,2),sentences=out),open('timing.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(out),round(t+2.5,1))
