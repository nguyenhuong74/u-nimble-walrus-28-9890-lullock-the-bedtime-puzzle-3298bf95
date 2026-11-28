// Lullock — Moon Dial: the drawing. One canvas, one soft dusk scene: a
// crescent moon in the middle, two slow rings of stars around it, drifting
// fireflies behind, and — once the puzzle is done — a breathing circle in
// the near-dark. The light level tints everything; nothing flashes.

import { CENTRE, FIELD, FONT, FONT_UI, PALETTE } from './config.js';
import { BREATH_PHASE, breathProgress, breathWords } from './breathing.js';
import { settledInOrder, toRadians } from './stars.js';

/** Blend a hex colour toward black by `amount` (0 keeps it, 1 is black). */
export function shade(hex, amount) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const mix = (v) => Math.round(v * (1 - amount));
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

/** Draw the whole scene for the current state. */
export function render(ctx, state, time) {
  const { dial, dimming, breathing, flies, phase } = state;
  const light = dimming.light;
  drawSky(ctx, light);
  drawFireflies(ctx, flies, light, time);
  drawMoon(ctx, light, time);
  drawRing(ctx, dial.outer, light, time);
  drawRing(ctx, dial.inner, light, time);
  drawConstellation(ctx, dial, light);
  drawTitle(ctx, light);
  if (phase === 'puzzle') drawHints(ctx, dial, light);
  else drawBreathing(ctx, breathing, light, time);
  drawDimOverlay(ctx, light);
  if (phase === 'puzzle') drawProgress(ctx, dial, light);
}

/** The dusk gradient, paler at the top, deeper at the bottom. */
function drawSky(ctx, light) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  grad.addColorStop(0, shade(PALETTE.skyTop, 1 - light * 0.85));
  grad.addColorStop(1, shade(PALETTE.skyBottom, 1 - light * 0.9));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

