// Job: paint one whole frame from the session: masthead, both plates, marks, hint, band and footer.
import { COLORS as C, LAYOUT as L, RUN, MARK, TEXT, PLACES } from './theme.js';
import { box, disc, line, tick, tracked, trackedWidth, font, rgba, dotted } from './stroke.js';

const PLATE_W = L.plate;

function clockText(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const NUM_WORDS = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

function coachFor(run) {
  if (run.over || run.found[2].size === run.rooms[2].shifts.length) return '';
  const found = run.found[run.room].size;
  const hidden = run.rooms[run.room].shifts.length - found;
  if (found === 0) return `FIND ${run.rooms[run.room].shifts.length} CHANGES`;
  return `${NUM_WORDS[hidden] || hidden} MORE IN THIS ROOM`;
}

function ringOf(s) {
  const g = MARK.grow;
  return {
    x: s.bounds.x0 - g,
    y: s.bounds.y0 - g,
    w: s.bounds.w + g * 2,
    h: s.bounds.h + g * 2,
  };
}

function settle(rings) {
  for (const r of rings) {
    r.x = Math.max(0, Math.min(616 - r.w, r.x));
    r.y = Math.max(0, Math.min(616 - r.h, r.y));
  }
  for (let pass = 0; pass < 40; pass += 1) {
    let moved = false;
    for (let i = 0; i < rings.length; i += 1) {
      for (let j = i + 1; j < rings.length; j += 1) {
        const a = rings[i];
        const b = rings[j];
        const hit = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
        if (!hit) continue;
        const small = a.w * a.h <= b.w * b.h ? a : b;
        if (small.w <= MARK.minSide) continue;
        small.x += MARK.shrink;
        small.y += MARK.shrink;
        small.w -= MARK.shrink * 2;
        small.h -= MARK.shrink * 2;
        moved = true;
      }
    }
    if (!moved) break;
  }
}

function drawRing(ctx, r) {
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, MARK.radius);
  ctx.lineWidth = MARK.ink;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  const inset = MARK.ink;
  ctx.beginPath();
  ctx.roundRect(r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, Math.max(2, MARK.radius - inset));
  ctx.lineWidth = MARK.white;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
}

function drawDisc(ctx, r) {
  const cx = r.x + r.w + MARK.discOut;
  const cy = r.y - MARK.discOut;
  disc(ctx, cx, cy, MARK.discR, C.mark, C.ink, MARK.discInk);
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy);
  ctx.lineTo(cx - 1, cy + 4);
  ctx.lineTo(cx + 5, cy - 4);
  ctx.lineWidth = MARK.tickW;
  ctx.strokeStyle = C.cream;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function drawPlate(ctx, ox, oy, canvas, marks, hint, aim) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, PLATE_W, PLATE_W);
  ctx.clip();
  ctx.fillStyle = C.rim;
  ctx.fillRect(ox, oy, PLATE_W, PLATE_W);
  ctx.drawImage(canvas, ox + L.rim, oy + L.rim);
  if (marks.length) {
    const rings = marks.map(ringOf);
    settle(rings);
    for (const r of rings) {
      drawRing(ctx, { ...r, x: r.x + ox + L.rim, y: r.y + oy + L.rim });
    }
    for (const r of rings) {
      drawDisc(ctx, { ...r, x: r.x + ox + L.rim, y: r.y + oy + L.rim });
    }
  }
  if (hint) {
    const s = hint;
    const o = MARK.hintOut;
    dotted(ctx, ox + L.rim + s.bounds.x0 - o, oy + L.rim + s.bounds.y0 - o,
      s.bounds.w + o * 2, s.bounds.h + o * 2, C.amber, MARK.hintW);
  }
  if (aim && aim.on) {
    const ax = ox + L.rim + aim.x;
    const ay = oy + L.rim + aim.y;
    line(ctx, ax - 13, ay, ax - 5, ay, C.cream, 5);
    line(ctx, ax + 5, ay, ax + 13, ay, C.cream, 5);
    line(ctx, ax, ay - 13, ax, ay - 5, C.cream, 5);
    line(ctx, ax, ay + 5, ax, ay + 13, C.cream, 5);
    line(ctx, ax - 12, ay, ax - 4, ay, C.ink, 2);
    line(ctx, ax + 4, ay, ax + 12, ay, C.ink, 2);
    line(ctx, ax, ay - 12, ax, ay - 4, C.ink, 2);
    line(ctx, ax, ay + 4, ax, ay + 12, C.ink, 2);
    disc(ctx, ax, ay, 2.5, C.ink);
  }
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.ink;
  ctx.strokeRect(ox + 1.5, oy + 1.5, PLATE_W - 3, PLATE_W - 3);
}

