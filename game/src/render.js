// The frame: bar, the two mounted prints, the marks on them, the ledger and the cards.
import { UI } from './palette.js';
import { BAR, CAPTION, HELP, LEDGER, MOUNT, PRINTS, RULES } from './layout.js';
import { PLATES } from './plates/index.js';
import { SERIF, SANS, alpha, disc, fill, label, line, poly, rect, ring, rounded, toward } from './pen.js';

const PLATE_WORDS = ['', 'one', 'two', 'three'];

function fmtClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const BAR_KEY = { right: 1116 };

const centre = (box) => [box[0] + box[2] / 2, box[1] + box[3] / 2];
void BAR_KEY;

function drawBar(ctx, s, rec) {
  const p = s.plate.palette;
  fill(ctx, 0, 0, 1200, BAR.h, UI.bar);
  fill(ctx, 0, BAR.h - BAR.ruleH, 1200, BAR.ruleH, UI.barRule);

  label(ctx, rec, 'PAPER MOON CINEMA', BAR.eyebrow.x, BAR.eyebrow.y, { size: 13, ls: 4.5, weight: 'bold', color: toward(p.accent, UI.plateName, 0.52) });
  label(ctx, rec, s.plate.name, BAR.name.x, BAR.name.y, { size: 27, weight: 'bold', font: SERIF, color: UI.plateName });

  // one tab per plate: the one at hand in the accent, cleared ones green
  for (let i = 0; i < PLATES.length; i += 1) {
    const x = BAR.tabs.x + i * (BAR.tabs.w + BAR.tabs.gap);
    const cleared = i < s.index || s.foundByPlate[i].length === PLATES[i].diffs.length;
    const col = i === s.index ? p.accent : cleared ? UI.green : UI.rule;
    fill(ctx, x, BAR.tabs.y, BAR.tabs.w, BAR.tabs.h, col);
  }
  label(ctx, rec, `PLATE ${s.index + 1} OF ${PLATES.length}`, BAR.plateOf.x, BAR.plateOf.y, { size: 12, ls: 2, color: UI.barText });

  line(ctx, BAR.divider.x, BAR.divider.y0, BAR.divider.x, BAR.divider.y1, UI.rule, 1.4);

  const hidden = s.remaining();
  label(ctx, rec, 'STILL HIDDEN', BAR.hidden.x, BAR.hidden.labelY, { size: 12, ls: 3, color: UI.barText });
  const figW = label(ctx, rec, String(hidden), BAR.hidden.x, BAR.hidden.figureY, {
    size: BAR.hidden.figureSize, weight: 'bold', font: SERIF, color: hidden === 0 ? UI.green : UI.figure,
  });
  label(ctx, rec, `of ${s.plate.diffs.length}`, BAR.hidden.x + figW + 10, BAR.hidden.ofY, { size: BAR.hidden.ofSize, color: UI.barText });

  // the hunt's ticks: every change in the run, in plate order, each in its own plate's ink
  let t = 0;
  for (let i = 0; i < PLATES.length; i += 1) {
    for (const d of PLATES[i].diffs) {
      const x = BAR.ticks.x + t * (BAR.ticks.size + BAR.ticks.gap);
      const found = s.foundByPlate[i].includes(d.id);
      fill(ctx, x, BAR.ticks.y, BAR.ticks.size, BAR.ticks.size, found ? p.accent : UI.tickDark);
      if (!found && i === s.index) rect(ctx, x + 0.5, BAR.ticks.y + 0.5, BAR.ticks.size - 1, BAR.ticks.size - 1, null, alpha(p.accent, 0.6), 1);
      t += 1;
    }
  }

  label(ctx, rec, 'HINTS', BAR.hints.x, BAR.hints.labelY, { size: 12, ls: 2, color: UI.barText });
  for (let i = 0; i < RULES.hints; i += 1) {
    disc(ctx, BAR.hints.first + i * BAR.hints.step, BAR.hints.dotY, BAR.hints.r, i < s.hintsLeft ? p.accent : UI.hintDark);
  }
  label(ctx, rec, `MISSES ${s.misses}`, BAR.misses.x, BAR.misses.y, { size: 12, ls: 2, color: s.misses ? UI.warn : UI.barText });

  label(ctx, rec, 'SCORE', BAR.score.x, BAR.score.labelY, { size: 12, ls: 3, color: UI.barText });
  label(ctx, rec, String(s.score), BAR.score.x, BAR.score.valueY, { size: BAR.score.size, weight: 'bold', font: SERIF, color: UI.figure });
  drawClock(ctx, s, rec, p);
}

