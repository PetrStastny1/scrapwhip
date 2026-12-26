"""Reproducible local distribution. Every ZIP is reopened and extracted for SHA checks."""
from pathlib import Path
import hashlib,json,os,shutil,sys,tempfile,zipfile
R=Path(__file__).resolve().parents[1]
B=Path(os.environ.get('SCRAP_BUILD_ROOT',R)).resolve()
D=Path(os.environ.get('SCRAP_DELIVERY_DIR',R/'delivery')).resolve();D.mkdir(parents=True,exist_ok=True)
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
 m=json.loads((B/'build-manifest.json').read_text())['files']
 for e,f in m.items():
  p=B/f['path'];assert p.stat().st_size==f['bytes'] and digest(p)==f['sha256']
 shutil.copyfile(B/m['offline']['path'],D/'Scrapwhip.html')
 # These two optional platform packages preserve the former isolated variants.
 # Local test variants are not claimed to be approved or ready for submission.
 for ed,fn in [('html5','Scrapwhip-Web.zip'),('poki','Scrapwhip-Poki-UNVERIFIED.zip'),('crazygames-basic','Scrapwhip-CrazyGames-Basic.zip')]:
  pack(fn,[('index.html',B/m[ed]['path'])])
if what in ('source','all'):
 items=[(f.name,f) for f in R.iterdir() if f.is_file() and (f.suffix in ('.md','.json') or f.name=='LICENSE') and not f.name.endswith('manifest.json')]
 for sub in ('src','art','fonts','tests','tools','docs','.github'):
  for f in (R/sub).rglob('*'):
   if f.is_file() and not f.is_symlink() and f.suffix not in ('.zip','.mp4') and not any(k in ('__pycache__','node_modules','.git','.DS_Store') for k in f.parts):items.append((f.relative_to(R).as_posix(),f))
 pack('Scrapwhip-Source.zip',items)
(D/'SHA256SUMS.txt').write_text(''.join(f'{digest(p)}  {p.name}\n' for p in sorted(D.iterdir()) if p.is_file() and (p.suffix=='.zip' or p.name=='Scrapwhip.html')))
