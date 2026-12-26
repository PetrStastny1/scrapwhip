# Scrapwhip 3 | die-cast visual system

## What the silhouette tells the player

The player, chain and ball use the darkest outlines. Equipment is built from local Canvas paths: no downloaded vehicle photographs, third-party model packs, logos, fonts from a CDN, or runtime-generated images. An ochre car is the default across the districts. A world is not just a tint: dune ripples, quarry fissures, presswork rollers, dock seams, scaffolds, night crossings, airstrip lines and ion-floor panels provide different geometries and landmarks. Arena scenery is cached at a fixed size; the camera never scales up the cache based on device pixel ratio.

The 12 vehicle bodies differ in footprint, wheelbases, roofline and equipment. Examples include an exposed-cage buggy, rear-bed pickup, six-wheel hauler, open rear-engined racer, and open-sided chamfered prototype. Ten boss bodies have separate recipes. Tuning accumulates physical fittings on the selected body in both the showroom and active game. Eight ball rig finishes use different profiles or bands; twin rig is two actual moving bodies, not two circles painted on one hitbox. Chains and the six upgrade components have their own showroom illustrations. The garage uses the active game renderer, not a promotional replacement.

Slack is a curved chain, tension straightens it, and motion notches accompany brighter trails. The small direction mark extrapolates current ball velocity rather than suggesting a shot that the game cannot make. The player ring, short hit flash and target marker remain distinct from ground painting. Functional objective structures are drawn at their actual campaign coordinates. Reduce camera movement and disable sound independently in settings.

## Evidence, not playtester or hardware certification

- `tests/visual-art-v3.cjs` draws ten arenas, 12 cars, ten boss rigs, eight ball finishes, eighteen garage equipment views, and five tuning views in Chromium. The outputs in `evidence/art-v3` are *contact sheets*, not normal gameplay.
- `tests/visual-worlds-v3.cjs PATH/TO/index.html` serves the actual unmodified local HTML release, navigates the campaign map, selects contracts using a locally unlocked profile, sends normal inputs, then captures 10 desktop worlds and four Czech portrait emulations, plus the two garage layouts. The run log pins the HTML hash and browser version. No target portal was contacted and no physical phone was used.
- Test commands with a locally installed Chromium: `CHROMIUM_PATH=/path/to/chrome node tests/visual-art-v3.cjs`, `CHROMIUM_PATH=/path/to/chrome node tests/visual-worlds-v3.cjs dist/index.html`. Use a full Playwright install when no standalone executable is passed.
- Runtime safeguards: off-screen entity rejection, bounded cached rotated sprite variants with fewer large angles on ordinary enemies, single decorated ribbon for a taut chain, three ribbon sections for slack. These are rendering changes only; simulation and collision steps are unchanged. See performance QA for measured frame times and limitations.
