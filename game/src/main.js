// Lullock — Moon Dial: the wiring. Boots the canvas, listens for drags and
// keys, runs the session at a fixed step, and draws every frame. It also
// honours two query modes used by the maker's own tooling: ?shot=<scene>
// stages a screenshot scene and holds it still, and ?selftest=1 plays the
// game by script and writes the result into the page for the test harness.

import { FIELD, STEP } from './config.js';
import { createSound, playChime, setSoundLevel, startSound } from './sound.js';
import { beginDrag, endDrag, moveDrag, setKey } from './dial.js';
import { render } from './render.js';
import { createSession, stepSession } from './session.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

/** Fit the fixed logical field into the window, keeping its shape. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const selftest = params.get('selftest') === '1';

const session = shotName ? stageShot(shotName) : createSession();
const sound = createSound();
const events = {
  onSettle: () => playChime(sound),
  onRest: () => setSoundLevel(sound, 0.05),
};

fitCanvas();
window.addEventListener('resize', fitCanvas);

/** The canvas point under a pointer event, in logical-field coordinates. */
function pointerPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  startSound(sound);
  const point = pointerPoint(event);
  if (beginDrag(session.dial, point.x, point.y)) {
    canvas.setPointerCapture(event.pointerId);
  }
});
canvas.addEventListener('pointermove', (event) => {
  if (session.dial.dragging === null) return;
  const point = pointerPoint(event);
  moveDrag(session.dial, point.x, point.y, STEP);
});
canvas.addEventListener('pointerup', () => endDrag(session.dial));
canvas.addEventListener('pointercancel', () => endDrag(session.dial));

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyR' && session.phase !== 'puzzle') {
    const fresh = createSession();
    session.dial = fresh.dial;
    session.dimming = fresh.dimming;
    session.breathing = fresh.breathing;
    session.flies = fresh.flies;
    session.phase = 'puzzle';
    session.time = 0;
  }
  startSound(sound);
  setKey(session.dial, event.code, true);
});
window.addEventListener('keyup', (event) => setKey(session.dial, event.code, false));

/** The main loop: fixed steps, then one draw. In shot mode the scene is held. */
let last = performance.now();
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotName) {
    let remaining = elapsed;
    while (remaining > 0) {
      const dt = Math.min(STEP, remaining);
      stepSession(session, dt, events);
      setSoundLevel(sound, session.dimming.light);
      remaining -= dt;
    }
  }
  render(ctx, session, session.time);
  status.textContent = session.phase === 'puzzle'
    ? `Lullock: ${session.dial.settledCount} of 8 stars settled. Drag a ring slowly, or use the arrow keys.`
    : 'Lullock: the puzzle is done. Breathe in, breathe out.';
  requestAnimationFrame(frame);
}

/**
 * The self-test: plays the game by script — drags the outer ring until a
 * star settles, checks the room dimmed, then settles the rest and checks the
 * breathing cue arrives — and writes the result into the page.
 */
function runSelftest() {
  const result = { errors: [], settledAfterDrag: 0, lightAfterSettle: 0, phaseAfterAll: '', breathingWords: '' };
  try {
    const errors = [];
    window.addEventListener('error', (event) => errors.push(String(event.message)));
    // A scripted drag: turn the outer ring through the first star's slot.
    const dial = session.dial;
    dial.targetOuterDeg = -38;
    for (let i = 0; i < 600; i += 1) stepSession(session, STEP, events);
    result.settledAfterDrag = dial.settledCount;
    result.lightAfterSettle = Number(session.dimming.light.toFixed(3));
    // Finish the puzzle by steering both rings the rest of the way: the outer
    // ring sweeps through its remaining slots, the inner ring in two turns.
    dial.targetOuterDeg = -285;
    dial.targetInnerDeg = 230;
    for (let i = 0; i < 1200 && dial.settledCount < 7; i += 1) stepSession(session, STEP, events);
    dial.targetInnerDeg = -55;
    for (let i = 0; i < 1200 && session.phase === 'puzzle'; i += 1) stepSession(session, STEP, events);
    // Let the fade finish and a breath begin.
    for (let i = 0; i < 600; i += 1) stepSession(session, STEP, events);
    result.phaseAfterAll = session.phase;
    result.breathingWords = session.breathing.phase;
    result.errors = errors;
  } catch (err) {
    result.errors.push(String(err && err.message ? err.message : err));
  }
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = JSON.stringify(result);
  document.body.appendChild(pre);
}

if (selftest) runSelftest();
requestAnimationFrame(frame);
