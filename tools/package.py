"""Reproducible local distribution. Every ZIP is reopened and extracted for SHA checks."""
from pathlib import Path
import hashlib,json,os,shutil,sys,tempfile,zipfile
R=Path(__file__).resolve().parents[1]
B=Path(os.environ.get('SCRAP_BUILD_ROOT',R)).resolve()
D=Path(os.environ.get('SCRAP_DELIVERY_DIR',R/'delivery-v3')).resolve();D.mkdir(parents=True,exist_ok=True)
what=sys.argv[1] if len(sys.argv)>1 else 'all'
if what not in ('all','games','source'):raise SystemExit('all|games|source')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def pack(filename,entries):
 names=dict((n,p) for n,p in entries)
 assert len(names)==len(entries)>0
 with zipfile.ZipFile(D/filename,'w') as z:
  for name,p in sorted(entries):
   assert name==Path(name).as_posix() and not name.startswith('/') and '..' not in name.split('/')
   zi=zipfile.ZipInfo(name,(2026,1,1,0,0,0));zi.external_attr=0o644<<16
   z.writestr(zi,p.read_bytes(),zipfile.ZIP_DEFLATED,8)
 with zipfile.ZipFile(D/filename) as z,tempfile.TemporaryDirectory() as t:
  assert z.testzip() is None and set(z.namelist())==set(names)
  z.extractall(t)
  for n,p in names.items():assert digest(Path(t)/n)==digest(p)
 print(filename,(D/filename).stat().st_size,len(names),'entries, reopened/extracted/SHA verified')
if what in ('games','all'):
 manifest=json.loads((B/'build-manifest.json').read_text());m=manifest['files']
 assert manifest.get('revision')==3 and {'offline','html5','itch','crazygames-basic','crazygames-full','poki','gamedistribution-test-only'}.issubset(m),'Incomplete or stale v3 build, aborting packaging.'
 for e,f in m.items():
  p=B/f['path'];assert p.stat().st_size==f['bytes'] and digest(p)==f['sha256']
 shutil.copyfile(B/m['offline']['path'],D/'Scrapwhip-3.0.html')
 names={'html5':'Web','itch':'Itch','crazygames-basic':'CrazyGames-Basic','crazygames-full':'CrazyGames-Full','poki':'Poki','gamedistribution-test-only':'GameDistribution-TEST-ONLY','gamedistribution':'GameDistribution'}
 for ed,name in names.items():
  if ed in m:pack(f'Scrapwhip-3.0-{name}.zip',[('index.html',B/m[ed]['path'])])
if what in ('source','all'):
 items=[(f.name,f) for f in R.iterdir() if f.is_file() and (f.suffix in ('.md','.json') or f.name=='LICENSE') and not f.name.endswith('manifest.json')]
 for sub in ('src','art','fonts','tests','tools','docs','.github'):
  for f in (R/sub).rglob('*'):
   if f.is_file() and not f.is_symlink() and f.suffix not in ('.zip','.mp4') and f!=R/'docs'/'index.html' and not any(k in ('__pycache__','node_modules','.git','.DS_Store') for k in f.parts):items.append((f.relative_to(R).as_posix(),f))
 pack('Scrapwhip-3.0-Source.zip',items)
(D/'SHA256SUMS.txt').write_text(''.join(f'{digest(p)}  {p.name}\n' for p in sorted(D.iterdir()) if p.is_file() and (p.suffix=='.zip' or p.name=='Scrapwhip-3.0.html')))
