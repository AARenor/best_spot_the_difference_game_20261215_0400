// Room two, the cooling racks at six. Nine differences: a taller room with three shelf runs to
// cross-check, and the first shifts that move something small inside a large object.
import { PROPS } from '../props.js';
import { shell, dresser, rug, counterSlab } from '../furnish.js';

export function backdrop(ctx, K) {
  shell(ctx, K, { horizon: 286, dadoBottom: 462, dadoCols: 6, dadoRows: 3, boards: 5 });
  // The rack's own carcass, painted on the wall before any of its shelves' props.
  dresser(ctx, K, 14, 168, 288, 296);
  for (const y of [252, 332, 412]) {
    boxLine(ctx, K, 22, y, 272);
  }
  counterSlab(ctx, K, 330, 462, 296, 628);
  rug(ctx, K, 26, 512, 252, 74, 0);
}

function boxLine(ctx, K, x, y, w) {
  // A shelf inside the carcass: a board with a shadow line under it.
  ctx.save();
  ctx.fillStyle = K.slab;
  ctx.strokeStyle = K.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(x, y, w, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = K.slabDark;
  ctx.fillRect(x + 2, y + 9, w - 4, 5);
  ctx.restore();
}

const props = [
  // wall, right of the rack
  { p: PROPS.windowProp, x: 414, y: 54, w: 168, h: 126, spot: [498, 117, 62] },
  { p: PROPS.clock, x: 324, y: 76, w: 78, h: 78, spot: [363, 115, 40] },
  { p: PROPS.rail, x: 545, y: 218, w: 156, h: 62, spot: [545, 262, 44] },
  // on the rack's shelves (tops at 252, 332, 412)
  { p: PROPS.tray, x: 30, y: 202, w: 122, h: 50, spot: [91, 226, 60] },
  { p: PROPS.jar, x: 164, y: 192, w: 40, h: 60, spot: [184, 220, 30] },
  { p: PROPS.tin, x: 216, y: 198, w: 40, h: 54, spot: [236, 224, 30] },
  { p: PROPS.bowls, x: 32, y: 292, w: 54, h: 40, spot: [59, 308, 32] },
  { p: PROPS.loaves, x: 96, y: 288, w: 104, h: 44, spot: [148, 310, 56] },
  { p: PROPS.jar, x: 210, y: 278, w: 40, h: 54, spot: [230, 306, 30] },
  { p: PROPS.board, x: 36, y: 356, w: 104, h: 56, spot: [88, 384, 54] },
  { p: PROPS.sack, x: 152, y: 330, w: 62, h: 82, spot: [183, 366, 36] },
  { p: PROPS.card, x: 226, y: 352, w: 44, h: 60, spot: [248, 380, 28] },
  // on the counter (its top is at 462)
  { p: PROPS.cloche, x: 344, y: 352, w: 104, h: 110, spot: [396, 398, 58] },
  { p: PROPS.cup, x: 462, y: 422, w: 66, h: 40, spot: [480, 446, 34] },
  { p: PROPS.basket, x: 540, y: 402, w: 76, h: 60, spot: [578, 434, 40] },
  // on the floor
  { p: PROPS.cat, x: 44, y: 468, w: 88, h: 44, spot: [88, 490, 44] },
  { p: PROPS.stool, x: 158, y: 494, w: 52, h: 66, spot: [184, 526, 32] },
  { p: PROPS.plant, x: 232, y: 464, w: 46, h: 62, spot: [255, 496, 32] },
];

const pool = [
  { prop: 3, variant: 1, note: 'the tray loses a loaf' },
  { prop: 3, variant: 2, note: 'the tray browns its crust' },
  { prop: 4, variant: 2, note: 'a jar loses its paper band' },
  { prop: 6, variant: 1, note: 'the bowls stack two deep' },
  { prop: 6, variant: 2, note: 'the top bowl turns rust' },
  { prop: 7, variant: 2, note: 'the loaves brown a shade' },
  { prop: 9, variant: 1, note: 'the board loses its knife' },
  { prop: 10, variant: 1, note: 'the flour sack shrinks' },
  { prop: 11, variant: 1, note: 'the menu card drops a line' },
  { prop: 12, variant: 1, note: 'the cloche comes off the cake' },
  { prop: 13, variant: 1, note: 'the cup slides across the counter' },
  { prop: 13, variant: 2, note: 'the cup loses its saucer' },
  { prop: 14, variant: 1, note: 'the basket holds two rolls' },
  { prop: 15, variant: 1, note: 'the cat tucks its tail' },
  { prop: 16, variant: 1, note: 'the stool seat drops' },
  { prop: 17, variant: 2, note: 'the herb grows a taller pot' },
  { prop: 0, variant: 1, spot: [462, 172, 52], note: 'the lower window pane stands open' },
  { prop: 2, variant: 2, note: 'the rail lowers a notch' },
  { prop: 1, variant: 2, note: 'the clock hands stand at another hour' },
];

export const room = {
  id: 'racks',
  name: 'THE COOLING RACKS',
  hour: '06:15',
  grade: 'BUSY',
  count: 9,
  props,
  pool,
  backdrop,
};
