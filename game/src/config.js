// Every colour, number and label the game draws from. Nothing else hard-codes a size.

export const BOARD = { width: 1280, height: 820 };

// Plate row: two 628 px plates with a 6 px ink rim, 8 px gutter, 8 px page margin.
export const PLATE = { size: 628, y: 100, xs: [8, 644], rim: 6 };
export const SCENE = PLATE.size - PLATE.rim * 2; // 616, the room's own coordinate space
export const FOOTER = { top: 728 };

export const INK = '#22333a';
export const DIM = '#4a5f63';
export const PAPER = '#f3ecdc';
export const RIM = '#1b2830';

export const BASE = {
  ink: INK, paper: PAPER, rim: RIM, dim: DIM,
  glass: '#2f6f6a', leaf: '#4f8f5a', leafHi: '#8fc07a', leafLo: '#2f6248',
  terra: '#c96a45', terraHi: '#e39068', cream: '#f6efdc', water: '#7fb4c4',
  sun: '#f2c14e', coral: '#ff6b57', amber: '#ffc857',
  flame: '#f0863a', // lamp and lantern light: coral is reserved for the found mark
  coolClay: '#ab9189', // the dawn pot's cooler clay, mixed from terra and water
};

export const LIGHT = {
  dawn: { sky: '#cfe0e4', wall: '#e8e2cf', light: '#dfe9e6', shadow: '#b8c6c2' },
  noon: { sky: '#bfe3ea', wall: '#f6efdc', light: '#ffffff', shadow: '#cdd8d4' },
  dusk: { sky: '#f0c3a8', wall: '#e6d3bd', light: '#f7dcb8', shadow: '#b7988c' },
};

export function paletteFor(name) {
  return { ...BASE, ...LIGHT[name] };
}

export const ROOMS = [
  { id: 'dawn', number: 1, title: 'DAWN', place: 'POTTING BENCH', light: 'dawn', count: 5, set: 'GENTLE SET' },
  { id: 'noon', number: 2, title: 'NOON', place: 'THE STAGING SHELF', light: 'noon', count: 7, set: 'BUSY SET' },
  { id: 'dusk', number: 3, title: 'DUSK', place: 'THE POND CORNER', light: 'dusk', count: 9, set: 'TRICKY SET' },
];

export const RUN = {
  clock: 140,
  roomBonus: 6,
  missSeconds: 5,
  hintSeconds: 6,
  hintsPerRoom: 2,
  hintRing: 4,
  findPoints: 100,
  fastPoints: 20,
  fastWindow: 5,
  clearPoints: 150,
  reach: 34,
};

// The found-change mark: an ink box ring with a white inner stroke, and a coral disc on the ring's
// top-right corner. Sized to still read when the frame is shown at 60 percent.
export const MARKS = {
  grow: 10, inkRing: 7, whiteRing: 4, radius: 12,
  disc: 11, discRing: 3, discOut: 4, check: 6, tick: 3, shrink: 2,
};

export const MEASURE = { threshold: 14, minPixels: 140 };

export const FONTS = {
  ui: '"Helvetica Neue", "Segoe UI", Arial, sans-serif',
  mono: '"DejaVu Sans Mono", "SFMono-Regular", Menlo, monospace',
};

export const TEXT = {
  title: 'GLASSHOUSE NINE',
  still: 'STILL',
  hidden: 'HIDDEN',
  time: 'TIME LEFT',
  controls: 'CLICK A CHANGE IN EITHER PLATE · H HINT · M MUTE',
  win: 'ALL THREE ROOMS CLEARED',
  lose: 'OUT OF TIME',
  endLine: '9 FOUND · 0 HIDDEN · SCORE 3480',
  startCoach: 'FIND 5 CHANGES',
  playCoach: 'THREE MORE IN THIS ROOM',
};
