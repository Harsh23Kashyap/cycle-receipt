import hashlib,json,subprocess,sys
from pathlib import Path
for name,digest in json.loads(Path('FREEZE.json').read_text()).items():
 assert hashlib.sha256(Path(name).read_bytes()).hexdigest()==digest,name
for group in ['first','fresh']:
 subprocess.run([sys.executable,'check.py','results/'+group],check=True)
for name,digest in json.loads(Path('results/reproduction-proof.json').read_text()).items():
 for group in ['first','fresh']:assert hashlib.sha256(Path('results',group,name).read_bytes()).hexdigest()==digest
assert Path('website/cases.json').read_bytes()==Path('results/first/cases.json').read_bytes()
for name,digest in json.loads(Path('publication-manifest.json').read_text())['files'].items():
 assert hashlib.sha256(Path('website',name).read_bytes()).hexdigest()==digest,name
subprocess.run(['node','--check','website/app.mjs'],check=True)
print('Frozen science, two independent checks, fresh reproduction, website projection and runtime hashes passed.')
