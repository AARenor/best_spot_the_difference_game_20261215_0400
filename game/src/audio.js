// The game's few sounds, made in the browser from one oscillator: a small bell on a find, a dull
// knock on a miss, a rising pair when a print is cleared, and a low chord at the close.

export function sound(output) {
  if (!output) return { find() {}, miss() {}, clear() {}, end() {}, hint() {}, toggle() {} };
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  const play = (freq, start, length, gain, type = 'sine', glide = 0) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    if (glide) osc.frequency.exponentialRampToValueAtTime(freq * glide, ctx.currentTime + start + length);
    amp.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + length + 0.02);
  };
  return {
    find() {
      play(880, 0, 0.18, 0.10);
      play(1320, 0.045, 0.22, 0.06);
    },
    miss() {
      play(150, 0, 0.16, 0.09, 'triangle', 0.7);
    },
    hint() {
      play(660, 0, 0.12, 0.06, 'sine');
      play(990, 0.08, 0.16, 0.05, 'sine');
    },
    clear() {
      play(523, 0, 0.16, 0.09);
      play(784, 0.1, 0.22, 0.08);
    },
    end() {
      play(392, 0, 0.5, 0.08, 'sine');
      play(262, 0.12, 0.7, 0.07, 'sine');
    },
    toggle() {},
  };
}