function drawClock(ctx, s, rec, p) {
  const { x: cx, y: cy, r } = BAR.clock;
  const left = s.secondsLeft();
  const share = Math.max(0, Math.min(1, s.clockMs / (RULES.clock * 1000)));
  const low = share < 0.25;
  disk: {
    disc(ctx, cx, cy, r, alpha(UI.rule, 0.45));
    ring(ctx, cx, cy, r, UI.rule, 4);
    if (share > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share);
      ctx.strokeStyle = low ? UI.warn : p.accent;
      ctx.lineWidth = 4;
      ctx.lineCap = 'butt';
      ctx.stroke();
    }
  }
  label(ctx, rec, fmtClock(left), cx, cy + 8, {
    size: BAR.clock.timeSize, weight: 'bold', font: SERIF, color: low ? UI.warn : UI.plateName, align: 'center',
  });
}

function drawMount(ctx, print) {
  const x = print.x - MOUNT.dark - MOUNT.light;
  const y = print.y - MOUNT.dark - MOUNT.light;
  const w = print.w + (MOUNT.dark + MOUNT.light) * 2;
  const h = print.h + (MOUNT.dark + MOUNT.light) * 2;
  fill(ctx, x, y, w, h, UI.mount);
  fill(ctx, x + MOUNT.dark, y + MOUNT.dark, w - MOUNT.dark * 2, h - MOUNT.dark * 2, UI.mountInner);
}

/** Runs a mark's drawing clipped to one print, so nothing painted on a print leaves it. */
function onPrint(ctx, print, draw) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(print.x, print.y, print.w, print.h);
  ctx.clip();
  draw(print.x, print.y);
  ctx.restore();
}

function drawPrints(ctx, s, view) {
  const plate = s.plate;
  for (const print of PRINTS) {
    drawMount(ctx, print);
    onPrint(ctx, print, () => {
      ctx.translate(print.x, print.y);
      plate.draw(ctx, (id) => print === PRINTS[1] && typeof id === 'string', view.seed);
    });
    label(ctx, view.rec, print.caption, print.x, CAPTION.y, { size: CAPTION.size, ls: CAPTION.ls, color: s.plate.palette.accentSoft });
    label(ctx, view.rec, print.aside, print.x + print.w, CAPTION.y, { size: 12, font: SERIF, color: UI.ledgerBody, align: 'right' });
  }
}

function drawFound(ctx, s, view) {
  const found = s.foundHere();
  const p = s.plate.palette;
  for (let i = 0; i < found.length; i += 1) {
    const d = s.plate.diffs.find((x) => x.id === found[i]);
    const [bx, by, bw, bh] = d.box;
    const r = Math.max(26, Math.max(bw, bh) / 2 + 9);
    for (const print of PRINTS) {
      onPrint(ctx, print, (px, py) => {
        const cx = px + bx + bw / 2;
        const cy = py + by + bh / 2;
        ring(ctx, cx, cy, r, UI.mount, 7);
        ring(ctx, cx, cy, r, p.accent, 3.2);
        ring(ctx, cx, cy, r + 3.2, UI.hairline, 1);
        const nx = cx - r * 0.72;
        const ny = cy - r * 0.72;
        disc(ctx, nx, ny, 6, p.accent, UI.hairline, 1.4);
        label(ctx, null, String(i + 1), nx, ny + 3.2, { size: 9, weight: 'bold', color: UI.hairline, align: 'center' });
      });
    }
  }
}

function drawHint(ctx, s, view) {
  const d = s.hintDiff();
  if (!d) return;
  const p = s.plate.palette;
  const [bx, by, bw, bh] = d.box;
  const r = Math.max(32, Math.max(bw, bh) / 2 + 16);
  const pulse = 0.78 + 0.22 * Math.sin((view.rec ? 0 : view.now) / 260);
  const grow = 2.2 * (0.5 + 0.5 * Math.sin((view.rec ? 0 : view.now) / 260));
  for (const print of PRINTS) {
    onPrint(ctx, print, (px, py) => {
      ctx.save();
      ctx.setLineDash([8, 7]);
      ctx.globalAlpha = pulse;
      ring(ctx, px + bx + bw / 2, py + by + bh / 2, r + grow, p.accent, 3);
      ctx.restore();
      if (print === PRINTS[1]) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        fill(ctx, px + bx, py + by, bw, bh, p.accent);
        ctx.restore();
      }
    });
  }
}

