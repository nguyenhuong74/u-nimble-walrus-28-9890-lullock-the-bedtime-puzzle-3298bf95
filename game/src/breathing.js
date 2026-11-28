// Lullock — Moon Dial: the closing breathing cue. Once the last star has
// settled and the room has faded to near-dark, a single circle slowly grows
// and shrinks — breathe in as it grows, breathe out as it shrinks — paced to
// slow breaths, then a quiet good night. No score, no timer, no rush.

import { BREATH, FADE_TO_BREATH_SECONDS } from './config.js';

/** The cue's phases: fading in, breathing, and the good-night rest. */
export const BREATH_PHASE = {
  FADE: 'fade',
  BREATHING: 'breathing',
  REST: 'rest',
};

/** Fresh breathing state; it starts only when the puzzle is complete. */
export function createBreathing() {
  return {
    phase: BREATH_PHASE.FADE,
    t: 0,
    breathsDone: 0,
    inhale: true,
  };
}

/**
 * Advance the cue by `dt` seconds. Returns true on the step the rest phase
 * (the good night) begins, so the caller can hush the pad for good.
 */
export function stepBreathing(breathing, dt) {
  breathing.t += dt;
  if (breathing.phase === BREATH_PHASE.FADE) {
    if (breathing.t >= FADE_TO_BREATH_SECONDS) {
      breathing.phase = BREATH_PHASE.BREATHING;
      breathing.t = 0;
    }
    return false;
  }
  if (breathing.phase === BREATH_PHASE.BREATHING) {
    const cycle = BREATH.inSeconds + BREATH.outSeconds;
    const inCycle = breathing.t % cycle;
    breathing.inhale = inCycle < BREATH.inSeconds;
    const done = Math.floor(breathing.t / cycle);
    if (done >= BREATH.count) {
      breathing.phase = BREATH_PHASE.REST;
      breathing.t = 0;
      return true;
    }
  }
  return false;
}

/** How far through the current breath the circle is, 0 at the start. */
export function breathProgress(breathing) {
  if (breathing.phase !== BREATH_PHASE.BREATHING) return 0;
  const cycle = BREATH.inSeconds + BREATH.outSeconds;
  const inCycle = breathing.t % cycle;
  if (inCycle < BREATH.inSeconds) return inCycle / BREATH.inSeconds;
  return 1 - (inCycle - BREATH.inSeconds) / BREATH.outSeconds;
}

/** The words the cue shows right now. */
export function breathWords(breathing) {
  if (breathing.phase === BREATH_PHASE.FADE) return '';
  if (breathing.phase === BREATH_PHASE.REST) return 'good night';
  return breathing.inhale ? 'breathe in…' : 'breathe out…';
}
