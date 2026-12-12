# Saltbound Deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/xieerbtanm-ship-it/saltbound-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/xieerbtanm-ship-it/saltbound-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. You are **Wren**, keeper of
the Last Lantern on a drowned coast. Storm-spirits climb the rock to put out
your light; you answer with a deck of flares, brine, bell-metal and tide.

## Play

Serve the `game/` folder with any static file server and open `index.html`
in desktop Chrome — no build step, no network requests, no dependencies:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

## The run

- **Chart a path** up 8 rows of rooms — battles, elites, rests, shops,
  mystery events — ending at the **Mother of Squalls**.
- **Turn-based combat**: 3 Energy, a hand of cards, draw/discard piles,
  Block, and readable enemy intents (attack numbers, defend, buff, hex).
- **24 cards** across Attack / Skill / Power and four rarities, with
  Vulnerable, Weak, Burn, Glow, Ward, exhaust, AoE and upgrade paths.
- **Builds**: Burn + Kraken Ledger, Glow multi-hits, Ward block engines,
  Second Dawn energy — plus 8 relics and 4 potions.
- **9 storm-spirits** with distinct intent patterns, seeded runs (type any
  seed on the title screen), win/lose screens and instant new runs.

Controls: click a card, then click its target. Keys `1`–`9` play cards,
`E`/`Enter` ends the turn, `Esc` cancels or closes the deck view.

Screenshot staging: `?shot=combat`, `?shot=map`, `?shot=reward`,
`?shot=boss` build real mid-run states through the game's own code paths.

## Layout

- `game/index.html`, `game/style.css` — page and stage styling
- `game/src/cards.js` — the card pool and reward rolls
- `game/src/enemies.js` — storm-spirits, encounters, intents
- `game/src/map.js` — the branching chart of rooms
- `game/src/combat.js` — the turn engine (pure state, unit-testable)
- `game/src/relics.js` — relics, potions, mystery events
- `game/src/render.js` — screens and all SVG art, drawn in code
- `game/src/audio.js` — WebAudio bleeps synthesized in code
- `game/src/rng.js` — deterministic seedable RNG
- `game/src/main.js` — run state, input, screen flow
- `main.ts` — copies `game/` + `screenshots/` to `/output` (or
  `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`

All names, art, sounds and text are original. MIT licensed.
