// Plate three: the picture house itself, from the back of the stalls. Nine changes, and the hardest
// plate: two seats swapped, a missing armrest, an aisle light out, a curtain's tie-back gone, the
// screen changed from a moon to a sun, a torn poster corner, an usher's torch missing, a clock hand
// turned, and the exit sign gone dark.

import { PLATE, wall, seat, curtain, sunDisc, crescentMoon, posterFrame, wallClock, sconce, filmStrip } from '../propkit.js';

const SCREEN = { x: 132, y: 40, w: 278, h: 132 };
const ROWS = [
  { y: 300, h: 58, w: 58, gap: 12, tint: 'soft' },
  { y: 352, h: 66, w: 66, gap: 14, tint: 'accent' },
  { y: 412, h: 48, w: 74, gap: 16, tint: 'ink' },
];

export default {
  key: 'house',
  diffs: [
    { id: 'seatswap', label: 'Two seats made one', kind: 'swap', box: [140, 344, 160, 80] },
    { id: 'armrest', label: 'An armrest gone', kind: 'vanish', box: [296, 344, 30, 42] },
    { id: 'aisle', label: 'Aisle light out', kind: 'toggle', box: [26, 250, 46, 66] },
    { id: 'tie', label: 'Curtain tie-back', kind: 'vanish', box: [468, 116, 60, 104] },
    { id: 'screen', label: 'Moon turned sun', kind: 'swap', box: [222, 52, 120, 114] },
    { id: 'tear', label: 'Poster corner torn', kind: 'vanish', box: [92, 80, 36, 62] },
    { id: 'torch', label: "Usher's torch gone", kind: 'vanish', box: [340, 200, 60, 66] },
    { id: 'hand', label: 'Clock hand turned', kind: 'turn', box: [452, 210, 70, 70] },
    { id: 'exit', label: 'Exit sign dark', kind: 'toggle', box: [336, 26, 64, 40] },
  ],

  paint(pen, has) {
    const { room } = pen;
    wall(pen, { floorY: 372, railY: 300 });

    // the screen, framed in ink with a lit field
    pen.flat(SCREEN.x - 14, SCREEN.y - 14, SCREEN.w + 28, SCREEN.h + 28, room.ink);
    pen.flat(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, room.paper);
    pen.clipTo(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, () => {
      pen.flat(SCREEN.x, SCREEN.y + SCREEN.h - 42, SCREEN.w, 42, room.paperDeep);
      pen.poly(
        [
          [SCREEN.x, SCREEN.y + SCREEN.h - 42],
          [SCREEN.x + 70, SCREEN.y + SCREEN.h - 88],
          [SCREEN.x + 150, SCREEN.y + SCREEN.h - 48],
          [SCREEN.x + 232, SCREEN.y + SCREEN.h - 96],
          [SCREEN.x + SCREEN.w, SCREEN.y + SCREEN.h - 52],
          [SCREEN.x + SCREEN.w, SCREEN.y + SCREEN.h],
          [SCREEN.x, SCREEN.y + SCREEN.h],
        ],
        { fill: room.inkSoft, stroke: null },
      );
      pen.circle(SCREEN.x + SCREEN.w * 0.5, SCREEN.y + 62, 34, { fill: 'rgba(246,236,214,0.35)', stroke: null });
      if (has('screen')) sunDisc(pen, SCREEN.x + SCREEN.w * 0.5, SCREEN.y + 58, 40, 14);
      else crescentMoon(pen, SCREEN.x + SCREEN.w * 0.5, SCREEN.y + 58, 40);
    });
    pen.rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h, { stroke: room.ink, width: 3, fill: 'rgba(0,0,0,0)' });

    // an exit sign over the far door, lit on the true print
    pen.round(340, 28, 56, 34, 5, {
      fill: has('exit') ? room.inkSoft : room.accent,
      stroke: room.ink,
      width: 2,
    });
    pen.text(368, 50, 'EXIT', {
      align: 'center',
      size: 11,
      weight: 700,
      colour: has('exit') ? '#6d6053' : room.paper,
      spacing: '2px',
    });
    if (!has('exit')) pen.flat(346, 32, 44, 2, room.paper);

    // curtains either side, with a tie-back rope on the right one
    curtain(pen, 0, 26, 96, 250, 4);
    curtain(pen, 446, 26, 96, 250, 5);
    if (!has('tie')) {
      pen.circle(494, 150, 11, { fill: room.accent, stroke: room.ink, width: 2.4 });
      pen.line(486, 158, 478, 190, { stroke: room.ink, width: 3 });
      pen.line(494, 158, 500, 192, { stroke: room.ink, width: 3 });
      pen.circle(477, 196, 6, { fill: room.accentSoft, stroke: room.ink, width: 1.8 });
      pen.circle(501, 198, 6, { fill: room.accentSoft, stroke: room.ink, width: 1.8 });
    }

    // the poster by the aisle, its corner torn away on the changed print
    posterFrame(pen, 56, 60, 58, 78);
    pen.circle(85, 84, 14, { fill: room.accent, stroke: room.ink, width: 1.4 });
    pen.text(85, 124, 'TONIGHT', { align: 'center', size: 8, weight: 700, spacing: '1px' });
    if (has('tear')) {
      pen.poly([[108, 84], [114, 84], [114, 138], [100, 132], [96, 112], [104, 100]], { fill: room.paperDeep, stroke: null });
      pen.circle(112, 90, 9, { fill: room.paper, stroke: room.ink, width: 1.2 });
    }

    // aisle lights down the left wall: one dead on the changed print, its brass hood empty
    for (let i = 0; i < 3; i += 1) {
      const y = 262 + i * 34;
      pen.circle(42, y, 9, { fill: room.accent, stroke: room.ink, width: 2 });
      const dead = has('aisle') && i === 1;
      pen.circle(42, y, 4, { fill: dead ? room.ink : room.paper, stroke: room.ink, width: 1 });
      if (!dead) {
        pen.circle(42, y, 18, { fill: 'rgba(246,236,214,0.14)', stroke: null });
        pen.flat(34, y - 24, 16, 3, room.paper);
      } else {
        pen.flat(34, y - 24, 16, 3, room.inkSoft);
      }
    }

    // the usher's torch, laid on the ledge, gone on the changed print
    if (!has('torch')) {
      pen.round(352, 214, 34, 12, 5, { fill: room.inkSoft, stroke: room.ink, width: 2 });
      pen.circle(388, 220, 8, { fill: room.paper, stroke: room.ink, width: 2 });
      pen.flat(352, 226, 4, 6, room.accent);
    }

    wallClock(pen, 487, 246, 24, has('hand') ? 8 : 2, has('hand') ? 5 : 30);

    // the stalls, three rows, the middle one varied by the plate's own switch
    const tints = { soft: room.inkSoft, accent: room.accent, ink: room.ink };
    ROWS.forEach((row, ri) => {
      let x = -10;
      let n = 0;
      while (x < PLATE.w) {
        const wide = has('seatswap') && ri === 1 && n === 2;
        if (has('seatswap') && ri === 1 && n === 3) {
          n += 1;
          x += row.w + row.gap;
          continue;
        }
        const w = wide ? row.w * 2 + row.gap : row.w;
        seat(pen, x, row.y, w, row.h, tints[row.tint]);
        if (wide) {
          // a love seat where two chairs stood: one back, two headrests
          pen.line(x + w / 2, row.y + 6, x + w / 2, row.y + row.h - 8, { stroke: room.ink, width: 1.6, alpha: 0.5 });
        }
        x += w + row.gap;
        n += wide ? 2 : 1;
      }
    });

    // the armrest missing from the second row on the changed print
    if (!has('armrest')) {
      pen.flat(302, 346, 9, 40, room.ink);
      pen.round(299, 344, 15, 8, 3, { fill: room.ink, stroke: room.ink, width: 1 });
    } else {
      pen.flat(302, 346, 9, 40, room.paperDeep);
      pen.round(299, 344, 15, 8, 3, { fill: room.paperDeep, stroke: 'rgba(40,30,30,0.25)', width: 1 });
    }

    // a strip of film pinned by the aisle, and one sconce, for depth
    filmStrip(pen, 24, 188, 96, 26, 3);
    sconce(pen, 420, 288, 26);
  },
};
