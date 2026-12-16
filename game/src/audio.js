// The stall's sounds, synthesised with the browser's own oscillator: a bright two-note chime for a find
// that climbs with the streak, a dull thud for a miss, a small shimmer for a hint, a falling figure when
// the clock runs out, and a rising one when a pass is cleared and when the run is won. No audio file is
// loaded and nothing is fetched. The AudioContext is built on the first cue and never at load, and only
// after the player's first click or key, because a browser will refuse to start one before that.
let context = null;
let master = null;
let muted = false;
let unlocked = false;

// The browser only lets a context start after the player has touched the page, so record that first
// real input and build nothing before it.
function watchInput() {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  const open = () => {
    unlocked = true;
    window.removeEventListener('pointerdown', open, true);
    window.removeEventListener('keydown', open, true);
    window.removeEventListener('touchstart', open, true);
  };
  window.addEventListener('pointerdown', open, true);
  window.addEventListener('keydown', open, true);
  window.addEventListener('touchstart', open, true);
}
watchInput();

// The audio engine, built the first time a sound is asked for after the player has touched the page.
// Returns null where the browser has no WebAudio or has not allowed one yet, so a silent frame is
// never a crash.
function audio() {
  if (muted || !unlocked) return null;
  if (context) {
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }
  const Engine = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Engine) return null;
  try {
    context = new Engine();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
  } catch (error) {
    context = null;
    master = null;
    return null;
  }
  return context;
}

// One note: an oscillator of `type` at `freq` for `length` seconds, starting `at` seconds from now,
// with a short attack and an exponential tail so nothing clicks.
function note(at, freq, length, gain, type = 'triangle') {
  const engine = audio();
  if (!engine) return;
  const osc = engine.createOscillator();
  const amp = engine.createGain();
  const start = engine.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.014);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp);
  amp.connect(master);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

// A find: two notes, the pair rising an octave over the first four, so a streak is heard climbing.
export function playFind(number = 1) {
  const lift = 1 + Math.min(4, Math.max(0, number - 1)) * 0.12;
  note(0, 523.25 * lift, 0.12, 0.16);
  note(0.055, 783.99 * lift, 0.26, 0.13);
}

// A miss: a dull falling thud, low and short, so a wrong click is felt more than heard.
export function playMiss() {
  note(0, 146.83, 0.18, 0.15, 'sawtooth');
  note(0.03, 110, 0.2, 0.1, 'sine');
}

// A hint: a soft two-note question, high and quick.
export function playHint() {
  note(0, 880, 0.1, 0.08, 'sine');
  note(0.07, 1174.66, 0.16, 0.07, 'sine');
}

// The clock: a dry tick each second, alternating pitch, so the last seconds count themselves.
export function playTick(second) {
  note(0, second % 2 ? 392 : 349.23, 0.07, 0.07, 'sine');
}

// A pass cleared: three notes walking up, ending on a clean fifth.
export function playFieldEnd() {
  [523.25, 659.25, 783.99].forEach((freq, index) => note(index * 0.09, freq, 0.3, 0.12));
}

// The run won: the same walk, wider and longer, so the last note outlasts the pass-clear chime.
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => note(index * 0.1, freq, 0.44, 0.14));
}

// The run lost: a slow fall to a flat bottom.
export function playLost() {
  [392, 329.63, 261.63].forEach((freq, index) => note(index * 0.12, freq, 0.34, 0.12, 'sine'));
}

// Whether the player has asked for quiet.
export const isMuted = () => muted;

// Flip mute and say which way it went. Silencing is instant; sound returns on the next cue.
export function toggle() {
  muted = !muted;
  if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.5, context.currentTime, 0.01);
  return muted;
}