function drawMisses(ctx, s, view) {
  if (view.rec) return;
  const p = s.plate.palette;
  for (const m of s.missMarks) {
    const age = (view.now - m.at) / 1000;
    if (age > 0.7 || age < 0) continue;
    const print = PRINTS[m.print] ?? PRINTS[0];
    const x = print.x + m.x;
    const y = print.y + m.y;
    const k = 1 - age / 0.7;
    ctx.save();
    ctx.globalAlpha = 0.4 + 0.6 * k;
    line(ctx, x - 7, y - 7, x + 7, y + 7, UI.warn, 2.4);
    line(ctx, x + 7, y - 7, x - 7, y + 7, UI.warn, 2.4);
    ring(ctx, x, y, 13 + (1 - k) * 10, alpha(UI.warn, 0.8), 2);
    ctx.restore();
  }
  void p;
}

function drawFlashes(ctx, s, view) {
  if (view.rec) return;
  const p = s.plate.palette;
  for (const f of s.flash) {
    const age = (view.now - f.at) / 1000;
    if (age > 0.55) continue;
    const d = s.plate.diffs.find((x) => x.id === f.id);
    if (!d) continue;
    const [bx, by, bw, bh] = d.box;
    const base = Math.max(26, Math.max(bw, bh) / 2 + 9);
    const r = base + (age / 0.55) * 30;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.55;
    for (const print of PRINTS) {
      onPrint(ctx, print, (px, py) => ring(ctx, px + bx + bw / 2, py + by + bh / 2, r, p.accent, 3));
    }
    ctx.restore();
  }
}

function drawCursor(ctx, view, accent) {
  if (!view.keyCursor) return;
  const { x, y } = view.cursor;
  ctx.save();
  ctx.globalAlpha = 0.9;
  line(ctx, x - 9, y, x - 3, y, accent, 1.6);
  line(ctx, x + 3, y, x + 9, y, accent, 1.6);
  line(ctx, x, y - 9, x, y - 3, accent, 1.6);
  line(ctx, x, y + 3, x, y + 9, accent, 1.6);
  ring(ctx, x, y, 13, alpha(UI.hairline, 0.5), 1);
  ctx.restore();
}

