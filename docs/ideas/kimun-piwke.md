# Kimün, piwke and fights: parked ideas (Dec 11, 2026)

Status: **parked by Brandon on Dec 11. Not in the game.** What is live is listed under "Live now". Everything else here waits for a decision.

## Live now (Dec 11)
- Level-up refills newen and lists the changes (piwke, fuerza, defensa before → after).
- Kimün bar under «kimün N» on the map HUD.
- One-time explanation after the first real win and after the first level-up.
- Pause menu: «Kimün» status in readable lines; new page «Cómo funcionan el kimün y los piwke».
- (Balance left as of Dec 7: full compensation both ways. The asymmetric rule and the ordinary bite ×1.3 were live for a few hours on Dec 11 and are now parked with the long-fights trial.)

## Parked: asymmetric balance and ordinary bite ×1.3
Below the expected hero: compensate (ratio^0.8, floor .6/.75); above: only partly (ratio^0.35, max ×1.2). Ordinary wekufü bite ×`ORDHIT` = 1.3. Effect measured: Lafkenche kimün 4 hit 6% → 8% of newen; Pewenche kimün 25 enemy newen 48 → 37. Only active with the long-fights toggle now.

## Parked: long fights (trial, MAESTRO copy only, off by default)
Toggle: Maestro menu, «Peleas largas (prueba)». Code: `LONGF`, `LF_HPR`, `LF_HP`, `LF_HIT`, `lfHP()` in src/battle.js.
Ordinary wekufü get more newen (×1.5 Lafkenche, ×1.8 Nagche, ×2.2 after), bite ×1, and above-curve newen grows less (ratio^0.15).

Simulation (tools/sim_longfights.js): 600 fights per case, real groups from each land's first map, hero at the checkpoint level, 20% wrong answers, always the collective ending, no specials or items.

| Land, hero on level | Rounds now | Rounds trial | Newen lost per fight now | Trial |
|---|---|---|---|---|
| Lafkenche (kimün 4) | 1.9 | 2.5 | 16% | 23% |
| Nagche (kimün 7) | 1.3 | 2.4 | 4% | 14% |
| Pewenche (kimün 12) | 1.7 | 3.2 | 6% | 18% |
| Williche (kimün 17) | 1.3 | 2.5 | 3% | 12% |
| Puelmapu (kimün 21) | 1.2 | 2.8 | 2% | 13% |

Finding: hearts start to matter (5 to 8 fights per rest instead of 20+), but 5 levels above curve barely shortens fights after Nagche (+1 strength per level is only 3 to 5% late in the game). Concern: longer fights mostly mean the same command repeated. Recommendation at the time: do not ship as is.

## Idea 1: mistakes cost piwke, not longer fights
- A wrong ending makes that round's wekufü hits bigger (about ×1.5), with a line saying why, e.g. «Te equivocaste: el wekufü aprovecha (−9)».
- Correct answers in a row soften incoming hits by 15% each, up to 45% after three; a mistake resets the streak.
- Ordinary bite comes back down, so a player who speaks well loses less than now and one who guesses loses more. Piwke become the budget for mistakes.
- Fits existing design: the defeat screen already lists «las respuestas que se te escaparon»; losing still costs no progress (Dec 10); tutorial exempt; Lafkenche milder (about ×1.25).
- Risk: beginners make more mistakes. Before building: simulate 10%, 20% and 35% error rates per land.
- Where in code: `resolve()` (wrong ending branch calls `enemyPhase()`), `hitP` inside `enemyPhase()`.

## Idea 2: levels unlock things
Keep +1 piwke / +1 fuerza; add a milestone every few levels, announced as «Nuevo: …», and show the next one in the Kimün menu.

| Kimün | Unlock (first guess; place them where players reach each land) |
|---|---|
| 5 | word-energy bar 3 → 4 |
| 10 | one more lawentuwün use between rests |
| 15 | word-energy bar → 5 |
| 20 | fights start with 1 word energy |
| 25 | first special in each fight costs less |
| 30 | one more lawentuwün use |

Before building: check how word energy (`S.sp`, `SPMAX`), the specials (`pickSpecial`/`doSpecial`) and lawentuwün uses (`S.lawuses`) actually behave.

## Idea 3 (mentioned): kimün should track learning more than fighting
Give reviews by the kütral and the nemülwe a bigger share of kimün, so levels reflect what the player knows.
