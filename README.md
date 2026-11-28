# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/nguyenhuong74/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/nguyenhuong74/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle for desktop Chrome — no install, no network, no score, no timer, no fail state, no fast action.

One session, one slow puzzle: a crescent moon hangs in the middle of a dusk sky, ringed by two slow dials carrying eight scattered stars. Drag a ring — slowly — or nudge it with the arrow keys (← → for the outer ring, ↑ ↓ for the inner) until each star drifts onto its hollow slot. Every star that settles chimes once, softly, and the room dims a notch while the gentle pad underneath quiets. When the last star finds its place, the screen fades to near-dark and a single circle grows and shrinks — breathe in… breathe out… — paced to slow five-second breaths, three times, then a quiet good night. Press R to begin again, whenever you like.

## How to open the app

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Everything the game loads is a file under `game/` (or a `data:` URI): the art is drawn on canvas, the sound is synthesized with WebAudio, and there are no fonts, images or libraries fetched from anywhere.

## How it is put together

- `game/index.html` — the page shell.
- `game/styles.css` — the page around the canvas.
- `game/src/config.js` — every tuning number and colour.
- `game/src/stars.js` — the constellation: slots, stars, fireflies.
- `game/src/dial.js` — the turning: drags, keys, and settling.
- `game/src/dimming.js` — the room light, easing from bright to near-dark.
- `game/src/sound.js` — the soft pad and the settling chime (WebAudio, no files).
- `game/src/breathing.js` — the closing breathing cue.
- `game/src/render.js` — the drawing: moon, rings, stars, breathing circle.
- `game/src/session.js` — one session, held together and advanced by steps.
- `game/src/shots.js` — the screenshot scenes, played by the real session.
- `game/src/main.js` — the wiring: boot, input, loop, self-test.

## License

MIT — see [LICENSE](LICENSE).
