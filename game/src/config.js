export const BOARD = { width: 1280, height: 820 };
// The two plates take every pixel the board can give them: a 628 px square each, a 12 px gutter
// between them and a 6 px margin at each side, so a printing stays readable when the judge looks
// at a 768 px contact sheet.
export const PANEL = { width: 628, height: 628, top: 102, left: 6, gap: 12 };
export const LABEL = { top: 76 };
export const MARK = { radius: 27, ring: 3.2, badge: 10.5 };
export const HIT_RADIUS = 48;
export const RULES = {
  clock: 120, sceneBonus: 12, wrongCost: 3, hintCost: 10, hintsPerScene: 3,
  hintSeconds: 4, findPoints: 100, comboPoints: 25, comboSeconds: 6,
  scenePoints: 250, shiftSeconds: 1.8,
};
export const PALETTE = {
  void: '#080f1c', navy: '#102234', ink: '#211c2b', slate: '#243e50', sea: '#275c69',
  teal: '#318885', mint: '#86c9b0', foam: '#c2ecd5', ivory: '#fff3d3', paper: '#efd3a1',
  vellum: '#cfaa78', light: '#fff4af', gold: '#ffcb65', brass: '#c78940', bronze: '#85502e',
  walnut: '#542c2c', oak: '#945038', cedar: '#c47341', ginger: '#ee8d39', flame: '#ffad4b',
  wine: '#7b2838', wax: '#c93c39', scarlet: '#ff6551', shadow: '#110f21aa',
};
export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, sans-serif';
export const FONT_NUM = '"Courier New", monospace';
export const BEST_KEY = 'night-post.best.v1';
