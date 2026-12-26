# Final distribution, audio and runtime validation

Verified 2026-12-26. Exact web HTML SHA-256: `251fda0ab1316b9ffbb76aac2cb7fa9ca543e49786ee2b7db957da299c137a7a`. Offline SHA-256: `55f2894269302ed392c0bbe50908e7a7c6a6250dcc0250a79805b0b08975d06e`.

## Packaged game / platform boundaries

- Seven self-contained HTML variants. 10/10 browser cases passed: offline file and extracted web, itch, Poki, CrazyGames Basic/Full and GameDistribution TEST-ONLY, plus denied-SDK/storage cases. Real page/canvas taps and keyboard, iframe focus, deliberate pause, synthetic hidden-state pause and no automatic restart. Expected blocked SDK requests are listed verbatim in the JSON; no unrelated console or network errors.
- Clean source ZIP unzipped, npm ci/build/verify/mandatory tests passed, seven binaries byte-identical with frozen output. GameDistribution production compilation without a valid ID failed as required.
- 3/3 additional natural-loss/replay tests in extracted Poki, CG Basic and Full variants. On paid-ad variants, input could not escape a pending local SDK break. No real ad inventory was used.
- The Poki, CrazyGames and GD SDK lifecycles, ad-error/idempotency and reward grant logic have local test doubles; this is not a portal review.

## Performance: keep both final runs

Linux headless Chromium 159.0.8154.112. These are CPU/software-compositor emulation results, not physical phones, physical latency or a 60 FPS guarantee. 14 real foes (including a boss), twin head, real driving input, SFX and music. Only the stress setup is instrumented; cold load is exact unmodified HTML. The capped scenario and input sequence are the same, but the normal game can evolve differently in wall-clock time; entity range is recorded per run.

| Trial | View / effective canvas DPR | mean RAF/s | p95 frame gap | worst gap | p95 game callback | p95 input→next game callback |
|---|---|---:|---:|---:|---:|---:|
| Concurrent QA | 907×510 / 1 | 37.61 | 66.6 ms | 166.6 ms | 18.2 ms | 30.2 ms |
| Concurrent QA | 390×844 / 1.65 | 29.49 | 66.7 ms | 166.6 ms | 12.5 ms | 14 ms |
| Concurrent QA | 800×450 / 1 / CPU×4 | 10.35 | 249.9 ms | 333.4 ms | 92.4 ms | 83.4 ms |
| Quieter repeat | 907×510 / 1 | 57.06 | 16.8 ms | 83.3 ms | 7 ms | 13.7 ms |
| Quieter repeat | 390×844 / 1.65 | 53.5 | 33.4 ms | 83.4 ms | 5.9 ms | 8.5 ms |
| Quieter repeat | 800×450 / 1 / CPU×4 | 12.13 | 150 ms | 183.3 ms | 79.4 ms | 112.6 ms |

The concurrent trial overlapped other project validation/media work. The repeat was intentionally run after those jobs and our soak/ad tests exited, without a dedicated physical machine. Do not select only the better value. The p95 input metric uses 16 input samples in each viewport; it ends at the game callback, not panel response.

- Concurrent cold load (4 Mb/s, 80 ms latency, no cache): 2115 ms, 2066 ms, 2199 ms to interactive menu; 886,112 transferred HTTP bytes, including response metadata.
- Quieter cold load (4 Mb/s, 80 ms latency, no cache): 2041 ms, 1978 ms, 1968 ms to interactive menu; 886,112 transferred HTTP bytes, including response metadata.

## Stability / audio

- Unmodified offline HTML: 120 real seconds, 310 movement commands, 14 manual pause/resume cycles, 3 restarts. No unauthorised network calls, unexpected pause or JS errors. Forced-GC heap 2,814,144 → 3,532,264 bytes (peak 3,579,372); process RSS is a broader OS measure in stability.json. A short test cannot prove absence of leaks.
- Original procedural audio measured at the synthesizer output using a real Web Audio analyser. Music-only RMS 0.00633, SFX-only RMS 0.09060, portal mute and user mute measured zero. No claim about physical speaker listening.

## External gates

Human fun/retention, iPhone/Android/Safari device performance, true partner SDK/ads/consent/cloud sync, Poki Inspector, partner dashboard checks, commercial agreements and GameDistribution ID are not confirmed by these tests. No game was submitted or uploaded to a portal.

Evidence: docs/evidence-v3/*.json. Reproduction commands and official sources: PORTAL-V3.md and PORTAL-CHECKLIST-V3.csv.
