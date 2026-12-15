// The three sounds the loft makes, all of them drawn by the browser's own oscillator at the moment of
// the find: a rising two-note chime for a change rung, a dry knock for a click that found nothing, and
// a short arpeggio when a room falls. The audio context is made on the first gesture, as browsers ask.
export function createSound() {
  let audio = null;

  function context() {
    if (audio) return audio;
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
    return audio;
  }

  /** One note, from the oscillator to the speakers, with its own short envelope. */
  function note(frequency, start, length, gain = 0.09, shape = 'triangle') {
    const engine = context();
    if (!engine) return;
    const at = engine.currentTime + start;
    const voice = engine.createOscillator();
    const level = engine.createGain();
    voice.type = shape;
    voice.frequency.setValueAtTime(frequency, at);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(gain, at + 0.012);
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    voice.connect(level);
    level.connect(engine.destination);
    voice.start(at);
    voice.stop(at + length + 0.02);
  }

  return {
    /** A find: the note climbs with each change already rung, so a run has a tune. */
    found(count) {
      const base = 392 * Math.pow(2, Math.min(9, count) / 12);
      note(base, 0, 0.12, 0.08);
      note(base * 1.5, 0.06, 0.18, 0.06);
    },
    miss() {
      note(150, 0, 0.09, 0.06, 'square');
    },
    hint() {
      note(660, 0, 0.1, 0.05, 'sine');
      note(880, 0.08, 0.14, 0.04, 'sine');
    },
    fanfare() {
      const steps = [392, 494, 587, 784];
      steps.forEach((step, index) => note(step, index * 0.09, 0.26, 0.07));
    },
    failed() {
      const steps = [330, 262, 196];
      steps.forEach((step, index) => note(step, index * 0.12, 0.3, 0.07, 'sawtooth'));
    },
  };
}
