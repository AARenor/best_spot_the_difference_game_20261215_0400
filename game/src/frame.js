// Typesets the board and draws the plates, proof marks and result band.
import { box, disc, dotted, line, tick, tracked, trackedWidth } from './stroke.js';
import { COLOR as C, LAYOUT as L, MARK as M, PLACES, RUN, TEXT as T } from './theme.js';

const middle = (ctx, value, x, y, style, color = C.ink) => tracked(ctx, value, x, y, style, color, 'center');
const right = (ctx, value, y, style, color = C.ink, font = T.face) =>
  tracked(ctx, value, L.right, y, style, color, 'right', font);
const tally = (run) => `${run.found.size} FOUND · ${run.hidden} HIDDEN`;

function masthead(ctx, run) {
  const { title, subtitle, captions, counter, still, track } = L;
  tracked(ctx, T.brand, ...title, T.title);
  tracked(ctx, `ROOM ${run.index + 1} OF ${PLACES.length} · ${run.plate.name} · ${run.plate.set}`, ...subtitle, T.subtitle, C.dim);
  middle(ctx, T.original, captions[0], captions[2], T.caption, C.dim);
  middle(ctx, `${T.reprint} · ${run.plate.shifts.length} CHANGES`, captions[1], captions[2], T.caption, C.dim);
  middle(ctx, String(run.hidden), ...counter, T.number);
  tracked(ctx, 'STILL', still[0], still[1], T.still, C.dim);
  tracked(ctx, 'HIDDEN', still[0], still[2], T.still, C.dim);
  middle(ctx, tally(run), counter[0], L.tallyY, T.tally, C.dim);

  const sec = run.seconds;
  right(ctx, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, L.clockY, T.clock, C.ink, T.mono);
  right(ctx, T.timeLeft, L.timeY, T.time, C.dim);
  const [x, y, w, h] = track;
  box(ctx, x, y, w, h, C.paper);
  box(ctx, x, y, Math.min(run.clock / RUN.clock, 1) * w, h, C.sun);
  box(ctx, x, y, w, h, null, C.ink, 0, 2);
  for (const fraction of L.divisions) line(ctx, [x + w * fraction, y + 1, x + w * fraction, y + h - 1]);
}

function grown({ x, y, w, h }, pad) {
  return { x: x - pad, y: y - pad, w: w + 2 * pad, h: h + 2 * pad };
}

function rings(found) {
  const marks = [...found].map((shift) => ({ shift, pad: M.pad, area: shift.w * shift.h }));
  marks.sort((a, b) => b.area - a.area);
  const placed = [];
  for (const mark of marks) {
    let edge = grown(mark.shift, mark.pad);
    while (mark.pad > 0 && placed.some((a) =>
      a.x + a.w + M.outer >= edge.x && edge.x + edge.w + M.outer >= a.x &&
      a.y + a.h + M.outer >= edge.y && edge.y + edge.h + M.outer >= a.y)) {
      mark.pad -= M.step;
      edge = grown(mark.shift, mark.pad);
    }
    placed.push(edge);
  }
  return placed;
}

function marks(ctx, run, rects, i) {
  const x = L.plates[i] + L.rim;
  const y = L.plateY + L.rim;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.rect(0, 0, L.scene, L.scene);
  ctx.clip();
  if (run.hintShift) dotted(ctx, grown(run.hintShift, M.hintPad), C.amber, M.hintWidth, M.radius, M.dash);
  for (const rect of rects) {
    box(ctx, rect.x, rect.y, rect.w, rect.h, null, C.ink, M.radius, M.outer);
    box(ctx, rect.x, rect.y, rect.w, rect.h, null, C.white, M.radius, M.inner);
    const badgeX = rect.x + rect.w + M.push;
    const badgeY = rect.y - M.push;
    disc(ctx, badgeX, badgeY, M.badge, C.mark, C.ink);
    tick(ctx, badgeX, badgeY, C.cream, M.tick);
  }
  if (run.aim.shown && run.scene === 'playing') {
    const { x: u, y: v } = run.aim;
    const cross = L.aimSize;
    for (const [color, width] of [[C.ink, 5], [C.white, 2]]) {
      line(ctx, [u - cross, v, u + cross, v], color, width);
      line(ctx, [u, v - cross, u, v + cross], color, width);
    }
  }
  ctx.restore();
}

function result(ctx, run) {
  if (run.scene === 'playing') return;
  const won = run.scene === 'won';
  const y = L.plateY;
  box(ctx, L.plates[0], y, L.width - 2 * L.plates[0], L.band, won ? L.bandFill : C.rim);
  middle(ctx, won ? T.won : T.lost, L.width / 2, y + 28, T.band, C.white);
  middle(ctx, won ? `${tally(run)} · SCORE ${run.score}` : T.again, L.width / 2, y + 50, T.bandNote, C.white);
}

function footer(ctx, run) {
  line(ctx, [0, L.footer, L.width, L.footer]);
  if (run.coach) middle(ctx, run.coach, L.width / 2, L.coachY, T.coach);
  const [center, y, w, h, gap] = L.chips;
  let x = center - (PLACES.length * w + (PLACES.length - 1) * gap) / 2;
  for (const [i, place] of PLACES.entries()) {
    const current = i === run.index;
    const cleared = i < run.index || run.scene === 'won';
    box(ctx, x, y, w, h, current ? C.ink : C.paper, C.ink, h / 2, 2);
    middle(ctx, `ROOM ${i + 1} · ${place.count}`, x + w / 2 - (cleared ? 6 : 0), y + 20, T.chip, current ? C.cream : C.ink);
    if (cleared) tick(ctx, x + w - 13, y + h / 2, C.mark, 2.5);
    x += w + gap;
  }
  const instructions = run.muted ? T.instructionsLine.replace('M MUTE', 'M UNMUTE') : T.instructionsLine;
  const [left, baseline] = L.instructions;
  const available = center - (PLACES.length * w + (PLACES.length - 1) * gap) / 2 - left - 12;
  const instructionStyle = trackedWidth(ctx, instructions, T.instructions) > available ? [15, 400] : T.instructions;
  tracked(ctx, instructions, left, baseline, instructionStyle, C.dim);
  right(ctx, `SCORE ${run.score}`, L.scoreY, T.score);
  right(ctx, `MISSES ${run.misses}`, L.missesY, T.misses, C.dim);
}

export function frame(ctx, run) {
  box(ctx, 0, 0, L.width, L.height, C.paper);
  masthead(ctx, run);
  for (const [i, x] of L.plates.entries()) {
    box(ctx, x, L.plateY, L.plate, L.plate, C.rim);
    ctx.drawImage(run.plate.plates[i], x + L.rim, L.plateY + L.rim);
  }
  result(ctx, run);
  const rects = rings(run.found);
  for (let i = 0; i < L.plates.length; i++) marks(ctx, run, rects, i);
  footer(ctx, run);
}
