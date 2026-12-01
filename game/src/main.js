// Ember Harvest — boot, the state machine and the frame loop. States: title,
// playing, waveclear, gameover, paused. In shot mode (?shot=start|play|end) the
// game renders one deterministic frame and stops, for screenshots.
import { Sfx } from './audio.js';
import { RULES, VIEW_H, VIEW_W } from './config.js';
import { Input } from './input.js';
import { makeRng } from './random.js';
import { Renderer } from './render.js';
import { buildShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;

const rng = makeRng((seed * 2654435761) ^ 0x9e3779b9);
const world = new World(rng);
const input = new Input(canvas);
const sfx = new Sfx();
const renderer = new Renderer();

let best = 0;
try {
  best = Number.parseInt(window.localStorage.getItem('ember-harvest-best') || '0', 10) || 0;
} catch {
  best = 0;
}
world.best = best;

let state = 'title';
let waveClearTimer = 0;
let stateBeforePause = 'playing';

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function saveBest() {
  if (world.score > best) {
    best = world.score;
    world.best = best;
    try {
      window.localStorage.setItem('ember-harvest-best', String(best));
    } catch {
      // Storage may be unavailable (private mode, hosted page): best still shows.
    }
  }
}

function startGame() {
  world.reset();
  world.best = best;
  state = 'playing';
  sfx.unlock();
  sfx.start();
  setStatus('Playing. Catch the embers, dodge the meteors.');
}

function endGame() {
  saveBest();
  state = 'gameover';
  sfx.gameOver();
  setStatus(`Game over. Final score ${world.score}. Wave ${world.wave}.`);
}

function handleEvents(events) {
  for (const ev of events) {
    if (ev === 'catch') sfx.catchEmber(world.combo);
    else if (ev === 'miss') sfx.missEmber();
    else if (ev === 'hit') sfx.hitMeteor();
    else if (ev === 'heart') sfx.heart();
    else if (ev === 'nova') sfx.nova();
    else if (ev === 'waveclear') {
      state = 'waveclear';
      waveClearTimer = RULES.waveClearSeconds;
      sfx.waveClear();
      setStatus(`Wave ${world.wave} clear! Bonus ${50 * world.wave}.`);
    } else if (ev === 'gameover') endGame();
  }
}

function step(dt) {
  if (state === 'playing') {
    world.update(dt, input);
    handleEvents(world.drainEvents());
  } else if (state === 'waveclear') {
    world.time += dt;
    waveClearTimer -= dt;
    if (waveClearTimer <= 0) {
      world.startWave(world.wave + 1);
      state = 'playing';
      setStatus(`Wave ${world.wave}. Catch ${world.quota} embers.`);
    }
  } else {
    world.time += dt;
  }
}

function onPress() {
  sfx.unlock();
  if (state === 'title') startGame();
  else if (state === 'gameover') startGame();
}

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// Shot mode: one deterministic frame, then stop. Real states of the real code.
if (shot) {
  state = buildShot(world, shot, seed);
  renderer.draw(ctx, world, state, best);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (input.pressed('p', 'P') && (state === 'playing' || state === 'paused')) {
      if (state === 'playing') {
        stateBeforePause = 'playing';
        state = 'paused';
        setStatus('Paused.');
      } else {
        state = stateBeforePause;
        setStatus('Playing.');
      }
      input.keys.delete('p');
      input.keys.delete('P');
    }
    if (input.pressed('m', 'M')) {
      sfx.toggleMute();
      input.keys.delete('m');
      input.keys.delete('M');
    }
    if (state !== 'paused') {
      if (input.consumeClick()) onPress();
      if (input.consumeAnyKey()) {
        if (input.pressed('Enter', ' ') && (state === 'title' || state === 'gameover')) onPress();
        if (input.pressed('r', 'R') && state === 'gameover') onPress();
      }
      if (input.pressed('Enter', ' ') && state === 'title') onPress();
      step(dt);
    }
    renderer.draw(ctx, world, state, best);
    requestAnimationFrame(frame);
  }
  // Keep the title screen alive even before the first frame's dt settles.
  world.time = 0;
  requestAnimationFrame(frame);
}
