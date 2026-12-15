// The fixed frame geometry: canvas, bar, the two prints, the ledger and the help line.

/** The two prints of one plate, left first. */
export const PRINTS = [
  { x: 40, w: 542, h: 460, y: 126, caption: 'PRINT ONE', aside: 'as struck' },
  { x: 618, w: 542, h: 460, y: 126, caption: 'PRINT TWO', aside: 'as pulled' },
];

export const MOUNT = { dark: 9, light: 5 };

export const CAPTION = { y: 121, size: 12, ls: 3 };

export const BAR = {
  h: 100,
  ruleH: 3,
  eyebrow: { x: 40, y: 22, size: 13, ls: 4.5 },
  name: { x: 40, y: 56, size: 27 },
  tabs: { x: 40, y: 70, w: 44, h: 8, gap: 6 },
  plateOf: { x: 196, y: 78, size: 12, ls: 2 },
  divider: { x: 340, y0: 18, y1: 84 },
  hidden: { x: 356, labelY: 34, figureY: 92, figureSize: 52, ofY: 92, ofSize: 18, ls: 3 },
  ticks: { x: 500, y: 44, size: 14, gap: 2 },
  hints: { x: 852, labelY: 46, dotY: 42, r: 5, first: 908, step: 16 },
  misses: { x: 852, y: 78, size: 12, ls: 2 },
  score: { x: 960, labelY: 46, valueY: 92, size: 33, ls: 3 },
  clock: { x: 1150, y: 50, r: 34, timeSize: 23 },
};

export const LEDGER = {
  x: 40,
  y: 596,
  w: 1120,
  h: 128,
  head: { x: 56, y: 618, size: 12, ls: 3 },
  line: { x: 172, y: 618, size: 12 },
  hint: { x: 1134, y: 618, size: 12, ls: 1.5 },
  chips: { x: 50, y: 632, w: 360, h: 25, cols: 3, colGap: 10, rowGap: 6 },
};

export const HELP = {
  x: 40,
  y: 746,
  size: 12,
  text: 'Click a change on either print \u00b7 H hint (\u22127s) \u00b7 hold L lens \u00b7 R restart',
};

export const RULES = {
  clock: 90,
  findSeconds: 4,
  clearSeconds: 15,
  missSeconds: 4,
  hintSeconds: 7,
  findScore: 100,
  clearScore: 250,
  missScore: 15,
  leftoverScore: 12,
  hints: 2,
  hintLight: 4,
  tapSlack: 10,
};
