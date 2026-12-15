// Every measurement of the frame in one place: a 1152x720 board, two prints of 538x520 between a
// header that carries the counter and the clock and a footer that carries the chip row and the hint.
export const BOARD = { w: 1152, h: 720 };

export const PANEL = { w: 538, h: 520 };

export const PANELS = [
  { x: 24, y: 92 },
  { x: 590, y: 92 },
];

export const HEADER = { h: 72 };
export const CAPTION = { y: 88 };
export const FOOTER = { y: 618 };

export const COUNTER = { x: 24, y: 10, w: 252, h: 58 };
export const PLATE = { x: 296, y: 8, w: 556, h: 62 };
export const CLOCK = { x: 884, y: 8, w: 244, h: 62 };
export const CHIPS = { x: 24, y: 622, w: 856, h: 38 };
export const STATUS = { x: 24, y: 664, w: 856, h: 34 };
export const HINT = { x: 900, y: 620, w: 228, h: 84 };

/** Where a panel-local point lands on the board for a given print. */
export function boardPoint(print, x, y) {
  const p = PANELS[print];
  return { x: p.x + x, y: p.y + y };
}

/** Which print a board point falls in, or -1 for the margins between and around them. */
export function printAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL.w && y >= p.y && y <= p.y + PANEL.h) return i;
  }
  return -1;
}
