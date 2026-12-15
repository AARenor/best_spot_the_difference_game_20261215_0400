// The room's furniture, drawn before its props so everything a prop paints has something to stand
// on: a plastered wall, a tiled dado, a boarded floor, and the three surfaces a bakery uses (a
// shelf board, a counter slab, an oven plinth). Keeping this in one file means the three rooms
// share a grammar — wall band, dado band, floor band — which is what makes them read as one place.
import { box, line, poly, pen } from './paint.js';

export const PLATE = 628;
export const HORIZON = 300;
export const DADO_BOTTOM = 470;

/** Wall above, a tiled dado from the horizon to the dado bottom, floor below it. */
export function shell(ctx, K, opts = {}) {
  const horizon = opts.horizon ?? HORIZON;
  const dadoBottom = opts.dadoBottom ?? DADO_BOTTOM;
  box(ctx, 0, 0, PLATE, horizon, K.wall, null, 0, 0);
  // A second, paler band just under the wall's top edge, so the wall itself has depth.
  box(ctx, 0, 0, PLATE, 26, K.wallAlt, null, 0, 0);
  line(ctx, 0, 26, PLATE, 26, K.slabDark, 3);

  if (opts.dado !== false) {
    const rows = opts.dadoRows ?? 3;
    const rowH = (dadoBottom - horizon) / rows;
    for (let r = 0; r < rows; r++) {
      const cols = opts.dadoCols ?? 7;
      const colW = PLATE / cols;
      for (let c = 0; c < cols; c++) {
        const pale = (r + c) % 2 === 0;
        box(ctx, c * colW, horizon + r * rowH, colW, rowH, pale ? K.tile : K.wallAlt, K.grout, 0, 2.2);
      }
    }
    // The dado's top rail: a plain board that separates wall from tiles.
    box(ctx, 0, horizon - 12, PLATE, 14, K.slab, K.ink, 0, 3);
  }

  // Floor: boards in perspective, darker than the wall so the bottom of the plate has weight.
  box(ctx, 0, dadoBottom, PLATE, PLATE - dadoBottom, K.floor, null, 0, 0);
  const boards = opts.boards ?? 5;
  for (let i = 1; i < boards; i++) {
    const y = dadoBottom + (i * (PLATE - dadoBottom)) / boards;
    line(ctx, 0, y, PLATE, y, K.floorAlt, 4);
  }
  for (let i = 0; i < 4; i++) {
    const x0 = 60 + i * 170;
    line(ctx, x0, dadoBottom, x0 - 26 - i * 6, PLATE, K.floorAlt, 3);
  }
  box(ctx, 0, dadoBottom - 6, PLATE, 12, K.slabDark, K.ink, 0, 3);
}

/** A shelf board on two brackets, with its top edge's shadow; props sit with their base on `y`. */
export function shelfBoard(ctx, K, x, y, w) {
  box(ctx, x, y, w, 14, K.slab, K.ink, 2, 3);
  for (const bx of [x + 16, x + w - 46]) {
    poly(ctx, [[bx, y + 14], [bx + 30, y + 14], [bx, y + 40]], K.slabDark, K.ink, true, 3);
  }
  line(ctx, x + 4, y + 15, x + w - 4, y + 15, K.slabDark, 3);
}

/** A counter: a thick slab on a panelled front, standing on the floor. Props sit on `top`. */
export function counterSlab(ctx, K, x, top, w, bottom) {
  box(ctx, x, top, w, 18, K.slab, K.ink, 3, 3.4);
  box(ctx, x + 8, top + 18, w - 16, bottom - top - 18, K.wallAlt, K.ink, 2, 3);
  // Two recessed panels, so the front reads as joinery rather than a flat block.
  const panelW = (w - 40) / 3;
  for (let i = 0; i < 2; i++) {
    box(ctx, x + 16 + i * (panelW + 8), top + 30, panelW, bottom - top - 54, K.cream, K.slabDark, 3, 2.6);
  }
  box(ctx, x - 4, top + 6, w + 8, 8, K.slabDark, K.ink, 2, 2.4);
}

/** A dresser's back panel behind a shelf run, for the room that needs two tiers of shelving. */
export function dresser(ctx, K, x, y, w, h) {
  box(ctx, x, y, w, h, K.wallAlt, K.ink, 4, 3.4);
  box(ctx, x + 10, y + 10, w - 20, h - 20, K.tile, K.grout, 3, 2.4);
}

/** A rug on the boards, with a border and a fringe: the floor's own difference. */
export function rug(ctx, K, x, y, w, h, variant) {
  box(ctx, x, y, w, h, K.sageDark, K.ink, 8, 3.4);
  box(ctx, x + 8, y + 8, w - 16, h - 16, variant === 2 ? K.rust : K.cream, K.ink, 6, 2.6);
  const bands = variant === 1 ? 4 : 6;
  for (let i = 0; i < bands; i++) {
    const bx = x + 16 + (i * (w - 32)) / bands;
    line(ctx, bx, y + 14, bx, y + h - 14, K.sage, 5);
  }
  if (variant !== 3) {
    for (let i = 0; i < 8; i++) {
      const fx = x + 12 + i * ((w - 24) / 7);
      line(ctx, fx, y + h, fx, y + h + 8, K.ochre, 3);
    }
  }
}

/** A shadow ellipse under a floor prop: the cheapest way to stop an object looking pasted on. */
export function footShadow(ctx, K, cx, cy, rx) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, rx * 0.26, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(36,26,18,0.16)';
  ctx.fill();
  pen(ctx, 'rgba(36,26,18,0)', 0);
}
