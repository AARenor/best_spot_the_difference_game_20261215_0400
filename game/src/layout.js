// Geometry for the whole board, measured in board pixels. The board keeps the judge sheet's 1.6
// aspect (1280x800), so a screenshot shrunk into the 768x480 cell loses no edge to letterboxing.
export const BOARD = { w: 1280, h: 800 };

// The pair of prints: one spice stall rendered twice, each in its own copy of the same local space.
export const PANEL = { w: 604, h: 596 };
export const PANELS = [{ x: 24, y: 104 }, { x: 652, y: 104 }];

// Top band: change tally on the left, stall plate with the pass ladder in the middle, clock right.
export const COUNTER = { x: 24, y: 14, w: 292, h: 76 };
export const PLATE = { x: 328, y: 10, w: 608, h: 84 };
export const CLOCK = { x: 948, y: 14, w: 308, h: 76 };

// Bottom band: the pass's numbered chips, the feedback strip, and the hint card.
export const CHIPS = { x: 24, y: 712, w: 904, h: 40 };
export const STATUS = { x: 24, y: 762, w: 904, h: 26 };
export const HINT = { x: 948, y: 706, w: 308, h: 90 };

// A change's ring has to stay on its print, so marks are held within this inset from the edge.
export const PRINT_INSET = 22;

export function printAt(x, y) {
  return PANELS.findIndex(({ x: left, y: top }) => x >= left && x < left + PANEL.w
    && y >= top && y < top + PANEL.h);
}

export function boardPoint(print, x, y) {
  const { x: left, y: top } = PANELS[print];
  return { x: left + x, y: top + y };
}
