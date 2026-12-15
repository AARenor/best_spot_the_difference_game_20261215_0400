// Paints one whole frame from the run: masthead, both plates, marks, coach line, overlays.
// Reads only from the run; nothing here mutates it.

import {
  BOARD, DIM, FONTS, FOOTER, INK, MARKS, PAPER, PLATE, RIM, RUN, TEXT,
} from './config.js';
import { checkmark, inkCircle, inkLine, inkRect, tracked, trackedWidth } from './ink.js';
import { clockText } from './rules.js';

function ringFor(shift, panel, grow) {
  return {
    x: PLATE.xs[panel] + PLATE.rim + shift.box.x - grow,
    y: PLATE.y + PLATE.rim + shift.box.y - grow,
    w: shift.box.w + grow * 2,
    h: shift.box.h + grow * 2,
  };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function ring(ctx, r, inkColour, whiteColour) {
  inkRect(ctx, r.x, r.y, r.w, r.h, null, { lw: MARKS.inkRing, r: MARKS.radius, stroke: inkColour });
  // The white stroke sits just inside the ink band, so 7 px of ink stays visible at sheet size.
  const inset = (MARKS.inkRing + MARKS.whiteRing) / 2;
  inkRect(ctx, r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, null,
    { lw: MARKS.whiteRing, r: MARKS.radius, stroke: whiteColour });
  // The disc rides the ring's top-right corner, pushed out so it never sits over the change inside.
  const cx = r.x + r.w + MARKS.discOut;
  const cy = r.y - MARKS.discOut;
  inkCircle(ctx, cx, cy, MARKS.disc, '#ff6b57', { lw: MARKS.discRing, stroke: INK });
  checkmark(ctx, cx, cy, MARKS.check, '#f6efdc', MARKS.tick);
}

function drawMarks(ctx, run) {
  for (const panel of [0, 1]) {
    const placed = [];
    for (const shift of run.room().found) {
      let grow = MARKS.grow;
      let r = ringFor(shift, panel, grow);
      while (grow > MARKS.shrink && placed.some((other) => overlaps(r, other))) {
        grow -= MARKS.shrink;
        r = ringFor(shift, panel, grow);
      }
      placed.push(r);
      ring(ctx, r, INK, '#ffffff');
    }
  }
}

function drawHint(ctx, run) {
  if (!run.hintRing) return;
  for (const panel of [0, 1]) {
    const r = ringFor(run.hintRing.shift, panel, 13);
    ctx.save();
    ctx.setLineDash([11, 8]);
    inkRect(ctx, r.x, r.y, r.w, r.h, null, { lw: 4, r: 12, stroke: '#ffc857' });
    ctx.restore();
  }
}

function drawPlate(ctx, room, panel) {
  const x = PLATE.xs[panel];
  inkRect(ctx, x, PLATE.y, PLATE.size, PLATE.size, RIM, { lw: 3, r: 4, stroke: INK });
  ctx.drawImage(panel === 0 ? room.original : room.reprint, x + PLATE.rim, PLATE.y + PLATE.rim);
  inkRect(ctx, x, PLATE.y, PLATE.size, PLATE.size, null, { lw: 3, r: 4, stroke: INK });
}

function drawAim(ctx, run) {
  const aim = run.aim;
  if (!aim) return;
  const x = PLATE.xs[aim.panel] + PLATE.rim + aim.x;
  const y = PLATE.y + PLATE.rim + aim.y;
  inkLine(ctx, x - 9, y, x + 9, y, { lw: 2, colour: INK });
  inkLine(ctx, x, y - 9, x, y + 9, { lw: 2, colour: INK });
  inkCircle(ctx, x, y, 13, null, { lw: 2, stroke: INK });
}

function drawMasthead(ctx, run) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, BOARD.width, PLATE.y - 8);

  ctx.fillStyle = INK;
  ctx.font = `600 26px ${FONTS.ui}`;
  ctx.textBaseline = 'alphabetic';
  tracked(ctx, TEXT.title, 26, 36, 3.4);

  const room = run.room();
  ctx.fillStyle = DIM;
  ctx.font = `600 17px ${FONTS.ui}`;
  tracked(ctx, `ROOM ${room.meta.number} OF 3 · ${room.meta.title} · ${room.meta.place} · ${room.meta.set}`, 26, 68, 1.4);

  // the hidden counter: the only big thing in the middle block, clear of the caption's end (564)
  const hidden = run.hidden();
  ctx.fillStyle = INK;
  ctx.font = `700 64px ${FONTS.ui}`;
  ctx.fillText(String(hidden), 604, 74);
  const wide = ctx.measureText(String(hidden)).width;
  ctx.font = `600 15px ${FONTS.ui}`;
  tracked(ctx, TEXT.still, 604 + wide + 18, 46, 1.6);
  tracked(ctx, TEXT.hidden, 604 + wide + 18, 66, 1.6);
  ctx.fillStyle = DIM;
  ctx.font = `600 14px ${FONTS.ui}`;
  tracked(ctx, `${room.found.length} FOUND · ${hidden} HIDDEN`, 604, 88, 1.1);

  // the clock and its draining bar
  ctx.fillStyle = INK;
  ctx.font = `700 40px ${FONTS.mono}`;
  ctx.textAlign = 'right';
  ctx.fillText(clockText(run.clock), 1254, 46);
  ctx.textAlign = 'left';
  ctx.fillStyle = DIM;
  ctx.font = `600 12px ${FONTS.ui}`;
  const timeWidth = trackedWidth(ctx, TEXT.time, 2.2);
  tracked(ctx, TEXT.time, 1254 - timeWidth, 58, 2.2);
  // The bar sits right under the numerals, clear of the printing names on the masthead's last line.
  inkRect(ctx, 900, 62, 354, 10, '#e2d8c2', { lw: 2, r: 5 });
  const share = Math.max(0, Math.min(1, run.clock / RUN.clock));
  if (share > 0.004) inkRect(ctx, 900, 62, Math.max(8, 354 * share), 10, '#f2c14e', { lw: 0, r: 5 });
  // Quarter ticks, snapped to whole pixels so each is exactly 3 px wide at sheet size.
  for (const at of [0.25, 0.5, 0.75]) {
    inkRect(ctx, 900 + Math.round(354 * at) - 1, 62, 3, 10, INK, { lw: 0 });
  }

  // The printing names sit on the masthead's bottom line, centred over their plate columns, so
  // nothing is ever drawn on top of the art.
  ctx.fillStyle = DIM;
  ctx.font = `600 13px ${FONTS.ui}`;
  for (const [centre, label] of [[322, 'ORIGINAL'], [958, `REPRINT · ${room.meta.count} CHANGES`]]) {
    tracked(ctx, label, centre - trackedWidth(ctx, label, 1.6) / 2, 86, 1.6);
  }
}

