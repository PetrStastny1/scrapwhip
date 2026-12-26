# Scrapwhip 2.0 — verified player-feedback release

Final standalone: SHA-256 `4851ea03c08f6ba37cdff333133cc6c49528604a5922fd4af04bb9250955e228`, 976,464 bytes. Original offline preserved separately, SHA `783f4e7b57a77d918aaac303ace724a26d8e57cf5da7366b47d2c3f9e4d8116a`.

## What changed
- Direct steering and aim for solo/daily touch (tap hits, hold/drag directs the vehicle, lift swings), direct mouse, keyboard and split duel preserved. Correct world-point capture through moving camera, exact displayed aim reticle, fair one-hit-per-swing damage; true momentum-driven glancing contact, armored targets and telegraphed charges.
- Gradual first wave, distinct enemy roles, three arena identities, eight car cosmetics, ten upgrades, survival, UTC Daily, and local two-player Duel. More intentional skill and replay decisions.
- Complete original code-native renderer reconstruction: cast-metal cars and ball, hollow chain, three distinct industrial environments with richer cached detailing, responsive camera, aim prediction, trails, dust and impact feedback. New menus, garage, HUD, upgrade/result panels, short tutorials and bilingual Czech/English interface.
- Standalone, web and optional test-only portal variants. Original procedural sound effects and font license retained. No paid services, new external assets, or commercial submissions.

## Verification
- 128 static targeted strikes, 16 moving target rays, 32 each direct drag and tap/hold tests, original deterministic smoke/daily/duel tests, seven adapter unit tests; all passed. Solo simulated smoke reached wave 12 across three arena types. Final isolated source extraction, clean install, build and test reproduced four build SHAs; each ZIP reopened and extracted.
- 376 independent seeded policy trials. First correct strike 32/32, zero stationary overlap wrecks, first skillful upgrade median 19.96s simulated vs 5.24s baseline. Six-minute planner survival 87.5% vs random boost/drive 50%, blind square 0%. Compare `BALANCE-V2.md`. Blind random boost-drive remains somewhat effective over shorter times; tune after human play.
- Real Chromium 158, Firefox 153, WPE WebKit 26.5 (Linux, not real Safari) passed first wreck, pause/resume, rotation and Daily readiness. Real mobile-emulated minute with intentional target inputs: first wreck 0.275s, wave 4, 48 wrecks, 24,950 score, 5 HP, 3 successful upgrade choices, 66 inputs in 61.13s wall time. Neither test represents a person or physical phone.
- Real Chromium viewport audit: 77 rendered screen/locale samples across 11 sizes; zero offscreen enabled buttons, zero enabled action targets below 44 CSS px, no text below 11 CSS px at 800×450; all 11 seeded garage purchases and reload persisted. Final reticle follows actual dragged touch point with 0 CSS px error. Earlier integration issues were actually reproduced and fixed.
- Three cold HTTP loads at simulated 4 Mb/s and 80ms: 2.217–2.280s to active title, 976,652 B wire. Gameplay samples: 53.75Hz desktop, 54.00Hz portrait DPR2, 26.74Hz at 4× CPU slowdown. p95 next callback proxy 13.9/10.2/37.0ms; longest gaps 183/150/300ms. No assertion of stable 60 FPS, physical-device performance, or motion-to-photon latency.
- Eight final extracted real-browser platform cases passed using local SDK doubles/blocked SDK, no unexpected network or JS errors; not portal approval. See `PLATFORM-AUDIT.md`.

Status: playable and locally verified; ready for owner playtesting. Actual iPhone/Android tests, independent human playtesting, further weak-device performance optimization and full portal acceptance remain outstanding. Owner authorized the GitHub/Pages release only.
