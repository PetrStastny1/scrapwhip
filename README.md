# Scrapwhip 2.0 — Demolition Arena

An original bilingual, single-player arcade survival game with a local two-player duel. Drive an armored car, aim a wrecking ball on a chain, strike enemy cars, collect parts and choose upgrades. This revision is a substantive rebuild of the original locally delivered Scrapwhip (offline SHA-256 `783f4e7b57a77d918aaac303ace724a26d8e57cf5da7366b47d2c3f9e4d8116a`), not a public release or portal approval.

[Play on GitHub Pages](https://petrstastny1.github.io/scrapwhip/)

## Controls

- **Touch (Solo/Daily)**: tap a nearby car for an aimed strike; hold and drag a finger to steer directly toward the displayed point; lift to release an aimed swing. A very short hold is treated as a deliberate tap, avoiding an unwanted drive movement. Nitro is the labeled button.
- **Mouse**: hold and steer with the cursor, release to swing. A short click targets a visible point. Use right click or Space to boost.
- **Keyboard**: arrows or WASD drive/aim, a direction press sends a swing, and held direction repeats after cooldown; Space boosts.
- **Local Duel:** both players share the screen; P1 WASD + Left Shift, P2 arrows + Enter. On touch each starts a drag on their half, lifts to swing and double-taps to boost.
- Pause via the clearly labeled button, P or Escape. Sound and reduced motion are user options.

A precise active swing deals meaningful damage; passive chain contact needs real angular motion, and armored targets deflect glancing blows. Stationary overlaps cannot score automatically. Your first intended swing should make a wreck immediately, then incoming enemies require further choices. Score multiplied by consecutive wrecks; repair, nitro, barrels, and careful routes can sustain a stronger run. Three arena themes, boss encounters, ten upgrades, eight car cosmetics, Solo, deterministic UTC Daily, and local Duel remain available.

## Install / build

No backend or runtime dependencies. Install Node >=20 and Python 3, then:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm run verify:build
npm test
node tests/v2-gameplay-rules.cjs
npm run package:all
```

Open `dist/index.html` or the standalone `Scrapwhip.html` in a browser. On phones use the private HTTPS preview or a trusted local server. Separate local Web/Poki/CG Basic variants exist; see `docs/PLATFORM.md` before commercial submission. Do not copy the source test harnesses into production bundles.

## Evidence and sources

- `docs/BALANCE-V2.md`: independent reproducible baseline and final action-policy comparisons; seeded simulation, not human playtesting.
- `docs/PLAYTEST.md`: physical phone and blind human testing instructions.
- `docs/RELEASE-V2.md`: complete patch summary, actual browser, balance and performance evidence.
- `docs/evidence/`: quantitative independent QA measurements.
- Barlow Condensed font distributed with original OFL in `fonts/OFL.txt`. Existing cover is an original AI-assisted illustration supplied as part of the baseline. Gameplay objects, arenas, logo, animation and effects are original code-native assets; no new external assets or paid APIs. Original procedural WebAudio sound effects preserved.
- Development and testing used an isolated copy. The owner subsequently authorized this GitHub / GitHub Pages publication; no commercial portal submission, contracts or payment occurred.
