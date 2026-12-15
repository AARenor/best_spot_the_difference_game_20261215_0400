// Entire frame: the canvas dimensions.
export const BOARD = { w: 1152, h: 720 };

// Middle band: the size and board origins of the two prints.
export const PANEL = { w: 538, h: 520 };
export const PANELS = [
  { x: 24, y: 92 },
  { x: 590, y: 92 },
];

// Header band: changes counter, title plate, and clock, left to right.
export const COUNTER = { x: 24, y: 10, w: 252, h: 58 };
export const PLATE = { x: 296, y: 8, w: 556, h: 62 };
export const CLOCK = { x: 884, y: 8, w: 244, h: 62 };

// Footer band: chips above the status line, with the hint card to their right.
export const CHIPS = { x: 24, y: 622, w: 856, h: 30 };
export const STATUS = { x: 24, y: 664, w: 856, h: 34 };
export const HINT = { x: 900, y: 620, w: 228, h: 84 };

export function boardPoint(print, x, y) {
  const origin = PANELS[print];
  return { x: origin.x + x, y: origin.y + y };
}

export function printAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const origin = PANELS[i];
    if (x >= origin.x && x <= origin.x + PANEL.w &&
        y >= origin.y && y <= origin.y + PANEL.h) return i;
  }
  return -1;
}
