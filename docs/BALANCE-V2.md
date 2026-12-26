# Scrapwhip v2 – independent balance review

**Measured core behavior, not a human playtest.** All runs use only the deterministic public simulation interface. Baseline is the engine in the previous source kit, SHA-256 `54b606023a3e1fc1f255096ee176ab88b952666b5a89f59298c3847767af3cc0`. Final measured source engine SHA-256 `5c5a4504424c9e021f9e8def9b136579b518b70a6c895bc8def1b97b1d2d9a03`. Each policy ran **16 paired seeds × 180 simulated tick-seconds**, fixed 120 Hz, no random seed selected after seeing the results. The engine step may skip a no-input frame during hit freeze. Survival is “not terminal at the budget”, not a win. Long-run score, wave and wrecks are arithmetic means across all runs including failures. First upgrade median is conditional on reaching it; raw evidence reports the percentage. CPU samples are not physical-phone measurements or browser timing.

## Skill and control

- Idle sends no input. RandomTap stays stationary, attacks blind twice a second. RandomDrive randomly changes heading and auto-attacks and boosts without observing threats. SquareRepeat follows a fixed repeating clockwise route. SteerOnly randomly moves without any explicit throw, repeat or boost. These are deliberately non-intelligent policies.
- Simple observes the nearest foe, approaches within chain range, backs off at close range and taps on a fixed cadence.
- Planner chooses spacing and immediate hazard avoidance with a 0.17 s lead, not future enemy actions; it fires at a predicted visible target. TouchPlanner is a **core proxy** that stops steering for 70 ms, taps, then resumes after 90 ms; it cannot steer and launch independent directions in the same tick. This is not a browser or physical one-finger test.
- All policies use the same deterministic upgrade selection (critical repair/armor, then ball mass, twin, reach, motor, armor, shockwave, ram, turbo, loot).