/** Fireflies: faint dots that wander and twinkle, never bright. */
function drawFireflies(ctx, flies, light, time) {
  for (const fly of flies) {
    const twinkle = 0.5 + 0.5 * Math.sin(time * fly.speed * 2 + fly.phase);
    const alpha = 0.12 + 0.3 * twinkle * light;
    ctx.fillStyle = `rgba(255, 233, 168, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, fly.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The crescent moon at the centre: a pale disc with a shadowed bite. */
function drawMoon(ctx, light, time) {
  const radius = 58;
  const sway = Math.sin(time * 0.1) * 2;
  ctx.save();
  ctx.globalAlpha = 0.35 + 0.65 * light;
  ctx.fillStyle = shade(PALETTE.moon, 1 - light * 0.75);
  ctx.beginPath();
  ctx.arc(CENTRE.x + sway, CENTRE.y, radius, 0, Math.PI * 2);
  ctx.fill();
  // The bite: a sky-coloured disc offset to one side makes the crescent.
  ctx.fillStyle = shade(PALETTE.skyBottom, 1 - light * 0.9);
  ctx.beginPath();
  ctx.arc(CENTRE.x + sway + 26, CENTRE.y - 12, radius * 0.92, 0, Math.PI * 2);
  ctx.fill();
  // A soft halo, so the moon glows faintly into the dusk.
  const halo = ctx.createRadialGradient(CENTRE.x, CENTRE.y, radius * 0.6, CENTRE.x, CENTRE.y, radius * 2.4);
  halo.addColorStop(0, `rgba(245, 230, 196, ${(0.10 * light).toFixed(3)})`);
  halo.addColorStop(1, 'rgba(245, 230, 196, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, radius * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One ring: its thin circle, its hollow slots, and its travelling stars. */
function drawRing(ctx, ring, light, time) {
  ctx.save();
  ctx.strokeStyle = shade(PALETTE.ring, 1 - light * 0.7);
  ctx.globalAlpha = 0.25 + 0.45 * light;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, ring.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  for (const slot of ring.slots) {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.4 * light;
    ctx.strokeStyle = shade(PALETTE.slot, 1 - light * 0.6);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(slot.x, slot.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const star of ring.stars) {
    drawStar(ctx, star, light, time);
  }
}

/** One star: a soft four-point sparkle, brighter once it has settled. */
function drawStar(ctx, star, light, time) {
  const glow = star.settled ? 1 : 0.55 + 0.25 * Math.sin(time * 1.4 + star.index * 1.7);
  const size = star.settled ? 13 : 11;
  ctx.save();
  ctx.translate(star.x, star.y);
  ctx.globalAlpha = Math.min(1, glow * (0.4 + 0.6 * light));
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 2.6);
  halo.addColorStop(0, shade(PALETTE.starGlow, 1 - light * 0.7));
  halo.addColorStop(1, 'rgba(255, 217, 122, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.star, 1 - light * 0.55);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = toRadians(i * 45);
    const r = i % 2 === 0 ? size : size * 0.38;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Faint lines joining the settled stars, so the constellation grows. */
function drawConstellation(ctx, dial, light) {
  for (const ring of [dial.outer, dial.inner]) {
    const done = settledInOrder(ring);
    if (done.length < 2) continue;
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.4 * light;
    ctx.strokeStyle = shade(PALETTE.line, 1 - light * 0.6);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(done[0].x, done[0].y);
    for (let i = 1; i < done.length; i += 1) ctx.lineTo(done[i].x, done[i].y);
    ctx.stroke();
    ctx.restore();
  }
}

/** The title, small and quiet at the top. */
function drawTitle(ctx, light) {
  ctx.save();
  ctx.globalAlpha = 0.5 + 0.5 * light;
  ctx.fillStyle = shade(PALETTE.text, 1 - light * 0.6);
  ctx.font = `italic 44px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Lullock', FIELD.width / 2, 66);
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillStyle = shade(PALETTE.muted, 1 - light * 0.55);
  ctx.fillText('a bedtime puzzle · turn the rings, settle the stars, drift off', FIELD.width / 2, 94);
  ctx.restore();
}

/** The hints along the bottom while the puzzle is being played. */
function drawHints(ctx, dial, light) {
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.45 * light;
  ctx.fillStyle = shade(PALETTE.muted, 1 - light * 0.5);
  ctx.font = `15px ${FONT_UI}`;
  ctx.textAlign = 'center';
  const settled = dial.settledCount;
  const line = settled === 0
    ? 'drag a ring, slowly…  ← → turns the outer ring · ↑ ↓ turns the inner ring'
    : settled < 8
      ? 'slowly… let each star find its hollow'
      : 'all settled — the room is dimming';
  ctx.fillText(line, FIELD.width / 2, FIELD.height - 26);
  ctx.restore();
}

/** Eight small dots under the hint: one filled for each settled star. */
function drawProgress(ctx, dial, light) {
  ctx.save();
  ctx.globalAlpha = 0.4 + 0.6 * light;
  const total = 8;
  const gap = 22;
  const startX = FIELD.width / 2 - ((total - 1) * gap) / 2;
  for (let i = 0; i < total; i += 1) {
    ctx.beginPath();
    ctx.arc(startX + i * gap, FIELD.height - 52, 4, 0, Math.PI * 2);
    if (i < dial.settledCount) {
      ctx.fillStyle = shade(PALETTE.star, 1 - light * 0.5);
      ctx.fill();
    } else {
      ctx.strokeStyle = shade(PALETTE.slot, 1 - light * 0.5);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** The closing breathing cue: one circle, growing and shrinking, in the dark. */
function drawBreathing(ctx, breathing, light, time) {
  const words = breathWords(breathing);
  if (breathing.phase === BREATH_PHASE.FADE) return;
  const progress = breathing.phase === BREATH_PHASE.REST ? 0.5 : breathProgress(breathing);
  const radius = 46 + progress * 74 + Math.sin(time * 0.4) * 2;
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = shade(PALETTE.breathCircle, 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y - 10, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = shade(PALETTE.breathCircle, 0.5);
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y - 10, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = shade(PALETTE.text, 0.25);
  ctx.font = `italic 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(words, CENTRE.x, CENTRE.y + 190);
  if (breathing.phase === BREATH_PHASE.REST) {
    ctx.font = `15px ${FONT_UI}`;
    ctx.fillStyle = shade(PALETTE.muted, 0.3);
    ctx.fillText('press R to begin again, whenever you like', CENTRE.x, CENTRE.y + 224);
  }
  ctx.restore();
}

/** The dimming itself: a dark veil whose weight follows the light level. */
function drawDimOverlay(ctx, light) {
  const darkness = Math.max(0, 1 - light);
  if (darkness <= 0.01) return;
  ctx.save();
  ctx.fillStyle = PALETTE.overlay;
  ctx.globalAlpha = darkness * 0.82;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.restore();
}
