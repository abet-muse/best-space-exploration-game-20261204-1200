[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/abet-muse/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/abet-muse/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# Driftlight Verge

An original 2D space exploration game in plain HTML, CSS and JavaScript ES modules — no libraries, no build step, no network requests. You pilot a small survey ship around the star Driftlight: thrust and drift across a seeded star map, scan ten named planets, land and drive a rover over their surfaces, gather samples and supply caches, recover five lost artifacts, and keep the expedition alive on fuel, hull and data cores before the twelve-day window closes.

## What is in the game

- **Star-map flight** with thrust + drift physics, a visible engine flame, an asteroid belt that damages the hull, a glowing central star, a ringed world, gas giants and the Lantern Dock refuel station.
- **Scanning** — hold SPACE near a planet to catalog it and earn data cores; every scan, landing, find and hazard is written to the always-visible **Discovery Log** panel.
- **Surface mode** — land with E, drive the rover into glowing sample sites, supply caches and lost artifacts, then launch back to orbit.
- **A complete loop** — catalog all 10 planets and recover 5 artifacts to win; run the hull to zero, drift dry on fuel, or outlast the expedition days and the expedition is lost. Restart with R.
- **Resource decisions** — fuel burns only while thrusting or scanning; skim a gas giant to scoop fuel free, or spend 3 data cores at Lantern Dock for a fuel pack and hull patch.

## How to play

| Input | Action |
| --- | --- |
| WASD / arrow keys | Thrust (flight) / drive rover (surface) |
| Mouse | Aim assist while held; click to start / restart |
| SPACE (hold) | Scan the nearest planet |
| E | Land, dock at Lantern Dock, or launch from a surface |
| H | Help overlay |
| P | Pause |
| R | Restart after victory or defeat |
| ENTER | Start the expedition |

## How to run

Play it with any static file server, for example:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080 in desktop Chrome
```

Deterministic screenshot scenes are built in: open `index.html?shot=cover&seed=1` (also `flight`, `surface`, `victory`).

Build the hand-in dossier (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/game, out/screenshots and out/dossier.json
```

## License

MIT — see `LICENSE`. Game, art, names and code are original to this entry.
