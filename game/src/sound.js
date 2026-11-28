// Lullock — Moon Dial: the sound. A soft two-note pad hums underneath the
// session and quiets as the room dims; each settled star answers with one
// gentle chime. Everything is synthesized with WebAudio — no audio files —
// and nothing starts until the player's first gesture, as browsers require.

/** Fresh sound state; the AudioContext is built lazily on first gesture. */
export function createSound() {
  return {
    context: null,
    padGain: null,
    padOscillators: [],
    volume: 0.14,
    started: false,
  };
}

/** Start the pad the first time the player touches the game. */
export function startSound(sound) {
  if (sound.started) return;
  sound.started = true;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    sound.context = ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    sound.padGain = gain;
    // Two low sines, a fifth apart, breathing slowly through a shared gain.
    const notes = [110, 164.81];
    for (const freq of notes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const noteGain = ctx.createGain();
      noteGain.gain.value = 0.5;
      osc.connect(noteGain);
      noteGain.connect(gain);
      osc.start();
      sound.padOscillators.push(osc);
    }
    gain.gain.linearRampToValueAtTime(sound.volume, ctx.currentTime + 3);
  } catch {
    // A silent game is still a complete game.
    sound.context = null;
  }
}

/**
 * The pad's volume follows the room light: bright room, soft hum; dim room,
 * barely a whisper. `light` is 1 at the start and near 0 at the end.
 */
export function setSoundLevel(sound, light) {
  if (!sound.context || !sound.padGain) return;
  const level = sound.volume * (0.15 + 0.85 * light);
  sound.padGain.gain.setTargetAtTime(level, sound.context.currentTime, 0.8);
}

/** One soft chime for a star that has just settled. */
export function playChime(sound) {
  if (!sound.context) return;
  try {
    const ctx = sound.context;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(659.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 1.4);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2);
  } catch {
    // A missed chime is not worth breaking the session over.
  }
}
