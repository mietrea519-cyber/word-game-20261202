// Wordloom's screen: everything the player sees, drawn from the round's state.
// The board is a grid of buttons so it plays with mouse and keyboard alike; the
// chain letter glows gold, selected tiles lift, and the how-to-play panel always
// shows the twist in plain words.
import { GRID_SIZE } from './grid.js';
import { currentWord, longestWord } from './game.js';

const $ = (id) => document.getElementById(id);

export function render(state, screen) {
  $('score').textContent = state.score;
  $('chain').textContent = `×${state.chain}`;
  $('words-count').textContent = state.words.length;
  const clock = $('clock');
  clock.textContent = `${Math.ceil(state.timeLeft)}s`;
  clock.classList.toggle('low', state.timeLeft <= 15 && !state.over);

  const board = $('board');
  board.innerHTML = '';
  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      const tile = document.createElement('button');
      tile.className = 'tile';
      tile.type = 'button';
      tile.textContent = state.grid[row][col];
      tile.dataset.row = String(row);
      tile.dataset.col = String(col);
      const picked = state.selection.findIndex((c) => c.row === row && c.col === col);
      if (picked >= 0) tile.classList.add('picked');
      if (state.chainLetter && state.grid[row][col] === state.chainLetter && picked < 0) {
        tile.classList.add('chain-letter');
      }
      tile.setAttribute('aria-label', `tile ${state.grid[row][col]} row ${row + 1} column ${col + 1}`);
      board.appendChild(tile);
    }
  }

  const word = currentWord(state);
  $('current-word').textContent = word || '—';
  $('current-word').classList.toggle('empty', word === '');
  const note = $('message');
  note.textContent = state.message;
  note.className = `message ${state.messageKind}`;

  const chainHint = $('chain-hint');
  chainHint.textContent = state.chainLetter
    ? `Chain: next word must start with “${state.chainLetter}”`
    : 'Chain: any first word — then each word starts with the last letter of the one before it';
  chainHint.classList.toggle('on', Boolean(state.chainLetter));

  const list = $('found-list');
  list.innerHTML = '';
  for (const found of [...state.words].reverse()) {
    const item = document.createElement('li');
    item.innerHTML = `<span class="found-word">${found.text}</span><span class="found-points">+${found.points}</span>`;
    list.appendChild(item);
  }
  if (state.words.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'found-empty';
    empty.textContent = 'No words woven yet.';
    list.appendChild(empty);
  }

  $('screen-title').classList.toggle('hidden', screen !== 'title');
  $('screen-end').classList.toggle('hidden', screen !== 'end');
  if (screen === 'end') {
    $('final-score').textContent = state.score;
    $('final-words').textContent = state.words.length;
    $('final-longest').textContent = longestWord(state) || '—';
    $('final-chain').textContent = state.bestChain;
    const recap = $('end-recap');
    recap.innerHTML = '';
    for (const found of state.words) {
      const item = document.createElement('li');
      item.innerHTML = `<span class="found-word">${found.text}</span><span class="found-points">+${found.points}</span>`;
      recap.appendChild(item);
    }
  }
}
