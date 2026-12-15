// The game's voice: short oscillator tones, built on one lazily created
// AudioContext. Every browser quirk — a missing constructor, a context that
// never resumes, an exhausted node budget — is swallowed into silence.

const LEVEL = 0.5;

let context = null;
let master = null;
let muted = false;

function audio() {
  if (muted) return null;
  if (context) return context;
  try {
    const Ctor =
      typeof AudioContext === 'function'
        ? AudioContext
        : typeof globalThis !== 'undefined' && typeof globalThis.webkitAudioContext === 'function'
          ? globalThis.webkitAudioContext
          : null;
    if (!Ctor) return null;
    const made = new Ctor();
    const gain = made.createGain();
    gain.gain.value = LEVEL;
    gain.connect(made.destination);
    if (made.state === 'suspended' && typeof made.resume === 'function') {
      const resuming = made.resume();
      if (resuming && typeof resuming.catch === 'function') resuming.catch(() => {});
    }
    context = made;
    master = gain;
    return context;
  } catch (error) {
    context = null;
    master = null;
    return null;
  }
}

export function mute(on) {
  muted = Boolean(on);
  if (master) {
    try {
      master.gain.value = muted ? 0 : LEVEL;
    } catch (error) {
      // nothing to do
    }
  }
  return muted;
}

export function toggle() {
  return mute(!muted);
}

export function isMuted() {
  return muted;
}

// One shaped blip. `at` is an offset from now, in seconds.
function blip({ freq = 440, to = 0, at = 0, span = 0.16, type = 'sine', gain = 0.24 }) {
  const ac = audio();
  if (!ac || !master) return;
  try {
    const when = ac.currentTime + at;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    if (to > 0 && to !== freq) osc.frequency.exponentialRampToValueAtTime(to, when + span);
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), when + Math.min(0.03, span * 0.3));
    amp.gain.exponentialRampToValueAtTime(0.0001, when + span);
    osc.connect(amp);
    amp.connect(master);
    osc.start(when);
    osc.stop(when + span + 0.02);
    osc.onended = () => {
      try {
        osc.disconnect();
        amp.disconnect();
      } catch (error) {
        // already gone
      }
    };
  } catch (error) {
    // silence
  }
}

// Pitch climbs with the number found, so a streak sounds like a streak.
export function playFind(number = 1) {
  const step = Math.max(0, Math.min(9, Number(number) - 1 || 0));
  const root = 523.25 * Math.pow(2, step / 12);
  blip({ freq: root, to: root * 1.5, span: 0.18, type: 'triangle', gain: 0.26 });
  blip({ freq: root * 2, to: root * 2, at: 0.09, span: 0.14, type: 'sine', gain: 0.12 });
}

export function playMiss() {
  blip({ freq: 220, to: 96, span: 0.24, type: 'square', gain: 0.16 });
}

export function playHint() {
  blip({ freq: 880, to: 880, span: 0.1, type: 'sine', gain: 0.16 });
  blip({ freq: 1174, to: 1174, at: 0.11, span: 0.14, type: 'sine', gain: 0.14 });
}

export function playFieldEnd() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  for (let i = 0; i < notes.length; i++) {
    blip({ freq: notes[i], to: notes[i], at: i * 0.08, span: 0.16, type: 'triangle', gain: 0.2 });
  }
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
  for (let i = 0; i < notes.length; i++) {
    blip({ freq: notes[i], to: notes[i], at: i * 0.11, span: 0.26, type: 'triangle', gain: 0.22 });
  }
  blip({ freq: 261.63, to: 523.25, at: 0.66, span: 0.5, type: 'sine', gain: 0.18 });
}

export function playLost() {
  const notes = [392, 329.63, 261.63, 196];
  for (let i = 0; i < notes.length; i++) {
    blip({ freq: notes[i], to: notes[i] * 0.94, at: i * 0.14, span: 0.3, type: 'sine', gain: 0.2 });
  }
}

// A quiet click under twelve seconds, a harder one under five.
export function playTick(second = 0) {
  const left = Number(second) || 0;
  if (left > 12) return;
  const urgent = left <= 5;
  blip({
    freq: urgent ? 1050 : 760,
    to: urgent ? 1050 : 760,
    span: urgent ? 0.08 : 0.06,
    type: 'sine',
    gain: urgent ? 0.16 : 0.1,
  });
}
