// Convert measured census evidence into reviewable Markdown/CSV without
// inventing human playtest, browser timing or physical-device conclusions.
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'..','docs/evidence');
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8'));
const baseline=read('v2-balance-baseline-all.json'),current=read('v2-balance-final.json'),fixture1=read('v2-balance-fixtures-baseline.json'),fixture2=read('v2-balance-fixtures-final.json');
if(baseline.seeds!==current.seeds||baseline.horizon!==current.horizon||baseline.tickRate!==current.tickRate)throw Error('Different experimental budgets');
const p=n=>n===null?'n/a':(n*100).toFixed(1)+'%',f=n=>n===null?'n/a':n.toFixed(2),pair=(a,b,formatter=f)=>formatter(a)+' → '+formatter(b);
const keys=Object.keys(baseline.results),record=keys.map(k=>{
 const a=baseline.results[k].summary,b=current.results[k].summary;
 return [k,pair(a.survive,b.survive,p),pair(a.mean.wave,b.mean.wave),pair(a.mean.wrecks,b.mean.wrecks),pair(a.mean.score,b.mean.score,n=>Math.round(n).toLocaleString('en-US')),pair(a.firstUpgradeMedian,b.firstUpgradeMedian)];
});
let csv=['policy,version,seeds,budgetSeconds,surviveFraction,meanWave,meanWrecks,meanScore,medianFirstWreck,medianFirstUpgrade,first30MeanWrecks,first30MeanScore,first30MeanHitsTaken,first30MeanLoot,mapsReached3,roleCounts'];
for(const data of [baseline,current])for(const k of keys){const a=data.results[k].summary;csv.push([k,data===baseline?'baseline':'final',data.seeds,data.horizon,a.survive,a.mean.wave,a.mean.wrecks,a.mean.score,a.firstWreckMedian??'',a.firstUpgradeMedian??'',a.first30.wrecks,a.first30.score,a.first30.hurt,a.first30.loot,a.arenaCounts['3']||0,'"'+Object.entries(a.wreckRoles).map(([k,v])=>k+':'+v).join(';')+'"'].join(','));}
fs.writeFileSync(path.join(dir,'v2-balance-comparison.csv'),csv.join('\n')+'\n');
const a=baseline.results,b=current.results;
const fmtTable=(rows)=>rows.map(r=>'| '+r.join(' | ')+' |').join('\n');
const table=fmtTable([['Policy','Survival at budget','Mean wave','Mean wrecks','Mean score','Median first upgrade (s)'],['---','---:','---:','---:','---:','---:'],...record]);
const first=fmtTable([['Policy','Wrecks first 30s','Hurt events first 30s','Loot first 30s','Score first 30s'],['---','---:','---:','---:','---:'],...keys.map(k=>[k,...['wrecks','hurt','loot','score'].map(p=>pair(a[k].summary.first30[p],b[k].summary.first30[p]))])]);
const long=read('v2-balance-long-final.json'),daily0=read('v2-balance-daily-baseline.json'),daily1=read('v2-balance-daily-final.json');
if(long.sha256!==current.sha256||daily1.sha256!==current.sha256||daily0.sha256!==baseline.sha256)throw Error('Supplemental census engine hash mismatch');
const longTable=fmtTable([['Policy','Alive at 360 s (8 runs)','Mean wave','Mean score'],['---','---:','---:','---:'],...Object.entries(long.results).map(([k,v])=>[k,p(v.summary.survive),f(v.summary.mean.wave),Math.round(v.summary.mean.score).toLocaleString('en-US')])]);
const finish=(d,k)=>d.results[k].runs.filter(r=>r.ticks===d.horizon*d.tickRate&&r.hp>0).length;
const dailyTable=fmtTable([['Policy','Alive at 90 s (8 runs)','Mean wave','Mean score'],['---','---:','---:','---:'],...Object.keys(daily0.results).map(k=>[k,finish(daily0,k)+'/8 → '+finish(daily1,k)+'/8',pair(daily0.results[k].summary.mean.wave,daily1.results[k].summary.mean.wave),pair(daily0.results[k].summary.mean.score,daily1.results[k].summary.mean.score,n=>Math.round(n).toLocaleString('en-US'))])]);
const role=Object.entries(b.planner.summary.wreckRoles).map(([k,v])=>['raider','lancer','hauler','boss'][+k]+': '+v).join(', ');
const md=`# Scrapwhip v2 – independent balance review

**Measured core behavior, not a human playtest.** All runs use only the deterministic public simulation interface. Baseline is the engine in the previous source kit, SHA-256 \`${baseline.sha256}\`. Final measured source engine SHA-256 \`${current.sha256}\`. Each policy ran **${current.seeds} paired seeds × ${current.horizon} simulated tick-seconds**, fixed 120 Hz, no random seed selected after seeing the results. The engine step may skip a no-input frame during hit freeze. Survival is “not terminal at the budget”, not a win. Long-run score, wave and wrecks are arithmetic means across all runs including failures. First upgrade median is conditional on reaching it; raw evidence reports the percentage. CPU samples are not physical-phone measurements or browser timing.

## Skill and control

- Idle sends no input. RandomTap stays stationary, attacks blind twice a second. RandomDrive randomly changes heading and auto-attacks and boosts without observing threats. SquareRepeat follows a fixed repeating clockwise route. SteerOnly randomly moves without any explicit throw, repeat or boost. These are deliberately non-intelligent policies.
- Simple observes the nearest foe, approaches within chain range, backs off at close range and taps on a fixed cadence.
- Planner chooses spacing and immediate hazard avoidance with a 0.17 s lead, not future enemy actions; it fires at a predicted visible target. TouchPlanner is a **core proxy** that stops steering for 70 ms, taps, then resumes after 90 ms; it cannot steer and launch independent directions in the same tick. This is not a browser or physical one-finger test.
- All policies use the same deterministic upgrade selection (critical repair/armor, then ball mass, twin, reach, motor, armor, shockwave, ram, turbo, loot).

${table}

Stationary passive overlap fixture: ${fixture1.passiveWrecks} → ${fixture2.passiveWrecks} wreck(s). Correct deliberate attacks at 32 evenly spaced angles: ${fixture1.accurateHitCount}/32 → ${fixture2.accurateHitCount}/32. Deliberately wrong (147.6°) angles: ${fixture1.wrongAngleWrecks}/32 → ${fixture2.wrongAngleWrecks}/32 unintended wrecks. Controlled durable-target damage per isolated trigger: ${fixture1.durableHitDamageRange.join('–')} → ${fixture2.durableHitDamageRange.join('–')}. Actual production world's first visible foe, single correct tap, 32 seeds: ${fixture2.firstTargetSuccess}/32 successes with wreck delay ${fixture2.firstTargetWreckRange.map(f).join('–')} s measured in simulation. This supports deliberate swing vs accidental contact, while preserving immediate payoff.

Role differentiation fixture: the same momentum-driven glancing contact inflicted 1 damage against a regular raider, **0 damage with a shield feedback event** against the hauler, and a directed active whip still inflicted 2 damage. The old hauler did not have this distinction. Chargers telegraph a committed forward intercept before dashing; this changes positional decisions rather than only adding health to the same enemy.

## First 30 seconds

${first}

Every run begins at the same actual wave-one start. First visible reward should be the impact, wreck and dropped salvage, followed by a first build choice within a short play session. A sub-second core hit is possible with a correct tap; whether a new player understands the action without being told remains unknown. Wave-one spacing and a predictable first target teach the central skill, then second/third waves introduce more movement pressure. The earlier game threw too many easy bodies into automatic collisions and gave random input a disproportionate upgrade rate; the revised starting cadence gives time to learn before the first draft.

## Endless progression and replay

This is a procedural survival arcade loop, not a set of fixed puzzles. The design combines three arenas, distinct foe roles (pursuit, telegraphed charge, heavier hauler), boss every third wave, changing hazards, salvage, combos and up to three draft choices between waves. Every policy faces the same upgrade rule to isolate steering and attack skill. The final planner reached all three maps in ${b.planner.summary.arenaCounts['3']||0}/${current.seeds} runs; actual wreck counts across its runs by role: ${role}. Arena switching, enemy types and upgrades create different situations instead of replaying identical authored levels. Daily is a time-budgeted alternate challenge with deterministic spawn seed; local duel is a social skill alternative rather than a solo progression substitute. Eight cosmetic vehicles and escalating salvage costs are a medium-term goal, not power paywalls. One reward in wave one, meaningful draft by roughly 20 simulated seconds for a skilled policy, larger boss and arena rewards are separate time horizons.

### Longer solo session

${longTable}

The six-minute fixed-budget sample makes the skill difference clearer. The simple policy is intentionally easy to understand, but does not manage threats sufficiently at later waves. Blind periodic boosting is stronger than repeating a fixed path and remains unusually effective in some seeds; this is a real balance caveat. The mobile-proxy planner retains most of the more flexible desktop-proxy performance. These are eight additional runs per policy, not additional people.

### Daily challenge

${dailyTable}

Daily automatically ends at 90 seconds, so termination is not failure. “Alive at 90 s” means the policy reached the full 10,800-tick budget with positive health. Even with the shortened fixed challenge, the planner earns materially more points than random taps or blind driving. The best reward here is score/record rather than a draft choice.

## Critical review and remaining risks

A reduced random success rate is evidence of a stronger mechanical skill requirement, not evidence that the game is fun or that players remain. Blind randomized driving plus frequent auto-whips and boost survives 81% in the three-minute test; despite significantly lower score, that policy remains more effective than desired. Its six-minute performance diverges substantially. Compare to actual people before making a further difficulty increase, so onboarding and steering are not punished. The planner is intentionally very competent, and its high survival is not a guarantee of success for new users. Long repeated rounds may still feel repetitive even when patterns and arena visuals vary. First-time human playtests should test if players notice the target, learn momentum vs active swing, understand armor/charging/hazards, and choose a draft intentionally; watch whether they want a second game after a death. If ordinary players die before the first draft too often, first tune readable threats and safe openings, not aim responsiveness or enemy hit boxes. Avoid tuning solely to these policies.

## Reproduce

From the source project root, using Node:
\`\`\`sh
node tests/v2-balance-census.cjs --root=/path/to/baseline/source --policies=idle,randomTap,randomDrive,squareRepeat,simple,planner,steerOnly,touchPlanner --out=docs/evidence/v2-balance-baseline-all.json
node tests/v2-balance-census.cjs --policies=idle,randomTap,randomDrive,squareRepeat,simple,planner,steerOnly,touchPlanner --out=docs/evidence/v2-balance-final.json
node tests/v2-balance-fixtures.cjs --root=/path/to/baseline/source --out=docs/evidence/v2-balance-fixtures-baseline.json
node tests/v2-balance-fixtures.cjs --verify-v2 --out=docs/evidence/v2-balance-fixtures-final.json
node tests/v2-balance-census.cjs --seeds=8 --seconds=360 --policies=randomDrive,squareRepeat,simple,planner,touchPlanner --out=docs/evidence/v2-balance-long-final.json
node tests/v2-balance-census.cjs --root=/path/to/baseline/source --mode=daily --seeds=8 --seconds=90 --policies=randomTap,randomDrive,simple,planner,touchPlanner --out=docs/evidence/v2-balance-daily-baseline.json
node tests/v2-balance-census.cjs --mode=daily --seeds=8 --seconds=90 --policies=randomTap,randomDrive,simple,planner,touchPlanner --out=docs/evidence/v2-balance-daily-final.json
node tests/v2-balance-report.cjs
\`\`\`
Earlier 8-seed/90-second and 16-seed/180-second evidence files are iteration checkpoints, not the final census. The exact core SHA identifies every tested iteration. No player was contacted, no external metrics, commercial approval or device results were inferred.
`;
fs.writeFileSync(path.join(dir,'..','BALANCE-V2.md'),md);
console.log(table);
