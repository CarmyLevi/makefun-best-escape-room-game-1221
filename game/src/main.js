// Browser shell for The Clockwork Conservatory v2 (five locks): canvas
// setup, the frame loop, screenshot staging via ?shot=, and event wiring.
// Game rules live in world.js; drawing lives in render.js.

import { VIEW } from './config.js';
import { handleClick, handleKey, hoverAt, toLogical } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, tick } from './world.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) >>> 0;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = createWorld(seed);
const view = { hoverId: null };
// ?shot=cover|room|keypad|verdict stages a deterministic frame for review.
if (shot) stageShot(shot, state);

function draw() {
  render(ctx, state, view);
  status.textContent = state.message;
}

if (shot) {
  draw();
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    tick(state, dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const point = toLogical(event, canvas);
  view.hoverId = hoverAt(point.x, point.y);
  if (shot) draw();
});

canvas.addEventListener('click', (event) => {
  const point = toLogical(event, canvas);
  handleClick(state, point.x, point.y);
  draw();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    Object.assign(state, createWorld(seed));
    draw();
    return;
  }
  handleKey(state, event.key);
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Tab'].includes(event.key)) event.preventDefault();
  draw();
});