function drawLens(ctx, view) {
  if (!view.lens.on) return;
  const { x, y } = view.lens;
  const r = 42;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(ctx.canvas, x - r / 2, y - r / 2, r, r, x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ring(ctx, x, y, r, '#171310', 6);
  ring(ctx, x, y, r, view.accent, 2.4);
  ring(ctx, x, y, r - 3, alpha(UI.hairline, 0.4), 1);
}

function drawChip(ctx, rec, diff, i, x, y, w, h, found, accent) {
  rounded(ctx, x, y, w, h, 4, found ? alpha(accent, 0.2) : UI.chipDark, found ? accent : alpha(UI.rule, 0.9), found ? 1.6 : 1);
  disc(ctx, x + 14, y + h / 2, 7.5, found ? accent : UI.tickDark, found ? null : alpha(UI.rule, 0.9), 1);
  label(ctx, rec, String(i + 1), x + 14, y + h / 2 + 3.2, { size: 10, weight: 'bold', color: found ? UI.hairline : UI.chipText, align: 'center' });
  label(ctx, rec, diff.label, x + 28, y + 17, { size: 13, font: SERIF, color: found ? UI.chipTextOn : UI.chipText });
  if (found) {
    const tx = x + w - 16;
    const ty = y + h / 2;
    poly(ctx, [tx - 5, ty, tx - 1.5, ty + 4, tx + 5, ty - 4.5], null, UI.green, 2);
  }
  rec?.push({ text: 'chip:' + diff.label, box: { x, y, w, h, inner: { x: LEDGER.x, y: LEDGER.y, w: LEDGER.w, h: LEDGER.h } } });
}

function drawLedger(ctx, s, rec) {
  fill(ctx, LEDGER.x, LEDGER.y, LEDGER.w, LEDGER.h, UI.ledgerFill);
  rect(ctx, LEDGER.x, LEDGER.y, LEDGER.w, LEDGER.h, null, UI.ledgerBorder, 1.5);

  label(ctx, rec, 'THE LEDGER', LEDGER.head.x, LEDGER.head.y, { size: 12, ls: 3, weight: 'bold', color: UI.ledgerHead });
  const n = s.plate.diffs.length;
  const line1 = `${n} changes on this print \u00b7 ${s.remaining()} still hidden \u00b7 ${s.foundTotal} of ${s.total} found in the hunt`;
  label(ctx, rec, line1, LEDGER.line.x, LEDGER.line.y, { size: 12, font: SERIF, color: UI.ledgerBody });
  const hint = s.hintDiff();
  if (hint) {
    label(ctx, rec, `HINT LIGHTS \u00b7 ${hint.label}`, LEDGER.hint.x, LEDGER.hint.y, {
      size: 11, ls: 1, color: s.plate.palette.accent, align: 'right',
    });
  }

  const g = LEDGER.chips;
  s.plate.diffs.forEach((d, i) => {
    const col = i % g.cols;
    const row = Math.floor(i / g.cols);
    drawChip(ctx, rec, d, i, g.x + col * (g.w + g.colGap), g.y + row * (g.h + g.rowGap), g.w, g.h, s.isFound(d.id), s.plate.palette.accent);
  });
}

function drawCard(ctx, rec, lines, foot) {
  const w = 500;
  const h = 112 + lines.length * 32;
  const x = 600 - w / 2;
  const y = 262 - h / 2;
  ctx.save();
  ctx.globalAlpha = 0.35;
  fill(ctx, 0, 100, 1200, 496, '#0b0908');
  ctx.restore();
  rect(ctx, x, y, w, h, UI.card, UI.cardInk, 3);
  rect(ctx, x + 8, y + 8, w - 16, h - 16, null, UI.cardRule, 1.2);
  let cy = y + 46;
  lines.forEach((l, i) => {
    label(ctx, rec, l.text, x + w / 2, cy, {
      size: l.size, weight: l.bold ? 'bold' : undefined, font: i === 0 ? SERIF : SANS, ls: l.ls ?? 0,
      color: l.color ?? UI.cardInk, align: 'center',
    });
    cy += l.gap ?? l.size + 20;
  });
  label(ctx, rec, foot, x + w / 2, y + h - 20, { size: 12, ls: 1, color: UI.cardSoft, align: 'center' });
}

function drawCards(ctx, s, rec) {
  if (s.scene === 'interlude') {
    drawCard(ctx, rec, [
      { text: `PLATE ${s.index + 1} CLEARED`, size: 22, bold: true, gap: 40 },
      { text: `+250 \u00b7 +15s \u00b7 ${fmtClock(s.secondsLeft())} on the clock`, size: 15, gap: 34 },
      { text: `${s.foundTotal} of ${s.total} found \u00b7 score ${s.score}`, size: 15 },
    ], 'press Space for the next print');
  } else if (s.scene === 'won') {
    drawCard(ctx, rec, [
      { text: 'THE HOUSE IS CLEARED', size: 22, bold: true, gap: 40 },
      { text: `total ${s.foundTotal} of ${s.total} \u00b7 misses ${s.misses} \u00b7 clock left ${fmtClock(s.secondsLeft())}`, size: 15, gap: 34 },
      { text: `SCORE ${s.score}`, size: 30, bold: true, color: UI.cardRule },
    ], 'press R to run the house again');
  } else if (s.scene === 'timeup') {
    drawCard(ctx, rec, [
      { text: 'THE HOUSE WENT DARK', size: 22, bold: true, gap: 40 },
      { text: `${s.foundTotal} of ${s.total} found \u00b7 misses ${s.misses}`, size: 15, gap: 34 },
      { text: `SCORE ${s.score}`, size: 30, bold: true, color: UI.cardRule },
    ], 'press R to run the house again');
  }
}

/** Draws the whole frame. `view.rec` collects every text item instead of animating. */
export function drawFrame(ctx, s, view) {
  fill(ctx, 0, 0, 1200, 760, UI.page);
  drawBar(ctx, s, view.rec);
  drawPrints(ctx, s, view);
  drawHint(ctx, s, view);
  drawFound(ctx, s, view);
  drawFlashes(ctx, s, view);
  drawMisses(ctx, s, view);
  drawCursor(ctx, view, s.plate.palette.accent);
  drawLens(ctx, { ...view, accent: s.plate.palette.accent });
  drawLedger(ctx, s, view.rec);
  label(ctx, view.rec, HELP.text, HELP.x, HELP.y, { size: HELP.size, font: SERIF, color: UI.dim });
  drawCards(ctx, s, view.rec);
}

/** One plain sentence about what is on screen. */
export function statusLine(s) {
  const plate = s.plate.name;
  const which = PLATE_WORDS[s.index + 1] ?? String(s.index + 1);
  const clock = fmtClock(s.secondsLeft());
  if (s.scene === 'won') return `The house is cleared: ${s.foundTotal} of ${s.total} changes found, ${s.misses} misses, score ${s.score}.`;
  if (s.scene === 'timeup') return `Time is up on ${plate} with ${s.foundTotal} of ${s.total} found and score ${s.score}.`;
  if (s.scene === 'interlude') return `Plate ${which}, ${plate}, is cleared; press Space for the next print, ${clock} on the clock.`;
  return `Plate ${which}, ${plate}: ${s.remaining()} of ${s.plate.diffs.length} changes still hidden, ${s.foundTotal} of ${s.total} found, score ${s.score}, ${clock} left.`;
}
