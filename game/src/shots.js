// Lullock — Moon Dial: the screenshot scenes behind ?shot=start|mid|late|
// breathing. Each scene plays the real session forward from a fresh start,
// steered by a small autopilot that turns a ring toward the nearest star
// still waiting for its slot — so every frame is what a real session looks
// like at that point, and the same scene always gives the same frame.

import { STEP } from './config.js';
import { wrapDegrees } from './stars.js';
import { createSession, stepSession } from './session.js';

/** Seconds of idle drift before the start scene's frame. */
const START_SECONDS = 2;
/** Seconds the light is left to ease after the mid and late scenes settle. */
const DIM_SETTLE_SECONDS = 7;
/** Seconds into the breathing cue the breathing scene's frame is taken. */
const BREATH_INTO_SECONDS = 4;

/**
 * Turn `ringName` until `count` of its stars have settled, steering the ring
 * toward whichever unsettled star is nearest to its slot. Steps the real
 * session, so stars settle, chimes would sound, and the light dims.
 */
function settleStars(session, ringName, count) {
  const ring = session.dial[ringName];
  let settled = 0;
  let guard = 0;
  while (settled < count && guard < 6000) {
    guard += 1;
    const waiting = ring.stars.filter((star) => !star.settled);
    if (waiting.length === 0) break;
    // The turn that would settle each waiting star, from where the ring is.
    const turn = ringName === 'outer' ? session.dial.offsetOuterDeg : session.dial.offsetInnerDeg;
    let best = null;
    for (const star of waiting) {
      const needed = wrapDegrees(-star.scatterDeg - turn);
      if (best === null || Math.abs(needed) < Math.abs(best)) best = needed;
    }
    if (ringName === 'outer') session.dial.targetOuterDeg = turn + best;
    else session.dial.targetInnerDeg = turn + best;
    const before = session.dial.settledCount;
    stepSession(session, STEP);
    settled += session.dial.settledCount - before;
  }
}

/** Let the session idle for `seconds`, so the light eases to its level. */
function idle(session, seconds) {
  for (let t = 0; t < seconds; t += STEP) stepSession(session, STEP);
}

/**
 * Build the session for the named scene (start, mid, late or breathing; any
 * other name is start) and return the fresh session to draw.
 */
export function stageShot(name) {
  const session = createSession();
  if (name === 'mid') {
    settleStars(session, 'outer', 2);
    settleStars(session, 'inner', 2);
    idle(session, DIM_SETTLE_SECONDS);
    return session;
  }
  if (name === 'late') {
    settleStars(session, 'outer', 4);
    settleStars(session, 'inner', 3);
    idle(session, DIM_SETTLE_SECONDS);
    return session;
  }
  if (name === 'breathing') {
    settleStars(session, 'outer', 4);
    settleStars(session, 'inner', 4);
    idle(session, 2.5 + BREATH_INTO_SECONDS);
    return session;
  }
  idle(session, START_SECONDS);
  return session;
}
