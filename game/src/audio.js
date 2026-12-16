// The stall's voice: short synthesised notes, no audio files. The AudioContext is built on the
// first sound asked for after the player's first input, and every call is guarded, so a browser
// that blocks audio just plays a silent stall.

let context = null;
let muted = false;
let unlocked = false;

function unlock() {
  unlocked = true;
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true });
}

function ready() {
  if (muted || !unlocked) return null;
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      context = new Ctor();
    } catch {
      context = null;
      return null;
    }
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function note(audio, frequency, start, duration, { type = 'sine', gain = 0.1, slideTo = 0 } = {}) {
  const at = audio.currentTime + start;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(24, slideTo), at + duration);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(at);
  osc.stop(at + duration + 0.03);
}

function safely(play) {
  try {
    const audio = ready();
    if (audio) play(audio);
  } catch {
    // A blocked or closed context should never disturb the board.
  }
}

/** A find: two notes rising, the pitch climbing with the streak. */
export function playFind(streak = 1) {
  safely((audio) => {
    const step = Math.max(0, Math.min(7, Math.round(streak) - 1));
    const root = 523.25 * 2 ** (step / 12);
    note(audio, root, 0, 0.14, { type: 'triangle', gain: 0.09 });
    note(audio, root * 1.5, 0.08, 0.2, { type: 'sine', gain: 0.08 });
  });
}

/** A miss: one falling wooden thud. */
export function playMiss() {
  safely((audio) => {
    note(audio, 178, 0, 0.28, { type: 'sawtooth', gain: 0.055, slideTo: 84 });
    note(audio, 92, 0, 0.24, { type: 'sine', gain: 0.05 });
  });
}

/** A hint: two soft chimes, the second above the first. */
export function playHint() {
  safely((audio) => {
    note(audio, 880, 0, 0.16, { type: 'sine', gain: 0.05 });
    note(audio, 1320, 0.1, 0.22, { type: 'sine', gain: 0.04 });
  });
}

/** A clock tick for the last seconds of a pass; quiet and short. */
export function playTick(second = 0) {
  safely((audio) => {
    const high = Math.abs(Math.round(second)) % 2 === 0;
    note(audio, high ? 1240 : 990, 0, 0.035, { type: 'square', gain: 0.018 });
  });
}

/** The pass is cleared: three notes walking up. */
export function playFieldEnd() {
  safely((audio) => {
    [392, 523.25, 659.25].forEach((frequency, i) => {
      note(audio, frequency, i * 0.11, 0.3, { type: 'triangle', gain: 0.07 });
    });
  });
}

/** The last pass fell: a short rising fanfare. */
export function playWin() {
  safely((audio) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) => {
      note(audio, frequency, i * 0.13, 0.42, { type: 'triangle', gain: 0.08 });
    });
    note(audio, 261.63, 0.52, 0.7, { type: 'sine', gain: 0.06 });
  });
}

/** The clock ran out: three notes walking down. */
export function playLost() {
  safely((audio) => {
    [329.63, 261.63, 196].forEach((frequency, i) => {
      note(audio, frequency, i * 0.16, 0.4, { type: 'sawtooth', gain: 0.045 });
    });
  });
}

/** Whether the stall is currently silent. */
export function isMuted() {
  return muted;
}

/** Flip the mute and report the new state. */
export function toggle() {
  muted = !muted;
  if (!muted) {
    const audio = ready();
    if (audio) audio.resume().catch(() => {});
  }
  return muted;
}
