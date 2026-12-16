// The board: builds the three passes, measures every change off the two prints, paints them once
// into cached canvases, and runs the clock, the input and the frame loop around them. Every draw
// step is guarded, so a mistake in one painter leaves the rest of the board alive instead of
// blanking the page.

import { BOARD, PANEL, PANELS, CHIPS, printAt } from './layout.js';
import { PASSES, build } from './market.js';
import { paintPlan } from './figures.js';
import { makeRandom, jitter } from './rng.js';
import { measureChanges, changeAt } from './compare.js';
import * as session from './session.js';
import {
  newRun, passOf, keyOf, recordFind, recordMiss, spendHint, tick, settlePass,
} from './session.js';
import { drawHud, drawPassClear, hitHint } from './hud.js';
import {
  drawRing, drawPop, drawHint, drawMiss, drawCrosshair, drawLens, drawProbe, drawTag,
} from './marks.js';
import { poseShot } from './shots.js';
import * as audio from './audio.js';

const params = new URLSearchParams(window.location.search);

/** A numeric query parameter, or `fallback` when it is missing or not a number. */
function numberParam(name, fallback) {
  const raw = params.get(name);
  if (raw === null || raw.trim() === '') return fallback;
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : fallback;
}

const shot = params.get('shot');
const seed = Math.round(numberParam('seed', 1));
const passIndex = Math.max(0, Math.min(PASSES.length - 1, Math.round(numberParam('pass', 1)) - 1));
const foundParam = (() => {
  const raw = params.get('found');
  if (!raw) return null;
  const pieces = raw.split(',').map((piece) => Number.parseFloat(piece)).filter((value) => Number.isFinite(value));
  if (!pieces.length) return null;
  return raw.includes(',') ? pieces : pieces[0];
})();
const hintParam = params.get('hint') === '1';
const secondsParam = params.has('seconds') ? numberParam('seconds', 42) : null;
const lensOn = params.get('lens') !== 'off';
const lensZoom = Math.max(1.2, Math.min(4, numberParam('zoom', 2.2)));
const lensPrint = Math.max(0, Math.min(1, Math.round(numberParam('lensprint', 0))));
// A staged still shows the lens only when the URL says where to put it; a played board shows it
// under the pointer.
const lensAtStart = Boolean(shot) && (params.has('lensx') || params.has('lensy'));

const board = document.getElementById('board');
board.width = BOARD.w;
board.height = BOARD.h;
const status = document.getElementById('status');

/**
 * Measure one pass: jitter its plan with its own seed, then diff every change off the two prints.
 * A change that paints nothing is dropped with a logged error rather than taking the whole page
 * down, so one bad item in the art cannot blank the board.
 */
function measurePass(index) {
  const built = build(index);
  const plan = jitter(built.plan, makeRandom(seed + index * 7919));
  const cover = { plan, title: built.title, kicker: built.kicker };
  try {
    return measureChanges({ ...cover, changes: built.changes });
  } catch (error) {
    console.error(`Spice Row: measuring ${built.title} failed, measuring its changes one by one`, error);
    const kept = [];
    for (const change of built.changes) {
      try {
        kept.push(measureChanges({ ...cover, changes: [change] }).changes[0]);
      } catch (alone) {
        console.error(`Spice Row: dropping change ${change.id}`, alone);
      }
    }
    return { ...cover, changes: kept.map((change, at) => ({ ...change, number: at + 1 })) };
  }
}

// The three passes, each jittered by its own seed and measured against its own base plan.
const passes = PASSES.map((_, index) => measurePass(index));

// The right-hand print's plan: the base plan with every one of the pass's changes applied.
const patchedPlan = new WeakMap();
function rightPlanOf(measured) {
  let plan = patchedPlan.get(measured);
  if (!plan) {
    plan = JSON.parse(JSON.stringify(measured.plan));
    for (const change of measured.changes) change.patch(plan);
    patchedPlan.set(measured, plan);
  }
  return plan;
}

