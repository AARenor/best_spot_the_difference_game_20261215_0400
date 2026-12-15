// Every measure the board is laid out with, the three room palettes, and the numbers the rules run
// on. Nothing here draws: the painters read a palette, the renderer reads the frame geometry.
export const BOARD = { width: 1280, height: 820 };

// The masthead across the top and the footer strip under the two printings.
export const MASTHEAD = { height: 92 };
export const FOOTER = { top: 728, height: 92 };

// The two printings: one frame each, a caption band on top, the scene inside an ink border.
export const PRINTING = { x: [16, 648], y: 98, w: 616, h: 622, caption: 30, pad: 6 };
export const SCENE = { width: 604, height: 580 };

// The ring that marks a found change, and the two limits a change has to keep.
export const MARK = { radius: 26, width: 3, margin: 34 };
export const MIN_GAP = 86;

// The clock, what a find is worth, and what a mistake or a hint costs.
export const CLOCK_SECONDS = 105;
export const ROOM_BONUS_SECONDS = 8;
export const HINT_COST_SECONDS = 5;
export const MISS_COST_SECONDS = 3;
export const HINTS_PER_ROOM = 2;
export const HINT_PULSE_SECONDS = 4.5;
export const BURST_SECONDS = 0.55;

// How many changes each room hides, in the order the rooms are played: a gentle room, a busy one, and
// a wall of kites drying where the shifts are small.
export const ROOM_SHIFTS = [4, 6, 7];

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, "Segoe UI", Arial, sans-serif';
export const FONT_MONO = 'ui-monospace, "DejaVu Sans Mono", monospace';

export const INK = '#2b2430';
export const PAPER = '#f7eeda';

// Three palettes of one workshop at three hours. Each is flat: no gradients, no grain, so a
// silhouette keeps its edge when the judge's sheet shrinks the frame.
export const PALETTES = [
  {
    name: 'dawn',
    wall: '#c5d1c9',
    wallInk: '#aebbb2',
    floor: '#a87a51',
    floorInk: '#8b6240',
    wood: '#ddb782',
    woodInk: '#a87e4e',
    paper: '#f7eeda',
    plate: '#f2e5cb',
    sky: '#bfd2d6',
    accent: '#c2603f',
    tones: ['#c2603f', '#3f6f78', '#e3a937', '#84945c', '#a8455a'],
    deep: '#2f5a62',
  },
  {
    name: 'morning',
    wall: '#e3cfa6',
    wallInk: '#c9b087',
    floor: '#9d6a45',
    floorInk: '#7f5334',
    wood: '#c99a5f',
    woodInk: '#946a3b',
    paper: '#fbf1d9',
    plate: '#f6e6c2',
    sky: '#c8d6c6',
    accent: '#b8503c',
    tones: ['#2f6b74', '#b8503c', '#dda23a', '#5f7a45', '#8d4a63'],
    deep: '#27595f',
  },
  {
    name: 'daylight',
    wall: '#ccd9e2',
    wallInk: '#b2c2ce',
    floor: '#8f6044',
    floorInk: '#744c34',
    wood: '#dfbf8d',
    woodInk: '#a8814f',
    paper: '#f8f0dd',
    plate: '#eef2f4',
    sky: '#a6c9e0',
    accent: '#c05e3c',
    tones: ['#c05e3c', '#37707c', '#e6b44a', '#6f8a5a', '#9b4560'],
    deep: '#2b5c68',
  },
];
