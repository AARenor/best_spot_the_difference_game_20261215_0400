// The board: it builds the three passes, measures every change off the two prints, and runs the game.
// The left print is the stall as painted; the right print is the same plan with the pass's changes
// patched in. A click on either print is resolved by the measured rings, so a find is a hit on the
// change itself and nowhere else. The magnifier follows the pointer and shows the print under it at
// 2.3x, which is how a difference hidden inside a row of lookalikes is confirmed.
import { BOARD, PANEL, PANELS, CHIPS, STATUS, printAt, boardPoint } from './layout.js';
import { paintPlan } from './figures.js';
import { measureChanges, changeAt } from './compare.js';
import { makeRandom, jitter } from './rng.js';
import { drawHud, drawPassClear, hitHint } from './hud.js';
import { drawRing, drawPop, drawHint, drawMiss, drawCrosshair, drawProbe, drawTag, drawLens } from './marks.js';
import * as session from './session.js';
import * as sound from './audio.js';
import * as market from './market.js';
import { poseShot, idsToFound } from './shots.js';

const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);

const SHOTS = ['start', 'play', 'end'];
const requestedShot = params.get('shot');
const shot = SHOTS.includes(requestedShot) ? requestedShot : null;
const POP_TIME = 0.55;
const MISS_TIME = 0.42;
const PASS_CLEAR_TIME = 1.7;

function integerParam(name, fallback) {
  const raw = params.get(name);
  const value = raw && raw.trim() ? Number(raw) : NaN;
  return Number.isSafeInteger(value) ? value : fallback;
}

/** A comma list of change numbers, as ?found=1,3,6 asks for; null when the parameter is absent. */
function numberList(name) {
  const raw = params.get(name);
  if (!raw || !raw.trim()) return null;
  const numbers = raw.split(',').map((part) => Number(part.trim())).filter((n) => Number.isSafeInteger(n) && n > 0);
  return numbers.length ? numbers : null;
}

const seed = integerParam('seed', 1);
if (params.get('sound') === 'off' && !sound.isMuted()) sound.toggle();

/** The three passes, each with every change measured off its own two prints. */
const passes = market.PASSES.map((light, index) => {
  const built = market.build(index);
  const random = makeRandom(seed + index * 7919);
  const plan = jitter(built.plan, random, 2);
  return measureChanges({
    plan, changes: built.changes, title: built.title, kicker: built.kicker,
  });
});

const patchedPlans = new WeakMap();
const printImages = new WeakMap();
const drawErrors = new WeakSet();

/** The right-hand print's plan: the left print's plan with this pass's changes applied. */
function patchedPlan(pass) {
  let plan = patchedPlans.get(pass);
  if (!plan) {
    plan = structuredClone(pass.plan);
    for (const change of pass.changes) change.patch(plan);
    patchedPlans.set(pass, plan);
  }
  return plan;
}

/** One print painted to an offscreen canvas, so the board blits it and the lens can magnify it. */
function printImage(plan) {
  let image = printImages.get(plan);
  if (!image) {
    image = document.createElement('canvas');
    image.width = PANEL.w;
    image.height = PANEL.h;
    paintPlan(image.getContext('2d'), plan);
    printImages.set(plan, image);
  }
  return image;
}

let run = session.newRun(passes);
let clockAt = 0;

const view = {
  pointer: null,
  key: { print: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false },
  miss: null,
  hintHover: false,
  muted: sound.isMuted(),
  lens: null,
  lensOn: true,
};

/**
 * Put the board into the frame the URL asks for: ?shot=start|play|end, ?pass=N, ?found=<count|list>,
 * ?hint=1, ?seconds=N, ?lens=off, ?lensx=/lensy=. Everything it sets is state the real rules can reach.
 */
