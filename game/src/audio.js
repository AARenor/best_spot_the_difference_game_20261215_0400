// The stall's sounds, synthesised with the browser's own oscillator: a bright two-note chime for a
// find that climbs with the streak, a dull thud for a miss, a small shimmer for a hint, a falling
// note when the clock runs out, and a short rising figure when a pass is cleared and when the run is
// won. No audio file is loaded and nothing is fetched: a sound is only made after the player's first
// click or key, as browsers require.
let context = null;
let muted = false;

function audio() {
  if (muted) return null;
  if (context === null) {
    const Engine = window.AudioContext ?? window.webkitAudioContext;
    if (!Engine) return null;
    context = new Engine();
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

/** One note: a triangle at `freq` for `length` seconds, with an exponential tail. */
function note(at, freq, length, gain, type = 'triangle') {
  const engine = audio();
  if (!engine) return;
  const osc = engine.createOscillator();
  const amp = engine.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, engine.currentTime + at);
  amp.gain.setValueAtTime(0.0001, engine.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(gain, engine.currentTime + at + 0.014);
  amp.gain.exponentialRampToValueAtTime(0.0001, engine.currentTime + at + length);
  osc.connect(amp).connect(engine.destination);
  osc.start(engine.currentTime + at);
  osc.stop(engine.currentTime + at + length + 0.02);
}

/** A find: two notes, the pair rising an octave over the first four, so a streak is heard climbing. */
export function playFind(number = 1) {
  const lift = 1 + Math.min(4, number - 1) * 0.12;
  note(0, 523.25 * lift, 0.12, 0.16);
  note(0.055, 783.99 * lift, 0.26, 0.13);
}

export function playMiss() {
  note(0, 146.83, 0.18, 0.15, 'sawtooth');
  note(0.03, 110, 0.2, 0.1, 'sine');
}

export function playHint() {
  note(0, 880, 0.1, 0.08, 'sine');
  note(0.07, 1174.66, 0.16, 0.07, 'sine');
}

export function playTick(second) {
  note(0, second % 2 ? 392 : 349.23, 0.07, 0.07, 'sine');
}

export function playFieldEnd() {
  [523.25, 659.25, 783.99].forEach((freq, index) => note(index * 0.09, freq, 0.3, 0.12));
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => note(index * 0.1, freq, 0.44, 0.14));
}

export function playLost() {
  [392, 329.63, 261.63].forEach((freq, index) => note(index * 0.12, freq, 0.34, 0.12, 'sine'));
}

export const isMuted = () => muted;

export function toggle() {
  muted = !muted;
  if (!muted) note(0, 659.25, 0.12, 0.09, 'sine');
  return muted;
}
