// Every rectangle the board uses, in board pixels. The board is 1280x800, the judge sheet's own
// 1.6 ratio, so nothing is letterboxed away when the screenshot is fitted into its 768x480 cell.
export const BOARD = { w: 1280, h: 800 };

// The two prints: one spice stall painted twice, same local space in both.
export const PANEL = { w: 604, h: 596 };
export const PANELS = [{ x: 24, y: 104 }, { x: 652, y: 104 }];

// Header: changes left, stall name and pass ladder, clock.
export const COUNTER = { x: 24, y: 14, w: 292, h: 76 };
export const PLATE = { x: 328, y: 10, w: 608, h: 84 };
export const CLOCK = { x: 948, y: 14, w: 308, h: 76 };

// Footer: the numbered chips of this pass, the feedback line, the hint card.
export const CHIPS = { x: 24, y: 712, w: 904, h: 40 };
export const STATUS = { x: 24, y: 762, w: 904, h: 26 };
export const HINT = { x: 948, y: 706, w: 308, h: 90 };

// A change's ring may not run off its print, so marks are clamped inside this inset.
export const PRINT_INSET = 22;

export function printAt(x, y) {
  for (let print = 0; print < PANELS.length; print += 1) {
    const origin = PANELS[print];
    if (x >= origin.x && x < origin.x + PANEL.w && y >= origin.y && y < origin.y + PANEL.h) return print;
  }
  return -1;
}

export function boardPoint(print, x, y) {
  const origin = PANELS[print];
  return { x: origin.x + x, y: origin.y + y };
}
