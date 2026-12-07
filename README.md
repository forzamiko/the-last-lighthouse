[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/forzamiko/the-last-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/forzamiko/the-last-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Last Lighthouse

A point-and-click adventure for the [make.fun point-and-click bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A storm has killed the beacon. You are Elias, the keeper of the last
lighthouse on the cliff. Find the brass key, clean the great lens, fill the
lamp with oil — and light the beacon before the ships come in.

## How to play

- **Click** a glowing hotspot to walk there, pick something up, or use it.
- **Click an item in your pack** to hold it, then click something to use it on.
- **Hint** (or press `H`) when you are stuck. The goal line always shows
  the next step.
- **Click or press Space** to start, and again on the win screen to play again.

The puzzle chain: brass key (cottage drawer) → unlock the lighthouse door →
lens cloth (basement shelf) → clean the lens → oil can (cliff shed) → fill
the lamp → matches (cottage table) → light the beacon.

Four scenes: Cliff Path, Keeper's Cottage, Basement Storage, Lamp Room.
All art is drawn on the canvas and all sound is synthesised with WebAudio —
no image or audio files, no network, nothing to download.

## Run it

Serve the `game/` folder with any static server and open `index.html`:

```sh
node serve.ts
# then open http://localhost:8080
```

Screenshot scenes for the entry are staged with `?shot=start|play|lamp|end`
(see `shots.json`).

## Layout

- `game/index.html` — the page: canvas, status line, module script.
- `game/src/main.js` — boot, the frame loop, click routing.
- `game/src/world.js` — the rules: scenes, inventory, puzzle chain, hints.
- `game/src/render.js` — all painting: scenes, the keeper, hotspots, bar.
- `game/src/config.js` — tuning, palette, scenes, hotspots, items.
- `game/src/input.js` — pointer and keyboard input.
- `game/src/sound.js` — synthesised WebAudio effects.
- `game/src/shots.js` — the staged screenshot scenes.
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` and
  writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's vendored library, unchanged.
- `screenshots/` — real browser renders of the game.

## License

MIT — see `LICENSE`.
