# Wordloom — weave words in a chain

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mietrea519-cyber/word-game-20261202/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mietrea519-cyber/word-game-20261202/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — a 90-second word-weaving blitz with one twist: **the chain**.

## The game

**Wordloom** is a small, complete, original word game that runs in desktop Chrome
from static files, with no install and no network.

- **Weave a word.** Tap tiles that touch — sideways, up, down or diagonally — to
  trace a word of 3 letters or more on a 5×5 board.
- **Follow the chain.** After your first word, every word must start with the
  **last letter** of the word before it. Gold tiles show where the chain can start.
- **Watch the board change.** Woven tiles pop off and fresh letters rain in, so the
  board never sits still.
- **Score big.** Rare letters pay more, long words earn a bonus, and each link in
  your chain multiplies the next word by ×1.25.

Controls: click or tap tiles to trace · `Enter` weaves the word · `Esc` clears the trace.

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```sh
npx serve game
```

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with the vendored make.fun dossier
library:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of the game: the how-to-play screen,
a round mid-chain, and the end of a round — staged with `?shot=start|play|end&seed=1`,
which plays the real rules forward from a fixed seed.

## License

0BSD — see [LICENSE](LICENSE).
