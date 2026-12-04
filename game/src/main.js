// VELA DRIFT — bootstrap and game loop. One job: own the canvas, the clock
// and the wiring between state, flight, render, HUD and input.

import { createInitialState, tickClocks, checkEnd } from './state.js';
import { updateFlight } from './flight.js';
import { drawMap } from './render.js';
import { drawHud } from './hud.js';
import { handleClick, handleKey } from './input.js';
import { stageScene } from './scenes.js';
import { playScanPing, playBurnRumble, playDiscovery } from './audio.js';

const W = 1280;
const H = 720;

const params = new URLSearchParams(location.search);
const sceneName = params.get('scene') || params.get('shot') || '';
const frozen = params.get('frozen') === '1' || sceneName !== '';

let state = sceneName ? stageScene(sceneName) : createInitialState();
let buttons = [];
let mapRect = { x: 0, y: 46, w: 852, h: 574 };
let lastAction = '';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function onAction(kind, detail) {
  lastAction = `${kind}: ${detail}`;
  if (kind === 'burn') playBurnRumble();
  if (kind === 'scan') playScanPing();
  if (kind === 'anomaly') playDiscovery();
  const status = document.getElementById('status');
  if (status) status.textContent = lastAction;
}

function frame(now, prev) {
  const dt = Math.min(0.05, (now - prev) / 1000);
  const time = now / 1000;
  if (!frozen) {
    tickClocks(state, dt);
    updateFlight(state, dt);
    checkEnd(state);
  }
  ctx.clearRect(0, 0, W, H);
  drawMap(ctx, mapRect, state, time);
  const hud = drawHud(ctx, state, W, H, time);
  buttons = hud.buttons;
  mapRect = hud.mapRect;
  return now;
}

function clickAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * W;
  const y = ((clientY - rect.top) / rect.height) * H;
  handleClick(state, x, y, buttons, mapRect, onAction);
}

canvas.addEventListener('click', (e) => clickAt(e.clientX, e.clientY));
window.addEventListener('keydown', (e) => {
  const handled = handleKey(state, e.key, onAction);
  if (handled === 'restart') state = createInitialState();
  if (handled) e.preventDefault();
});

resize();
window.addEventListener('resize', resize);

let prev = performance.now();
function loop(now) {
  prev = frame(now, prev);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// The screenshot harness waits for this flag, then shoots.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    window.__shotReady = true;
  });
});
