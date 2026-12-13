import json
from pathlib import Path
cases=[]
for p in range(2,7):
 for boundary in [0,1,3]:
  for jump in [0,2]:
   m=4 if p==2 else p
   edges=[[i,(i+1)%m,4] for i in range(m)]
   if boundary: edges += [[0,m,boundary],[m,0,boundary]]
   if jump: edges += [[0,2,jump]]
   cases.append(dict(id=f'C{len(cases)+1:02}',period=p,n=m+1,support=list(range(m)),boundary_weight=boundary,shortcut_weight=jump,edges=edges))
Path('cohort.json').write_text(json.dumps(cases,indent=2)+'\n')