| Policy | Survival at budget | Mean wave | Mean wrecks | Mean score | Median first upgrade (s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| idle | 0.0% → 0.0% | 1.00 → 1.00 | 2.06 → 0.00 | 283 → 0 | n/a → n/a |
| randomTap | 6.3% → 0.0% | 7.25 → 3.06 | 125.75 → 33.06 | 71,654 → 11,285 | 7.36 → 22.25 |
| randomDrive | 100.0% → 81.3% | 11.19 → 8.63 | 239.38 → 160.31 | 182,576 → 100,946 | 10.29 → 22.72 |
| squareRepeat | 87.5% → 43.8% | 11.25 → 7.44 | 243.13 → 126.56 | 189,796 → 71,401 | 7.74 → 24.21 |
| simple | 43.8% → 68.8% | 10.31 → 9.31 | 217.75 → 178.75 | 153,658 → 115,309 | 5.37 → 20.13 |
| planner | 100.0% → 93.8% | 13.00 → 9.88 | 293.44 → 196.94 | 250,983 → 149,808 | 5.24 → 19.96 |
| steerOnly | 6.3% → 0.0% | 5.88 → 2.00 | 86.63 → 16.13 | 44,194 → 4,925 | 13.31 → 24.36 |
| touchPlanner | 100.0% → 93.8% | 13.00 → 9.88 | 289.31 → 195.75 | 247,582 → 147,609 | 5.43 → 20.09 |

Stationary passive overlap fixture: 1 → 0 wreck(s). Correct deliberate attacks at 32 evenly spaced angles: 32/32 → 32/32. Deliberately wrong (147.6°) angles: 2/32 → 0/32 unintended wrecks. Controlled durable-target damage per isolated trigger: 2–3 → 2–2. Actual production world's first visible foe, single correct tap, 32 seeds: 32/32 successes with wreck delay 0.11–0.11 s measured in simulation. This supports deliberate swing vs accidental contact, while preserving immediate payoff.

Role differentiation fixture: the same momentum-driven glancing contact inflicted 1 damage against a regular raider, **0 damage with a shield feedback event** against the hauler, and a directed active whip still inflicted 2 damage. The old hauler did not have this distinction. Chargers telegraph a committed forward intercept before dashing; this changes positional decisions rather than only adding health to the same enemy.

## First 30 seconds

| Policy | Wrecks first 30s | Hurt events first 30s | Loot first 30s | Score first 30s |
| --- | ---: | ---: | ---: | ---: |
| idle | 2.06 → 0.00 | 7.00 → 7.00 | 3.88 → 0.00 | 282.50 → 0.00 |
| randomTap | 35.81 → 15.25 | 5.63 → 7.50 | 146.81 → 53.69 | 18650.00 → 3635.63 |
| randomDrive | 29.06 → 14.31 | 1.69 → 3.44 | 203.25 → 113.25 | 17037.50 → 4845.00 |
| squareRepeat | 31.94 → 15.13 | 1.88 → 2.31 | 221.81 → 98.94 | 19804.38 → 5024.38 |
| simple | 45.94 → 19.56 | 0.75 → 0.00 | 200.75 → 90.06 | 36077.50 → 10319.38 |
| planner | 46.94 → 21.19 | 0.00 → 0.00 | 214.44 → 88.88 | 38361.88 → 10612.50 |
| steerOnly | 23.50 → 9.44 | 5.50 → 6.56 | 126.31 → 59.44 | 8625.63 → 2244.38 |
| touchPlanner | 46.63 → 20.69 | 0.00 → 0.00 | 205.50 → 87.13 | 37672.50 → 9908.75 |

Every run begins at the same actual wave-one start. First visible reward should be the impact, wreck and dropped salvage, followed by a first build choice within a short play session. A sub-second core hit is possible with a correct tap; whether a new player understands the action without being told remains unknown. Wave-one spacing and a predictable first target teach the central skill, then second/third waves introduce more movement pressure. The earlier game threw too many easy bodies into automatic collisions and gave random input a disproportionate upgrade rate; the revised starting cadence gives time to learn before the first draft.

## Endless progression and replay

This is a procedural survival arcade loop, not a set of fixed puzzles. The design combines three arenas, distinct foe roles (pursuit, telegraphed charge, heavier hauler), boss every third wave, changing hazards, salvage, combos and up to three draft choices between waves. Every policy faces the same upgrade rule to isolate steering and attack skill. The final planner reached all three maps in 16/16 runs; actual wreck counts across its runs by role: raider: 1862, lancer: 703, hauler: 539, boss: 47. Arena switching, enemy types and upgrades create different situations instead of replaying identical authored levels. Daily is a time-budgeted alternate challenge with deterministic spawn seed; local duel is a social skill alternative rather than a solo progression substitute. Eight cosmetic vehicles and escalating salvage costs are a medium-term goal, not power paywalls. One reward in wave one, meaningful draft by roughly 20 simulated seconds for a skilled policy, larger boss and arena rewards are separate time horizons.

### Longer solo session

| Policy | Alive at 360 s (8 runs) | Mean wave | Mean score |
| --- | ---: | ---: | ---: |
| randomDrive | 50.0% | 12.13 | 193,625 |
| squareRepeat | 0.0% | 8.50 | 90,744 |
| simple | 0.0% | 11.00 | 157,260 |
| planner | 87.5% | 15.88 | 346,393 |
| touchPlanner | 75.0% | 15.00 | 312,504 |

The six-minute fixed-budget sample makes the skill difference clearer. The simple policy is intentionally easy to understand, but does not manage threats sufficiently at later waves. Blind periodic boosting is stronger than repeating a fixed path and remains unusually effective in some seeds; this is a real balance caveat. The mobile-proxy planner retains most of the more flexible desktop-proxy performance. These are eight additional runs per policy, not additional people.

### Daily challenge

| Policy | Alive at 90 s (8 runs) | Mean wave | Mean score |
| --- | ---: | ---: | ---: |
| randomTap | 0/8 → 0/8 | 5.25 → 3.38 | 33,515 → 14,339 |
| randomDrive | 4/8 → 5/8 | 6.25 → 5.38 | 49,109 → 37,953 |
| simple | 8/8 → 8/8 | 9.00 → 7.75 | 119,604 → 90,350 |
| planner | 8/8 → 8/8 | 9.00 → 8.00 | 152,921 → 117,203 |
| touchPlanner | 8/8 → 8/8 | 9.00 → 7.63 | 145,191 → 102,453 |

Daily automatically ends at 90 seconds, so termination is not failure. “Alive at 90 s” means the policy reached the full 10,800-tick budget with positive health. Even with the shortened fixed challenge, the planner earns materially more points than random taps or blind driving. The best reward here is score/record rather than a draft choice.

## Critical review and remaining risks

A reduced random success rate is evidence of a stronger mechanical skill requirement, not evidence that the game is fun or that players remain. Blind randomized driving plus frequent auto-whips and boost survives 81% in the three-minute test; despite significantly lower score, that policy remains more effective than desired. Its six-minute performance diverges substantially. Compare to actual people before making a further difficulty increase, so onboarding and steering are not punished. The planner is intentionally very competent, and its high survival is not a guarantee of success for new users. Long repeated rounds may still feel repetitive even when patterns and arena visuals vary. First-time human playtests should test if players notice the target, learn momentum vs active swing, understand armor/charging/hazards, and choose a draft intentionally; watch whether they want a second game after a death. If ordinary players die before the first draft too often, first tune readable threats and safe openings, not aim responsiveness or enemy hit boxes. Avoid tuning solely to these policies.

## Reproduce

From the source project root, using Node:
```sh
node tests/v2-balance-census.cjs --root=/path/to/baseline/source --policies=idle,randomTap,randomDrive,squareRepeat,simple,planner,steerOnly,touchPlanner --out=docs/evidence/v2-balance-baseline-all.json
node tests/v2-balance-census.cjs --policies=idle,randomTap,randomDrive,squareRepeat,simple,planner,steerOnly,touchPlanner --out=docs/evidence/v2-balance-final.json
node tests/v2-balance-fixtures.cjs --root=/path/to/baseline/source --out=docs/evidence/v2-balance-fixtures-baseline.json
node tests/v2-balance-fixtures.cjs --verify-v2 --out=docs/evidence/v2-balance-fixtures-final.json
node tests/v2-balance-census.cjs --seeds=8 --seconds=360 --policies=randomDrive,squareRepeat,simple,planner,touchPlanner --out=docs/evidence/v2-balance-long-final.json
node tests/v2-balance-census.cjs --root=/path/to/baseline/source --mode=daily --seeds=8 --seconds=90 --policies=randomTap,randomDrive,simple,planner,touchPlanner --out=docs/evidence/v2-balance-daily-baseline.json
node tests/v2-balance-census.cjs --mode=daily --seeds=8 --seconds=90 --policies=randomTap,randomDrive,simple,planner,touchPlanner --out=docs/evidence/v2-balance-daily-final.json
node tests/v2-balance-report.cjs
```
Earlier 8-seed/90-second and 16-seed/180-second evidence files are iteration checkpoints, not the final census. The exact core SHA identifies every tested iteration. No player was contacted, no external metrics, commercial approval or device results were inferred.
