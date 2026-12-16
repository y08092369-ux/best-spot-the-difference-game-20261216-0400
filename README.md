# A Century in Two Pictures

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/y08092369-ux/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/y08092369-ux/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**8 places · 96 differences · every single one is 100 years of change.**

A spot-the-difference game with a twist: each pair of pictures is the *same
place*, painted twice — once as it was a century ago, once as it is today.
The twelve differences hiding in every pair aren't random recolourings; each
one is a small, true-to-life change, and finding it reveals a one-line story:

> *The village well became a fountain in 1962, the year the pipes arrived.*
> *The sapling the school planted in 1925 is now the village apple tree.*
> *“New Tranquility · Pop. 12” became “Pop. 4,096”. The sign painter retired happy.*

Finish a place and its twelve stories read like a hundred years of its life.
Finish all eight and you've uncovered **96 stories across 800 years**.

## The eight centuries

| Place | Then ⟶ Now |
|---|---|
| Gullhaven Light — a fishing village at dusk | 1925 ⟶ 2025 |
| Pinewood Station — a mountain railway halt | 1928 ⟶ 2028 |
| Riverbend Market — market day by the river | 1924 ⟶ 2024 |
| Amber Oasis — a desert town at sunset | 1935 ⟶ 2035 |
| Aurora Station — an arctic research camp | 1956 ⟶ 2056 |
| Valdora Vineyards — a wine valley in harvest light | 1920 ⟶ 2020 |
| Linden Canal — a canal city at blue hour | 1912 ⟶ 2012 |
| New Tranquility — a lunar colony, a century on | 2086 ⟶ 2186 |

## How to play

- **Click or tap either picture** to claim a difference. Found differences
  are ringed in gold on *both* pictures; the counter up top shows how many
  are left, and the story log below collects the century as you uncover it.
- **Magnifier:** hold **Shift**, press **L**, or use the Lens button — a 2.2×
  lens follows your cursor for the sneaky ones.
- **Hints:** 3 per place (button or **H**), −75 points each.
- **Wrong taps** cost −50 points and +3 seconds. Quick consecutive finds
  build a **combo** worth bonus points.
- **Keyboard:** arrow keys move the crosshair, **Tab** switches picture,
  **Enter** claims, **R** restarts, **M** mutes, **Esc** returns to the menu.
- Earn up to **3 stars** per place, unlock the next century, and chase your
  best scores — progress is saved in your browser.

## How it's built

Everything is procedural — no image, audio or font files, no network requests,
no libraries. Each scene is painted twice from the same canvas code with an
era flag, sharing every seeded scatter of stars, speckles and grass, so the
*only* differences on screen are the twelve authored ones and the hit-tests
match the art exactly. Animated touches (birds, chimney smoke, water shimmer,
waving flags, the aurora) run on the same clock in both pictures, so motion
never leaks an answer. Sound is synthesized WebAudio: a music-box loop, find
chimes that climb a pentatonic ladder with your combo, and a little fanfare
for each completed century.

- `game/` — the playable game (static files; open `game/index.html`)
  - `game/src/scenes.js` — the eight places, their art and 96 story differences
  - `game/src/paint.js` — the painter's box of procedural art primitives
  - `game/src/main.js` — game shell: HUD, markers, lens, story log, menus
  - `game/src/audio.js` — synthesized music and sound effects
  - `game/src/rng.js` — seeded randomness so both eras scatter identically
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier)
- `serve.ts` — tiny local server: `node serve.ts`, then open http://localhost:8080
- `screenshots/` — four real renders of the game mid-play
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

Built for the [make.fun](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
“best spot the difference game” bounty. MIT licensed.
