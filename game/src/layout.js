// The fixed geometry of the Spice Row board: where the two prints sit,
// where the header cards sit and where the footer chips, status line and
// hint card sit. Every number is a board coordinate in the 1280x800 space.

// The whole board, at the 1.6 ratio the judge sheet uses.
export const BOARD = { w: 1280, h: 800 };

// One print of the stall: the same 604x596 rectangle twice.
export const PANEL = { w: 604, h: 596 };

// Top-left corner of the left print and of the right print.
export const PANELS = [{ x: 24, y: 104 }, { x: 652, y: 104 }];

// Header card: changes left.
export const COUNTER = { x: 24, y: 14, w: 292, h: 76 };

// Header nameplate: pass title, kicker and the three-pass ladder.
export const PLATE = { x: 328, y: 10, w: 608, h: 84 };

// Header card: the draining clock.
export const CLOCK = { x: 948, y: 14, w: 308, h: 76 };

// Footer row of change chips, one per change of this pass.
export const CHIPS = { x: 24, y: 712, w: 904, h: 40 };

// Footer feedback line: last find, streak or miss count.
export const STATUS = { x: 24, y: 762, w: 904, h: 26 };

// Footer hint card and key help.
export const HINT = { x: 948, y: 706, w: 308, h: 90 };

// Margin a change ring must leave at the print's edge.
export const PRINT_INSET = 22;

// Which print holds a board point: 0 for the left, 1 for the right, -1 for
// the chrome around them. Each print owns its top-left corner and not its
// far edge, so the two rectangles never claim the same pixel.
export function printAt(x, y) {
  for (let i = 0; i < PANELS.length; i += 1) {
    const spot = PANELS[i];
    if (x >= spot.x && x < spot.x + PANEL.w && y >= spot.y && y < spot.y + PANEL.h) {
      return i;
    }
  }
  return -1;
}

// A point in one print's own 604x596 space, mapped to board coordinates.
export function boardPoint(print, x, y) {
  const spot = PANELS[print];
  if (!spot) throw new Error(`unknown print ${print}`);
  return { x: spot.x + x, y: spot.y + y };
}
