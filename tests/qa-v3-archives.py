"""Independent read-only CRC, paths, SHA256, edition and SDK census AFTER ZIP inflation."""
from pathlib import Path
import hashlib, json, zipfile, re, tempfile
r=Path(__file__).resolve().parents[1]; dest=r/'evidence/qa-v3'; dest.mkdir(parents=True,exist_ok=True)
spec={'Web':('html5',None),'Itch':('itch',None),'Poki':('poki','Poki'),'CrazyGames-Basic':('crazygames-basic','CG'),'CrazyGames-Full':('crazygames-full','CG'),'GameDistribution-TEST-ONLY':('gamedistribution-test-only',None)}
urls={'Poki':'https://game-cdn.poki.com/scripts/v2/poki-sdk.js','CG':'https://sdk.crazygames.com/crazygames-sdk-v3.js','GD':'https://html5.api.gamedistribution.com/main.min.js'}
rows=[];m=json.loads((r/'build-manifest.json').read_text())['files'];sha=lambda b:hashlib.sha256(b).hexdigest()
for short,(edition,sdk) in spec.items():
 p=r/'delivery-v3'/f'Scrapwhip-3.0-{short}.zip';
 with zipfile.ZipFile(p) as z, tempfile.TemporaryDirectory() as t:
  assert z.testzip() is None and z.namelist()==['index.html']; z.extractall(t); raw=(Path(t)/'index.html').read_bytes(); s=raw.decode('utf-8'); assert sha(raw)==m[edition]['sha256']; assert f'<html data-edition="{edition}"' in s; present=[n for n,u in urls.items() if u in s];assert present==([] if sdk is None else [sdk]); assert '__swQA' not in s and '__QAStart' not in s
  rows.append({'file':p.name,'bytes':p.stat().st_size,'zipSHA256':sha(p.read_bytes()),'contents':z.namelist(),'htmlSHA256':sha(raw),'edition':edition,'networkSDKOnly':present,'CRC32':f'{z.infolist()[0].CRC:08x}'})
a=r/'delivery-v3/Scrapwhip-3.0.html'; assert sha(a.read_bytes())==m['offline']['sha256']; assert not any(u.encode() in a.read_bytes() for u in urls.values());rows.append({'file':a.name,'bytes':a.stat().st_size,'htmlSHA256':sha(a.read_bytes()),'edition':'offline'});(dest/'archives.json').write_text(json.dumps(rows,indent=2)); print('PASS 6 reopened, extracted & independently matched each root index, CRC, edition, exact production SHA, SDK allowlist; offline HTML matched')