// Each print painted once per pass and kept, so a frame is two blits rather than two repaints. Each
// item is painted behind its own guard, so one broken painter costs its own shape and nothing after it.
const printCache = new Map();
function paintPrint(ctx, plan, label) {
  for (const item of plan) {
    try {
      paintPlan(ctx, [item]);
    } catch (error) {
      console.error(`Spice Row: ${label} could not paint ${item.id}`, error);
    }
  }
}
function printCanvas(index, print) {
  const key = `${index}:${print}`;
  let canvas = printCache.get(key);
  if (!canvas) {
    const measured = passes[index];
    const plan = print === 0 ? measured.plan : rightPlanOf(measured);
    canvas = document.createElement('canvas');
    canvas.width = PANEL.w;
    canvas.height = PANEL.h;
    paintPrint(canvas.getContext('2d'), plan, `${measured.title}, ${print === 0 ? 'left' : 'right'} print`);
    printCache.set(key, canvas);
  }
  return canvas;
}

let run = newRun(passes);

const view = {
  phase: 'start',
  t: 0,
  muted: audio.isMuted(),
  shot: shot || null,
  pointer: null,
  hoverHint: false,
  keyboard: false,
  probe: { print: 0, x: PANEL.w / 2, y: PANEL.h / 2 },
  lens: {
    on: lensOn,
    // The magnifier sits where the pointer is, and in a staged still at lensx/lensy.
    show: lensAtStart,
    print: lensPrint,
    x: numberParam('lensx', 302),
    y: numberParam('lensy', 298),
    zoom: lensZoom,
  },
  miss: null,
  clearAt: 0,
  foundTimes: new Map(),
};

if (params.get('sound') === 'off' && !audio.isMuted()) audio.toggle();
view.muted = audio.isMuted();

// A guard per drawing step: an error is reported once and then that step is skipped, so the rest
// of the board keeps painting.
const broken = new Set();
function guard(label, paint) {
  try {
    paint();
  } catch (error) {
    if (!broken.has(label)) {
      broken.add(label);
      console.error(`Spice Row: ${label} failed to draw`, error);
    }
  }
}

/** The board coordinates of a pointer or touch event. */
function boardPointOf(event) {
  const rect = board.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (BOARD.w / Math.max(1, rect.width)),
    y: (event.clientY - rect.top) * (BOARD.h / Math.max(1, rect.height)),
  };
}

/** The probe in board coordinates. */
function probeBoardPoint() {
  const panel = PANELS[view.probe.print] || PANELS[0];
  return { x: panel.x + view.probe.x, y: panel.y + view.probe.y };
}

/** Put the probe at a board point, clamping it into whichever print it lands nearest. */
function setProbe(bx, by) {
  const print = printAt(bx, by);
  const nearest = print >= 0 ? print : Math.abs(bx - (PANELS[0].x + PANEL.w / 2)) <= Math.abs(bx - (PANELS[1].x + PANEL.w / 2)) ? 0 : 1;
  const panel = PANELS[nearest];
  view.probe = {
    print: nearest,
    x: Math.max(34, Math.min(PANEL.w - 34, bx - panel.x)),
    y: Math.max(40, Math.min(PANEL.h - 40, by - panel.y)),
  };
}

/** The accessible line of text: what just happened, for a reader who cannot see the prints. */
function announce() {
  if (!status) return;
  const pass = passOf(run);
  const left = pass.changes.filter((change) => !run.found.has(keyOf(run, change))).length;
  let line;
  if (view.phase === 'start') line = `${pass.title}. ${pass.changes.length} differences. Click either print or press Space to begin.`;
  else if (view.phase === 'won') line = `Every difference found. ${session.totalFound(run)} of ${session.totalChanges(run)} across three passes.`;
  else if (view.phase === 'lost') line = `The clock ran out on ${pass.title}. ${session.totalFound(run)} of ${session.totalChanges(run)} found. Press R to try again.`;
  else line = `${pass.title}. ${left} differences left. ${Math.ceil(run.timeLeft)} seconds on the clock.`;
  status.textContent = line;
}

/** Begin the run from the start banner. */
function begin() {
  if (view.phase !== 'start') return;
  view.phase = 'play';
  run.startedAt = view.t;
  announce();
}

/** Start the whole thing again from the first pass. */
function restart() {
  run = newRun(passes);
  exposed.run = run;
  run.startedAt = view.t;
  view.phase = 'play';
  view.foundTimes = new Map();
  view.miss = null;
  view.lens.show = false;
  view.lens.print = lensPrint;
  view.lens.x = numberParam('lensx', 302);
  view.lens.y = numberParam('lensy', 298);
  view.keyboard = false;
  announce();
}

