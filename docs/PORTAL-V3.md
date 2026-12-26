# Scrapwhip 3 | Distribution and platform checks

Public official pages reviewed 2026-12-26. These local variants are not invitations, submissions, certifications or commercial approvals. No uploads were made to portals, no contracts signed, no production ID issued. Do not send all variants to portals before choosing a distribution strategy.

| Target | Local artifact / implementation | What remains for the owner |
|---|---|---|
| Standalone | Self-contained UTF-8 HTML; no SDK, external assets, analytics, purchase flow or account. | For iOS Safari use a private HTTP host on your own Wi-Fi (README); Quick Look is not an HTML5 game runtime. |
| Universal | Root index.html in deterministic ZIP. Relative, offline-capable without a service worker; arbitrary subdirectory/iframe. | No claim that every portal accepts this build. |
| itch.io | Separate SDK-free HTML ZIP. Select HTML game, playable in browser, mobile friendly, responsive embed. | Check project visibility, rights, metadata, cover and truthful AI disclosure before publishing. See [HTML5 guide](https://itch.io/docs/creators/html5), [creator quality](https://itch.io/docs/creators/quality-guidelines). Env-dependent browser iframe storage can be denied; game remains playable. |
| Poki | Official v2 JS loader; bounded initialization without blocking play after failure; loading finished and deduplicated gameplay lifecycle; no ad timer. Request commercial break only for indicated intent to continue after a session. Reward optional; grant only on a strict true result. Genuine ad promises have no unlock timeout. | Inspector, approved domains, consent, live ads and playtests not run. Review public build and alternative distribution with Poki before any agreement. [SDK](https://developers.poki.com/guide/sdk-html5), [game events](https://developers.poki.com/guide/game-events), [requirements](https://developers.poki.com/guide/requirements-quality), [safety](https://developers.poki.com/guide/content-player-safety), [Inspector](https://developers.poki.com/guide/inspector), [thumbnail](https://developers.poki.com/guide/game-thumbnail), [partnership](https://developers.poki.com/guide/revenue-deal-types). |
| CrazyGames Basic | Independent output path and ZIP. Official v3, gameplay start/stop, locale, mute overrides, account events, Data storage, SDK safe-area variables. No ad requests, ad API code or reward CTA in the Basic build. | First submission tier; test in Preview/QA Tool. Enable Progress Save setting; check real guest/auth transitions, quota/errors, safe areas and actual download with live SDK. [Launch requirements](https://docs.crazygames.com/requirements/intro/), [technical](https://docs.crazygames.com/requirements/technical/), [SDK](https://docs.crazygames.com/sdk/intro/), [app insets](https://docs.crazygames.com/resources/crazygames-app/). |
| CrazyGames Full | Independent build includes midgame and opt-in rewarded SDK requests; input/audio locked until finish/error; no double grants and no progress depends on ads. Host mute overrides both SFX and music. | Full Launch only after portal invitation. Test ads, offline mode, cloud progress, media, live SDK and technical QA. [ads rules](https://docs.crazygames.com/requirements/ads/), [video API](https://docs.crazygames.com/sdk/video-ads/), [game module](https://docs.crazygames.com/sdk/game/), [Data](https://docs.crazygames.com/sdk/data/), [covers](https://docs.crazygames.com/requirements/game-covers/). |
| GameDistribution | TEST-ONLY build simulates named events locally, without an external SDK request, real ad or invented ID. Production build requires an assigned 32-hex gameId; it sets GD_OPTIONS and loads only the official SDK. Callback pause/start, preroll, non-gameplay midroll and reward completion. | Real assigned ID and developer account required. Enable rewarded ads and test actual iframe preroll, pause, complete and error. See [SDK](https://github.com/GameDistribution/GD-HTML5/wiki/SDK-Implementation), [reward](https://github.com/GameDistribution/GD-HTML5/wiki/Rewarded-Ads). |

## Reproduce

    npm ci --ignore-scripts --no-audit --no-fund
    npm run build
    npm run verify:build
    npm test
    npm run package:all
    npm run qa:platform              # optional Playwright and installed Chromium required
    GD_GAME_ID=<your-assigned-id> npm run build:gd
    npm run verify:build && npm run package:games

Do not supply placeholder or invented production identifiers. Quote a real value for GD_GAME_ID in your local shell. Test-only entry is clearly named and cannot call real ads.

**Limits / user experience.** Current CG technical docs: 1,500 files, 250 MB combined, initial download ≤50 MB (≤20 MB for mobile homepage eligibility). Data module has 1 MB capacity; failure/read-before-write protects prior records and avoids a remote blank save. SDK owns account switches and guest data sync. Basic ads prohibited. In the native app use the official SDK CSS variables, not iframe env() alone. Traditional keyboard/click/touch controls, menus and secret-free ZIP are local engineering checks; human fairness/appeal and actual acquisition/retention remain unknown. No user accounts, multiplayer network, third-party analytics, payments, chat or purchases are added. Local 2P is same-device only.

**Rights / exclusivity.** Poki describes both web-exclusive and nonexclusive agreements; the standard exclusive arrangement encompasses open web and web-based channels. Existing public GitHub/Pages history and planned portal redistribution **must be disclosed and discussed**, never removed silently. Decide Poki-exclusive vs multiple nonexclusive platforms before scheduling release. Do not infer individualized economics, a license grant, approval or permission from public help pages. Other portal contracts, private form fields and moderation outcomes were not independently accessible without submission. No portal review was simulated.

**Audio and graphics.** The instrumental Flywheel Shift is composed as original procedural bass, struck notes and metal brushes with a 16-bar arrangement at 106 BPM; the drive layer responds to speed. Generated entirely by the Web Audio graph inside the game. Existing and new synthesized engine/chain/destruction sounds use no recordings. Original project illustration and programmatic artwork retained; review declaration of AI assistance and legal ownership before a commercial release. Barlow Condensed is shipped with its SIL Open Font License and copyright notice, including smaller WOFF subsets of the existing licensed fonts.

**Verification classification.** Unit tests use local mocks, not platform approval. Actual JavaScript, canvas, local offline audio and iframe tests use installed browser engines. Physical iOS/Android, portal account QA, click-through ads, genuine external SDKs with production approvals and human playtest remain separate gates. See release QA and local browser evidence for the precise tested revision.

**Change of test contract.** The 2.0.1 aim/input/smoke tests assert a tap-generated active strike and held-direction repeats (explicitly removed in 3.0). Their original files remain for comparison; execute them against the exact earlier checkout with `npm run test:legacy -- /absolute/path/to/v2.0.1`. Production CI runs 3.0 physics, campaign, progression, manual/automatic pause and SDK regression suites instead. This is a rule change, not a renaming of a failed legacy assertion.

A machine-readable criterion-by-criterion companion, with local evidence separate from portal checks, is in [PORTAL-CHECKLIST-V3.csv](PORTAL-CHECKLIST-V3.csv).

### Optional reproducible browser tooling

The main build, archive and game-rule suites have no npm dependencies. For the separate browser suites, install the matching Playwright tools in an isolated temporary directory on your own computer (tested with Playwright 1.62.1) and set NODE_PATH to that directory’s node_modules. In that directory install the npm package playwright@1.62.1 and run its local playwright install chromium command (or chromium firefox webkit for cross-engine QA). A Playwright-managed **executable** may instead be supplied via SCRAP_CHROMIUM when invoking:

    npm run qa:platform
    npm run qa:audio
    npm run qa:perf
    npm run qa:soak

qa:platform reads the intentionally extracted, checksummed package outputs from delivery-v3 (override SCRAP_DELIVERY_DIR). qa:perf measures a local throttled cold load plus explicitly instrumented stress scene; qa:soak runs two real minutes of unmodified offline HTML through ordinary controls. Both accept the built HTML path as their first argument. Their browser runs write JSON evidence into docs/evidence-v3. The supplementary independent scripts named qa-v3-* accept QA_CHROME, QA_FIREFOX and QA_WEBKIT. No browser binary or Playwright library ships in the player-facing editions.
