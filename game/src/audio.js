// The few sounds the run needs, made with the browser's own oscillator at the moment of the event:
// a settle for a find, a click for a miss, a swell for a cleared field and a low note for a run lost.
let ctx = null;
let muted = false;

function audio() {
  if (muted) return null;
  if (ctx === null) {
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function mute(on) {
  muted = on;
}

/** Flips the sound and reports the state it is in now. */
export function toggle() {
  muted = !muted;
  return muted;
}

/** Whether sound is off, for the frame's own label. */
export function isMuted() {
  return muted;
}

function tone(frequency, { at = 0, length = 0.16, type = 'triangle', gain = 0.13, slide = 0 } = {}) {
  const ac = audio();
  if (ac === null) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, t0);
  if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, frequency + slide), t0 + length);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.02);
}

/** Two notes rising: the find. */
export function playFind(number = 1) {
  const base = 520 + Math.min(number, 9) * 26;
  tone(base, { length: 0.1, gain: 0.1 });
  tone(base * 1.5, { at: 0.06, length: 0.16, gain: 0.09 });
}

/** A dull knock: the miss. */
export function playMiss() {
  tone(150, { length: 0.13, type: 'sine', gain: 0.14, slide: -50 });
}

/** A hint: a short high ping. */
export function playHint() {
  tone(880, { length: 0.09, gain: 0.07, type: 'sine' });
  tone(1180, { at: 0.07, length: 0.1, gain: 0.05, type: 'sine' });
}

/** A field cleared: four notes up. */
export function playFieldEnd() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, { at: i * 0.09, length: 0.2, gain: 0.1 }));
}

/** The run won: the same arpeggio an octave up, twice as long. */
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { at: i * 0.11, length: 0.42, gain: 0.1 }));
}

/** The clock ran out: a low fall. */
export function playLost() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, { at: i * 0.13, length: 0.3, gain: 0.11, type: 'sine' }));
}

/** A tick for the last seconds of the clock, so time pressure is heard as well as seen. */
export function playTick(second) {
  tone(second % 2 === 0 ? 620 : 500, { length: 0.05, gain: 0.05, type: 'square' });
}
