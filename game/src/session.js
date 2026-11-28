// Lullock — Moon Dial: one session, held together. The session owns the dial,
// the light, the breathing cue and the fireflies, and advances them all by
// one fixed step. The renderer draws it; the sound module listens to it.

import { createBreathing, stepBreathing } from './breathing.js';
import { aimForBreathing, aimForProgress, createDimming, stepDimming } from './dimming.js';
import { allSettled, createDial, stepDial, totalStars } from './dial.js';
import { buildFireflies, driftFireflies } from './stars.js';

/** A fresh session: a bright room, a scattered dial, nothing settled yet. */
export function createSession() {
  return {
    dial: createDial(),
    dimming: createDimming(),
    breathing: createBreathing(),
    flies: buildFireflies(),
    phase: 'puzzle',
    time: 0,
  };
}

/**
 * Advance the session by `dt` seconds. `events` is called for the moments
 * the sound module cares about: a star settling, and the good night arriving.
 * Returns nothing; the session is the state.
 */
export function stepSession(session, dt, events = {}) {
  session.time += dt;
  driftFireflies(session.flies, dt, session.time);

  if (session.phase === 'puzzle') {
    const settled = stepDial(session.dial, dt);
    for (const star of settled) {
      if (events.onSettle) events.onSettle(star);
    }
    aimForProgress(session.dimming, session.dial.settledCount, totalStars(session.dial));
    stepDimming(session.dimming, dt);
    if (allSettled(session.dial)) {
      session.phase = 'breathing';
      aimForBreathing(session.dimming);
    }
    return;
  }

  // The puzzle is done: fade to near-dark, then breathe, then rest.
  const rested = stepBreathing(session.breathing, dt);
  stepDimming(session.dimming, dt);
  if (rested && events.onRest) events.onRest();
}
