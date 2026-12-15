// The frame's geometry: every band of the 1152x720 board, plus the two
// print panels and the two coordinate helpers the rest of the game uses.
// A print draws in print-local coordinates (0,0 to PANEL.w,PANEL.h).

// The whole canvas.
export const BOARD = { w: 1152, h: 720 };

// One print's size.
export const PANEL = { w: 538, h: 520 };

// The two prints side by side, centred under the header band.
export const PANELS = [
  { x: 24, y: 92 },
  { x: 590, y: 92 },
];

// Header band, left: the changes-left card.
export const COUNTER = { x: 24, y: 10, w: 252, h: 58 };

// Header band, middle: the field title plaque.
export const PLATE = { x: 296, y: 8, w: 556, h: 62 };

// Header band, right: the clock card.
export const CLOCK = { x: 884, y: 8, w: 244, h: 62 };

// Footer band, upper strip: the numbered change chips.
export const CHIPS = { x: 24, y: 622, w: 856, h: 30 };

// Footer band, lower strip: the status line and the end-of-field ribbons.
export const STATUS = { x: 24, y: 664, w: 856, h: 34 };

// Footer band, right: the hint button, beside the prints.
export const HINT = { x: 900, y: 620, w: 228, h: 84 };

// Print-local point -> board point, for print 0 or 1.
export function boardPoint(print, x, y) {
  const panel = PANELS[print];
  if (!panel) return { x, y };
  return { x: panel.x + x, y: panel.y + y };
}

// Board point -> the print it lands on (0 or 1), or -1 when off both prints.
export function printAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL.w && y >= p.y && y <= p.y + PANEL.h) return i;
  }
  return -1;
}
