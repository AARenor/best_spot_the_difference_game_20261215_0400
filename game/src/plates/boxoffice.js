// Plate one: the box office at opening time. Five changes, one of each kind — a turned hand, a can
// gone from the shelf, an extra frond, a moon that is a sun, and a bell that slid along the counter.

import { PLATE, wall, floorboards, ticketWindow, counter, shelf, filmCan, bell, wallClock, posterFrame, sunDisc, crescentMoon, fernPot } from '../propkit.js';

const CLOCK = { cx: 296, cy: 118, r: 30 };

export default {
  key: 'boxoffice',
  diffs: [
    { id: 'hand', label: 'Clock hand turned', kind: 'turn', box: [252, 74, 88, 88] },
    { id: 'can', label: 'A can gone', kind: 'vanish', box: [312, 178, 40, 50] },
    { id: 'frond', label: 'An extra frond', kind: 'count', box: [410, 232, 118, 104] },
    { id: 'moon', label: 'Moon turned sun', kind: 'swap', box: [372, 50, 132, 140] },
    { id: 'bell', label: 'Bell slid along', kind: 'shift', box: [264, 288, 106, 48] },
  ],

  paint(pen, has) {
    const { room } = pen;
    wall(pen, { floorY: 392, railY: 286 });
    floorboards(pen, 392, PLATE.h - 392);
    ticketWindow(pen, 26, 96, 204, 224);

    wallClock(pen, CLOCK.cx, CLOCK.cy, CLOCK.r, has('hand') ? 4 : 10, has('hand') ? 40 : 10);

    // shelf of film cans on the wall between the window and the posters
    shelf(pen, 246, 226, 116);
    const cans = has('can') ? [250, 284] : [250, 284, 318];
    cans.forEach((x) => filmCan(pen, x, 184, 30, 42));

    // the pair of posters: a moon on the true print, a sun on the changed one
    posterFrame(pen, 372, 50, 132, 140);
    if (has('moon')) sunDisc(pen, 438, 112, 40, 12);
    else crescentMoon(pen, 438, 112, 40);
    pen.text(438, 176, 'PAPER MOON', { align: 'center', size: 11, weight: 700, spacing: '1px' });

    posterFrame(pen, 372, 200, 132, 128);
    pen.poly([[384, 316], [420, 258], [452, 296], [484, 264], [494, 316]], {
      fill: room.inkSoft,
      stroke: room.ink,
      width: 1.8,
    });
    pen.circle(468, 236, 12, { fill: room.accent, stroke: room.ink, width: 1.6 });
    pen.text(438, 250, 'ONE NIGHT', { align: 'center', size: 9, weight: 700, colour: room.paper, spacing: '1px' });

    counter(pen, 10, 330, 522, 392);

    // the register sits on the counter, keys up
    pen.rect(176, 272, 92, 58, { fill: room.paper, stroke: room.ink, width: 2.4 });
    pen.rect(186, 248, 72, 26, { fill: room.paperDeep, stroke: room.ink, width: 2.2 });
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        pen.circle(198 + c * 16, 256 + r * 7, 2, { fill: room.ink, stroke: room.ink, width: 0.6 });
      }
    }
    pen.flat(190, 302, 64, 7, room.ink);
    pen.text(222, 322, 'REGISTER', { align: 'center', size: 8, weight: 700, spacing: '1px' });

    bell(pen, has('bell') ? 314 : 286, 330, 1);
    fernPot(pen, 470, 330, has('frond') ? 6 : 5, 0.92);

    // a stack of tickets and a pen cup to fill the left of the counter
    for (let i = 0; i < 4; i += 1) {
      pen.rect(56 + i, 300 - i * 6, 62, 12, { fill: room.paper, stroke: room.accent, width: 1.3 });
    }
    pen.round(136, 284, 16, 46, 3, { fill: room.inkSoft, stroke: room.ink, width: 1.8 });
    pen.line(144, 292, 150, 272, { stroke: room.ink, width: 2.2 });
  },
};