function stage() {
  const fallbackPass = shot === 'start' ? 1 : shot === 'end' ? 3 : 2;
  const index = Math.max(0, Math.min(passes.length - 1, integerParam('pass', fallbackPass) - 1));
  const wanted = numberList('found');
  const found = wanted ?? Math.max(0, integerParam('found', 3));
  const seconds = Number(params.get('seconds')) || (index === 2 ? 11.2 : 23.6);
  const secondsForShot = shot === 'start'
    ? session.RULES.secondsPerPass
    : Math.max(1, Math.min(session.RULES.secondsPerPass, seconds));
  poseShot(run, shot ?? 'start', {
    index,
    found,
    hint: params.get('hint') === '1',
    seconds: secondsForShot,
    missAt: params.get('miss') === '1',
  });
  view.miss = params.get('miss') === '1' ? { x: 0, y: 0, print: 1, at: 2.5 } : null;
  if (shot === 'play') {
    const ringed = session.passOf(run).changes.filter((one) => run.found.has(session.keyOf(run, one)));
    const focus = ringed[ringed.length - 1] ?? session.passOf(run).changes[0];
    const lensX = integerParam('lensx', Math.round(Math.min(PANEL.w - 92, focus.cx + 108)));
    const lensY = integerParam('lensy', Math.round(Math.max(92, Math.min(PANEL.h - 92, focus.cy + 86))));
    view.lens = { print: integerParam('lensprint', 1), x: lensX, y: lensY, zoom: Number(params.get('zoom')) || 2.3 };
    view.lensOn = params.get('lens') !== 'off';
    view.pointer = null;
  }
}

/** Run a draw call, catching an error once so one bad painter never blanks the whole board. */
function guard(draw, ...args) {
  ctx.save();
  try {
    draw(ctx, ...args);
  } catch (error) {
    if (!drawErrors.has(draw)) {
      drawErrors.add(draw);
      console.error(`Could not draw ${draw.name}`, error);
    }
  } finally {
    ctx.restore();
  }
}

function drawPrint(ctx, pass, print) {
  const { x, y } = PANELS[print];
  const plan = print === 0 ? pass.plan : patchedPlan(pass);
  ctx.drawImage(printImage(plan), x, y);
}

function drawMissOnPrint(ctx, point, age) {
  const print = PANELS[point.print] ? point.print : 0;
  const { x, y } = PANELS[print];
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(x, y, PANEL.w, PANEL.h);
    ctx.clip();
    // The stored point is in board pixels, so the cross is drawn at those pixels, clipped to the print.
    drawMiss(ctx, point, age);
  } finally {
    ctx.restore();
  }
}

/** The magnifier, standing where the player last confirmed a change, or following the pointer. */
function drawLensFor(ctx, pass) {
  if (!view.lensOn) return;
  const spot = view.pointer ?? view.lens;
  const print = spot.print ?? 1;
  const plan = print === 0 ? pass.plan : patchedPlan(pass);
  drawLens(ctx, printImage(plan), print, { x: spot.x, y: spot.y, zoom: view.lens.zoom ?? 2.3 });
}

function render(seconds) {
  const pass = session.passOf(run);
  guard(drawHud, run, view, seconds);
  if (playing() && run.passDoneAt !== null) guard(drawPassClear, run);
  for (let print = 0; print < PANELS.length; print += 1) guard(drawPrint, pass, print);
  // The glass goes under the marks: a ring a find has earned always reads, even under the magnifier.
  if (view.lens) guard(drawLensFor, pass);
  const age = run.lastFind ? seconds - run.lastFindAt : 9;
  const hintShown = run.hintAt && seconds < run.hintUntil && !run.lost;
  for (let print = 0; print < PANELS.length; print += 1) {
    for (const change of pass.changes) {
      if (!run.found.has(session.keyOf(run, change))) continue;
      const latest = change === run.lastFind;
      guard(drawRing, change, print, { age: latest ? age : 9 });
      if (latest && age < POP_TIME) guard(drawPop, change, print, age);
    }
    if (hintShown) guard(drawHint, run.hintAt, print, seconds);
  }
  // A small tag on each print's own awning names it, so the two pictures read as a pair at a glance.
  for (let print = 0; print < PANELS.length; print += 1) {
    guard(drawTag, PANELS[print].x + PANEL.w / 2, PANELS[print].y + 22, print === 0 ? 'THE STALL' : 'THE SAME STALL, ALTERED');
  }
  if (view.miss && seconds - view.miss.at < MISS_TIME) guard(drawMissOnPrint, view.miss, seconds - view.miss.at);
  if (view.key.active) guard(drawProbe, view.key);
  else if (view.pointer && playing()) {
    for (let print = 0; print < PANELS.length; print += 1) guard(drawCrosshair, view.pointer, print);
  }
}

