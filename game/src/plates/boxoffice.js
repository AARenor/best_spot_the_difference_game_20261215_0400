// Plate one: the box office. Five changes, drawn from one predicate on the pulled print.
import { box, dot, fill, line, poly, text } from '../pen.js';
import { halftone } from '../paper.js';
import { deskBell, clock, counterFront, crescent, dadoRail, boardedFloor, fern, filmCan, paperedWall, posterFrame, sunFace } from '../props.js';
import { PALETTES } from '../palette.js';

export const key = 'boxoffice';
export const name = 'The Box Office';
export const palette = PALETTES.boxoffice;

export const diffs = [
  { id: 'hand', label: 'Clock hand turned', box: [252, 74, 88, 88] },
  { id: 'can', label: 'A can gone', box: [312, 178, 40, 50] },
  { id: 'frond', label: 'An extra frond', box: [410, 232, 118, 104] },
  { id: 'moon', label: 'Moon turned sun', box: [372, 50, 132, 140] },
  { id: 'bell', label: 'Bell slid along', box: [264, 288, 106, 48] },
];

export function draw(ctx, pal, pulled) {
  const COUNTER = 332;
  paperedWall(ctx, pal, COUNTER);
  dadoRail(ctx, pal, 300);
  fill(ctx, 0, 307, 542, COUNTER - 307, pal.deep);
  halftone(ctx, 0, 307, 542, 25, pal.fibre, 7, 1, 0.18);

  // Tickets and notices pinned along the wall.
  for (let i = 0; i < 3; i++) {
    box(ctx, 96 + i * 26, 214, 20, 26, { fill: pal.accentSoft, stroke: pal.ink, width: 1.4 });
    line(ctx, 100 + i * 26, 226, 112 + i * 26, 226, pal.ink, 1);
  }
  box(ctx, 168, 60, 74, 96, { fill: pal.paper, stroke: pal.ink, width: 2 });
  text(ctx, 'SHOW', 205, 86, { size: 13, weight: 700, color: pal.accent, align: 'center', spacing: 1.2 });
  text(ctx, '3 PM', 205, 108, { size: 15, weight: 700, color: pal.ink, align: 'center' });
  text(ctx, '6 PM', 205, 128, { size: 15, weight: 700, color: pal.ink, align: 'center' });
  line(ctx, 178, 138, 232, 138, pal.soft, 1.2);

  // The clock, its hands turned between prints.
  const hand = pulled('hand');
  clock(ctx, 296, 118, 30, hand ? 4 : 10, hand ? 20 : 10, pal);

  // The film-can shelf: the third can is gone on the pulled print.
  fill(ctx, 238, 226, 134, 9, pal.soft);
  box(ctx, 238, 226, 134, 9, { stroke: pal.ink, width: 1.8 });
  poly(ctx, [[252, 235], [258, 248], [252, 248]], { fill: pal.soft, stroke: pal.ink, width: 1.2 });
  poly(ctx, [[358, 235], [352, 248], [358, 248]], { fill: pal.soft, stroke: pal.ink, width: 1.2 });
  filmCan(ctx, 250, 184, 30, 42, pal);
  filmCan(ctx, 284, 184, 30, 42, pal);
  if (!pulled('can')) filmCan(ctx, 318, 184, 30, 42, pal);

  // The framed poster: crescent moon, or a rayed sun.
  posterFrame(ctx, 382, 60, 112, 120, pal);
  fill(ctx, 388, 66, 100, 108, pal.deep);
  if (pulled('moon')) sunFace(ctx, 438, 116, 24, pal);
  else crescent(ctx, 438, 116, 30, pal);
  text(ctx, 'MOON', 438, 160, { size: 11, weight: 700, spacing: 2, color: pal.ink, align: 'center' });

  counterFront(ctx, pal, COUNTER, 430);
  boardedFloor(ctx, pal, 430, 460);

  // Fern on the counter: five fronds, or six.
  fern(ctx, 470, COUNTER, pulled('frond') ? 6 : 5, pal);

  // Desk bell, slid along the counter.
  deskBell(ctx, pulled('bell') ? 314 : 286, COUNTER, pal);

  // A brass till at the far left, unchanged.
  box(ctx, 20, 356, 88, 62, { fill: pal.soft, stroke: pal.ink, width: 2.2, radius: 3 });
  box(ctx, 28, 364, 72, 26, { fill: pal.deep, stroke: pal.ink, width: 1.4 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) dot(ctx, 40 + i * 24, 372 + j * 12, 4, pal.paper);
  dot(ctx, 40, 402, 7, pal.accent);
  line(ctx, 20, 356, 108, 356, pal.ink, 2);
  text(ctx, 'TICKETS', 64, 430, { size: 10, spacing: 1.8, weight: 700, color: pal.paper, align: 'center' });
}
