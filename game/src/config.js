// Lullock — Moon Dial: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** The moon dial's centre on the logical field. */
export const CENTRE = { x: 640, y: 348 };

/** Two slow rings: the outer ring carries four stars, the inner ring four.
 * Each star starts scattered from its slot by its own angle, so the stars
 * settle one at a time as the ring turns — that is the puzzle. */
export const RINGS = {
  outer: { radius: 252, stars: 4, slotStartDeg: 0, scatterDeg: [38, 120, 205, 285] },
  inner: { radius: 152, stars: 4, slotStartDeg: 45, scatterDeg: [-52, 55, 140, 230] },
};

/** How close, in degrees, a star must drift to its slot before it settles. */
export const SNAP_DEGREES = 7;

/** How fast a settling star eases into its slot, in seconds. */
export const SETTLE_SECONDS = 0.45;

/** The dial never turns fast: the fastest drag or key turn, degrees a second. */
export const MAX_TURN_DEGREES_PER_SECOND = 26;

/** How quickly the dial's actual angle chases the dragged angle (per second). */
export const TURN_EASE = 3.2;

/** Light level: bright at the start, near-dark by the breathing cue. */
export const LIGHT = { start: 1, settled: 0.2, breathing: 0.12 };

/** How fast the room light chases its target (per second). */
export const DIM_RATE = 0.55;

/** Seconds of near-dark fade between the last star and the breathing cue. */
export const FADE_TO_BREATH_SECONDS = 2.5;

/** One slow breath: seconds in, seconds out; how many breaths close a session. */
export const BREATH = { inSeconds: 5, outSeconds: 5, count: 3 };

/** Drifting fireflies behind the dial. */
export const FIREFLIES = { count: 42, drift: 3.5 };

/** Soft dusk palette: low contrast, readable as the room darkens. */
export const PALETTE = {
  skyTop: '#3a4368',
  skyBottom: '#1c2138',
  ring: '#8d97b8',
  slot: '#6b7392',
  star: '#ffe9a8',
  starGlow: '#ffd97a',
  moon: '#f5e6c4',
  moonShade: '#cbb98d',
  line: '#a8b0cc',
  text: '#e8e2d2',
  muted: '#9aa1b8',
  breathCircle: '#c9d2e8',
  overlay: '#07080f',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
