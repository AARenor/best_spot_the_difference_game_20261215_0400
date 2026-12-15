// The Box Office: a ticket window, a wall clock, a shelf of cans, a fern and a desk bell.
import { PALETTES } from '../palette.js';
import { alpha, clipRect, disc, fill, halftone, line, poly, rect, rounded } from '../pen.js';
import { drawPaper, drawVignette, sheet } from '../paper.js';
import { clockFace, deskBell, fern, filmCan, moonGlyph, shelfBar, sunGlyph } from '../props.js';
import { counterFront, dado, floorBoards, framed, wallFrieze, wallSeams, wallWash } from '../scenery.js';

const W = 542;
const H = 460;
const P = PALETTES.boxoffice;
const KEY = 'boxoffice';

const DIFFS = [
  { id: 'hand', label: 'Clock hand turned', box: [252, 74, 88, 88] },
  { id: 'can', label: 'A can gone', box: [312, 178, 40, 50] },
  { id: 'frond', label: 'An extra frond', box: [410, 232, 118, 104] },
  { id: 'moon', label: 'Moon turned sun', box: [372, 50, 132, 140] },
  { id: 'bell', label: 'Bell slid along', box: [264, 288, 106, 48] },
];

function paintGround(ctx, seed) {
  drawPaper(ctx, P, seed);
  wallWash(ctx, P, 330);
  wallSeams(ctx, P, 30, 300);
  wallFrieze(ctx, P, 0, 'moon');

  // the show-times card nailed to the wall
  rect(ctx, 204, 62, 42, 58, alpha(P.paper, 0.6), P.ink, 2);
  fill(ctx, 204, 62, 42, 10, alpha(P.accent, 0.85));
  for (let i = 0; i < 4; i += 1) fill(ctx, 210, 78 + i * 9, 30, 2, alpha(P.ink, 0.45));
  halftone(ctx, 206, 74, 38, 44, 4, P.ink, 0.08, 1);

  // the ticket window: a deep frame, a grille and a brass sill
  rounded(ctx, 30, 50, 172, 176, 7, alpha(P.deep, 0.95), P.ink, 2.6);
  rounded(ctx, 40, 60, 152, 124, 4, alpha(P.soft, 0.42), P.ink, 2);
  for (let x = 54; x < 190; x += 18) line(ctx, x, 64, x, 180, alpha(P.ink, 0.5), 1.6);
  line(ctx, 44, 122, 188, 122, alpha(P.ink, 0.4), 1.4);
  fill(ctx, 34, 188, 164, 12, alpha(P.accentSoft, 0.85));
  line(ctx, 34, 188, 198, 188, P.ink, 2);
  line(ctx, 34, 200, 198, 200, alpha(P.ink, 0.7), 1.6);
  halftone(ctx, 36, 190, 160, 8, 4, P.ink, 0.14, 1);
  rect(ctx, 196, 64, 6, 130, alpha(P.accentSoft, 0.5), alpha(P.ink, 0.6), 1.2);

  // a brass sconce between the clock and the poster
  poly(ctx, [344, 140, 356, 140, 350, 122], alpha(P.accentSoft, 0.85), P.ink, 1.6);
  disc(ctx, 350, 116, 5, alpha(P.paper, 0.9), P.ink, 1.4);

  // the notices under the window, and a hat peg beside them
  rect(ctx, 42, 232, 118, 54, alpha(P.paper, 0.85), P.ink, 2);
  fill(ctx, 42, 232, 118, 11, alpha(P.accent, 0.8));
  for (let i = 0; i < 4; i += 1) fill(ctx, 50, 250 + i * 8, 78 - (i % 2) * 22, 2, alpha(P.ink, 0.4));
  for (let i = 0; i < 3; i += 1) fill(ctx, 134, 252 + i * 9, 18, 1.6, alpha(P.ink, 0.28));
  disc(ctx, 50, 240, 1.8, alpha(P.ink, 0.5));
  disc(ctx, 152, 240, 1.8, alpha(P.ink, 0.5));
  line(ctx, 176, 236, 176, 246, alpha(P.ink, 0.6), 2);
  disc(ctx, 176, 248, 3.4, alpha(P.accentSoft, 0.9), P.ink, 1.4);
  poly(ctx, [162, 268, 190, 266, 190, 292, 164, 290], alpha(P.soft, 0.4), alpha(P.ink, 0.45), 1.4);

  dado(ctx, P, 296);
  fill(ctx, 0, 308, W, 22, alpha(P.deep, 0.55));
  // panelling below the rail: a run of panels with bead mouldings
  for (let x = 8; x < W; x += 42) {
    rect(ctx, x, 311, 34, 15, alpha(P.paper, 0.2), alpha(P.ink, 0.3), 1);
    line(ctx, x + 3, 314, x + 31, 314, alpha(P.paper, 0.24), 1.2);
    disc(ctx, x + 17, 321, 1.4, alpha(P.accent, 0.4));
  }
  line(ctx, 0, 308.5, W, 308.5, alpha(P.ink, 0.55), 1.4);
  line(ctx, 0, 329.5, W, 329.5, alpha(P.ink, 0.7), 1.6);
  halftone(ctx, 0, 308, W, 22, 4, P.ink, 0.1, 1);

  // the counter, and the floor in front of it
  fill(ctx, 0, 330, W, 12, alpha(P.accentSoft, 0.75));
  for (let k = 0; k < 26; k += 1) {
    const kx = (k * 71) % 540;
    line(ctx, kx, 331, kx + 26, 331 + (k % 3), alpha(P.fibre, 0.35), 1);
    line(ctx, kx + 9, 336, kx + 40, 335 + (k % 2), alpha(P.ink, 0.16), 1);
  }
  line(ctx, 0, 330, W, 330, P.ink, 2.2);
  line(ctx, 0, 342, W, 342, alpha(P.ink, 0.85), 1.8);
  halftone(ctx, 0, 332, W, 9, 4, P.ink, 0.12, 1);
  counterFront(ctx, P, 342, 424);
  floorBoards(ctx, P, 424, H);

  // the shelf of cans, and the two that never move
  shelfBar(ctx, P, 236, 227, 134);
  filmCan(ctx, P, 250, 184, 30, 42);
  filmCan(ctx, P, 284, 184, 30, 42);

  // things sitting on the counter
  fill(ctx, 68, 320, 56, 10, alpha(P.paper, 0.85));
  line(ctx, 68, 320, 124, 320, P.ink, 1.6);
  line(ctx, 68, 330, 124, 330, P.ink, 1.6);
  for (let i = 0; i < 3; i += 1) fill(ctx, 72, 322 + i * 3, 48, 1.4, alpha(P.ink, 0.3));
  disc(ctx, 138, 326, 4, alpha(P.accent, 0.8), P.ink, 1.2);
}

