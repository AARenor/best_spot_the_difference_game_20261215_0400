export function createSound() {
  let context;
  let output;
  let muted = false;
  let unavailable = false;

  function unlock() {
    if (unavailable) return;
    if (!context) {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio) {
        unavailable = true;
        return;
      }
      try {
        context = new Audio();
      } catch {
        unavailable = true;
        return;
      }
      output = context.createGain();
      output.gain.value = muted ? 0 : 0.19;
      output.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function note(frequency, delay, duration, volume, type = 'sine', end = frequency) {
    const at = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    oscillator.frequency.exponentialRampToValueAtTime(end, at + duration);
    envelope.gain.setValueAtTime(0.001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + 0.009);
    envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
    oscillator.connect(envelope);
    envelope.connect(output);
    oscillator.start(at);
    oscillator.stop(at + duration);
  }

  return {
    unlock,
    setMuted(value) {
      muted = value;
      if (output) output.gain.setValueAtTime(muted ? 0 : 0.19, context.currentTime);
    },
    find(streak) {
      if (!context || muted) return;
      const root = 440 * 2 ** (Math.min(14, Math.max(0, streak - 1)) / 12);
      note(root, 0, 0.14, 0.43, 'triangle');
      note(root * 1.5, 0.07, 0.2, 0.34);
    },
    miss() {
      if (context && !muted) note(143, 0, 0.17, 0.62, 'triangle', 61);
    },
    win() {
      if (!context || muted) return;
      note(523.25, 0, 0.2, 0.48, 'triangle');
      note(659.25, 0.11, 0.23, 0.46, 'triangle');
      note(783.99, 0.23, 0.45, 0.55, 'triangle');
    },
    menu() {
      if (context && !muted) note(370, 0, 0.08, 0.27, 'sine', 510);
    },
  };
}
