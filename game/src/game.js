// Wordloom's rules: the state of one round and every rule that moves it.
// The twist: after the first word, every word must START with the last letter of
// the word before it — the chain letter. Played words pop off the board and the
// letters above fall, so the board keeps changing under the chain.
import { GRID_SIZE, collapse, isAdjacent, makeRng, newGrid, pathWord } from './grid.js';
import { LETTER_VALUES, isWord } from './words.js';

export const ROUND_SECONDS = 90;
export const MIN_WORD = 3;

/** A fresh round: new board, empty chain, full clock. Seed fixes the board for screenshots. */
export function newRound(seed) {
  const rng = makeRng(seed ?? Math.floor(Math.random() * 2147483647));
  return {
    rng,
    grid: newGrid(rng),
    selection: [],
    words: [],
    score: 0,
    chain: 0,
    bestChain: 0,
    chainLetter: null,
    timeLeft: ROUND_SECONDS,
    over: false,
    message: 'Drag or tap tiles to weave your first word.',
    messageKind: 'info',
  };
}

/** Can this cell extend the current selection? It must be free and next to the last tile. */
export function canSelect(state, cell) {
  if (state.over) return false;
  if (state.selection.some((c) => c.row === cell.row && c.col === cell.col)) return false;
  if (state.selection.length === 0) return true;
  const last = state.selection[state.selection.length - 1];
  return isAdjacent(last, cell);
}

/** Tap a tile: add it when it extends the path, or step back to it when it is already in the path. */
export function selectCell(state, cell) {
  const index = state.selection.findIndex((c) => c.row === cell.row && c.col === cell.col);
  if (index >= 0) {
    state.selection = state.selection.slice(0, index + 1);
    return;
  }
  if (!canSelect(state, cell)) return;
  state.selection.push(cell);
}

/** The word the player has traced so far, or an empty string. */
export function currentWord(state) {
  return state.selection.length === 0 ? '' : pathWord(state.grid, state.selection);
}

/** Letter values summed, times the chain multiplier. Longer chains pay more. */
export function scoreWord(word, chain) {
  const letters = word.split('').reduce((sum, letter) => sum + (LETTER_VALUES[letter] ?? 1), 0);
  const bonus = word.length >= 6 ? 5 : word.length >= 5 ? 2 : 0;
  return Math.round((letters + bonus) * (1 + 0.25 * chain));
}

/** Play the traced word. Returns true when it scores; otherwise says why not. */
export function submitWord(state) {
  if (state.over) return false;
  const word = currentWord(state);
  if (word.length < MIN_WORD) {
    state.message = `“${word || '…'}” is too short — weave at least ${MIN_WORD} letters.`;
    state.messageKind = 'bad';
    return false;
  }
  if (state.chainLetter && word[0] !== state.chainLetter) {
    state.message = `The chain needs a word starting with “${state.chainLetter}” — “${word}” starts with “${word[0]}”.`;
    state.messageKind = 'bad';
    return false;
  }
  if (!isWord(word)) {
    state.message = `“${word}” is not in the word list — try another weave.`;
    state.messageKind = 'bad';
    return false;
  }
  if (state.words.some((w) => w.text === word)) {
    state.message = `“${word}” is already woven — find a fresh one.`;
    state.messageKind = 'bad';
    return false;
  }
  const gained = scoreWord(word, state.chain);
  state.score += gained;
  state.chain += 1;
  state.bestChain = Math.max(state.bestChain, state.chain);
  state.words.push({ text: word, points: gained, chain: state.chain });
  state.chainLetter = word[word.length - 1];
  collapse(state.grid, state.selection, state.rng);
  state.selection = [];
  state.message = `+${gained} — “${word}” woven! Next word must start with “${state.chainLetter}”.`;
  state.messageKind = 'good';
  return true;
}

/** Clear the current trace without scoring. */
export function clearSelection(state) {
  state.selection = [];
  state.message = state.chainLetter
    ? `Chain letter is “${state.chainLetter}” — weave a word that starts with it.`
    : 'Drag or tap tiles to weave your first word.';
  state.messageKind = 'info';
}

/** Tick the clock down by dt seconds; the round ends at zero. */
export function tick(state, dt) {
  if (state.over) return;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft === 0) {
    state.over = true;
    state.selection = [];
    state.message = state.words.length === 0
      ? 'Time! No words woven — try again.'
      : `Time! ${state.words.length} word${state.words.length === 1 ? '' : 's'} woven.`;
    state.messageKind = 'info';
  }
}

/** The longest word of the round, for the end screen. */
export function longestWord(state) {
  return state.words.reduce((best, w) => (w.text.length > best.length ? w.text : best), '');
}