function poster(ctx, sun) {
  const inner = framed(ctx, P, 382, 60, 112, 120);
  fill(ctx, inner.x, inner.y, inner.w, inner.h, P.soft);
  for (let i = 0; i < 9; i += 1) {
    const x = inner.x + 9 + ((i * 29) % 78);
    const y = inner.y + 8 + ((i * 17) % 40);
    disc(ctx, x, y, 1.1, alpha(P.paper, 0.65));
  }
  if (sun) sunGlyph(ctx, P, 438, 108, 26, P.soft);
  else moonGlyph(ctx, P, 438, 108, 26, P.soft);
  fill(ctx, inner.x, inner.y + inner.h - 26, inner.w, 26, alpha(P.accent, 0.55));
  line(ctx, inner.x, inner.y + inner.h - 26, inner.x + inner.w, inner.y + inner.h - 26, alpha(P.ink, 0.7), 1.4);
  ctx.font = '9px Georgia, serif';
  ctx.fillStyle = alpha(P.paper, 0.95);
  ctx.textAlign = 'center';
  ctx.fillText('PAPER MOON', 438, inner.y + inner.h - 9);
  ctx.textAlign = 'left';
}

const VARIANTS = {
  hand: (ctx, on) => clockFace(ctx, P, 296, 118, 30, on ? 130 : 305, on ? 120 : 60),
  can: (ctx, on) => {
    if (!on) filmCan(ctx, P, 318, 184, 30, 42);
  },
  frond: (ctx, on) => fern(ctx, P, 470, 330, on ? 6 : 5),
  moon: (ctx, on) => poster(ctx, on),
  bell: (ctx, on) => deskBell(ctx, P, on ? 314 : 286, 330, 42),
};

export const boxoffice = {
  key: KEY,
  name: 'The Box Office',
  palette: P,
  diffs: DIFFS,

  draw(ctx, pulled, seed) {
    const g = sheet(KEY, seed, paintGround);
    ctx.drawImage(g, 0, 0);
    for (const d of DIFFS) {
      const [x, y, w, h] = d.box;
      ctx.save();
      clipRect(ctx, x, y, w, h);
      ctx.drawImage(g, x, y, w, h, x, y, w, h);
      VARIANTS[d.id](ctx, pulled(d.id));
      ctx.restore();
    }
    drawVignette(ctx, P);
  },
};
