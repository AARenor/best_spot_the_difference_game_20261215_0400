// Fixed frame geometry: the two prints, the bar and the ledger panel the screenshots are measured against.

export const W = 1200;
export const H = 760;

export const BAR_H = 100;
export const RULE_H = 3;

export const PRINT = { w: 542, h: 460, y: 126, xs: [40, 618] };
export const MOUNT_HEAVY = 9;
export const MOUNT_LIGHT = 5;

export const LEDGER = { x: 40, y: 596, w: 1120, h: 128 };
export const HELP_Y = 746;

export function printOrigin(index) {
  return { x: PRINT.xs[index], y: PRINT.y };
}

// Bar slots, left to right: title block, counter, hunt ticks, hints, score, clock.
export const SLOTS = {
  title: 40,
  tab: 40,
  plateLabel: 112,
  rule: 330,
  counter: 348,
  ticks: 486,
  tickStep: 15,
  hints: 830,
  score: 920,
  clockX: 1140,
};
