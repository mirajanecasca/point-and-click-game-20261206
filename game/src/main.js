// The Lantern Keeper of Pulau Senja — bootstrap and game loop.
// A shot query (?shot=cliff|cottage|lamp|dawn&seed=1) stages a deterministic
// frame for screenshots; otherwise the title screen waits for the player.
// window.__shotReady turns true once a staged frame has been drawn twice.
import { createWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');
const world = createWorld(seed);
const input = attachInput(canvas, world);
window.__game = world; // for play-testing and debugging; no secrets live here

let draws = 0;
if (shot) {
  stageShot(shot, world);
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) world.step(dt);
  const status = render(ctx, world, window.innerWidth, window.innerHeight);
  input.syncStatus(status);
  draws += 1;
  if (shot && draws >= 2) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
