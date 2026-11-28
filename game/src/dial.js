// Lullock — Moon Dial: the turning itself. Two rings turn slowly under the
// player's hand (drag) or keys; a star that drifts close to its slot settles
// there with a soft chime, and the room dims one notch. No score, no timer.

import { CENTRE, MAX_TURN_DEGREES_PER_SECOND, SETTLE_SECONDS, SNAP_DEGREES, TURN_EASE } from './config.js';
import { buildRing, placeRing, wrapDegrees } from './stars.js';

/** Fresh dial state: both rings offset from their slots, nothing settled. */
export function createDial() {
  const dial = {
    outer: buildRing('outer'),
    inner: buildRing('inner'),
    dragging: null,
    lastAngleDeg: 0,
    targetOuterDeg: 0,
    targetInnerDeg: 0,
    offsetOuterDeg: 0,
    offsetInnerDeg: 0,
    settledCount: 0,
    justSettled: [],
    keys: { left: false, right: false, up: false, down: false },
  };
  placeRing(dial.outer);
  placeRing(dial.inner);
  return dial;
}

/** How many stars there are in all (eight). */
export function totalStars(dial) {
  return dial.outer.stars.length + dial.inner.stars.length;
}

/** Which ring a pointer at (x, y) is holding: the nearer ring by distance. */
export function ringAt(dial, x, y) {
  const dx = x - CENTRE.x;
  const dy = y - CENTRE.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 70) return null;
  const outerGap = Math.abs(dist - dial.outer.radius);
  const innerGap = Math.abs(dist - dial.inner.radius);
  return outerGap <= innerGap ? 'outer' : 'inner';
}

/** The pointer's angle around the dial centre, in degrees. */
export function pointerAngleDeg(x, y) {
  return (Math.atan2(y - CENTRE.y, x - CENTRE.x) * 180) / Math.PI;
}

/** Begin a drag on the ring under the pointer. */
export function beginDrag(dial, x, y) {
  const ring = ringAt(dial, x, y);
  if (ring === null) return false;
  dial.dragging = ring;
  dial.lastAngleDeg = pointerAngleDeg(x, y);
  return true;
}

/** Follow a drag: the target angle follows the hand, never faster than the cap. */
export function moveDrag(dial, x, y, dt) {
  if (dial.dragging === null) return;
  const now = pointerAngleDeg(x, y);
  const delta = wrapDegrees(now - dial.lastAngleDeg);
  dial.lastAngleDeg = now;
  const capped = Math.max(-MAX_TURN_DEGREES_PER_SECOND * dt, Math.min(MAX_TURN_DEGREES_PER_SECOND * dt, delta));
  if (dial.dragging === 'outer') dial.targetOuterDeg += capped;
  else dial.targetInnerDeg += capped;
}

/** End a drag. */
export function endDrag(dial) {
  dial.dragging = null;
}

/** Mark a key held or released: arrows turn the rings, slowly. */
export function setKey(dial, code, down) {
  if (code === 'ArrowLeft' || code === 'KeyA') dial.keys.left = down;
  else if (code === 'ArrowRight' || code === 'KeyD') dial.keys.right = down;
  else if (code === 'ArrowUp' || code === 'KeyW') dial.keys.up = down;
  else if (code === 'ArrowDown' || code === 'KeyS') dial.keys.down = down;
}

/**
 * Ease one ring's offset toward its target, then check every unsettled star:
 * one within SNAP_DEGREES of its slot begins to settle. Returns the stars
 * that settled on this step, so the caller can chime and dim for each.
 */
export function stepDial(dial, dt) {
  dial.justSettled = [];
  // Keys turn the rings at the same gentle cap as a drag.
  const keyTurn = MAX_TURN_DEGREES_PER_SECOND * dt;
  if (dial.keys.left) dial.targetOuterDeg -= keyTurn;
  if (dial.keys.right) dial.targetOuterDeg += keyTurn;
  if (dial.keys.up) dial.targetInnerDeg -= keyTurn;
  if (dial.keys.down) dial.targetInnerDeg += keyTurn;

  // The dial chases the hand; it never snaps.
  const ease = 1 - Math.exp(-TURN_EASE * dt);
  dial.offsetOuterDeg += (dial.targetOuterDeg - dial.offsetOuterDeg) * ease;
  dial.offsetInnerDeg += (dial.targetInnerDeg - dial.offsetInnerDeg) * ease;

  stepRing(dial, dial.outer, dial.offsetOuterDeg, dt);
  stepRing(dial, dial.inner, dial.offsetInnerDeg, dt);
  placeRing(dial.outer);
  placeRing(dial.inner);
  return dial.justSettled;
}

/** Turn one ring and settle any star that has drifted onto its slot. */
function stepRing(dial, ring, offsetDeg, dt) {
  for (const star of ring.stars) {
    if (star.settled) {
      // A settling star eases the last little way into its slot.
      if (star.settleT < 1) {
        star.settleT = Math.min(1, star.settleT + dt / SETTLE_SECONDS);
        const eased = 1 - (1 - star.settleT) * (1 - star.settleT);
        star.angleDeg = star.home + wrapDegrees(star.angleDeg - star.home) * (1 - eased);
      } else {
        star.angleDeg = star.home;
      }
      continue;
    }
    star.angleDeg = star.home + star.scatterDeg + offsetDeg;
    if (Math.abs(wrapDegrees(star.angleDeg - star.home)) <= SNAP_DEGREES) {
      star.settled = true;
      star.settleT = 0;
      dial.settledCount += 1;
      dial.justSettled.push(star);
    }
  }
}

/** True once every star has found its slot. */
export function allSettled(dial) {
  return dial.settledCount >= totalStars(dial);
}
