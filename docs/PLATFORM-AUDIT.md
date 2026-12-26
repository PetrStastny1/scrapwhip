# Platform audit scope (26 December 2026)

The requested result is a working private game, not a commercial submission. Rechecked the public [Poki requirements](https://developers.poki.com/guide/requirements-quality), [HTML5 SDK](https://developers.poki.com/guide/sdk-html5), [CrazyGames launch requirements](https://docs.crazygames.com/requirements/intro/) and [ad requirements](https://docs.crazygames.com/requirements/ads/) for the existing optional integrations. Our local tests cannot replace their authenticated preview tools or real SDK callbacks.

| Item | Scope/status |
|---|---|
| Offline / universal HTML5 | No required network, SDK, accounts or backend. Intercepted runtime request check and real local browser tests are in the platform evidence. Local save data only. |
| Poki load/lifecycle | Optional unverified build; local mock exercises load, first input, pause/resume and fallback. Missing script / failed init must not block title/play. No commercial readiness claim. |
| Poki monetization | Previous reward/retry/upgrade placement retained; adapter now suppresses duplicate calls and grants only confirmed rewards. Unit tests cover pending lock/error/reward. Real ads, all placement UX, provider timing and complete monetization review remain unverified. |
| CrazyGames Basic | Ad-free, no SDK; SDK optional in initial launch according to public docs. Live preview, final technical/data and editorial acceptance are unverified. Full integration not included. |
| All variants | Physical phone/Safari/Android validation, human retention, content/AI licensing disclosure, exact submission metadata, negotiated rights, accessibility and portal-specific checks still open. No account credentials/IDs or portal testing uploaded. |

An optional platform game ZIP isn't authorization to publish or transfer rights. For a first private game test use the offline file or universal HTML5 version, not an external SDK target.

## Local evidence for verified candidate

- `npm run test:platform`: seven adapter scenarios, including bounded init, pending ads, duplicate/rejected callbacks, explicit reward confirmation and isolation of a foreign host's SDK loader.
- Eight actual Chromium scenarios on extracted local package bytes: offline file; portrait Web/touch iframe; CrazyGames Basic; Poki local SDK double; blocked SDK; failed SDK init; artificially denied storage; sandboxed iframe with browser-denied storage. No unexpected external URL or JS exception. Actual key/tap/menu controls operated, focus/visibility changes deliberately simulated. Pause required explicit user resume; saved language was restored on reload except intentionally denied storage.
- Four game outputs reconstructed independently, ZIP integrity/extraction and byte-identical SHA-256 confirmed. See `evidence/platform-tested.sha256`, `platform-repro-build.log`, `platform-browser.json`. The latter records the precise files tested.
- Browser QA tool version: Playwright 1.62.1 / Chromium headless; not physical mobile hardware. A local SDK mock is not a live vendor advertisement.

## Final measured local performance

The verified offline SHA begins `4851ea03c08f`. Offline HTML 976,464 bytes; Web HTML 976,460 bytes; Web ZIP 605,300 bytes; gzip estimate 602,332 bytes. The local HTTP performance test actually transmitted **976,652 bytes** (uncompressed HTTP body plus transport accounting; inline data URI/font expansion excluded from the network counter) in each of three fresh Chromium contexts, throttled to 4 Mb/s and 80 ms latency. The menu became interactive at **2.217–2.280 seconds**; first contentful paint 2.324–2.408 seconds.

Twelve real input events per active first-arena profile, game audio enabled, shared Linux headless Chromium after the other QA captures ended:

| Emulated viewport | Average game rAF cadence | p95 frame interval | Worst sampled gap | p95 event → end of next game callback |
|---|---:|---:|---:|---:|
| 907×510, DPR1, 1× CPU | 53.75 Hz | 16.8 ms | 183.3 ms | 13.9 ms |
| 390×844, DPR2, touch, 1× CPU | 54.00 Hz | 16.8 ms | 150.0 ms | 10.2 ms |
| 800×450, DPR1, 4× CPU slowdown | 26.74 Hz | 50.1 ms | 300.0 ms | 37.0 ms |

The 60 FPS target is **not demonstrated**, especially under CPU slowdown. This is a short local scene sample, not performance of an actual phone or a long-session/no-memory-leak guarantee. An independent 61-second arena QA run is reported separately. Callback timing is neither full input-to-display latency nor a physical touchscreen measurement. No real ad service was contacted. Complete observations, heap snapshots, exact build hashes, and zero unexpected request/JS-error checks are in `evidence/platform-performance.json`.