function playing() {
  return run.startedAt !== 0 && !run.won && !run.lost;
}

function updateClock(seconds) {
  if (!playing()) return;
  if (run.passDoneAt !== null) {
    if (seconds - run.passDoneAt < PASS_CLEAR_TIME) return;
    const outcome = session.settlePass(run, seconds);
    clockAt = seconds;
    view.miss = null;
    view.lens = null;
    if (outcome === 'advanced') sound.playFieldEnd();
    else if (outcome === 'won') sound.playWin();
    return;
  }
  const before = Math.ceil(run.timeLeft);
  const dt = Math.max(0, seconds - clockAt);
  clockAt = Math.max(seconds, clockAt);
  if (session.tick(run, dt) === 'lost') sound.playLost();
  else {
    const second = Math.ceil(run.timeLeft);
    if (second < 12 && second < before) sound.playTick(second);
  }
}

function announce() {
  if (!status) return;
  let message;
  if (run.won) message = `All ${run.found.size} changes found. Press Space to play again.`;
  else if (run.lost) message = 'The lamps went out. Press Space to try again.';
  else if (!run.startedAt) message = 'Spice Row. Press Space to start. Twenty-four changes over three lights.';
  else {
    const pass = session.passOf(run);
    message = `${pass.title}. ${session.remaining(run)} changes left on this pass. ${run.hintsLeft} hints left.`;
    if (run.misses && (!run.lastFind || run.lastMissAt > run.lastFindAt || run.streak === 0)) {
      message += ` ${run.misses} ${run.misses === 1 ? 'miss' : 'misses'}.`;
    } else if (run.lastFind) {
      message += ` ${run.lastFind.label} +${session.RULES.findBonus}s, streak ${run.streak}.`;
    }
  }
  if (status.textContent !== message) status.textContent = message;
}

function frame(now) {
  const seconds = shot === null ? now / 1000 : 2.5;
  if (shot === null) updateClock(seconds);
  render(seconds);
  announce();
  window.__frameReady = true;
  if (shot === null) requestAnimationFrame(frame);
}

function restart(seconds) {
  run = session.newRun(passes);
  run.startedAt = seconds || Number.EPSILON;
  clockAt = seconds;
  view.miss = null;
  view.lens = null;
  Object.assign(view.key, { print: 0, x: PANEL.w / 2, y: PANEL.h / 2, active: false });
}

function search(point, seconds) {
  if (!playing() || run.passDoneAt !== null) return;
  const change = changeAt(session.passOf(run), point.x, point.y);
  if (change) {
    if (run.found.has(session.keyOf(run, change))) return;
    session.recordFind(run, change, seconds);
    view.lens = { print: point.print, x: change.cx, y: change.cy, zoom: 2.3 };
    sound.playFind(change.number);
  } else {
    const { x, y } = PANELS[point.print];
    view.miss = { x: x + point.x, y: y + point.y, print: point.print, at: seconds };
    session.recordMiss(run, seconds);
    sound.playMiss();
    updateClock(seconds);
  }
}

function hint(seconds) {
  if (!playing() || run.passDoneAt !== null || !session.spendHint(run, seconds)) return;
  sound.playHint();
  updateClock(seconds);
}

function eventPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * BOARD.w / bounds.width,
    y: (event.clientY - bounds.top) * BOARD.h / bounds.height,
  };
}

function localPoint({ x, y }) {
  const print = printAt(x, y);
  if (print === -1) return null;
  return { print, x: x - PANELS[print].x, y: y - PANELS[print].y };
}

function onBanner({ x, y }) {
  return x >= CHIPS.x && x < CHIPS.x + CHIPS.w && y >= CHIPS.y && y < STATUS.y + STATUS.h;
}

function pointerMove(event) {
  const point = eventPoint(event);
  view.pointer = localPoint(point);
  view.hintHover = hitHint(point.x, point.y);
  view.key.active = false;
  canvas.style.cursor = view.pointer ? 'none' : view.hintHover || (!playing() && onBanner(point)) ? 'pointer' : '';
}

function pointerLeave() {
  view.pointer = null;
  view.hintHover = false;
  canvas.style.cursor = '';
}

function pointerDown(event) {
  if (event.button !== 0) return;
  const point = eventPoint(event);
  const seconds = performance.now() / 1000;
  const wasPlaying = playing();
  updateClock(seconds);
  if (!playing()) {
    // A click on either print is the board's main control, so on a fresh page it starts the run
    // and searches where it landed instead of being swallowed by the not-yet-started state.
    const local = localPoint(point);
    if (local && !run.won && !run.lost) {
      restart(seconds);
      search(local, seconds);
      return;
    }
    // The hint card is a control too, so it starts the run and spends a hint in one gesture.
    if (hitHint(point.x, point.y) && !run.won && !run.lost) {
      restart(seconds);
      hint(seconds);
      return;
    }
    // After a run ends the banner is the restart control, so a stray click on the art is inert.
    if (!wasPlaying && onBanner(point)) restart(seconds);
    return;
  }
  if (hitHint(point.x, point.y)) hint(seconds);
  else {
    const local = localPoint(point);
    if (local) search(local, seconds);
  }
}

function walk(key, step) {
  const probe = view.key;
  if (!probe.active && view.pointer) Object.assign(probe, view.pointer);
  probe.active = true;
  if (key === 'arrowup') probe.y -= step;
  if (key === 'arrowdown') probe.y += step;
  if (key === 'arrowleft') probe.x -= step;
  if (key === 'arrowright') probe.x += step;
  if (probe.x < 0 && probe.print > 0) {
    probe.x += PANEL.w;
    probe.print -= 1;
  } else if (probe.x >= PANEL.w && probe.print < PANELS.length - 1) {
    probe.x -= PANEL.w;
    probe.print += 1;
  }
  probe.x = Math.max(0, Math.min(PANEL.w - 1, probe.x));
  probe.y = Math.max(0, Math.min(PANEL.h - 1, probe.y));
}

function keyDown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key.toLowerCase();
  const arrow = key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown';
  const submit = key === ' ' || key === 'enter';
  if (!arrow && !submit && key !== 'escape' && key !== 'h' && key !== 'r' && key !== 'm') return;
  event.preventDefault();
  if (event.repeat && !arrow) return;
  if (key === 'escape') {
    view.key.active = false;
    return;
  }
  const seconds = performance.now() / 1000;
  updateClock(seconds);
  if (key === 'm') view.muted = sound.toggle();
  else if (key === 'r') restart(seconds);
  else if (key === 'h') hint(seconds);
  else if (arrow) walk(key, event.shiftKey ? 3 : 12);
  else if (!playing()) restart(seconds);
  else {
    view.key.active = true;
    search(view.key, seconds);
  }
}

stage();
window.__spice = { get run() { return run; }, passes, session, patchedPlan, view };
if (shot === null) {
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerleave', pointerLeave);
  canvas.addEventListener('pointerdown', pointerDown);
  window.addEventListener('keydown', keyDown);
}
requestAnimationFrame(frame);
