// Wordloom's wiring: boot, input, the clock, and the three screens.
// The game opens on the how-to-play screen; Play starts a 90-second round; the
// end screen shows the round's score and words, and Play Again deals a new board.
// ?shot=start|play|end&seed=N stages a screenshot scene instead of a fresh title.
import { clearSelection, newRound, selectCell, submitWord, tick } from './game.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0 ? seedParam : undefined;

let state = newRound(seed);
let screen = 'title';
let lastTick = performance.now();
let timerId = null;

function draw() {
  render(state, screen);
}

function startRound() {
  state = newRound(seed);
  screen = 'play';
  lastTick = performance.now();
  window.clearInterval(timerId);
  timerId = window.setInterval(() => {
    const now = performance.now();
    tick(state, (now - lastTick) / 1000);
    lastTick = now;
    if (state.over) {
      window.clearInterval(timerId);
      screen = 'end';
    }
    draw();
  }, 250);
  draw();
}

function wire() {
  document.getElementById('play-btn').addEventListener('click', startRound);
  document.getElementById('again-btn').addEventListener('click', startRound);
  document.getElementById('how-btn').addEventListener('click', () => {
    screen = 'title';
    draw();
  });
  document.getElementById('submit-btn').addEventListener('click', () => {
    submitWord(state);
    draw();
  });
  document.getElementById('clear-btn').addEventListener('click', () => {
    clearSelection(state);
    draw();
  });
  document.getElementById('board').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile || screen !== 'play' || state.over) return;
    selectCell(state, { row: Number(tile.dataset.row), col: Number(tile.dataset.col) });
    draw();
  });
  document.addEventListener('keydown', (event) => {
    if (screen !== 'play' || state.over) {
      if (event.key === 'Enter' && screen !== 'play') startRound();
      return;
    }
    if (event.key === 'Enter') {
      submitWord(state);
      draw();
    } else if (event.key === 'Escape' || event.key === 'Backspace') {
      clearSelection(state);
      draw();
    }
  });
}

if (params.get('shot')) {
  const staged = stageShot(params.get('shot'), seed ?? 1);
  state = staged.state;
  screen = staged.screen;
  wire();
  draw();
} else {
  wire();
  draw();
}
