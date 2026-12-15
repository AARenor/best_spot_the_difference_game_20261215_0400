// The frame's geometry in one place: where the two prints sit, where the bar, the ledger and the
// lens live, and the arithmetic that turns a click on a print into a point on the plate.

import { PLATE } from './propkit.js';

export const VIEW = { w: 1200, h: 760 };

export const BAR = { h: 100 };
export const MARGIN = 40;
export const PANEL = { w: PLATE.w, h: PLATE.h, y: 126, gap: 36, margin: MARGIN };
PANEL.left = PANEL.margin;
PANEL.rightX = PANEL.margin + PANEL.w + PANEL.gap;

export const LEDGER = { x: MARGIN, y: 604, w: VIEW.w - MARGIN * 2, h: 126 };
export const FOOT = { y: 754 };

// A change is "hit" when a click lands in its box grown by this many plate pixels, so a mark on the
// edge of a change still counts.
export const HIT_SLACK = 12;

// Which print a canvas point falls in, and where on that print.
export function panelAt(px, py) {
  if (py < PANEL.y || py > PANEL.y + PANEL.h) return null;
  for (const [side, x] of [['a', PANEL.left], ['b', PANEL.rightX]]) {
    if (px >= x && px <= x + PANEL.w) {
      return { side, plateX: px - x, plateY: py - PANEL.y };
    }
  }
  return null;
}

export function panelOrigin(side) {
  return { x: side === 'a' ? PANEL.left : PANEL.rightX, y: PANEL.y };
}

// The screen box of a change on one print, in canvas coordinates.
export function boxOnScreen(side, box) {
  const o = panelOrigin(side);
  return {
    x: o.x + box[0],
    y: o.y + box[1],
    w: box[2],
    h: box[3],
    cx: o.x + box[0] + box[2] / 2,
    cy: o.y + box[1] + box[3] / 2,
  };
}
