# SCRAPWHIP 3.0 — The Wrecking Arena

A bilingual HTML5 demolition driving game. The car is both the control surface and the engine of an inertial wrecking ball. Drive, carve a corner, let the chain tighten and send its actual moving mass through the target. A stationary tap produces no destructive swing.

## Play

Open the offline HTML on a desktop browser or serve the HTML5 build through HTTP. On iPhone, use Safari with a hosted HTTP/HTTPS version (iOS Quick Look may not run downloaded HTML scripts). The project does not require an account or a backend.

- Mouse/touch: hold toward a point or drag; turn sharply to build energy. Release to gently redirect a moving ball. Tap Nitro for a short attack/escape burst.
- Keyboard: WASD or arrows steer. Space/Shift boosts; X offers a directional guide, not a free strike. P/Escape pauses.
- Local duel: P1 WASD + Shift, P2 arrows + Enter; touch players each use their half of the screen and double tap for Nitro.
- A true hidden page pauses, stops audio and releases input. Foreground focus changes do not open the pause overlay. Touch drags crossing the pause button do not activate it.

## Modes and progression

100 authored contracts in 10 districts. The contracts use arranged targets and staged combinations of demolition, traversal, arc/speed challenges, moving targets, escorts, towing and district bosses. Three-star goals distinguish completion, target time and damage. Each district introduces a themed hazard.

Training is non-scoring; unlocked bosses are replayable. Endless arena and Daily UTC challenges have independent run records. Local duel is same-device. Six permanent tuning categories, 12 cars, 8 ball heads and 4 chain types have different physical attributes. Budget and unlock gates are optional sidegrades, never required to access a new contract. Original local save data under `scrapwhip.aim.v1` are retained; v3 migrates into separate primary/backup slots.

## Build and tests

Node.js ≥20 and Python 3; no mandatory npm dependencies for build/logic tests.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm run verify:build
npm test
npm run package:all
```

Local browser preview of the static build:

```sh
python3 -m http.server 8080 --directory out/html5
```

Open http://localhost:8080. For a device on your own Wi-Fi, open the computer's LAN IP and port 8080; ensure your firewall permits the connection and don't expose the server publicly. The development source uses original vector/Canvas art, original synthesized audio and included OFL fonts. The standalone game does not contact the network. The platform-specific editions include their own SDK integration; GameDistribution is TEST-ONLY until its real assigned ID exists.

## Release notes and evidence

- [Campaign and completion evidence](docs/CAMPAIGN-V3.md)
- [Permanent progression and migration](docs/PROGRESSION-V3.md)
- [Official platform requirements and remaining steps](docs/PORTAL-V3.md)
- [Competition and positioning](docs/MARKET-V3.md)
- [Independent QA](docs/QA-V3.md)

The older 2.0.1 test files and notes remain as historical comparison. Old tests that assert a stationary tap generates an attack are intentionally not v3 acceptance tests. No human retention claims, physical iPhone test or commercial approval are implied by automated verification.

No submission, payments or agreements have been made with gaming portals. Before publishing through multiple portals, resolve the rights/exclusivity strategy.
