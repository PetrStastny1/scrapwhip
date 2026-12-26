# Scrapwhip 2 — controls, collision rules and staged opening

## What failed in the original

Passing angle and grip unit tests was not proof of good touch control. Independent Chromium observation of the original 430×932 viewport showed a 350 ms press on a visible rival moved the car **0 units**; swipe release used relative stick direction, which disagreed by about **99°** with the visible world direction in one observed gesture. A stationary cable could damage a rival on contact. A blind repeating square steering bot completed far too much of the run (see paired policy census). The new implementation changes the rule itself; it does not merely relabel the old controls.

## Revised controls

- **Solo / Daily, touch:** quick tap a visible target to strike it; hold the finger on a point and drive toward it; drag anywhere to change intended point and steer immediately; release to swing. A stationary touch under 70 ms is a pure tap, avoiding an unexpected step. A real motion greater than 4.5 CSS px steers immediately, before that timer. The hold initially stores the point in world coordinates and approaches the original selected point; a subsequent drag changes the intended point to the current visible location. Close to the chassis the last valid heading is kept rather than flipping from sub-pixel jitter. The visible dashed ray indicates the impact direction. Nitro remains an optional, reachable HUD control.
- **Mouse:** hover to aim; press/hold to drive toward the pointer; release or quick-click to strike. A rapid click can land without moving the chassis substantially. Keyboard WASD/arrows also work: a deliberate direction tap strikes, a held direction drives and sweeps at a lower automatic rate; Space or Shift triggers nitro. A new keyboard diagonal within the draw-in may refine an initial chord.
- **Local two-player Duel:** each half retains its relative touch stick, with a moving origin accepting a short reversal without waiting to cross the entire old stick. Lift to strike; double tap to boost. On keyboard Player 1 uses WASD and left Shift; Player 2 uses arrows and Enter.
- Pointer capture, cancel/lost capture, pause, blur and visibility changes do not leave a phantom held steering vector. Exact inverse camera projection accounts for zoom, isometric Y and rendered cosmetic shake; canvas rectangle scaling is handled. A touch selects an actual ground-plane point, not just an angle from a thumb origin.

## Revised collision and pacing

120 Hz simulation; direct steering changes velocity in the first tick. Body artwork eases independently into the steering angle. A weighted, damped cable follows the vehicle when not striking. An explicit swing has a 50 ms base draw-in and 111 ms outward curved arc, with a short follow-through (perks increase speed). A world-point swing updates its target angle relative to the moving chassis without automatically retargeting a rival. The tip's swept segment collides against the rival's swept center; a durable target receives only one active hit per swing instead of repeated overlapping damage. Wind-up and stationary contact are unarmed. Fast angular drift can earn a weaker glancing hit, but armored Haulers deflect that attack; full aimed strikes and nitro still damage them. The Lancer locks a predicted lane during its visible charge rather than homing after its launch. Hit immunity and decaying knockback avoid a continuous stun-lock.

A first yellow-car swing can wreck the visible rival at `(155,-46)` immediately. The first wave begins with only two enemies and contains eight. Additional rivals arrive progressively (about one every 3.15 seconds in solo); early easy feedback remains, while the first perk choice becomes a meaningful milestone. In later waves some enemies cut ahead of a moving player from a safe spawning distance. Repairs appear for a badly damaged player under the documented fairness conditions, not as unlimited automatic healing.

The first iteration removed standing damage and added the aimed arc; the second corrected absolute touch semantics, slowed blind held-repeat to ~1 s and staged the first wave; the last added genuinely distinct enemy responses. The paired census in the balance report uses identical deterministic policies before and after. No bot policy is treated as a human enjoyment measurement.

## Reproduction and evidence

All commands from the Source root:

```sh
node tests/aim.cjs
node tests/input.cjs
node tests/v2-gameplay-rules.cjs
node tests/v2-controls-real-browser.cjs  # optional Playwright + Chromium; can pass an offline HTML file
```

`tests/aim.cjs` retains original 128 direction/distance fixtures, all still passing; `tests/input.cjs` preserves split-stick checks and explicitly replaces old solo-relative expectations with the new direct-target contract. Real gestures, pointer/touch cancellation, diagonal chords, camera movement, nonzero/scaled canvas bounds and the 70 ms distinction are covered. `tests/v2-gameplay-rules.cjs` checks idle overlap, one active hit, 16 moving world-point rays, glancing armor, staged first wave and six controlled first rewards. Recorded first wreck 0.133 s simulation time in each seed; first perk shop 19.883–20.183 s. A person still has to discover/tap the target; no human time is inferred.

`evidence/qa/v2-controls-direct-browser.json` records actual browser automation on isolated offline builds, with read-only observation and real CDP touch or mouse events, 390×844, 430×932, 1366×768. Latest trace: quick click/tap killed one rival on all three profiles, car travel 0; a held target moved the car 67.2/71.2/75.2 world units respectively over ~317–358 ms simulated intervals. Targeted drag reversed x velocity from +238 to about −236 world units/s. The observed release angle matched the selected world point to recorded precision; this does not assert every moving rival is guaranteed to be hit. No page errors or external requests. This desktop Linux Chromium emulation is **not** iPhone Safari or a physical mobile device, and its measured timing does not prove a human finds the controls enjoyable. Tests use optional Playwright browser tooling independent of the runtime.
