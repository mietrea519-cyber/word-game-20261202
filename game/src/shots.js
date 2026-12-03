// The screenshot scenes behind ?shot=start|play|end&seed=N. Each one plays the real
// rules forward from a fresh round on a fixed seed, steered by a simple autopilot:
// it looks for a traceable word on the board (one that obeys the chain letter),
// weaves it, and keeps going. The start scene shows the how-to-play screen over a
// fresh board; the play scene shows a round mid-chain with a word half-traced; the
// end scene plays until the clock runs out, so the frame is what a real round's end
// looks like. The same seed always gives the same frame.
import { WORDS } from './words.js';
import { findTraceable } from './grid.js';
import { clearSelection, newRound, selectCell, submitWord, tick } from './game.js';

/** Trace one word on the board and return its path of cells, or null. */
function traceWord(grid, word) {
  const letters = word.toUpperCase().split('');
  const walk = (row, col, at, used, path) => {
    if (grid[row][col] !== letters[at]) return null;
    const step = [...path, { row, col }];
    if (at === letters.length - 1) return step;
    used.add(`${row},${col}`);
    for (let dr = -1; dr <= 1; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) continue;
        if (used.has(`${nr},${nc}`)) continue;
        const found = walk(nr, nc, at + 1, used, step);
        if (found) return found;
      }
    }
    used.delete(`${row},${col}`);
    return null;
  };
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const path = walk(row, col, 0, new Set(), []);
      if (path) return path;
    }
  }
  return null;
}

/** Weave the longest traceable word that obeys the chain letter, if there is one. */
function autopilotWeave(state) {
  const options = findTraceable(state.grid, WORDS)
    .filter((word) => !state.chainLetter || word[0].toUpperCase() === state.chainLetter)
    .filter((word) => !state.words.some((w) => w.text === word))
    .sort((a, b) => b.length - a.length || a.localeCompare(b));
  for (const word of options) {
    const path = traceWord(state.grid, word);
    if (!path) continue;
    clearSelection(state);
    for (const cell of path) selectCell(state, cell);
    if (submitWord(state)) return true;
    clearSelection(state);
  }
  return false;
}

/**
 * Set the round to the named scene (start, play or end; any other name is start)
 * and return the screen to show over it.
 */
export function stageShot(name, seed) {
  const state = newRound(seed);
  if (name !== 'play' && name !== 'end') return { state, screen: 'title' };
  const target = name === 'end' ? 7 : 3;
  let woven = 0;
  let guard = 0;
  while (woven < target && guard < 40) {
    guard += 1;
    if (autopilotWeave(state)) woven += 1;
    else break;
  }
  if (name === 'end') {
    tick(state, 90);
    return { state, screen: 'end' };
  }
  // Leave one word half-traced so the play scene shows a selection in progress.
  const options = findTraceable(state.grid, WORDS)
    .filter((word) => !state.chainLetter || word[0].toUpperCase() === state.chainLetter)
    .filter((word) => !state.words.some((w) => w.text === word))
    .sort((a, b) => b.length - a.length || a.localeCompare(b));
  for (const word of options) {
    const path = traceWord(state.grid, word);
    if (!path) continue;
    clearSelection(state);
    const half = path.slice(0, Math.max(2, Math.ceil(path.length / 2)));
    for (const cell of half) selectCell(state, cell);
    state.message = `Weaving “${word.slice(0, half.length)}…” — finish it to score.`;
    state.messageKind = 'info';
    break;
  }
  tick(state, 24);
  return { state, screen: 'play' };
}
