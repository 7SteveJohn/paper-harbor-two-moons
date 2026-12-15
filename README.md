# Two Moons over Paper Harbor

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/7SteveJohn/paper-harbor-two-moons/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/7SteveJohn/paper-harbor-two-moons/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

**Two Moons over Paper Harbor** is a spot-the-difference game across three
hand-drawn paper-cut scenes: a dusk harbor with a lighthouse and clock tower,
a lantern-lit night market, and a clockwork garden under a glass dome. Each
scene is drawn twice by the same code; the right-hand panel quietly changes a
handful of details — a second moon, a sail's color, a sign's glyph, a cat's
tail.

## Play

Open `game/index.html` in a desktop browser. It runs fully offline; all
artwork is procedural Canvas drawing, no images or libraries.

- **Click** a difference on either panel — both panels ring it, numbered.
- Wrong clicks cost **5 seconds**. Each scene gives you **180 seconds**.
- **H** spends a hint (2 per scene, −100 points) and pulses a ring around
  one remaining difference.
- **P / Esc** pauses, **R** restarts the scene, **Enter** advances.
- Finds score 150, with combo bonuses for quick consecutive finds.
- Clear all three scenes for the victory ledger: **HARBOR RESTORED**.

## Layout

- `game/` — the static game (`index.html`, `src/main.js`, `src/scenes.js`)
- `screenshots/` — four real renders: harbor, market, garden, victory
- `main.ts` — Node 22 entry that copies the game to `/output` and writes
  `dossier.json` via the vendored library in `vendor/`
- `shots.json` — screenshot replay states (`?shot=cover|market|garden|victory`),
  reached by playing the game's own find/hint logic, never by faking the HUD

MIT licensed.
