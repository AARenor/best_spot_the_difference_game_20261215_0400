// Small Web Audio tones: a two-note chime for a find, a dull knock for a miss. The context is
// created on first use and every failure is swallowed, so the game plays silent when audio is out.

let ctx = null;
let off = false;

function audio() {
  if (off) return null;
  if (ctx) return ctx;
  try {
    const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctor) {
      off = true;
      return null;
    }
    ctx = new Ctor();
    return ctx;
  } catch {
    off = true;
    return null;
  }
}

export function mute() {
  off = true;
}

function tone(a, at, freq, dur, gain, type) {
  const osc = a.createOscillator();
  const amp = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(amp).connect(a.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

/**
 * Wakes the audio context on a real gesture; browsers refuse to start it otherwise. The context
 * stays suspended for a moment after resume(), so the tone that follows is played once it runs:
 * a chime on the very first find is heard, not swallowed by the handshake.
 */
export function prime() {
  const a = audio();
  if (!a || a.state === 'running') return;
  a.resume().catch(() => { off = true; });
}

function play(notes) {
  const a = audio();
  if (!a) return;
  const fire = () => {
    try {
      const t = a.currentTime + 0.01;
      for (const n of notes) tone(a, t + n.delay, n.freq, n.dur, n.gain, n.type);
    } catch {
      off = true;
    }
  };
  if (a.state === 'running') {
    fire();
    return;
  }
  a.resume().then(fire, () => { off = true; });
}

export function chime() {
  play([
    { delay: 0, freq: 880, dur: 0.16, gain: 0.16, type: 'triangle' },
    { delay: 0.11, freq: 1320, dur: 0.24, gain: 0.13, type: 'triangle' },
  ]);
}

export function knock() {
  play([
    { delay: 0, freq: 172, dur: 0.15, gain: 0.2, type: 'sine' },
    { delay: 0, freq: 88, dur: 0.2, gain: 0.12, type: 'square' },
  ]);
}

export function bell() {
  play([
    { delay: 0, freq: 660, dur: 0.2, gain: 0.13, type: 'triangle' },
    { delay: 0.14, freq: 990, dur: 0.3, gain: 0.1, type: 'triangle' },
    { delay: 0.3, freq: 1320, dur: 0.34, gain: 0.08, type: 'triangle' },
  ]);
}
