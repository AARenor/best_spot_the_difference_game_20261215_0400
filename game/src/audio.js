const VOLUME = 0.5;
const QUIET = 0.0001;
const MISS = [220];
const HINT = [880, 1174.66];
const FIELD_END = [523.25, 659.25, 783.99, 1046.5];
const WIN = [...FIELD_END, 1318.51, 1567.98];
const LOST = [392, 329.63, 261.63, 196];
const TICK = [760];
const URGENT_TICK = [1050];

let context;
let master;
let muted = false;
let resuming = false;

export function mute(on) {
  muted = Boolean(on);
  try {
    if (master) master.gain.value = muted ? 0 : VOLUME;
  } catch {
    // Audio is optional even if the device disappears mid-run.
  }
  return muted;
}

export function toggle() {
  return mute(!muted);
}

export function isMuted() {
  return muted;
}

function tone(frequency, when, type, duration, level, bend) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const end = when + duration;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, when);
  if (bend !== 1) oscillator.frequency.exponentialRampToValueAtTime(frequency * bend, end);
  envelope.gain.setValueAtTime(QUIET, when);
  envelope.gain.exponentialRampToValueAtTime(level, when + Math.min(0.03, duration / 3));
  envelope.gain.exponentialRampToValueAtTime(QUIET, end);

  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(when);
  oscillator.stop(end);
}

async function play(notes, type, duration, level, spacing = 0, bend = 1) {
  if (muted) return;
  try {
    if (!context) {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
    }
    if (!master) {
      const gain = context.createGain();
      gain.gain.value = VOLUME;
      gain.connect(context.destination);
      master = gain;
    }
    if (context.state === 'suspended' || context.state === 'interrupted') {
      // Do not queue more cues if autoplay is waiting for user interaction.
      if (resuming) return;
      resuming = true;
      try {
        await context.resume();
      } finally {
        resuming = false;
      }
    }
    if (muted || context.state !== 'running') return;
    const start = context.currentTime;
    for (let i = 0; i < notes.length; i++) {
      tone(notes[i], start + i * spacing, type, duration, level, bend);
    }
  } catch {
    // Unavailable audio must not affect gameplay.
  }
}

export function playFind(number = 1) {
  const step = Number.isFinite(number) ? Math.min(8, Math.max(0, number - 1)) : 0;
  const root = 523.25 * 2 ** (step / 12);
  play([root, root * 1.5], 'triangle', 0.16, 0.25, 0.08);
}

export function playMiss() {
  play(MISS, 'square', 0.24, 0.13, 0, 0.44);
}

export function playHint() {
  play(HINT, 'sine', 0.13, 0.17, 0.11);
}

export function playFieldEnd() {
  play(FIELD_END, 'triangle', 0.16, 0.20, 0.08);
}

export function playWin() {
  play(WIN, 'triangle', 0.27, 0.22, 0.11);
}

export function playLost() {
  play(LOST, 'sine', 0.30, 0.20, 0.14, 0.94);
}

export function playTick(second) {
  const urgent = second <= 5;
  play(urgent ? URGENT_TICK : TICK, 'sine', urgent ? 0.08 : 0.06, urgent ? 0.16 : 0.10);
}
