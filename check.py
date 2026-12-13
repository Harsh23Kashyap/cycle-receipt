# Independent edge-subset oracle: no collector imports.
import itertools,json,math,sys
from pathlib import Path
rows=json.loads((Path(sys.argv[1] if len(sys.argv)>1 else 'results/first')/'cases.json').read_text())
inputs=json.loads(Path('cohort.json').read_text());assert len(rows)==len(inputs)==30
assignments=0;subsets=0
for c,r in zip(inputs,rows):
 assert all(r[k]==v for k,v in c.items())
 S=set(c['support']);p=c['period'];edges=c['edges'];volume=0
 for v in S:volume+=sum(w for a,b,w in edges if a==v)+sum(w for a,b,w in edges if b==v)
 minimum=float('inf')
 for phases in itertools.product(range(p),repeat=len(S)):
  x={v:complex(math.cos(-2*math.pi*phases[v]/p),math.sin(-2*math.pi*phases[v]/p)) for v in S};z=complex(math.cos(2*math.pi/p),math.sin(2*math.pi/p))
  num=sum(w*abs(x.get(a,0)-z*x.get(b,0)) for a,b,w in edges)
  minimum=min(minimum,num/volume);assignments+=1
 assert abs(minimum-r['ratio'])<1e-10
 # Every possible deletion set; propagate modular constraints on retained edges.
 best=float('inf')
 for mask in range(1<<len(edges)):
  subsets+=1;cost=sum(w for i,(a,b,w) in enumerate(edges) if mask>>i&1)
  if cost>best:continue
  kept=[e for i,e in enumerate(edges) if not(mask>>i&1)]
  if any((a in S)!=(b in S) for a,b,w in kept):continue
  labels={};ok=True
  for root in S:
   if root in labels:continue
   labels[root]=0;stack=[root]
   while stack and ok:
    u=stack.pop()
    for a,b,w in kept:
     if a not in S or b not in S:continue
     if a==u:v=b;value=(labels[u]+1)%p
     elif b==u:v=a;value=(labels[u]-1)%p
     else:continue
     if v in labels:
      if labels[v]!=value:ok=False;break
     else:labels[v]=value;stack.append(v)
  if ok:best=min(best,cost)
 assert best==r['min_deletion']
 # The natural cycle is a strongly connected optimal feasible witness.
 natural_cost=sum(w for a,b,w in edges if (a in S)!=(b in S) or (a in S and (b-a-1)%p))
 assert natural_cost==best
 assert r['volume']==volume
 s=2*math.sin(math.pi/p)
 assert abs(r['printed_upper']-minimum/s)<1e-10
 assert abs(r['uniform_upper']-minimum/min(1,s))<1e-10
 assert r['printed_holds']==(best/volume<=minimum/s+1e-10)
 assert r['uniform_holds']==(best/volume<=minimum/min(1,s)+1e-10)
print(json.dumps(dict(cases=len(rows),independent_phase_assignments=assignments,edge_subsets=subsets,passed=True)))
