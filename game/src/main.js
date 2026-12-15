// Entry: wires the canvas to the session, input, lens, shots and the test hooks.
import { H, PRINT, W } from './layout.js';
import { chime, knock, setSound, unlockAudio } from './audio.js';
import { PLATES, TOTAL, applyHint, applyTap, createSession, foundTotal, isFound, nextPlate, plateOf, remaining, resetRun, tick } from './session.js';
import { auditFrame, drawFrame } from './render.js';
import { checkFrame, comparePrints } from './audit.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);

const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot');
setSound(params.get('sound') !== 'off');

const session = createSession();
const view = { seed, lens: null, cursor: null, now: 0 };
const frozen = Boolean(shot);
let last = 0;
let lensKey = false;
const cursor = { x: PRINT.xs[0] + PRINT.w / 2, y: PRINT.y + PRINT.h * 0.62, on: false };

// The three frozen poses the screenshots and checks are taken from.
function shotPose(name) {
  if (name === 'start') {
    resetRun(session, 0);
  } else if (name === 'play') {
    resetRun(session, 2);
    session.found[0] = PLATES[0].diffs.map((d) => d.id);
    session.found[1] = PLATES[1].diffs.map((d) => d.id);
    session.found[2] = ['seatswap', 'screen', 'tear', 'exit'];
    session.cleared = [true, true, false];
    session.clock = 46;
    session.score = 1585;
    session.misses = 1;
    session.hintsLeft = 1;
    session.hint = { plate: 2, id: 'tie', label: 'Curtain tie-back' };
    session.hintUntil = 0;
    session.anim = [];
    session.clockRunning = false;
  } else if (name === 'end') {
    resetRun(session, 1);
    session.found[0] = PLATES[0].diffs.map((d) => d.id);
    session.cleared = [true, false, false];
    session.found[1] = PLATES[1].diffs.filter((d) => d.id !== 'date').map((d) => d.id);
    session.clock = 7;
    session.score = 1210;
    session.misses = 3;
    session.hintsLeft = 0;
    session.hint = null;
    session.anim = [];
    session.clockRunning = false;
  }
}

function paint() {
  drawFrame(ctx, session, view);
  updateStatus();
}

function updateStatus() {
  if (!statusEl) return;
  const plate = plateOf(session);
  statusEl.textContent = session.over
    ? `${session.won ? 'The house is cleared' : 'The reel ran out'}: ${foundTotal(session)} of ${TOTAL} changes found, score ${session.score}.`
    : `${plate.name}: ${remaining(session)} of ${plate.diffs.length} changes still hidden, ${Math.ceil(session.clock)} seconds left, score ${session.score}.`;
}

function frame(ts) {
  const now = ts || 0;
  tick(session, last ? Math.min(0.25, (now - last) / 1000) : 0);
  last = now;
  view.now = now;
  if (session.hint && session.hintUntil && now > session.hintUntil) session.hint = null;
  session.anim = session.anim.filter((a) => a.until > now);
  paint();
  requestAnimationFrame(frame);
}

// Canvas coordinates from a pointer event, with which print (if either) was hit.
function toPlate(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = (clientX - rect.left) * (W / rect.width);
  const sy = (clientY - rect.top) * (H / rect.height);
  for (let i = 0; i < 2; i++) {
    const ox = PRINT.xs[i];
    if (sx >= ox && sx <= ox + PRINT.w && sy >= PRINT.y && sy <= PRINT.y + PRINT.h) {
      return { side: i, px: sx - ox, py: sy - PRINT.y, x: sx, y: sy };
    }
  }
  return { side: -1, px: -1, py: -1, x: sx, y: sy };
}

function handleTap(x, y) {
  unlockAudio();
  const hit = toPlate(x, y);
  if (hit.side < 0) return;
  if (session.showInterlude) {
    nextPlate(session);
    paint();
    return;
  }
  if (session.over) return;
  const result = applyTap(session, session.index, hit.px, hit.py, performance.now(), hit.side);
  if (result.kind === 'found') chime();
  if (result.kind === 'miss') knock();
  paint();
}

canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  if (e.button === 2) return;
  const hit = toPlate(e.clientX, e.clientY);
  if (e.shiftKey || lensKey) {
    if (hit.side >= 0) view.lens = { x: hit.x, y: hit.y };
    paint();
    return;
  }
  handleTap(hit.x, hit.y);
});
canvas.addEventListener('pointermove', (e) => {
  const hit = toPlate(e.clientX, e.clientY);
  if (view.lens) view.lens = { x: hit.x, y: hit.y };
  if (view.cursor) view.cursor = { x: hit.x, y: hit.y };
  if (view.lens) paint();
});
window.addEventListener('pointerup', () => {
  if (view.lens && !lensKey) {
    view.lens = null;
    paint();
  }
});

function tapAtCursor() {
  handleTap(cursor.x, cursor.y);
}

window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'l' || k === 'L') {
    lensKey = true;
    view.lens = { x: cursor.x, y: cursor.y };
    paint();
    e.preventDefault();
    return;
  }
  if (k === 'h' || k === 'H') {
    if (applyHint(session, performance.now())) paint();
    e.preventDefault();
    return;
  }
  if (k === 'r' || k === 'R') {
    resetRun(session, 0);
    view.lens = null;
    paint();
    e.preventDefault();
    return;
  }
  if (k === ' ' || k === 'Enter') {
    if (session.showInterlude && nextPlate(session)) {
      paint();
      e.preventDefault();
      return;
    }
    if (session.over) {
      resetRun(session, 0);
      paint();
      e.preventDefault();
      return;
    }
    if (cursor.on) {
      tapAtCursor();
    } else {
      // The first Space parks the cursor on the left print, so the keyboard route works at once.
      cursor.on = true;
      view.cursor = { x: cursor.x, y: cursor.y };
      paint();
    }
    e.preventDefault();
    return;
  }
  const step = e.shiftKey ? 2 : 7;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (moves[k]) {
    cursor.on = true;
    cursor.x = Math.max(0, Math.min(W, cursor.x + moves[k][0]));
    cursor.y = Math.max(0, Math.min(H, cursor.y + moves[k][1]));
    view.cursor = { x: cursor.x, y: cursor.y };
    if (lensKey) view.lens = { x: cursor.x, y: cursor.y };
    paint();
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'l' || e.key === 'L') {
    lensKey = false;
    view.lens = null;
    paint();
  }
});

// Test hooks.
window.paperMoon = () => ({
  scene: 'paper-moon-cinema',
  plate: plateOf(session).key,
  accent: plateOf(session).palette.accent,
  remaining: remaining(session),
  found: foundTotal(session),
  total: TOTAL,
  clock: session.clock,
  score: session.score,
  misses: session.misses,
  hints: session.hintsLeft,
  diffs: plateOf(session).diffs.map((d) => ({ id: d.id, label: d.label, box: d.box, found: isFound(session, session.index, d.id) })),
  plates: PLATES.map((p) => ({ key: p.key, name: p.name, diffs: p.diffs.map((d) => ({ id: d.id, box: d.box })) })),
  panel: { w: PRINT.w, h: PRINT.h, y: PRINT.y },
  firstBox: plateOf(session).diffs[0].box,
});

window.paperMoonReset = (n) => resetRun(session, Math.max(0, Math.min(PLATES.length - 1, Number(n) || 0)));

window.paperMoonAudit = () => auditFrame(ctx, session, view);

window.paperMoonTap = (plateIndex, px, py, side = 0) => {
  const result = applyTap(session, plateIndex, px, py, performance.now(), side);
  paint();
  return { kind: result.kind, remaining: remaining(session, plateIndex), plate: plateOf(session).key, over: session.over, cleared: session.cleared[plateIndex] };
};

window.paperMoonDiff = () => comparePrints(session);
window.paperMoonTextCheck = () => checkFrame(ctx, session, view);

if (frozen) {
  shotPose(shot);
  paint();
} else {
  requestAnimationFrame(frame);
}
