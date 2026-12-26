# Scrapwhip 3.0 release candidate — 2026-12-26

Baseline: public 2.0.1 commit `677d757cd759ccc3be2f8cc9da768f6825a96925`. The old source, old save key and 2.0.1 pause regression remain preserved in repository history. Six concurrent internal specialists developed the redesign (physics, campaign, art, progression/marketing, distribution/audio, independent QA) with GPT-6.2 Astra Ultra; root integrated and tested. No external development task or paid service was used.

Frozen universal HTML: SHA-256 `251fda0ab1316b9ffbb76aac2cb7fa9ca543e49786ee2b7db957da299c137a7a`, 885,812 bytes. SHA-256 of core simulation: `e812c74a33b2b1b526a6e7accb05f78090c4d19ceaa5fca2ea970beab952b9b5`. See build manifest for all seven editions. Exact release ZIPs are reopened and SHA checked. Not a portal approval.

## Results: paired automated play

100 identical seed IDs per strategy per version, 180 simulation seconds maximum. The same driver policies are applied to the two rulesets. Old keyboard attacks are included where the old input handler emitted them, as intended. Actual raw per-seed files: [before](evidence-v3/strategies-before.json) and [after](evidence-v3/strategies-after.json).

| Policy | Mean cleared waves before → after | Mean wrecks before → after | Avg survival seconds before → after | Mean damage before → after | Mean score before → after |
|---|---:|---:|---:|---:|---:|
| Stand and tap | 7.65 → 0.00 | 160.00 → 0.00 | 152.65 → 12.46 | 25.24 → 7.00 | 88,070 → 0 |
| Random direction keys | 7.94 → 2.42 | 169.14 → 39.38 | 171.49 → 64.44 | 22.25 → 15.04 | 106,585 → 14,992 |
| Continuous circle | 0.00 → 0.62 | 0.00 → 13.34 | 27.67 → 60.99 | 7.07 → 10.34 | 60 → 4,505 |
| Direct targeted driving | 0.00 → 1.61 | 0.00 → 26.21 | 15.49 → 44.85 | 7.00 → 10.84 | 0 → 9,395 |
| Deliberate drift and timing | 9.00 → 7.53 | 199.36 → 151.28 | 180.00 → 178.63 | 5.01 → 10.96 | 169,870 → 97,767 |

Final deliberate drift outperforms random keys by 3.11× waves, 3.84× wrecks, 6.52× score. Survival through the 180-second cap: 97/100 deliberate drift, 0/100 all other policies. Straight head-on pursuit still falls below random direction keys; it is a distinct, less effective skill policy, not evidence that every intentional driving policy is superior. Actual players must learn to build an arc; human onboarding and retention are unverified.

## Content and controls

- 100 separately authored programs (10 × 10), 10 themed mechanics/patterns/bosses, 100 physical wins and exact ordinary-input repeat replays plus training; 300/300 stars also proven attainable with saved stock-vehicle input streams (396 variant attempts, including a difficult W09-10). Independent fresh-profile browser traversal 100/100, 258/300 stars. No script skips objective physics.
- Arena, Daily, local duel, training, campaign and unlocked standalone bosses. 12 vehicle handling profiles, 8 ball heads, 4 chains, 6 permanent upgrade types/24 grades, 12 badges, bonus stars and rewards. Free starter vehicle can complete every contract.
- Original procedural audio, independent music and sound switches, reduced camera shake, full English/Czech UI, 2.0.1 pause fix retained.
- Producer's own real (CDP-generated trusted touch) browser attempt on an integrated pre-freeze snapshot: first contract from a fresh save completed in 3.53 s wall-clock, 3 stars; the short chain and two badges unlocked. This is a scripted browser demonstration, not a human playtest.

## Release boundaries

SDK-backed portal editions use separate builds; GameDistribution is TEST-ONLY until a real game ID is assigned. Live platform SDK certification, actual ads, account moderation, contracts, payments, human playtest and physical phone tests are not performed. The portal checklist, current docs and independent QA document the exact limits. Discuss existing GitHub Pages history and possible exclusive distribution with Poki before accepting an agreement. No game portal has approved this build.

## Frozen build measurements and remaining work

The independent browser tester completed all 100 campaign contracts from an empty save using actual UI + synthetic DOM steering at accelerated wall-clock (106 attempts, 258/300 stars); reloaded 100 earned records. All 10 unlocked boss buttons produced separate one-objective encounters. The starter rig can earn all 300 stars on recorded ordinary-input mastery runs; campaign negative controls were 0/100 stationary, 95/800 random directional, and 25/800 circular completion attempts. Tested 365 daily dates twice each, 384 valid vehicle/head/chain configurations, 242 EN/CS UI layouts, Chromium 159, Firefox 153, WPE WebKit 26.5, all six extracted distribution ZIPs plus offline HTML. No physical iPhone test.

Frozen build measured in Chromium/Linux, with 14-foe stress and twin ball: concurrent project workload 37.61 desktop / 29.49 mobile emulated RAF/s; quieter retest 57.06 / 53.50 RAF/s. Mobile requested DPR2, effective canvas DPR1.65. 4× CPU slowdown 10.35 / 12.13 RAF/s respectively. Quieter p95 input to next loop 13.7 / 8.5 ms, not end-to-end physical display latency. Six cold 4 Mb/s emulated starts: 1.968–2.199s, 886,112 HTTP transfer bytes. Exact 120-second real-time offline browser soak, 310 movement commands, 14 manual pause/resume cycles, 3 restarts, no unsolicited pauses/errors or networking; post-GC JS heap 2.81→3.53 MB. Neither steady 60 FPS on physical mobile nor absence of long-run memory leaks has been proven. See [performance report](PERFORMANCE-PLATFORM-V3.md) for all measurements, not best-trial-only selection.

The independent reviewer rated controls and presentation 8/10, discovery/content/motivation/technical 7/10, commercial fit 6/10. These are expert estimates, not market predictions or portal ratings. Five-new-player no-coaching test, physical device performance, actual portal SDK/Inspector tests and commercial rights/exclusivity discussion remain pre-release gates.
