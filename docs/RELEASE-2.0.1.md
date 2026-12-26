# Scrapwhip 2.0.1 — mobile pause hotfix

- Visible-window blur no longer opens the pause menu; keyboard and mouse controls are released, active touch continues until the normal release/cancel event.
- True page hiding/navigation still stops and pauses gameplay; deliberate pause/resume is unchanged.
- Pause control ignores dragged/cancelled or stray pointer clicks, while deliberate taps and keyboard-accessible clicks work.
- No changes to game content, saves or physics.

Independent Chromium 158 mobile emulation (390 × 844): reproduced the old bug by clicking a real button in the parent of a visible iframe; trusted window blur with hidden=false changed run to pause. Repeated on the exact new build: run remained run and subsequent real touch worked. Tested touch swipe on pause, deliberately tapping pause, drag-return click rejection, live drag during a simulated visible blur, simulated hidden/visible transitions and explicit resume. All passed. These are browser/emulated-lifecycle tests, not physical iOS Safari results.

All existing npm tests, new pause regressions, and all four build artifact verifiers passed.
