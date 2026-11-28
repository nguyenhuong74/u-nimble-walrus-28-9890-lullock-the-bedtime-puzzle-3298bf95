// Lullock — Moon Dial: the constellation itself — where the slots sit, where
// the stars start, and the small seeded randomness behind the fireflies.
// Nothing here knows about drawing or sound; it only describes positions.

import { CENTRE, FIREFLIES, RINGS } from './config.js';

/** Degrees to radians. */
export function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/** Wrap an angle in degrees to (-180, 180]. */
export function wrapDegrees(degrees) {
  let d = degrees % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/** A tiny seeded generator, so every fresh session looks the same. */
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * One ring's constellation: its slots (fixed, hollow) and its stars (carried
 * by the dial, drifting until they settle). A star's `home` is the slot it
 * belongs to; `angle` is where it sits on the dial right now.
 */
export function buildRing(name) {
  const spec = RINGS[name];
  const slots = [];
  const stars = [];
  for (let i = 0; i < spec.stars; i += 1) {
    const slotDeg = spec.slotStartDeg + (360 / spec.stars) * i;
    slots.push({ index: i, angleDeg: slotDeg, x: 0, y: 0 });
    stars.push({
      index: i,
      home: slotDeg,
      scatterDeg: spec.scatterDeg[i],
      angleDeg: slotDeg + spec.scatterDeg[i],
      settled: false,
      settleT: 0,
      x: 0,
      y: 0,
    });
  }
  return { name, radius: spec.radius, slots, stars, offsetDeg: 0 };
}

/** Place every slot and star on the field from the ring's current offset. */
export function placeRing(ring) {
  for (const slot of ring.slots) {
    const a = toRadians(slot.angleDeg);
    slot.x = CENTRE.x + ring.radius * Math.cos(a);
    slot.y = CENTRE.y + ring.radius * Math.sin(a);
  }
  for (const star of ring.stars) {
    const a = toRadians(star.angleDeg);
    star.x = CENTRE.x + ring.radius * Math.cos(a);
    star.y = CENTRE.y + ring.radius * Math.sin(a);
  }
}

/** The drifting fireflies behind the dial: fixed positions, slow wander. */
export function buildFireflies() {
  const rand = seededRandom(20261128);
  const flies = [];
  for (let i = 0; i < FIREFLIES.count; i += 1) {
    flies.push({
      x: 40 + rand() * 1200,
      y: 30 + rand() * 660,
      phase: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.5,
      size: 1 + rand() * 1.8,
    });
  }
  return flies;
}

/** Advance the fireflies' slow drift; they never hurry. */
export function driftFireflies(flies, dt, time) {
  for (const fly of flies) {
    fly.x += Math.sin(time * fly.speed + fly.phase) * FIREFLIES.drift * dt;
    fly.y += Math.cos(time * fly.speed * 0.8 + fly.phase) * FIREFLIES.drift * dt * 0.6;
  }
}

/**
 * The settled stars of a ring, in slot order, for the constellation lines.
 * Only stars that have finished settling count, so the lines grow gently.
 */
export function settledInOrder(ring) {
  return ring.stars.filter((star) => star.settled && star.settleT >= 1);
}
