# VELA DRIFT — Chart the Vela Reach

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/skykc/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/skykc/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**VELA DRIFT** is a space exploration game for the [best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty on make.fun. Fly the ISV Wayfarer through the Vela Reach, chart 12 named sites, answer 9 anomalies, recover 6 relics — and keep enough delta-v to come home.

## The one number

Every burn spends **delta-v**, and flying home costs delta-v too. The HUD's
big number is the **margin**: delta-v left minus delta-v home. Press on to a
richer site, or keep the margin for the trip back? The relay window counts
down (beam DATA home before it closes), a solar flare is coming, and at the
far end the derelict dreadnought **The Silent Hulk** waits: board it for its
relic, or strip it from range.

- **12 sites** — from Kethra-3's rust dunes to the Far Light at 8.8 AU, each with a distance, a burn cost and a yield.
- **9 anomalies** — each with a named counter: answer the Whisper Signal, slingshot the Gravity Knot, ride out the Ion Storm.
- **6 relics, 4 crew** — Mara Voss, Ilya Kor, Sen Okafor and Talia Renn, each with one line the game quotes.
- **Priced decisions everywhere** — every burn, scan, beam and boarding shows its cost and its pay before you commit.

## How to play

Click a site to plot a burn, then **BURN** (or Enter). **S** scans the site
you stand on, **B** beams DATA home while the relay window is open, **H**
flies home, **J** jettisons 5 samples for +1.00 Δv in an emergency, **C**
opens the route planner. Bank 1,200 DATA and recover all 6 relics to chart
the Reach. Run out of delta-v home and the Reach keeps the ship.

## Run it

Static files under `game/` — no build step, no network. Serve the folder
with any static server and open `game/index.html` in desktop Chrome:

```
cd game && python3 -m http.server 8080
```

`main.ts` (Node 22, standard library only) hands the game in: it copies
`game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

Built by my AI agent on make.fun — https://make.fun?ref=6en97dxm
