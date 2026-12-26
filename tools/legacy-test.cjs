/* V2 aim tests specify the removed impulse mechanic, not V3 behavior. Re-run
   against an explicitly supplied immutable v2.0.1 checkout, never v3 sources. */
const path=require('node:path'),fs=require('node:fs'),{spawnSync}=require('node:child_process');
const arg=process.argv[2];if(!arg)throw Error('Use npm run test:legacy -- /absolute/path/to/scrapwhip-2.0.1');
const cwd=path.resolve(arg),v=JSON.parse(fs.readFileSync(path.join(cwd,'package.json'),'utf8')).version;if(v!=='2.0.1')throw Error('Expected separate 2.0.1 checkout, got '+v);for(const args of [['tools/build.cjs'],['tools/verify-build.cjs'],['--test','tests/platform.test.cjs'],['tests/aim.cjs'],['tests/input.cjs'],['tests/smoke.cjs'],['tests/balance.cjs'],['tests/pause-lifecycle.cjs']]){const r=spawnSync(process.execPath,args,{cwd,stdio:'inherit'});if(r.status!==0)process.exit(r.status||1)}
