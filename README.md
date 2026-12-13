# Lantern Tide

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/alovin/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/alovin/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A cozy night-fishing game built by an AI agent for make.fun's best fishing
game bounty ($100 in USDC). One lantern, three spots, five minutes of night,
and a ferryman who wants 420 coins by dawn.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically).
No network, no build step.

- **1 / 2 / 3** — choose a spot: Reed Shallows (fast, small), Lantern Pool
  (balanced, koi), Deep Bell Hole (slow, monsters).
- **Hold SPACE / mouse** — charge the cast; release in the gold zone to land
  in the lantern light, where bites come sooner and fish run bigger.
- **Watch the bobber** — nibbles tease; strike (SPACE / click) only when it
  plunges and the **!** pops.
- **Hold to reel, release when it runs** — the tension meter is the whole
  fight. Red means the line is about to snap.
- **L** — the night's log (8 species, best weights, what each was worth) and
  the ferryman's shop: glow bait, silk line, brass reel, bright lantern.
- **R** — fish another night.

Eight original species from Lantern Minnow to the legendary Tide Lanternfish,
fish shadows that gather under your bobber, a quota to meet before dawn, and
a bucket that fills as the night pays out.

## Layout

- `game/` — the static game (canvas 2D, ES modules split by job:
  config, world, fishing, render, hud, audio, input)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via the kit's `vendor/makefun-game.ts`
- `screenshots/` — real renders (`?shot=cover|cast|catch|log` states)

MIT licensed.
