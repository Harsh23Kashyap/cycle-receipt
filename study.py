import itertools,json,math,sys
from pathlib import Path
rows=[]
for c in json.loads(Path('cohort.json').read_text()):
 p=c['period'];support=c['support'];S=set(support)
 volume=sum(w*((u in S)+(v in S)) for u,v,w in c['edges'])
 best=None;min_cost=float('inf');evaluations=0
 for tail in itertools.product(range(p),repeat=len(support)-1):
  phase=(0,)+tail;labels=dict(zip(support,phase));numerator=0;cost=0;receipt=[]
  for u,v,w in c['edges']:
   if (u in S)!=(v in S): kind='boundary';d=1
   elif u in S:
    delta=(labels[v]-labels[u]-1)%p
    d=2*math.sin(math.pi*min(delta,p-delta)/p);kind='internal' if delta else 'kept'
   else: kind='outside';d=0
   numerator+=w*d
   if kind in ['boundary','internal']:cost+=w;receipt.append([u,v,w,kind])
  key=(numerator,cost,phase)
  if best is None or key<best[0]:best=(key,receipt)
  min_cost=min(min_cost,cost);evaluations+=1
 s=2*math.sin(math.pi/p);ratio=best[0][0]/volume
 rows.append(dict(**c,volume=volume,phase=list(best[0][2]),ratio=ratio,min_deletion=min_cost,deletion_ratio=min_cost/volume,printed_upper=ratio/s,uniform_upper=ratio/min(1,s),printed_holds=min_cost/volume<=ratio/s+1e-10,uniform_holds=min_cost/volume<=ratio/min(1,s)+1e-10,receipt=best[1],evaluations=evaluations))
out=Path(sys.argv[1] if len(sys.argv)>1 else 'results/first');out.mkdir(parents=True,exist_ok=True)
(out/'cases.json').write_text(json.dumps(rows,indent=2)+'\n')
(out/'summary.json').write_text(json.dumps(dict(cases=len(rows),printed_failures=sum(not r['printed_holds'] for r in rows),uniform_failures=sum(not r['uniform_holds'] for r in rows),assignments=sum(r['evaluations'] for r in rows)),indent=2)+'\n')