/** Search one print at a point in that print's own space: a new change is a find, anything else a miss. */
function searchAt(print, x, y) {
  if (view.phase === 'start') begin();
  if (view.phase !== 'play') return;
  const measured = passes[run.index];
  const hit = changeAt(measured.changes, x, y);
  if (hit) {
    if (run.found.has(keyOf(run, hit))) return; // already ringed: neither a find nor a costly miss
    const result = recordFind(run, hit, view.t);
    view.foundTimes.set(keyOf(run, hit), view.t);
    audio.playFind(run.streak);
    if (result.done) {
      view.phase = 'clear';
      view.clearAt = view.t;
      audio.playFieldEnd();
    }
    announce();
    return;
  }
  recordMiss(run, view.t);
  view.miss = { x, y, print, at: view.t };
  audio.playMiss();
  if (run.timeLeft <= 0) {
    run.lost = true;
    view.phase = 'lost';
    audio.playLost();
  }
  announce();
}

/** Spend a hint: it costs time and rings the next unfound change for a few seconds. */
function takeHint() {
  if (view.phase === 'start') begin();
  if (view.phase !== 'play') return;
  const change = spendHint(run, view.t);
  if (!change) return;
  audio.playHint();
  if (run.timeLeft <= 0) {
    run.lost = true;
    view.phase = 'lost';
    audio.playLost();
  }
  announce();
}

/** Whether a board point is on the banner that starts or restarts the run. */
function onBanner(x, y) {
  return x >= CHIPS.x && x <= CHIPS.x + CHIPS.w && y >= CHIPS.y && y <= CHIPS.y + CHIPS.h;
}

// The state the screenshot tool reads. The object is stable, so a reader can hold it across a
// restart while `run` is swapped underneath.
const exposed = { run, passes, session, patchedPlan, view };
window.__spice = exposed;

/** Paint one whole frame: chrome, the two prints, the lens, then every mark over them. */
function drawFrame(seconds) {
  const ctx = board.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;

  guard('hud', () => drawHud(ctx, run, view, seconds));

  guard('prints', () => {
    for (let print = 0; print < PANELS.length; print += 1) {
      ctx.drawImage(printCanvas(run.index, print), PANELS[print].x, PANELS[print].y);
    }
  });

  if (view.lens.on && view.lens.show) {
    guard('lens', () => drawLens(ctx, printCanvas(run.index, view.lens.print), view.lens.print, {
      x: view.lens.x, y: view.lens.y, zoom: view.lens.zoom, radius: 64,
    }));
  }

  const pass = passOf(run);
  guard('rings', () => {
    for (const change of pass.changes) {
      const key = keyOf(run, change);
      if (!run.found.has(key)) continue;
      const at = view.foundTimes.get(key);
      const age = at === undefined ? 9 : Math.max(0, seconds - at);
      for (let print = 0; print < PANELS.length; print += 1) drawRing(ctx, change, print, { age });
    }
  });

  guard('pop', () => {
    const age = run.lastFind ? seconds - run.lastFindAt : -1;
    if (!run.lastFind || age < 0 || age > 0.55) return;
    for (let print = 0; print < PANELS.length; print += 1) drawPop(ctx, run.lastFind, print, age);
  });

  if (run.hintAt && seconds < run.hintUntil) {
    guard('hint', () => {
      for (let print = 0; print < PANELS.length; print += 1) drawHint(ctx, run.hintAt, print, seconds);
    });
  }

  guard('tags', () => {
    for (let print = 0; print < PANELS.length; print += 1) {
      const panel = PANELS[print];
      ctx.save();
      ctx.translate(panel.x, panel.y);
      drawTag(ctx, PANEL.w / 2, 22, print === 0 ? 'THE STALL' : 'THE SAME STALL, ALTERED');
      ctx.restore();
    }
  });

  if (view.miss) {
    const age = seconds - view.miss.at;
    if (age >= 0 && age <= 0.42) guard('miss', () => drawMiss(ctx, view.miss, age));
  }

  if (view.phase === 'clear') guard('clear', () => drawPassClear(ctx, run));

  if (view.phase === 'start' || view.phase === 'play') {
    if (view.keyboard) {
      guard('probe', () => {
        const panel = PANELS[view.probe.print] || PANELS[0];
        ctx.save();
        ctx.translate(panel.x, panel.y);
        drawProbe(ctx, { x: view.probe.x, y: view.probe.y });
        ctx.restore();
      });
    } else if (view.pointer && view.pointer.print >= 0) {
      guard('crosshair', () => drawCrosshair(ctx, view.pointer, view.pointer.print));
    }
  }

  exposed.run = run;
  window.__frameReady = true;
}

