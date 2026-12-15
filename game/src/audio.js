// The sounds: a rising pair for a find, a falling pair for a miss, a small arpeggio for a hint, a
// three-note lift when a plate is cleared and a longer figure for the win. Synthesised with WebAudio,
// so the game ships no sound file and loads nothing.
let context;
let muted = false;

export function mute(on) {
  muted = Boolean(on);
  try {
    if (context) context.gain.gain.value = muted ? 0 : 0.24;
  } catch {
    // Sound is optional, even when the audio device disappears mid-run.
  }
}

export function toggle() {
  mute(!muted);
  return muted;
}

export function isMuted() {
  return muted;
}

function play(notes, type = 'sine') {
  if (muted) return;
  try {
    if (!context) {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Audio) return;
      const audio = new Audio();
      const gain = audio.createGain();
      gain.gain.value = 0.24;
      gain.connect(audio.destination);
      context = { audio, gain };
    }
    const { audio, gain } = context;
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const now = audio.currentTime;
    for (const [frequency, delay, duration, level] of notes) {
      const start = now + delay;
      const end = start + duration;
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      tone.type = type;
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.001, start);
      envelope.gain.exponentialRampToValueAtTime(level, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.001, end);
      tone.connect(envelope);
      envelope.connect(gain);
      tone.onended = () => {
        try {
          tone.disconnect();
          envelope.disconnect();
        } catch {
          // The context may already be gone.
        }
      };
      tone.start(start);
      tone.stop(end);
    }
  } catch {
    // A missing or blocked audio API never interrupts play.
  }
}

const LADDER = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047, 1175];

export function playFind(number) {
  const root = LADDER[Math.max(0, Math.min(LADDER.length - 1, number - 1))];
  play([[root, 0, 0.16, 0.45], [root * 1.5, 0.055, 0.24, 0.3]], 'triangle');
}

export function playMiss() {
  play([[174, 0, 0.11, 0.36], [130, 0.075, 0.15, 0.28]], 'triangle');
}

export function playHint() {
  play([[660, 0, 0.14, 0.28], [880, 0.075, 0.14, 0.25], [1047, 0.15, 0.24, 0.22]]);
}

export function playPlateEnd() {
  play([[392, 0, 0.2, 0.35], [523, 0.09, 0.22, 0.32], [659, 0.18, 0.31, 0.29]], 'triangle');
}

export function playWin() {
  play([
    [523, 0, 0.22, 0.34], [659, 0.1, 0.22, 0.3], [784, 0.2, 0.24, 0.33],
    [1047, 0.34, 0.58, 0.34], [659, 0.34, 0.52, 0.23], [523, 0.34, 0.45, 0.2],
  ], 'triangle');
}

export function playLost() {
  play([[392, 0, 0.28, 0.32], [311, 0.13, 0.3, 0.28], [196, 0.28, 0.52, 0.3]], 'triangle');
}

export function playTick(second) {
  play([[second <= 3 ? 880 : 660, 0, 0.065, 0.2]]);
}
