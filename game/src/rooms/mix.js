// Room one, the mix counter at dawn. Six differences: the ladder's first step, each one a single
// object changed rather than added, so the hunt teaches the eye before it starts hiding things.
// Everything stands on something: the wall props hang, the shelf props sit on a board, the counter
// props sit on the slab.
import { PROPS } from '../props.js';
import { shell, shelfBoard, counterSlab } from '../furnish.js';

export function backdrop(ctx, K) {
  shell(ctx, K, { horizon: 300, dadoBottom: 470, dadoCols: 7, dadoRows: 3, boards: 5 });
  // The room's own furniture: one shelf board over the tiles, and the counter the batch is mixed on.
  shelfBoard(ctx, K, 14, 250, 400);
  counterSlab(ctx, K, 10, 470, 608, 628);
}

const props = [
  // on the wall
  { p: PROPS.windowProp, x: 28, y: 42, w: 172, h: 132, spot: [114, 108, 62] },
  { p: PROPS.frame, x: 214, y: 66, w: 74, h: 88, spot: [251, 110, 40] },
  { p: PROPS.lamp, x: 338, y: 150, w: 76, h: 44, spot: [338, 200, 40] },
  { p: PROPS.clock, x: 442, y: 104, w: 92, h: 92, spot: [442, 104, 44] },
  { p: PROPS.rail, x: 542, y: 52, w: 160, h: 66, spot: [542, 100, 44] },
  // on the shelf board (its top is at y 250)
  { p: PROPS.jar, x: 30, y: 190, w: 44, h: 60, spot: [52, 220, 32] },
  { p: PROPS.jar, x: 86, y: 196, w: 42, h: 54, spot: [107, 223, 30] },
  { p: PROPS.tin, x: 142, y: 196, w: 42, h: 54, spot: [163, 222, 30] },
  { p: PROPS.loaves, x: 198, y: 206, w: 108, h: 44, spot: [252, 228, 56] },
  // on the counter (its top is at y 470)
  { p: PROPS.cloche, x: 24, y: 360, w: 110, h: 110, spot: [79, 404, 60] },
  { p: PROPS.till, x: 150, y: 390, w: 96, h: 80, spot: [198, 430, 50] },
  { p: PROPS.board, x: 262, y: 412, w: 122, h: 58, spot: [323, 440, 60] },
  { p: PROPS.cat, x: 400, y: 424, w: 90, h: 46, spot: [445, 448, 46] },
  { p: PROPS.bag, x: 500, y: 374, w: 56, h: 96, spot: [528, 412, 32] },
  { p: PROPS.sack, x: 560, y: 370, w: 64, h: 100, spot: [592, 412, 36] },
];

const shifts = [
  { prop: 2, variant: 2, note: 'the lamp cord hangs lower' },
  { prop: 5, variant: 2, note: 'the jar loses its paper band' },
  { prop: 7, variant: 1, note: 'the tin hides its lid' },
  { prop: 10, variant: 1, note: 'the till drawer stands out' },
  { prop: 12, variant: 2, note: 'the cat folds its ears' },
  { prop: 13, variant: 1, note: 'the paper bag sits shorter' },
  { prop: 3, variant: 2, note: 'the clock hands stand at another hour' },
  { prop: 0, variant: 1, spot: [70, 140, 44], note: 'the lower window pane stands open' },
  { prop: 8, variant: 2, note: 'the loaves brown a shade' },
];

export const room = {
  id: 'mix',
  name: 'THE MIX COUNTER',
  hour: '05:40',
  grade: 'QUIET',
  count: 6,
  props,
  pool: shifts,
  backdrop,
};