function drawMasthead(ctx, run) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, L.w, L.mastheadH);
  tracked(ctx, TEXT.title, L.title.x, L.title.y, L.title.size, 600, L.title.track, C.ink);
  tracked(ctx, run.roomLine(), L.roomLine.x, L.roomLine.y, L.roomLine.size, 400, L.roomLine.track, C.dim);

  const room = run.rooms[run.room];
  tracked(ctx, TEXT.original, L.labels.x[0], L.labels.y, L.labels.size, 400, 1.2, C.dim, 'center');
  tracked(ctx, `${TEXT.reprint} · ${room.shifts.length} ${TEXT.changes}`, L.labels.x[1], L.labels.y,
    L.labels.size, 400, 1.2, C.dim, 'center');

  const hidden = room.shifts.length - run.found[run.room].size;
  const found = run.found[run.room].size;
  font(ctx, L.counter.numeralSize, 700);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'left';
  ctx.fillText(String(hidden), L.counter.x, L.counter.numeralY);
  const numW = ctx.measureText(String(hidden)).width;
  const tagX = L.counter.x + numW + L.counter.tagGap;
  tracked(ctx, TEXT.still, tagX, L.counter.tagY[0], L.counter.tagSize, 700, 1.6, C.ink);
  tracked(ctx, TEXT.hidden, tagX, L.counter.tagY[1], L.counter.tagSize, 700, 1.6, C.ink);
  tracked(ctx, `${found} ${TEXT.found} · ${hidden} ${TEXT.hidden}`, L.counter.x, L.counter.subY,
    L.counter.subSize, 400, 0.6, C.dim);

  tracked(ctx, clockText(run.clock), L.clock.x, L.clock.y, L.clock.size, 400, 0, C.ink, 'right', true);
  tracked(ctx, TEXT.timeLeft, L.clock.x, L.clock.tagY, L.clock.tagSize, 400, 1.5, C.dim, 'right');

  const tr = L.track;
  box(ctx, tr.x, tr.y, tr.w, tr.h, rgba(C.ink, 0.14), null, 0, 5);
  const share = Math.max(0, Math.min(1, run.clock / RUN.clock));
  if (share > 0) box(ctx, tr.x, tr.y, Math.max(6, tr.w * share), tr.h, C.sun, null, 0, 5);
  box(ctx, tr.x, tr.y, tr.w, tr.h, null, C.ink, 2, 5);
  for (const f of [0.25, 0.5, 0.75]) tick(ctx, tr.x + tr.w * f, tr.y - 2, tr.h + 4, C.ink, 3);
}

function drawFooter(ctx, run) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, L.ruleY, L.w, L.h - L.ruleY);
  line(ctx, 0, L.ruleY + 1.5, L.w, L.ruleY + 1.5, C.ink, 3);

  const coach = coachFor(run);
  if (coach) tracked(ctx, coach, L.coach.x, L.coach.y, L.coach.size, 700, 1.2, C.ink, 'center');

  tracked(ctx, TEXT.help, L.help.x, L.help.y, L.help.size, 400, 0.4, C.dim);

  const chips = run.rooms.map((r, i) => {
    const label = `${TEXT.room} ${i + 1} · ${r.shifts.length}`;
    const tw = trackedWidth(ctx, label, L.chips.size, 0.8, 700);
    return { label, w: tw + L.chips.padX * 2, i };
  });
  const total = chips.reduce((s, c) => s + c.w, 0) + L.chips.gap * (chips.length - 1);
  let cx = L.chips.rule - total / 2;
  for (const chip of chips) {
    const y = L.chips.cy - L.chips.h / 2;
    const on = chip.i === run.room;
    box(ctx, cx, y, chip.w, L.chips.h, on ? C.ink : C.paper, C.ink, 2, L.chips.h / 2);
    tracked(ctx, chip.label, cx + chip.w / 2, L.chips.cy + 5, L.chips.size, 700, 0.8,
      on ? C.cream : C.ink, 'center');
    const cleared = run.found[chip.i].size === run.rooms[chip.i].shifts.length;
    if (cleared) {
      ctx.beginPath();
      ctx.moveTo(cx + chip.w - 9, L.chips.cy - 1);
      ctx.lineTo(cx + chip.w - 5, L.chips.cy + 3);
      ctx.lineTo(cx + chip.w + 1, L.chips.cy - 4);
      ctx.lineWidth = 3;
      ctx.strokeStyle = C.mark;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
    cx += chip.w + L.chips.gap;
  }

  tracked(ctx, `${TEXT.score} ${run.score}`, L.score.x, L.score.y, L.score.size, 700, 1, C.ink, 'right');
  tracked(ctx, `${TEXT.misses} ${run.misses}`, L.misses.x, L.misses.y, L.misses.size, 400, 0.8, C.dim, 'right');
}

function drawBand(ctx, run) {
  const won = run.found[2].size === run.rooms[2].shifts.length && !run.over;
  const y = L.band.y;
  if (!won && !run.over) return;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
  ctx.fillRect(0, y, L.w, L.band.h);
  if (won) {
    tracked(ctx, TEXT.cleared, L.w / 2, y + 32, 24, 700, 2.4, C.cream, 'center');
    tracked(ctx, `${run.found[2].size} ${TEXT.found} · 0 ${TEXT.hidden} · ${TEXT.score} ${run.score}`,
      L.w / 2, y + 55, 14, 400, 1.4, C.cream, 'center');
  } else {
    tracked(ctx, TEXT.outOfTime, L.w / 2, y + 34, 26, 700, 3, C.cream, 'center');
    tracked(ctx, TEXT.printAgain, L.w / 2, y + 57, 14, 400, 1.6, C.cream, 'center');
  }
}

export function drawFrame(ctx, run) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, L.w, L.h);
  drawMasthead(ctx, run);

  const room = run.rooms[run.room];
  const found = room.shifts.filter((s) => run.found[run.room].has(s.id));
  const hint = run.hint && run.hint.until > run.t ? run.hint : null;
  for (let i = 0; i < 2; i += 1) {
    const plate = i === 0 ? room.left.canvas : room.right.canvas;
    drawPlate(ctx, L.plateX[i], L.plateY, plate, found, hint, run.aim);
  }
  drawFooter(ctx, run);
  drawBand(ctx, run);
}
