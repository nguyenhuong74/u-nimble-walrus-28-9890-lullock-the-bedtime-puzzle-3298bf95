// Lullock — Moon Dial: the room light. One number, `light`, falls smoothly
// from bright to near-dark as the stars settle, and stays there for the
// breathing cue. Nothing here ever jumps: the light only ever eases.

import { DIM_RATE, LIGHT } from './config.js';

/** Fresh light state: the room starts bright. */
export function createDimming() {
  return { light: LIGHT.start, target: LIGHT.start };
}

/** The light level to aim for once `settled` of `total` stars have settled. */
export function targetForProgress(settled, total) {
  const progress = total === 0 ? 0 : settled / total;
  return LIGHT.start + (LIGHT.settled - LIGHT.start) * progress;
}

/** Aim the light at the level for the current progress. */
export function aimForProgress(dimming, settled, total) {
  dimming.target = targetForProgress(settled, total);
}

/** Aim the light at the breathing-cue level. */
export function aimForBreathing(dimming) {
  dimming.target = LIGHT.breathing;
}

/** Ease the light toward its target; the dimming is always gradual. */
export function stepDimming(dimming, dt) {
  const rate = 1 - Math.exp(-DIM_RATE * dt);
  dimming.light += (dimming.target - dimming.light) * rate;
}
