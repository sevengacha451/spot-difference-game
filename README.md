# spot-difference-game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sevengacha451/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/sevengacha451/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**WHAT CHANGED AT DAWN v2 — spot-the-difference detective: 12 richly painted scenes, 84 story clues, blink-compare, zoom loupe, combo chains, daily case**

Every difference is a clue. Twelve painted places were rearranged overnight —
a waterfront at dawn, a neon city, a cozy kitchen, a snow village — and each
of the 7 differences per scene opens a line of that scene's mystery in the
clue ribbon below the pictures. Found clues are ringed in gold on both
pictures and joined by dashed detective thread. Solve all 7 and the whole
story is revealed.

- **12 cases / 84 clues / 8 difference types**: missing, colour change, moved,
  added, resized, flipped, number/text change, pattern change
- **Blink-compare**: hold SPACE (or the BLINK button) to flash the BEFORE
  picture over the AFTER picture — changes jump out
- **Zoom loupe ×1.9** follows the mouse over either picture
- **Combo chains**: find clues within 8 seconds of each other to raise the
  score multiplier up to ×3, with a draining combo bar in the HUD
- **Case map**: 12 painted cases, unlock in order, 1–3 stars each (36 total),
  day streak, progress saved in localStorage
- **Daily case** (same scene for everyone, seeded by date) and **Endless**
  mode (+20 seconds per clue, seeded scene sequence, cumulative score)
- Timer per case, 3 pulsing hints, wrong click = −5 seconds and a broken
  combo, pause/restart, generated WebAudio SFX, fully offline, no assets —
  every scene is drawn procedurally on canvas, with v2 painted texture
  (water glitter and pier posts, pine ridges and flower fields, neon streets,
  wallpaper and rugs, snow drifts), contact shadows and a soft vignette

## How to play

1. Pick a case on the map (arrows + Enter, or click). Two pictures appear:
   BEFORE and AFTER, with 7 differences between them.
2. Click a difference in **either** picture. The gold ring and thread mark
   it, and the clue ribbon tells you what it means.
3. Hold **SPACE** to blink-compare, move the mouse for the loupe, press
   **H** for a hint, **P** pause, **R** restart, **M** mute.
4. Find all 7 before the timer ends to solve the case and read the story.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a browser. Screenshots are staged
deterministically with `?shot=cover|map|city|win`.

## Tests

```sh
node tests/logic.test.mjs
```

Game rules live in `game/src/logic.js` (pure, DOM-free), the 12 cases in
`game/src/scenes.js`, and the procedural painting in `game/src/paint.js`.
