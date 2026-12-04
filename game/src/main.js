// Boot and main loop — wires canvas, input, game state and rendering,
// handles title clicks, restart, and frozen screenshot scenes.
import { createGame, updateGame, startExpedition } from './game.js';
import { createInput } from './input.js';
import { drawGame, bindCanvas } from './render.js';
import { applyShotScene, readShotRequest } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
bindCanvas(canvas);
const { shot, seed } = readShotRequest();
let state = createGame(Number.isFinite(seed) && seed > 0 ? seed : 1);
const input = createInput(canvas);
if (shot) { applyShotScene(state, shot); drawGame(ctx, state); }
canvas.addEventListener('click', () => {
  if (state.mode === 'title') startExpedition(state);
  else if (state.mode === 'victory' || state.mode === 'gameover') { state = createGame(state.seed + 1); startExpedition(state); }
});
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) {
    if (input.wasPressed('Enter') && state.mode === 'title') startExpedition(state);
    if (input.wasPressed('KeyR') && (state.mode === 'victory' || state.mode === 'gameover')) { state = createGame(state.seed + 1); startExpedition(state); }
    if (state.mode !== 'title' && state.mode !== 'paused') updateGame(state, input, dt);
    drawGame(ctx, state); input.endFrame();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