// The pointer and keys: a staged still listens to nothing, a played board to both.
if (!shot) {
  // The pointer: a crosshair and the hovering hint card. The lens follows the pointer across a print.
  board.addEventListener('pointermove', (event) => {
    const point = boardPointOf(event);
    const print = printAt(point.x, point.y);
    view.pointer = { x: point.x, y: point.y, print };
    view.hoverHint = hitHint(point.x, point.y);
    if (print >= 0) {
      view.keyboard = false;
      if (view.lens.on) {
        view.lens.show = true;
        view.lens.print = print;
        view.lens.x = point.x - PANELS[print].x;
        view.lens.y = point.y - PANELS[print].y;
      }
    }
  });

  board.addEventListener('pointerleave', () => {
    view.pointer = null;
    view.hoverHint = false;
    view.lens.show = false;
  });

  board.addEventListener('pointerdown', (event) => {
    const point = boardPointOf(event);
    if (hitHint(point.x, point.y)) {
      takeHint();
      return;
    }
    const print = printAt(point.x, point.y);
    if (print >= 0) {
      if (view.phase === 'start') {
        // The first click anywhere on a print starts the run; the search starts with the next one.
        begin();
        return;
      }
      searchAt(print, point.x - PANELS[print].x, point.y - PANELS[print].y);
      return;
    }
    if (onBanner(point.x, point.y)) {
      if (view.phase === 'start') begin();
      else if (view.phase !== 'play') restart();
    }
  });
}

/** Keys: arrows walk the probe, Space searches, H hints, R restarts, M mutes. */
function onKey(event) {
  const { key } = event;
  const step = event.shiftKey ? 18 : 6;
  if (key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown') {
    event.preventDefault();
    const at = probeBoardPoint();
    const dx = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0;
    const dy = key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0;
    setProbe(at.x + dx, at.y + dy);
    view.keyboard = true;
    if (view.pointer) view.pointer.print = -1;
    return;
  }
  if (key === ' ' || key === 'Spacebar' || key === 'Enter') {
    event.preventDefault();
    if (view.phase === 'start') begin();
    else if (view.phase === 'play') searchAt(view.probe.print, view.probe.x, view.probe.y);
    else restart();
    return;
  }
  if (key === 'h' || key === 'H') {
    takeHint();
    return;
  }
  if (key === 'r' || key === 'R') {
    restart();
    return;
  }
  if (key === 'm' || key === 'M') {
    audio.toggle();
    view.muted = audio.isMuted();
  }
}

if (shot) {
  // A staged still: play the rules forward, draw exactly one frame, and leave the page quiet.
  poseShot(run, shot, {
    at: 2.5,
    pass: passIndex,
    found: foundParam,
    hint: hintParam,
    seconds: secondsParam,
  });
  view.t = 2.5;
  view.phase = shot === 'end' ? 'won' : shot === 'start' ? 'start' : 'play';
  if (shot === 'play') {
    // A still with the magnifier shows the crosshair it belongs to; without one, the probe.
    if (view.lens.on && view.lens.show) view.pointer = { x: view.lens.x, y: view.lens.y, print: view.lens.print };
    else view.keyboard = true;
  }
  announce();
  drawFrame(2.5);
} else {
  window.addEventListener('keydown', onKey);
  let lastFrame = 0;
  const loop = (now) => {
    const dt = lastFrame ? Math.min(0.08, Math.max(0, (now - lastFrame) / 1000)) : 0;
    lastFrame = now;
    view.t += dt;
    if (view.phase === 'play') {
      const before = Math.ceil(run.timeLeft);
      const state = tick(run, dt);
      const after = Math.ceil(run.timeLeft);
      if (run.timeLeft <= 9.5 && run.timeLeft > 0 && after !== before) audio.playTick(after);
      if (state === 'lost') {
        view.phase = 'lost';
        audio.playLost();
        announce();
      }
    } else if (view.phase === 'clear' && view.t - view.clearAt >= 1.7) {
      const outcome = settlePass(run, view.t);
      if (outcome === 'won') {
        view.phase = 'won';
        audio.playWin();
      } else {
        view.phase = 'play';
      }
      view.miss = null;
      announce();
    }
    drawFrame(view.t);
    window.requestAnimationFrame(loop);
  };
  announce();
  window.requestAnimationFrame(loop);
}
