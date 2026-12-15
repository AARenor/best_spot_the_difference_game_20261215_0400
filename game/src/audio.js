// Plays brief, optional Web Audio notes after a trusted user gesture.
const melodies = {
  find: [660, 840], miss: [170], clear: [440, 554, 660], win: [523, 659, 784, 1047],
};

export function audio() {
  let context;
  let output;
  return {
    enable(muted) {
      if (muted) return;
      try {
        if (!context) {
          context = new AudioContext();
          output = context.createGain();
          output.connect(context.destination);
        }
        if (context.state === 'suspended') context.resume().catch(() => {});
      } catch { /* The board does not rely on sound. */ }
    },
    mute(muted) {
      if (output) output.gain.value = muted ? 0 : 1;
    },
    play(event, muted) {
      if (muted || !context || !output || !melodies[event]) return;
      try {
        const now = context.currentTime;
        for (const [i, hz] of melodies[event].entries()) {
          const time = now + i * 0.075;
          const tone = context.createOscillator();
          const gain = context.createGain();
          tone.frequency.value = hz;
          gain.gain.setValueAtTime(0, time);
          gain.gain.linearRampToValueAtTime(0.075, time + 0.015);
          gain.gain.linearRampToValueAtTime(0, time + 0.12);
          tone.connect(gain).connect(output);
          tone.start(time);
          tone.stop(time + 0.12);
        }
      } catch { /* Audio may be disabled by the browser or device. */ }
    },
  };
}
