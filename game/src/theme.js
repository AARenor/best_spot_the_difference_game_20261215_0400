// Job: every colour and number the frame uses, in one place.

export const COLORS = {
  ink: '#22333a',
  paper: '#f3ecdc',
  rim: '#1b2830',
  dim: '#4a5f63',
  glass: '#2f6f6a',
  leaf: '#4f8f5a',
  leafHi: '#8fc07a',
  leafLo: '#2f6248',
  terra: '#c96a45',
  terraHi: '#e39068',
  cream: '#f6efdc',
  water: '#7fb4c4',
  sun: '#f2c14e',
  amber: '#ffc857',
  flame: '#f0863a',
  mark: '#ff6b57',
};

export const LIGHT = {
  dawn: { sky: '#cfe0e4', wall: '#e8e2cf', light: '#dfe9e6', shadow: '#b8c6c2' },
  noon: { sky: '#bfe3ea', wall: '#f6efdc', light: '#ffffff', shadow: '#cdd8d4' },
  dusk: { sky: '#f0c3a8', wall: '#e6d3bd', light: '#f7dcb8', shadow: '#b7988c' },
};

export const LAYOUT = {
  w: 1280,
  h: 820,
  plate: 628,
  rim: 6,
  plateX: [8, 644],
  plateY: 100,
  scene: 616,
  sceneX: [14, 650],
  sceneY: 106,
  mastheadH: 92,
  ruleY: 728,
  title: { x: 26, y: 36, size: 26, track: 3.4 },
  roomLine: { x: 26, y: 68, size: 17, track: 1.4 },
  labels: { y: 92, size: 13, x: [322, 958] },
  counter: { x: 604, numeralY: 74, numeralSize: 64, tagGap: 14, tagY: [44, 66], tagSize: 15, subY: 90, subSize: 14 },
  clock: { x: 1254, y: 46, size: 40, tagY: 64, tagSize: 12 },
  track: { x: 900, y: 70, w: 354, h: 10 },
  coach: { x: 640, y: 748, size: 18 },
  help: { x: 26, y: 796, size: 16 },
  chips: { cy: 766, h: 30, size: 14, gap: 10, padX: 17, rule: 640 },
  score: { x: 1254, y: 776, size: 18 },
  misses: { x: 1254, y: 798, size: 13 },
  band: { y: 100, h: 64 },
};

export const PLACES = [
  { room: 1, time: 'DAWN', name: 'POTTING BENCH', set: 'GENTLE SET', count: 5, light: 'dawn' },
  { room: 2, time: 'NOON', name: 'STAGING SHELF', set: 'BUSY SET', count: 7, light: 'noon' },
  { room: 3, time: 'DUSK', name: 'POND CORNER', set: 'TRICKY SET', count: 9, light: 'dusk' },
];

export const RUN = {
  clock: 140,
  clearBonus: 6,
  missPenalty: 5,
  hintCost: 6,
  hintsPerRoom: 2,
  find: 100,
  combo: 20,
  comboWindow: 5,
  roomClear: 150,
  hintSeconds: 4,
};

export const MARK = {
  grow: 10,
  ink: 7,
  white: 4,
  radius: 12,
  discR: 11,
  discOut: 4,
  discInk: 3,
  tickW: 3,
  shrink: 2,
  minSide: 26,
  hintOut: 13,
  hintW: 4,
};

export const TEXT = {
  title: 'GLASSHOUSE NINE',
  original: 'ORIGINAL',
  reprint: 'REPRINT',
  changes: 'CHANGES',
  still: 'STILL',
  hidden: 'HIDDEN',
  found: 'FOUND',
  timeLeft: 'TIME LEFT',
  help: 'CLICK A CHANGE IN EITHER PLATE · H HINT · M MUTE',
  score: 'SCORE',
  misses: 'MISSES',
  room: 'ROOM',
  cleared: 'ALL THREE ROOMS CLEARED',
  outOfTime: 'OUT OF TIME',
  printAgain: 'PRESS R TO PRINT IT AGAIN',
};
