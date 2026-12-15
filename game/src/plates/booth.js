// Plate two: the projection booth. Seven changes — two reels swapped, a sprocket row missing, the
// lamp arm knocked askew, a knob turned, a cup gone, a switch thrown and a calendar date changed.

import { PLATE, wall, floorboards, filmStrip, reel, bulb, sconce, posterFrame, wallClock, shelf, bell } from '../propkit.js';

const PORT = { x: 386, y: 104, w: 132, h: 108 };

export default {
  key: 'booth',
  diffs: [
    { id: 'reel', label: 'A reel rehoused', kind: 'swap', box: [102, 76, 64, 66] },
    { id: 'sprocket', label: 'A frame cut out', kind: 'vanish', box: [24, 210, 236, 44] },
    { id: 'lamp', label: 'Lamp arm knocked', kind: 'shift', box: [266, 104, 168, 136] },
    { id: 'knob', label: 'Knob turned', kind: 'turn', box: [196, 322, 56, 60] },
    { id: 'cup', label: 'Cup gone', kind: 'vanish', box: [456, 282, 58, 48] },
    { id: 'switch', label: 'Switch thrown', kind: 'toggle', box: [84, 292, 56, 74] },
    { id: 'date', label: 'Calendar date', kind: 'swap', box: [446, 220, 70, 66] },
  ],

  paint(pen, has) {
    const { room } = pen;
    wall(pen, { floorY: 372, railY: 268 });
    floorboards(pen, 372, PLATE.h - 372);

    // the projection port, a bright rectangle onto the screen beyond
    pen.poly(
      [[PORT.x - 12, PORT.y + PORT.h + 12], [PORT.x - 12, PORT.y - 12], [PORT.x + PORT.w + 12, PORT.y - 12], [PORT.x + PORT.w + 12, PORT.y + PORT.h + 12]],
      { fill: room.ink },
    );
    pen.flat(PORT.x, PORT.y, PORT.w, PORT.h, room.paper);
    pen.clipTo(PORT.x, PORT.y, PORT.w, PORT.h, () => {
      pen.flat(PORT.x, PORT.y, PORT.w, 26, room.paperDeep);
      pen.text(PORT.x + PORT.w / 2, PORT.y + 50, 'SCREEN', {
        align: 'center',
        size: 10,
        weight: 700,
        colour: room.inkSoft,
        spacing: '2px',
      });
      pen.circle(PORT.x + PORT.w * 0.66, PORT.y + 78, 17, { fill: room.paperDeep, stroke: null });
      pen.circle(PORT.x + PORT.w * 0.66 + 9, PORT.y + 71, 14, { fill: room.paper, stroke: null });
    });
    pen.rect(PORT.x, PORT.y, PORT.w, PORT.h, { stroke: room.ink, width: 3, fill: 'rgba(0,0,0,0)' });
    // the beam leaving the port
    pen.poly(
      [[PORT.x + 6, PORT.y + PORT.h - 8], [36, PLATE.h + 40], [-60, PLATE.h + 40]],
      { fill: 'rgba(246,236,214,0.14)', stroke: null },
    );

    // reels on a wall bracket: the middle one is a larger reel on the changed print
    shelf(pen, 30, 150, 208);
    const reels = [34, has('reel') ? 30 : 20, 34];
    reels.forEach((size, i) => reel(pen, 66 + i * 68, 108, size));

    // a strip of film hanging under them, with one frame cut out on the changed print
    filmStrip(pen, 24, 210, 224, 40, 5);
    if (has('sprocket')) pen.flat(24 + 44.8 * 3, 210, 44.8, 40, room.paperDeep);

    wallClock(pen, 296, 72, 24, 3, 15);

    // the projector body on its pedestal
    pen.round(300, 186, 128, 74, 8, { fill: room.inkSoft, stroke: room.ink, width: 2.4 });
    pen.rect(314, 198, 52, 34, { fill: room.paperDeep, stroke: room.ink, width: 1.8 });
    pen.circle(342, 215, 11, { fill: room.ink, stroke: room.ink, width: 1.2 });
    pen.circle(342, 215, 5, { fill: room.paper, stroke: room.ink, width: 1.2 });
    // the lamp arm, angled by the plate's own switch
    const tilt = has('lamp') ? 12 : 0;
    pen.line(392, 196, 392 + tilt, 150, { stroke: room.ink, width: 3.2 });
    pen.poly(
      [[392 + tilt - 20, 150], [392 + tilt + 20, 150], [392 + tilt + 12, 128], [392 + tilt - 12, 128]],
      { fill: room.accent, stroke: room.ink, width: 2 },
    );
    pen.circle(392 + tilt, 160, 5, { fill: room.paper, stroke: room.ink, width: 1.4 });
    // lens barrel aimed at the port
    pen.round(420, 206, 44, 26, 5, { fill: room.ink, stroke: room.ink, width: 1.6 });
    pen.circle(462, 219, 11, { fill: room.paper, stroke: room.ink, width: 1.6 });
    // pedestal
    pen.flat(330, 260, 68, 30, room.inkSoft);
    pen.rect(330, 260, 68, 30, { stroke: room.ink, width: 2 });
    pen.flat(314, 290, 100, 12, room.ink);
    pen.rect(314, 290, 100, 12, { stroke: room.ink, width: 1.8 });

    // the bench the projectionist works at
    pen.flat(20, 322, 420, 14, room.paperDeep);
    pen.rect(20, 322, 420, 14, { stroke: room.ink, width: 2.4 });
    pen.flat(20, 336, 420, 10, room.inkSoft);
    pen.flat(52, 346, 14, 46, room.ink);
    pen.flat(396, 346, 14, 46, room.ink);

    // a switch plate: two positions, the lever on the upper or lower throw
    pen.rect(88, 288, 46, 34, { fill: room.paper, stroke: room.ink, width: 2 });
    const leverY = has('switch') ? 310 : 300;
    pen.circle(111, 302, 4, { fill: room.ink, stroke: room.ink, width: 1 });
    pen.line(111, 302, 111 + (has('switch') ? 12 : -12), leverY, { stroke: room.accent, width: 5 });
    pen.circle(111 + (has('switch') ? 12 : -12), leverY, 5, { fill: room.accent, stroke: room.ink, width: 1.8 });
    pen.text(111, 334, 'LAMP', { align: 'center', size: 8, weight: 700, spacing: '1px' });

    // a knob on the bench front, with its pointer at one of two angles
    pen.circle(224, 352, 15, { fill: room.paperDeep, stroke: room.ink, width: 2 });
    const kx = has('knob') ? 224 + 11 : 224 - 3;
    const ky = has('knob') ? 352 - 11 : 352 - 15;
    pen.line(224, 352, kx, ky, { stroke: room.accent, width: 4 });
    pen.circle(kx, ky, 4, { fill: room.accent, stroke: room.ink, width: 1.6 });

    // the calendar: a little card with a ringed date
    pen.rect(446, 220, 70, 66, { fill: room.paper, stroke: room.ink, width: 2 });
    pen.flat(446, 220, 70, 16, room.accent);
    pen.flat(450, 224, 8, 8, room.paper);
    pen.flat(504, 224, 8, 8, room.paper);
    pen.text(481, 254, 'DEC', { align: 'center', size: 10, weight: 700, colour: room.inkSoft, spacing: '1px' });
    pen.text(481, 280, has('date') ? '24' : '14', { align: 'center', size: 26, weight: 700 });
    for (let i = 0; i < 4; i += 1) {
      pen.flat(456 + i * 13, 232, 9, 2, room.ink, 0.5);
    }

    // the coffee cup on the bench corner, gone on the changed print
    if (!has('cup')) {
      pen.round(462, 296, 34, 26, 6, { fill: room.paper, stroke: room.ink, width: 2 });
      pen.line(496, 302, 502, 308, { stroke: room.ink, width: 2.4 });
      pen.line(502, 308, 496, 314, { stroke: room.ink, width: 2.4 });
      pen.circle(479, 294, 7, { fill: 'rgba(0,0,0,0)', stroke: room.inkSoft, width: 1 });
    }

    // a bulb on the ceiling and a sconce for depth
    bulb(pen, 150, 0, 26, 9);
    sconce(pen, 512, 150, 30);
  },
};
