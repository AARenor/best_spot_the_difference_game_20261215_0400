// The bakery's small noises, made with the Web Audio API alone: no file, no network. A find is a
// short two-note chime, a miss a dull knock, a cleared room a rising three-note figure. The context
// is made on the first gesture, since a browser will not start one before the player touches the
// page, and every call is silent when there is no audio (a screenshot run, a strict host).
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
}

function audio() {
  if (muted) return null;
  if (ctx === null) {
    const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function note(freq, at, length, gain, type = 'triangle') {
  const c = audio();
  if (!c) return;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + at);
  amp.gain.setValueAtTime(0.0001, c.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + length);
  osc.connect(amp).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + length + 0.02);
}

/** A find: two notes, higher with the streak, so a run of finds climbs the scale. */
export function chime(streak = 1) {
  const step = Math.min(6, streak - 1);
  note(523.25 * Math.pow(2, step / 12), 0, 0.12, 0.16);
  note(783.99 * Math.pow(2, step / 12), 0.075, 0.16, 0.12);
}

export function knock() {
  note(146.83, 0, 0.12, 0.18, 'sine');
  note(110, 0.05, 0.16, 0.12, 'sine');
}

export function fanfare() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.1, 0.3, 0.14));
}

export function blip() {
  note(392, 0, 0.08, 0.1, 'square');
}
