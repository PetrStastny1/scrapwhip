# Scrapwhip 3 · the contract book

The campaign is a set of 100 explicitly written jobs, not ten scripts replayed with different seeds. Each has an English and Czech title, a unique ordered objective program, a selected physical hazard layout, a par time and a clean-driving target. Even if every coordinate, time, seed, title and color is removed, **all 100 objective programs remain different**. That is a structural check, not a claim that every job will feel equally different to a person.

## What the player does

Build momentum by driving past a target, then turn across it so that the ball carries through. The car is immediate; the mass is not. Take a quick line for par, or make a wider pass to preserve health. Jobs mix that skill with driving, towing, timing, escort work and choosing the order of parallel targets.

| District | Drive hazard | Champion's signature |
|---|---|---|
| Salvage Yard | Spring bumpers repel the body. | Clawfoot's close-range warning ring. |
| Dune Circuit | Marked gust lanes displace cars sideways. | Sand Skater sends paired warnings down the attack lane. |
| Pressworks | Conveyor lanes carry the car, not the ball. | Stamp King signals three press dies across the driving line. |
| Glacier Quarry | Polished patches retain forward motion. | Blue Mammoth marks current and projected crossings. |
| Container Bay | Moving ferry decks push cars out of their lane. | Harbormaster traps the flanks, leaving space straight through. |
| Skyhook Site | Loads swing from cranes. | Counterweight drops two offset loads near the predicted route. |
| Caldera Run | Vents show a warning before a hot burst. | Cinder Roller's three offset vents leave rotating gaps. |
| Neon Belt | Driving through lit induction strips charges nitro. | Afterimage marks its current and reflected positions. |
| Signal Depot | Rotating scanner lines are dangerous while active. | Watchtower sweeps three warning sectors. |
| Ion Foundry | Magnetic wells pull cars off their original line. | Split Horizon combines predicted and flanking marks. |

Each district also introduces a differently driven patrol opponent: weaving interceptor, sand slalom, grid tracker, predictive skater, circling tug, stop/start crane rig, close-range sprinter, switchback runner, beacon flanker and pulsing magnetic pursuer. It can be struck by an energized ball and temporarily removed. Boss bouts have distinct paths, increasing durability and telegraphed attack footprints; the separate boss menu runs **only** the champion, not the introductory contract legs.

A one-star finish opens the next route. The second and third stars are independent optional goals: finish within par, and finish within the damage allowance. A missed par does not stop progress. A separate, more generous job deadline permits recovery. A hit still counts against a clean run even if a subsequent pickup repairs the body. No paid upgrade or advertisement is needed.

## Authoring

`src/campaign.js` contains the catalogue, explicit site coordinates, authored scenery formations, deterministic objective logic and world overlays. A line is

    English title|Český název|objective stages|feature positions|time basis

For example, Salvage Yard’s **Breaker's Choice** is `bH+vDE dB eO`: light a real barrel chain at H and intercept the moving D→E cart in either order; carve an arc around the B pylon; leave at O as the escape perimeter closes. A later **Signal Split** uses `uA+uE sB nK`: two timed barriers in either order, then a strike and a speed gate. Parallel objectives are distinct from sequential ones.

| Token | Rule |
|---|---|
| g | Cross a pass-through checkpoint. |
| s | Hit the marked structure with real ball energy. |
| v | Intercept and strike a moving cart. |
| d | Sustain an arc around a pylon; wiggling does not accumulate absolute turn. |
| b | Detonate a train of three real barrels using the shared arena propagation rule. Nearby objects and active marks can be destroyed. |
| t | Couple a trailer and bring its body, not merely the car, into the unload bay. |
| h | Rendezvous and stay with the moving service rig. It loses integrity if abandoned. |
| q | Drive inside the marked work ring; stopping does not count. |
| n | Cross while above the threshold speed. |
| a | Break two armor plates; the cap per impact requires at least two contacts. |
| u | Cross during the open part of the signal cycle. |
| e | Escape through the gate before the contracting perimeter catches you. |
| o | Defeat that world's unique champion. |

The 60 hand-placed peripheral/approach salvage formations are filtered against nearby active routes. Boxes and barrels use actual arena collision, shatter, chain effects and collectable salvage rather than sprite-only decoration. The first yard frames a central approach with two banks of wreckage.

## Verifiable evidence

Run from the root of the source tree:

    node tests/campaign-playthrough.cjs --write
    node tests/campaign-playthrough.cjs --saved
    node tests/campaign-playthrough.cjs --bosses --write
    node tests/campaign-playthrough.cjs --bosses --saved
    node tests/campaign-playthrough.cjs --mastery --write
    node tests/campaign-playthrough.cjs --mastery --saved
    node tests/campaign-control-census.cjs --full --write

The reference policy drives the default car/ball through production `SW.tick` using ordinary steering, guide and nitro inputs at 120 Hz, on the production per-contract seed. It cannot change position, health, time, stage, goals or outcome. The included replay reads the encoded control stream from disk into a fresh unmodified simulation and requires the same awarded stars, final score and time. This is a feasibility demonstration, **not an optimum or a human playtest**.

* **100/100 campaign contracts** and the separate training course completed on the stock vehicle. Every recorded control stream replayed exactly from a fresh start; all used the first reference variant. Campaign reference solutions ranged from **0.84 to 16.37 seconds** on this policy. The 100 campaign routes earned **266/300 stars** on the first reference pass.
* A separate mastery search tested 396 input-route variants across all 100 contracts and the training course. **300/300 campaign stars** were obtained on the stock vehicle; training also received three stars. All 101 resulting control streams replayed from disk into fresh games with identical stars, times and scores. The hardest contract for this policy was W09-10: its 142nd tested route completed in 12.65 seconds with no damage. This proves technical attainability, not that the human challenge curve is ideal. See `mastery-v3-routes.json` and `mastery-v3-inputs.json.gz`.
* **10/10 isolated champion bouts** completed and replayed from saved inputs; each launched without preliminary tasks. Reference times **3.87–10.46 seconds**. Ordinary campaign completion also separately included all ten champions.
* See `docs/evidence/campaign-v3-routes.json` for all times, scores, stars, damage, exact seed, input digest, stages and chain reactions. `campaign-v3-inputs.json.gz` contains the actual per-tick controls for all 101 routes. The separate `boss-v3-routes.json` and `boss-v3-inputs.json.gz` record the isolated bouts.
* `docs/evidence/campaign-v3-controls.json` breaks negative-control play down by world and contract. Standing and repeatedly tapping a marked objective won **0/100** runs; random directions with occasional boost won **95/800** (11.875%), and continuous circular steering won **25/800** (3.125%). Eight reproducible input phases/seeds were used per contract for the mobile policies; fixed-map stationary play needs just one trial. The runs continued until win, wreck, or the contract deadline. These campaign tests supplement, rather than replace, the matched before/after five-policy Endless study.
* `docs/evidence/campaign-v3-catalog.csv` is the bilingual level index for human balancing. It separates the human playtest status (not run) from the automated reference result.

The HUD and all objective messages work in English and Czech. No external account, leaderboard or personal identifier is used. Physical phone comfort, human comprehension, fun, replay demand and commercial acceptance still require human playtests; a perfect information controller completing a job in a second does not predict a first-time player's result.
