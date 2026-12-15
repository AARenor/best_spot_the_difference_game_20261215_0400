// The sounds: a small WebAudio kit with no audio files. Each cue is a few oscillators and a gain
// envelope, so the find chime, the miss thud, the hint shimmer and the scene bell are all made at
// play time; a click from the browser's autoplay rule starts the context on the first gesture.
const CUES = {
  find: [
    { freq: 880, to: 1320, dur: 0.16, type: 'triangle', gain: 0.18 },
    { freq: 1760, to: 2200, dur: 0.1, type: 'sine', gain: 0.08, delay: 0.02 },
  ],
  combo: [
    { freq: 1320, to: 1760, dur: 0.14, type: 'triangle', gain: 0.16 },
    { freq: 1980, to: 2640, dur: 0.18, type: 'sine', gain: 0.09, delay: 0.06 },
  ],
  miss: [
    { freq: 220, to: 130, dur: 0.18, type: 'sawtooth', gain: 0.1 },
    { freq: 90, to: 62, dur: 0.22, type: 'sine', gain: 0.12, delay: 0.01 },
  ],
  hint: [
    { freq: 660, to: 990, dur: 0.14, type: 'sine', gain: 0.1 },
    { freq: 990, to: 1320, dur: 0.18, type: 'sine', gain: 0.08, delay: 0.1 },
  ],
  scene: [
    { freq: 523, to: 523, dur: 0.2, type: 'triangle', gain: 0.14 },
    { freq: 659, to: 659, dur: 0.2, type: 'triangle', gain: 0.13, delay: 0.12 },
    { freq: 784, to: 784, dur: 0.34, type: 'triangle', gain: 0.14, delay: 0.24 },
  ],
  win: [
    { freq: 523, to: 523, dur: 0.18, type: 'triangle', gain: 0.14 },
    { freq: 784, to: 784, dur: 0.18, type: 'triangle', gain: 0.13, delay: 0.14 },
    { freq: 1046, to: 1046, dur: 0.5, type: 'triangle', gain: 0.15, delay: 0.3 },
  ],
  lose: [
    { freq: 330, to: 220, dur: 0.3, type: 'sine', gain: 0.14 },
    { freq: 220, to: 110, dur: 0.5, type: 'sine', gain: 0.12, delay: 0.2 },
  ],
};

/** The sound kit: `play('find')` and so on; silent when the browser has not allowed audio yet. */
export function createSound() {
  let ctx = null;
  let allowed = false;

  function ensure() {
    if (ctx === null) {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (typeof Ctor !== 'function') return null;
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    allowed = true;
    return ctx;
  }

  function voice(audio, cue) {
    const start = audio.currentTime + (cue.delay ?? 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = cue.type;
    osc.frequency.setValueAtTime(cue.freq, start);
    if (cue.to !== cue.freq) osc.frequency.exponentialRampToValueAtTime(cue.to, start + cue.dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(cue.gain, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + cue.dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + cue.dur + 0.02);
  }

  return {
    /** Call on the first pointer or key gesture: the browser only starts audio there. */
    unlock() {
      if (!allowed) ensure();
    },
    play(name) {
      const cue = CUES[name];
      if (!cue) return;
      const audio = ctx ?? ensure();
      if (audio === null) return;
      for (const part of cue) voice(audio, part);
    },
  };
}
