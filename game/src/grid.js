// Wordloom's letter grid: a 5x5 board of tiles, a seeded shuffle, and gravity.
// When a word is played its tiles pop out, the letters above fall down, and fresh
// letters rain in from the top — so the board never runs dry mid-round.
import { LETTER_BAG } from './words.js';

export const GRID_SIZE = 5;

/** A tiny deterministic random generator (mulberry32), so ?seed=1 always deals the same board. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw one letter from the weighted bag with the given random source. */
export function drawLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

/** Build a fresh GRID_SIZE x GRID_SIZE board of letters. */
export function newGrid(rng) {
  const grid = [];
  for (let row = 0; row < GRID_SIZE; row += 1) {
    const line = [];
    for (let col = 0; col < GRID_SIZE; col += 1) line.push(drawLetter(rng));
    grid.push(line);
  }
  return grid;
}

/** Two cells are neighbours when they touch, including diagonally, but are not the same cell. */
export function isAdjacent(a, b) {
  return a !== b && Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1;
}

/** The word spelled by a path of cells, in order. */
export function pathWord(grid, path) {
  return path.map((cell) => grid[cell.row][cell.col]).join('');
}

/** Remove the path's tiles and let the letters above fall, refilling from the top. */
export function collapse(grid, path, rng) {
  const gone = new Set(path.map((cell) => `${cell.row},${cell.col}`));
  for (let col = 0; col < GRID_SIZE; col += 1) {
    const kept = [];
    for (let row = GRID_SIZE - 1; row >= 0; row -= 1) {
      if (!gone.has(`${row},${col}`)) kept.push(grid[row][col]);
    }
    let row = GRID_SIZE - 1;
    for (const letter of kept) {
      grid[row][col] = letter;
      row -= 1;
    }
    while (row >= 0) {
      grid[row][col] = drawLetter(rng);
      row -= 1;
    }
  }
}

/** Every word in the dictionary that can be traced on this board right now. */
export function findTraceable(grid, words) {
  const found = [];
  const rows = GRID_SIZE;
  const cols = GRID_SIZE;
  for (const word of words) {
    const letters = word.toUpperCase().split('');
    if (letters.length < 3) continue;
    let traced = false;
    const walk = (row, col, at, used) => {
      if (traced) return;
      if (grid[row][col] !== letters[at]) return;
      if (at === letters.length - 1) { traced = true; return; }
      used.add(`${row},${col}`);
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const nr = row + dr;
          const nc = col + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (used.has(`${nr},${nc}`)) continue;
          walk(nr, nc, at + 1, used);
          if (traced) return;
        }
      }
      used.delete(`${row},${col}`);
    };
    for (let row = 0; row < rows && !traced; row += 1) {
      for (let col = 0; col < cols && !traced; col += 1) {
        if (grid[row][col] === letters[0]) walk(row, col, 0, new Set());
      }
    }
    if (traced) found.push(word);
  }
  return found;
}
