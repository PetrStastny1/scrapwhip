const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.env.SCRAP_BUILD_ROOT||path.join(__dirname,'..')),m=JSON.parse(fs.readFileSync(path.join(root,'build-manifest.json'),'utf8'));
const expected=['crazygames-basic','crazygames-full','gamedistribution-test-only','html5','itch','offline','poki'];if(m.files.gamedistribution)expected.push('gamedistribution');assert.deepEqual(Object.keys(m.files).sort(),expected.sort());
for(const [ed,entry] of Object.entries(m.files)){
 const b=fs.readFileSync(path.join(root,entry.path)),h=b.toString();assert.equal(b.length,entry.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),entry.sha256);
 assert.ok(h.includes('data-edition="'+ed+'"'));assert.ok(!/sourceMappingURL|@[A-Z]+@|benchmark-only\.html/.test(h));
 const code=[...h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(x=>x[1]);for(const x of code)new vm.Script(x);
 const markup=h.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'');const resources=[...markup.matchAll(/\b(?:src|href)\s*=\s*"([^"]+)"/g)].map(x=>x[1]);assert.ok(resources.every(x=>x.startsWith('data:')||x.startsWith('#')));
 const j=code.join('\n'),urls=[...new Set(j.match(/https?:\/\/[^"'\s]+/g)||[])];assert.deepEqual(urls,entry.externalSDK?[entry.externalSDK]:[]);
 assert.equal(j.includes('sdk.rewardedBreak(begin)'),ed==='poki');assert.equal(j.includes("sdk.ad.requestAd(reward?"),ed==='crazygames-full');assert.equal(j.includes("sdk.showAd('rewarded')"),ed.startsWith('gamedistribution'));
 assert.ok(!j.includes('XMLHttpRequest(')&&!j.includes('navigator.sendBeacon(')&&!j.includes('fetch('));console.log('verified',ed,entry.bytes,entry.sha256.slice(0,12));
}
