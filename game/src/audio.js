// Job: WebAudio blips for find, miss, clear and win; silent until a gesture, never throws.
let ac = null;
let muted = false;

function ctxOf() {
  if (ac) return ac;
  try {
    const Ctor = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return null;
    ac = new Ctor();
  } catch {
    ac = null;
  }
  return ac;
}

export function unmute() {
  const a = ctxOf();
  if (a && a.state === 'suspended') a.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

export function blip(kind) {
  if (muted) return;
  const a = ctxOf();
  if (!a || a.state !== 'running') return;
  const spec = {
    find: [660, 990, 0.12, 'triangle'],
    miss: [200, 130, 0.16, 'sawtooth'],
    clear: [520, 780, 0.22, 'sine'],
    win: [440, 880, 0.5, 'sine'],
  }[kind];
  if (!spec) return;
  try {
    const [f0, f1, dur, type] = spec;
    const t = a.currentTime;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.linearRampToValueAtTime(f1, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // A blocked or closed audio context must never break the frame.
  }
}
