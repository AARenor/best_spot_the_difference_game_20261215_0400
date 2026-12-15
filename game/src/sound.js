// WebAudio blips. Silent until the first gesture, and every path swallows a missing AudioContext, so
// a headless shot never throws.

export function createSound() {
  let audio = null;
  let out = null;
  let muted = false;
  let dead = false;

  function unlock() {
    if (dead) return;
    if (!audio) {
      const Ctor = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Ctor) { dead = true; return; }
      try { audio = new Ctor(); } catch { dead = true; return; }
      out = audio.createGain();
      out.gain.value = muted ? 0 : 0.16;
      out.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function tone(freq, delay, length, volume, type = 'triangle', end = freq) {
    const at = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(end, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain);
    gain.connect(out);
    osc.start(at);
    osc.stop(at + length + 0.02);
  }

  return {
    unlock,
    setMuted(value) {
      muted = value;
      if (out) out.gain.setValueAtTime(muted ? 0 : 0.16, audio.currentTime);
    },
    find() {
      if (!audio || muted) return;
      tone(523.25, 0, 0.12, 0.4, 'triangle');
      tone(783.99, 0.06, 0.16, 0.3);
    },
    miss() {
      if (audio && !muted) tone(150, 0, 0.16, 0.5, 'triangle', 70);
    },
    clear() {
      if (!audio || muted) return;
      tone(392, 0, 0.14, 0.34);
      tone(523.25, 0.1, 0.2, 0.34);
    },
    win() {
      if (!audio || muted) return;
      tone(523.25, 0, 0.18, 0.4);
      tone(659.25, 0.1, 0.2, 0.4);
      tone(880, 0.22, 0.44, 0.42);
    },
    blip() {
      if (audio && !muted) tone(340, 0, 0.07, 0.24, 'sine', 440);
    },
  };
}
