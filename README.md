# The Lantern Keeper of Pulau Senja

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mirajanecasca/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mirajanecasca/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure, built for the make.fun
best-point-and-click-game bounty. No build step, no network requests: `game/`
is plain static files and `game/index.html` opens in desktop Chrome and plays.

## The game

Dusk on Pulau Senja. The great lamp has gone dark, and the fishing fleet
comes home at dawn. You are Nara, the keeper — find what the lamp needs,
climb the tower, and strike the light before morning.

- **Three painted scenes** — the cliff path at dusk, the keeper's cottage,
  and the lamp room at the top of the tower, plus a dawn finale when the
  lamp burns. Every scene is drawn in code on a canvas; there are no image
  files and nothing is copied from any other game.
- **Real point-and-click play** — click the ground to walk, click a glowing
  hotspot to use it, and click an object in your satchel and then a hotspot
  to use the object there. The keyboard can play the whole game alone:
  arrow keys walk, Tab cycles hotspots, Enter uses one, 1–6 pick an object,
  H shows help, M mutes.
- **A puzzle chain, not a fetch list** — the brass key in the cottage
  drawer opens the lighthouse door; the oil on the shelf fills the lamp; the
  flint by the fire strikes the spark. Use the wrong thing and Nara tells
  you why it does not work.
- **A living world** — dialogue with a typewriter line, a cat named Mochi
  who guards the house, a unimpressed gull, firelight that flickers, waves
  that move, and a sweeping beam once the lamp is lit. All sound is
  synthesised with WebAudio — no audio files.
- **Win and replay** — light the lamp and dawn breaks over the harbour;
  the win screen shows your time and click count, and R starts again.

## Files

- `main.ts` — the entrypoint the grader runs (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with the kit's
  `buildDossier`.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `game/index.html` — the page; `game/src/` holds the game, all written
  from scratch for this entry: `config.js` (scenes, items, dialogue),
  `world.js` (state and rules), `render.js` (the painting),
  `input.js` (mouse and keyboard), `audio.js` (synthesised sound),
  `shots.js` (the screenshot scenes) and `main.js` (bootstrap and loop).
- `screenshots/` — four real renders of the game's own code, taken in
  headless Chrome at 1280×480: the cliff, the cottage, the lamp room, dawn.
- `shots.json` — the four screenshot scenes and their URLs.
- `serve.ts` — a tiny static server for local play-testing
  (`node serve.ts`, then open http://localhost:8080).
- `tools/drive.mjs` — the headless-Chrome driver that took the screenshots
  and play-tested the game (console errors, failed and external requests).

## Play it

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. `?shot=cliff|cottage|lamp|dawn&seed=1` stages one of
the four screenshot scenes deterministically.

## License

0BSD — see `LICENSE`.
