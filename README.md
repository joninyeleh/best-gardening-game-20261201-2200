# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/joninyeleh/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/joninyeleh/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete original 2D gardening game that runs offline in a desktop browser
from static files — no build step, no network requests.

## The game

You are the gardener of Sunpatch Garden, a little plot with twelve beds and
four seasons to play through. Plant seeds, keep them watered, and harvest
when they glow ripe — but choose wisely: every crop pays off on a different
schedule, and every season rewards a different crop.

- **Twelve beds, four growth stages** — seed, sprout, growing, ripe — drawn
  fresh for every crop, with wilted crops if you leave a bed dry too long.
- **The watering can is always in hand** — your gardener carries it visibly,
  and watering shows real droplets falling on the bed.
- **Seed and harvest inventory** — seeds on the left, harvested crops on the
  right, with prices for buying and selling.
- **A season calendar on screen** — Spring, Summer, Autumn, Winter, five days
  each, with day dots filling in as the season passes. Tomatoes love summer,
  pumpkins love autumn, carrots even grow in winter.
- **Real choices** — water carries growth into tomorrow; a dry bed wilts
  after two days; selling at the right moment funds the next planting.

## How to play

| Input | Action |
|---|---|
| Arrow keys | Walk the gardener along the path |
| `1`–`4` | Select Tomato / Carrot / Pumpkin / Sunflower seeds |
| Click a bed | Plant the selected seed (or water / harvest) |
| `W` | Switch to the watering can, click a bed to water |
| Click a glowing crop | Harvest it |
| `N` | End the day (watered crops grow, seasons turn) |
| `B` | Buy one seed of the selected crop |
| `S` | Sell all harvested crops |
| `X` | Clear the bed under the mouse (wilted crops) |
| `M` | Mute / unmute sound |

## Files

- `game/index.html` + `game/style.css` — the page
- `game/src/config.js` — crops, seasons, prices and tuning
- `game/src/state.js` — garden state and rules (plant, water, harvest, seasons)
- `game/src/render.js` — all canvas drawing (beds, plants, gardener, HUD, calendar)
- `game/src/input.js` — keyboard and mouse controls
- `game/src/audio.js` — synthesised WebAudio bleeps, no audio files
- `game/src/main.js` — game loop and screenshot presets (`?shot=cover|water|harvest|season`)
- `main.ts` — the make.fun entry program (Node 22, stdlib only)
