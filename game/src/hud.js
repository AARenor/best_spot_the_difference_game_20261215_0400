// The chrome around the prints: the board, the two cream frames, the changes-left card, the
// nameplate with its ladder of passes, the draining clock, the chip row, one line of feedback and
// the hint card. It reads the run and never changes it.

import { INK, UI, wash, mix } from './palette.js';
import { roundRect, tracked, trackedWidth, TYPE } from './lettering.js';
import {
  BOARD, CHIPS, CLOCK, COUNTER, HINT, PANEL, PANELS, PLATE, STATUS,
} from './layout.js';
import {
  RULES, keyOf, passOf, remaining, totalChanges, totalFound,
} from './session.js';

const TAU = Math.PI * 2;
const CREAM = '#fff4dc';
const DARK = '#10202a';

/** A rounded card with a hairline rule, the shape every piece of chrome sits in. */
function card(ctx, rect, fill = UI.card) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = wash(UI.rule, 0.9);
  ctx.stroke();
}

/** Shorten `text` until it fits `max` pixels at this size and spacing. */
function fit(ctx, text, max, size, weight, spacing) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${TYPE.sans}`;
  if (trackedWidth(ctx, text, spacing) <= max) {
    ctx.restore();
    return text;
  }
  let cut = text;
  while (cut.length > 1 && trackedWidth(ctx, `${cut}…`, spacing) > max) cut = cut.slice(0, -1);
  ctx.restore();
  return `${cut.trimEnd()}…`;
}

/** Everything outside the prints: the board, the frames, the four cards, the chips and the clock. */
export function drawHud(ctx, run, view, seconds) {
  ctx.save();
  ctx.fillStyle = UI.board;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  const halo = ctx.createRadialGradient(BOARD.w / 2, BOARD.h * 0.42, 60, BOARD.w / 2, BOARD.h * 0.42, 800);
  halo.addColorStop(0, wash('#7c93ad', 0.18));
  halo.addColorStop(1, wash('#0b141d', 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  ctx.restore();

  for (const panel of PANELS) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, panel.x - 11, panel.y - 11, PANEL.w + 22, PANEL.h + 22, 10);
    ctx.fillStyle = '#f6ead2';
    ctx.fill();
    ctx.restore();
    roundRect(ctx, panel.x - 11, panel.y - 11, PANEL.w + 22, PANEL.h + 22, 10);
    ctx.lineWidth = 2;
    ctx.strokeStyle = wash(INK, 0.55);
    ctx.stroke();
    roundRect(ctx, panel.x - 2.5, panel.y - 2.5, PANEL.w + 5, PANEL.h + 5, 3);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(INK, 0.35);
    ctx.stroke();
  }

  const pass = passOf(run);
  const left = remaining(run);

  // Changes left, and how much of the whole stall is done.
  card(ctx, COUNTER);
  const number = String(Math.max(0, left));
  const numberWidth = tracked(ctx, number, COUNTER.x + 18, COUNTER.y + 40, {
    size: 56, weight: 800, spacing: 0, colour: left === 0 ? UI.green : UI.coral, align: 'left',
  });
  const column = COUNTER.x + 20 + numberWidth + 14;
  tracked(ctx, 'CHANGES LEFT', column, COUNTER.y + 23, {
    size: 11, weight: 700, spacing: 1.8, colour: UI.soft,
  });
  tracked(ctx, `${totalFound(run)} OF ${totalChanges(run)} FOUND`, column, COUNTER.y + 42, {
    size: 12, weight: 700, spacing: 1.1, colour: CREAM,
  });
  tracked(ctx, 'ON THIS PASS', column, COUNTER.y + 59, {
    size: 9, weight: 700, spacing: 1.6, colour: UI.dim,
  });

  // The nameplate: the hour's title, its kicker and the ladder of passes under it.
  card(ctx, PLATE);
  tracked(ctx, pass.title, PLATE.x + 18, PLATE.y + 28, {
    size: 30, weight: 700, spacing: 1.1, colour: CREAM,
  });
  tracked(ctx, pass.kicker, PLATE.x + 19, PLATE.y + 50, {
    size: 10, weight: 700, spacing: 2.2, colour: UI.gold,
  });
  const steps = run.passes.length;
  const stepW = Math.min(150, (PLATE.w - 36 - (steps - 1) * 8) / steps);
  for (let i = 0; i < steps; i += 1) {
    const sx = PLATE.x + 18 + i * (stepW + 8);
    const sy = PLATE.y + 60;
    const cleared = run.won || i < run.index;
    const current = !run.won && i === run.index;
    roundRect(ctx, sx, sy, stepW, 16, 4);
    ctx.fillStyle = cleared ? UI.green : current ? UI.gold : wash(UI.rule, 0.55);
    ctx.fill();
    if (!cleared && !current) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = wash(UI.soft, 0.5);
      ctx.stroke();
    }
    tracked(ctx, `${i + 1} · ${run.passes[i].changes.length}`, sx + 8, sy + 8.5, {
      size: 9, weight: 800, spacing: 1.1, colour: cleared || current ? DARK : UI.soft,
    });
  }

  // The clock: a ring draining with the pass, the seconds inside it.
  card(ctx, CLOCK);
  const cx = CLOCK.x + 44;
  const cy = CLOCK.y + CLOCK.h / 2;
  const radius = 27;
  const fraction = Math.max(0, Math.min(1, run.timeLeft / RULES.secondsPerPass));
  const urgent = view.phase === 'play' && run.timeLeft <= 12;
  const pulse = urgent ? 0.55 + 0.45 * Math.abs(Math.sin(seconds * 5.4)) : 1;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.lineWidth = 5;
  ctx.strokeStyle = wash(UI.rule, 0.85);
  ctx.stroke();
  if (fraction > 0.001) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + TAU * fraction);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = urgent ? wash(UI.coral, pulse) : UI.gold;
    ctx.stroke();
  }
  tracked(ctx, String(Math.max(0, Math.ceil(run.timeLeft))), cx, cy + 1, {
    size: 25, weight: 800, spacing: 0, colour: urgent ? UI.coral : CREAM, align: 'center',
  });
  tracked(ctx, '+5s a find · -4s a miss', CLOCK.x + 84, CLOCK.y + 24, {
    size: 10, weight: 700, spacing: 1.2, colour: UI.soft,
  });
  tracked(ctx, `${run.hintsLeft} HINT${run.hintsLeft === 1 ? '' : 'S'} LEFT`, CLOCK.x + 84, CLOCK.y + 43, {
    size: 11, weight: 800, spacing: 1.4, colour: run.hintsLeft ? UI.gold : UI.dim,
  });
  tracked(ctx, 'THE CLOCK RUNS THE PASS', CLOCK.x + 84, CLOCK.y + 60, {
    size: 9, weight: 700, spacing: 1.4, colour: UI.dim,
  });

  // The chip row: one chip a change on this pass, or the banner when no pass is being played.
  if (view.phase === 'start' || view.phase === 'won' || view.phase === 'lost') {
    const message = view.phase === 'start'
      ? 'CLICK EITHER PRINT TO BEGIN · SPACE STARTS TOO'
      : view.phase === 'won'
        ? `ALL ${totalChanges(run)} DIFFERENCES FOUND · R PLAYS IT AGAIN`
        : `THE CLOCK RAN OUT · ${totalFound(run)} OF ${totalChanges(run)} FOUND · R TO TRY AGAIN`;
    roundRect(ctx, CHIPS.x, CHIPS.y + 3, CHIPS.w, CHIPS.h - 6, 8);
    ctx.fillStyle = UI.gold;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(INK, 0.5);
    ctx.stroke();
    tracked(ctx, message, CHIPS.x + CHIPS.w / 2, CHIPS.y + CHIPS.h / 2, {
      size: 12, weight: 800, spacing: 2.2, colour: '#20180c', align: 'center',
    });
  } else {
    const count = pass.changes.length;
    const gap = 8;
    const chipW = count ? Math.min(120, (CHIPS.w - (count - 1) * gap) / count) : 0;
    const chipH = 30;
    for (let i = 0; i < count; i += 1) {
      const change = pass.changes[i];
      const foundIt = run.found.has(keyOf(run, change));
      const x = CHIPS.x + i * (chipW + gap);
      const y = CHIPS.y + (CHIPS.h - chipH) / 2;
      roundRect(ctx, x, y, chipW, chipH, 8);
      ctx.fillStyle = foundIt ? UI.coral : wash(UI.card, 0.95);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = foundIt ? wash('#ffffff', 0.35) : wash(UI.rule, 0.9);
      ctx.stroke();
      if (foundIt) {
        tracked(ctx, String(change.number), x + chipW / 2, y + chipH / 2 + 0.5, {
          size: 13, weight: 800, spacing: 1.2, colour: '#fff7e6', align: 'center',
        });
      } else {
        ctx.fillStyle = wash(UI.soft, 0.35);
        ctx.fillRect(x + 12, y + chipH / 2 - 1, Math.max(6, chipW - 24), 2);
        tracked(ctx, String(change.number), x + chipW - 11, y + chipH / 2 + 0.5, {
          size: 9, weight: 700, spacing: 0, colour: UI.dim, align: 'right',
        });
      }
    }
  }

  // One line of feedback under the chips.
  let line;
  if (view.phase === 'won') {
    line = `EVERY DIFFERENCE FOUND IN ALL THREE PASSES · BEST STREAK ${run.bestStreak}`;
  } else if (view.phase === 'lost') {
    line = `THE CLOCK RAN OUT ON ${pass.title.toUpperCase()} · PRESS R TO TRY AGAIN`;
  } else if (run.lastFind && run.lastFindAt >= run.lastMissAt) {
    line = `${run.lastFind.label} · STREAK ${run.streak}`;
  } else if (run.misses > 0) {
    line = `MISSES ${run.misses} · NOTHING WAS THERE · THE CLOCK IS RUNNING`;
  } else {
    line = 'CLICK A DIFFERENCE ON EITHER PRINT · ARROWS WALK THE PROBE';
  }
  tracked(ctx, fit(ctx, line, STATUS.w, 11, 700, 0.9), STATUS.x + 2, STATUS.y + STATUS.h / 2, {
    size: 11, weight: 700, spacing: 0.9, colour: view.phase === 'lost' ? UI.coral : UI.soft,
  });

  // The hint card, and the keys under it.
  card(ctx, HINT, view.hoverHint ? mix(UI.card, UI.gold, 0.16) : UI.card);
  tracked(ctx, `HINT [H] ${run.hintsLeft}`, HINT.x + 16, HINT.y + 22, {
    size: 14, weight: 800, spacing: 1.6, colour: run.hintsLeft ? UI.gold : UI.dim,
  });
  tracked(ctx, `rings the next change · costs ${RULES.hintCost}s`, HINT.x + 16, HINT.y + 41, {
    size: 10, weight: 600, spacing: 0.8, colour: UI.soft,
  });
  tracked(ctx, 'ARROWS MOVE · SPACE SEARCHES', HINT.x + 16, HINT.y + 59, {
    size: 9, weight: 700, spacing: 1.2, colour: UI.dim,
  });
  tracked(ctx, `R RESTARTS · M ${view.muted ? 'UNMUTES' : 'MUTES'}`, HINT.x + 16, HINT.y + 74, {
    size: 9, weight: 700, spacing: 1.2, colour: UI.dim,
  });
}

/** The gold seal laid over both prints when a pass has just been cleared. */
export function drawPassClear(ctx, run) {
  const pass = passOf(run);
  const cx = BOARD.w / 2;
  const cy = 396;
  const radius = 86;
  ctx.save();
  const scrim = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 3.6);
  scrim.addColorStop(0, wash(UI.gold, 0.18));
  scrim.addColorStop(1, wash('#0b141d', 0));
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, BOARD.w, BOARD.h);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fillStyle = wash('#221a10', 0.92);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = UI.gold;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 9, 0, TAU);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = wash(UI.gold, 0.7);
  ctx.stroke();
  tracked(ctx, 'PASS CLEARED', cx, cy - 12, {
    size: 19, weight: 800, spacing: 2.6, colour: UI.gold, align: 'center',
  });
  tracked(ctx, `${run.index + 1} OF ${run.passes.length}`, cx, cy + 10, {
    size: 11, weight: 700, spacing: 1.8, colour: CREAM, align: 'center',
  });
  tracked(ctx, fit(ctx, pass.title.toUpperCase(), radius * 1.7, 9, 700, 1.4), cx, cy + 32, {
    size: 9, weight: 700, spacing: 1.4, colour: UI.soft, align: 'center',
  });
  ctx.restore();
}

/** Whether a board point is on the hint card. */
export function hitHint(x, y) {
  return x >= HINT.x - 4 && x <= HINT.x + HINT.w + 4 && y >= HINT.y - 4 && y <= HINT.y + HINT.h + 4;
}