function drawFooter(ctx, run) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, FOOTER.top, BOARD.width, BOARD.height - FOOTER.top);
  inkLine(ctx, 0, FOOTER.top, BOARD.width, FOOTER.top, { lw: 3, colour: INK });

  // the coach line sits between the plate row and the footer controls
  if (run.coach) {
    ctx.fillStyle = INK;
    ctx.font = `700 18px ${FONTS.ui}`;
    const width = trackedWidth(ctx, run.coach, 2.4);
    tracked(ctx, run.coach, 640 - width / 2, 750, 2.4);
  }

  ctx.fillStyle = DIM;
  ctx.font = `500 16px ${FONTS.ui}`;
  const controlsEnd = 26 + tracked(ctx, TEXT.controls, 26, 792, 0.7);

  // room chips, placed in the gap between the controls and the score block
  const chips = run.rooms.map((room, index) => ({
    label: `ROOM ${room.meta.number} · ${room.meta.count}`,
    current: index === run.index && run.status === 'play',
    cleared: run.cleared.includes(index),
  }));
  ctx.font = `700 14px ${FONTS.ui}`;
  const widths = chips.map((chip) => trackedWidth(ctx, chip.label, 1.4) + 26);
  const total = widths.reduce((a, b) => a + b, 0) + (chips.length - 1) * 10;
  let x = Math.max(controlsEnd + 18, 640 - total / 2);
  chips.forEach((chip, i) => {
    const w = widths[i];
    inkRect(ctx, x, 768, w, 30, chip.current ? INK : PAPER, { lw: 2, r: 15 });
    ctx.fillStyle = chip.current ? '#f6efdc' : DIM;
    tracked(ctx, chip.label, x + 13, 788, 1.4);
    if (chip.cleared) {
      inkLine(ctx, x + w - 17, 783, x + w - 13, 788, { lw: 3, colour: '#ff6b57' });
      inkLine(ctx, x + w - 13, 788, x + w - 7, 777, { lw: 3, colour: '#ff6b57' });
    }
    x += w + 10;
  });

  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = `700 18px ${FONTS.ui}`;
  ctx.fillText(`SCORE ${run.score}`, 1254, 780);
  ctx.fillStyle = DIM;
  ctx.font = `500 13px ${FONTS.ui}`;
  ctx.fillText(`MISSES ${run.misses}`, 1254, 800);
  ctx.textAlign = 'left';
}

// A slim 64 px strip across the top of the plate row: it leaves every ring in the room below it.
function drawBand(ctx, title, sub) {
  const left = PLATE.xs[0] + PLATE.rim;
  const right = PLATE.xs[1] + PLATE.size - PLATE.rim;
  ctx.fillStyle = 'rgba(20,30,34,0.46)';
  ctx.fillRect(left, PLATE.y + PLATE.rim, right - left, 64);
  ctx.fillStyle = '#f6efdc';
  ctx.font = `700 25px ${FONTS.ui}`;
  const width = trackedWidth(ctx, title, 2.6);
  tracked(ctx, title, 640 - width / 2, PLATE.y + PLATE.rim + 30, 2.6);
  ctx.font = `600 15px ${FONTS.ui}`;
  const small = trackedWidth(ctx, sub, 2);
  tracked(ctx, sub, 640 - small / 2, PLATE.y + PLATE.rim + 52, 2);
}

export function paintFrame(ctx, run) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  drawMasthead(ctx, run);
  drawPlate(ctx, run.room(), 0);
  drawPlate(ctx, run.room(), 1);
  if (run.status === 'won') drawBand(ctx, TEXT.win, TEXT.endLine);
  else if (run.status === 'lost') drawBand(ctx, TEXT.lose, 'PRESS R TO PRINT IT AGAIN');
  drawHint(ctx, run);
  drawMarks(ctx, run);
  drawAim(ctx, run);
  drawFooter(ctx, run);
}
