// The frame's measured geometry, in board pixels. Two plates of 538 x 520 sit side by side inside a
// 1152 x 720 canvas: a header band of 104 for the counter, the plate name and the clock, and a
// footer band of 96 for the find chips, the call line and the hint button.
export const BOARD = { w: 1152, h: 720 };

export const PANEL = { w: 538, h: 520 };
export const PANELS = [{ x: 24, y: 104 }, { x: 590, y: 104 }];

export const COUNTER = { x: 24, y: 12, w: 268, h: 80 };
export const PLATE = { x: 304, y: 10, w: 544, h: 84 };
export const CLOCK = { x: 860, y: 12, w: 268, h: 80 };

export const CHIPS = { x: 24, y: 636, w: 840, h: 34 };
export const STATUS = { x: 24, y: 678, w: 840, h: 34 };
export const HINT = { x: 876, y: 632, w: 252, h: 84 };

/** Where a point inside a plate lands on the board. */
export function boardPoint(print, x, y) {
  const origin = PANELS[print];
  return { x: origin.x + x, y: origin.y + y };
}

/** Which plate a board point is inside, or -1 for the chrome around them. */
export function printAt(x, y) {
  for (let print = 0; print < PANELS.length; print++) {
    const origin = PANELS[print];
    if (x >= origin.x && x < origin.x + PANEL.w &&
        y >= origin.y && y < origin.y + PANEL.h) {
      return print;
    }
  }
  return -1;
}
