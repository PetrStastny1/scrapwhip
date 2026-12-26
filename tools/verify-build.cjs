/* Independent local artifact inspection. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.env.SCRAP_BUILD_ROOT||path.join(__dirname,'..')),m=JSON.parse(fs.readFileSync(path.join(root,'build-manifest.json'),'utf8'));
assert.deepEqual(Object.keys(m.files).sort(),['crazygames-basic','html5','offline','poki']);
for(const [ed,entry] of Object.entries(m.files)){
 const b=fs.readFileSync(path.join(root,entry.path)),h=b.toString();assert.equal(b.length,entry.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),entry.sha256);
 assert.ok(h.includes('data-edition="'+ed+'"'));assert.ok(!/sourceMappingURL|@[A-Z]+@|benchmark-only\.html/.test(h));
 const code=[...h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]);
 for(const x of code)new vm.Script(x);
 const markup=h.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');
 const resources=[...markup.matchAll(/\b(?:src|href)\s*=\s*"([^"]+)"/g)].map(x=>x[1]);assert.ok(resources.every(x=>x.startsWith('data:')||x.startsWith('#')));
 const network=code.filter(x=>x.includes('https://game-cdn.poki.com')).length;
 assert.equal(network,ed==='poki'?1:0);
 assert.ok(!code.join('').includes('XMLHttpRequest(')&&!code.join('').includes('navigator.sendBeacon(')&&!code.join('').includes('fetch('));
 console.log('verified',ed,entry.bytes,entry.sha256.slice(0,12));
}
