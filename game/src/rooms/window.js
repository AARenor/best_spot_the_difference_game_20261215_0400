// Room three, the front window at opening. Twelve differences: the last step hides shifts in the
// room's own fittings as well as its objects, so the hunt has to change gear rather than speed up.
import { PROPS } from '../props.js';
import { shell, shelfBoard, counterSlab, rug } from '../furnish.js';

export function backdrop(ctx, K) {
  shell(ctx, K, { horizon: 276, dadoBottom: 448, dadoCols: 8, dadoRows: 3, boards: 4 });
  counterSlab(ctx, K, 8, 448, 380, 628);
  shelfBoard(ctx, K, 412, 258, 206);
  rug(ctx, K, 420, 500, 190, 66, 1);
}

const props = [
  // on the wall
  { p: PROPS.windowProp, x: 34, y: 30, w: 214, h: 158, spot: [141, 112, 78] },
  { p: PROPS.frame, x: 268, y: 58, w: 78, h: 92, spot: [307, 104, 40] },
  { p: PROPS.bellProp, x: 372, y: 44, w: 44, h: 44, spot: [394, 58, 30] },
  { p: PROPS.clock, x: 496, y: 42, w: 96, h: 96, spot: [496, 42, 46] },
  { p: PROPS.lamp, x: 391, y: 186, w: 78, h: 44, spot: [391, 236, 40] },
  // on the shelf (its top is at 258)
  { p: PROPS.jar, x: 424, y: 198, w: 42, h: 60, spot: [445, 226, 30] },
  { p: PROPS.jar, x: 478, y: 204, w: 40, h: 54, spot: [498, 230, 30] },
  { p: PROPS.tin, x: 528, y: 204, w: 40, h: 54, spot: [548, 230, 30] },
  { p: PROPS.tag, x: 580, y: 206, w: 28, h: 30, spot: [594, 220, 24] },
  // on the counter (its top is at 448)
  { p: PROPS.till, x: 26, y: 366, w: 100, h: 82, spot: [76, 408, 52] },
  { p: PROPS.board, x: 144, y: 388, w: 120, h: 60, spot: [204, 418, 58] },
  { p: PROPS.cloche, x: 280, y: 340, w: 104, h: 108, spot: [332, 386, 58] },
  { p: PROPS.cup, x: 26, y: 408, w: 66, h: 40, spot: [44, 432, 34] },
  { p: PROPS.slate, x: 392, y: 366, w: 78, h: 82, spot: [431, 406, 40] },
  { p: PROPS.bag, x: 486, y: 352, w: 56, h: 96, spot: [514, 390, 32] },
  { p: PROPS.sack, x: 546, y: 348, w: 66, h: 100, spot: [579, 390, 36] },
  // on the floor
  { p: PROPS.cat, x: 428, y: 462, w: 92, h: 44, spot: [474, 484, 46] },
  { p: PROPS.plant, x: 540, y: 452, w: 48, h: 64, spot: [564, 484, 32] },
  { p: PROPS.stool, x: 190, y: 480, w: 54, h: 68, spot: [217, 512, 32] },
];

const pool = [
  { prop: 0, variant: 2, note: 'the window sky warms at its sill' },
  { prop: 2, variant: 2, note: 'the door bell throws its clapper' },
  { prop: 3, variant: 2, note: 'the clock hands stand at another hour' },
  { prop: 3, variant: 1, note: 'the clock face turns ochre' },
  { prop: 4, variant: 2, note: 'the lamp cord hangs lower' },
  { prop: 4, variant: 1, note: 'the lamp shade turns ochre' },
  { prop: 6, variant: 2, note: 'the middle jar loses its paper band' },
  { prop: 7, variant: 1, note: 'the tin hides its lid' },
  { prop: 8, variant: 1, note: 'the shelf tag hangs high' },
  { prop: 9, variant: 1, note: 'the till drawer stands out' },
  { prop: 10, variant: 1, note: 'the board loses its knife' },
  { prop: 11, variant: 1, note: 'the cloche comes off the cake' },
  { prop: 11, variant: 2, note: 'the cake gets two candles' },
  { prop: 13, variant: 1, note: 'the slate drops a line' },
  { prop: 14, variant: 1, note: 'the paper bag sits shorter' },
  { prop: 15, variant: 1, note: 'the flour sack shrinks' },
  { prop: 16, variant: 2, note: 'the cat folds its ears' },
  { prop: 17, variant: 2, note: 'the herb grows a taller pot' },
  { prop: 1, variant: 2, note: 'the picture frame runs taller' },
  { prop: 5, variant: 1, note: 'a jar lid turns ochre' },
  { prop: 12, variant: 1, note: 'the cup slides across the counter' },
  { prop: 18, variant: 1, note: 'the stool seat drops' },
  { prop: 18, variant: 2, note: 'the stool loses its rung' },
  { prop: 9, variant: 2, note: 'the till shows two keys' },
  { prop: 13, variant: 2, note: 'the slate gains an ochre border' },
  { prop: 15, variant: 2, note: 'the flour sack loses its label' },
  { prop: 16, variant: 1, note: 'the cat tucks its tail' },
];

export const room = {
  id: 'window',
  name: 'THE FRONT WINDOW',
  hour: '07:00',
  grade: 'TRICKY',
  count: 12,
  props,
  pool,
  backdrop,
};
