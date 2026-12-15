// Small Web Audio voices: a two-note chime for a find, a dull knock for a miss.
// The context is created on first use and every failure is swallowed, so the game plays silent.

let ctx = null;
let enabled = true;

export function setSound(on) {
  enabled = on;
}

function context() {
  if (!enabled) return null;
  if (ctx === null) {
    try {
      const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
      ctx = Ctor ? new Ctor() : false;
    } catch {
      ctx = false;
    }
  }
  if (ctx === false) return null;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function note(audio, freq, start, length, gain, type) {
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export function chime() {
  const audio = context();
  if (!audio) return;
  try {
    const t = audio.currentTime;
    note(audio, 659.3, t, 0.22, 0.12, 'triangle');
    note(audio, 987.8, t + 0.11, 0.34, 0.09, 'triangle');
  } catch {
    /* silent */
  }
}

export function knock() {
  const audio = context();
  if (!audio) return;
  try {
    const t = audio.currentTime;
    note(audio, 116.5, t, 0.2, 0.16, 'sawtooth');
    note(audio, 87.3, t + 0.02, 0.16, 0.1, 'sine');
  } catch {
    /* silent */
  }
}

export function unlockAudio() {
  context();
}
