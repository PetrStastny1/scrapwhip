# The Foundry: garage and reward ledger

A short cable after contract one is a free handling alternative, not “+1 power”. The second distinct contract unlocks the first purchasable chassis, for 145 parts. Three-star players can afford it at this point; two one-star clears give 138 parts, so another star or the next contract is enough. An experienced driver can finish the campaign with the starter vehicle. Unlocking a contract never checks the player's balance or parts.

## Player choices

All 12 vehicle profiles use independent multipliers for top speed, acceleration, steering, grip, mass and spin, plus absolute starting hit points. A buggy launches and turns quickly but has five HP; the twelve-HP truck has slower acceleration and a wide response. Look in `src/progression.js` for the precise numbers (each entry includes a short English and Czech trade-off). New vehicle shapes occupy sprite IDs 14–17, leaving legacy rival IDs 8–13 intact. A migrated garage retains the eight original vehicle IDs.

The eight heads are iron, heavy, spike, arc, blast, twin, magnet and return spring. The four chains are stock, short, long and elastic. A player's selection combines with the chassis and permanent equipment; declining to buy never gates a campaign objective. Seeded daily and local versus use common baseline equipment for fairness. Permanent grades cover engine, suspension, roll cage, nitro, chain rig and striker plate. Each has four grades costing 160, 380, 820 and 1,420 respectively, gated at 0, 5, 18 and 40 distinct completed contracts. Upgrades are shared across the garage, not repurchased per car.

| Contract milestones | Equipment or money |
|---|---|
| 1 | Short chain, free. |
| 2, 4, 5 | Rally car / heavy ball / buggy available to buy. |
| 10, 20, 30, 40, 50, 80 | Drift coupe / electrical head / spring chain / monster truck / twin head / return-spring head, free. |
| 100 | Champion's Event Horizon chassis, free. |
| Each boss | 100-part bounty above the normal contract's first-clear reward. |

The full catalogue includes more purchase milestones. Twelve earned badges cover contracts, boss, tuning, stars, loadouts, arena wave and campaign finale. The garage can show the next attainable piece with remaining contracts and parts.

## Measured ledger behavior

`node tests/progression-v3.cjs` walks all 100 campaign IDs *through the reward ledger*; this tests progression, not physical completion. Each receives one star then three then a lower-scoring duplicate. Best stars, high score and fastest successful time are retained independently; exact repeats pay zero. First-clear pay is 48 + (5 × world number), plus boss bounty, plus 16 for each newly earned star. All 300 stars on all 100 contracts produce **13,350 parts**. A complete one-star campaign produces 10,150 parts. Buying all nonfree vehicles costs **8,735**; heads **3,030**; chains **450**. The all-gold campaign buys all 24 equipment choices and leaves **1,135** parts, if the player doesn't also purchase tuning. All 24 optional tuning grades cost 16,680. Paid tuning isn't necessary to unlock contracts. At six distinct contracts, even a hypothetical unlimited balance cannot unlock the late vehicles, ball heads or grade 3–4 parts.

Endless and Daily use `arenaPay(game)`: first 12 collected scrap units bank at 100%, next 88 at 65%, next 300 at 34%, then 16%; add 6 parts per completed wave and round down once. These numbers always accumulate within a run. At each checkpoint credit **only the positive difference** from this run's total previously banked; never re-award earlier loot when pausing, opening a shop or returning from an ad. Contract, training, duel and boss replay do not use this payout. Performance is rewarded; no passive clock or daily attendance bonus. Time-to-unlock, spending choices, enjoyment, retention and demand are not human-validated.

## Save & developer integration

- `Progression.read(storage, {cs,reduce})`; null/disabled storage safely creates a session-only save. `Progression.write(storage,save)` returns true only after a primary write succeeds. Two independent v3 book slots retain a previous good revision. Corrupt primary falls back to the most recent valid slot then the old legacy save. No read modifies the original `scrapwhip.aim.v1`.
- `Progression.from(raw, defaults)` normalizes imported data and removes unsafe IDs or unusable fields. Physical upgrades have fixed caps. Legacy balance, owned/selected chassis, best score, wave, daily seed/record, language, sound and reduced-motion preference survive. Equity holds even if the player owns a later chassis without campaign clears. New engine caps are not retroactively charged.
- `Progression.loadout(save)` yields canonical game-side multipliers. Pass as fifth argument to `SW.create` before first simulated tick. All derived numeric quantities are finite. Tune amount appears in `visualGrade`.
- `choose(save, kind, id)`: buy-and-equip, equip owned gear for free, or buy one part grade. Returns false for wrong ID, insufficient parts or unmet gate. Kinds: vehicle, ball, chain, part. `info` contains ownership, equip state, cost, grade, and gate; `nextReward` gives the next available goal and localized labels.
- `complete(save, contractId, stars, score, elapsedSeconds)` is idempotent on a repeated outcome; call only for an actual successful campaign contract. `isOpen(save,id,orderedIds)` checks the predecessor's completion. Alternate modes must not pay campaign credit. Records use stable W01-01…W10-10 identifiers, not translated names.
- `sync(save)` awards any newly earned free gear/badges, reflecting external score/wave changes. `summary(save)` yields counts. A save is written only locally unless a designated portal adapter invokes the platform’s authorized data service.

Additional tests cover old-save preservation, repeat migration via read/write, malformed JSON, invalid fields, disabled storage, quota failure and previous-slot recovery, cheaper gear reselection, gated purchases, all 24 grade purchases and exact prices, distinct vehicle vectors, and 1,000 incremental arena reward samples. No claim of untested account switching or device cloud persistence is made here.
