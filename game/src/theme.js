// Defines the press layout, room lighting, scoring rules and annotation styles.
export const LAYOUT = {
  width: 1280, height: 820, mast: 92, plateY: 100, plates: [8, 644], plate: 628, rim: 6, scene: 616,
  title: [26, 36], subtitle: [26, 68], captions: [322, 958, 92], counter: [604, 74],
  still: [643, 47, 66], tallyY: 92, right: 1254, clockY: 46, timeY: 63,
  track: [900, 70, 354, 10], divisions: [0.25, 0.5, 0.75], footer: 728,
  coachY: 750, instructions: [26, 792], chips: [640, 768, 104, 30, 8], scoreY: 780, missesY: 800,
  band: 64, bandFill: 'rgba(0,0,0,0.46)', aimStep: 8, aimSize: 8, edge: 3,
};

export const COLOR = {
  ink: '#22333a', paper: '#f3ecdc', rim: '#1b2830', dim: '#4a5f63', glass: '#2f6f6a',
  leaf: '#4f8f5a', leafHi: '#8fc07a', leafLo: '#2f6248', terra: '#c96a45', terraHi: '#e39068',
  cream: '#f6efdc', water: '#7fb4c4', sun: '#f2c14e', amber: '#ffc857', flame: '#f0863a',
  mark: '#ff6b57', white: '#ffffff',
};

export const LIGHT = [
  { sky: '#cfe0e4', wall: '#e8e2cf', light: '#dfe9e6', shadow: '#b8c6c2' },
  { sky: '#bfe3ea', wall: '#f6efdc', light: '#ffffff', shadow: '#cdd8d4' },
  { sky: '#f0c3a8', wall: '#e6d3bd', light: '#f7dcb8', shadow: '#b7988c' },
];

export const PLACES = [
  { name: 'DAWN · POTTING BENCH', set: 'GENTLE SET', count: 5 },
  { name: 'NOON · STAGING SHELF', set: 'BUSY SET', count: 7 },
  { name: 'DUSK · POND CORNER', set: 'TRICKY SET', count: 9 },
];

export const RUN = {
  clock: 140, clearTime: 6, missTime: 5, hintTime: 6, hints: 2, hintLife: 4,
  find: 100, quick: 20, quickTime: 5, clear: 150, threshold: 14, minPixels: 140, hitSlop: 7,
};

export const MARK = {
  pad: 10, step: 2, radius: 12, outer: 7, inner: 4, badge: 11, push: 4,
  outline: 3, tick: 3, hintPad: 13, hintWidth: 4, dash: [8, 6],
};

export const TEXT = {
  face: 'Arial, sans-serif', mono: 'monospace', title: [26, 600, 3.4], subtitle: [17, 400, 1.4],
  caption: [13, 600, 0.8], number: [64, 700], still: [15, 700, 0.8], tally: [14, 400, 0.35],
  clock: [40, 700], time: [12, 700, 1], coach: [18, 700], instructions: [16, 400],
  chip: [14, 700], score: [18, 700], misses: [13, 400], band: [23, 700, 1.2], bandNote: [15, 700, 0.7],
  brand: 'GLASSHOUSE NINE', original: 'ORIGINAL', reprint: 'REPRINT', timeLeft: 'TIME LEFT',
  instructionsLine: 'CLICK A CHANGE IN EITHER PLATE · H HINT · M MUTE',
  won: 'ALL THREE ROOMS CLEARED', lost: 'OUT OF TIME', again: 'PRESS R TO PRINT IT AGAIN',
};
