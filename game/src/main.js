// The page's entry: reads the shot query, wires the pointer and the keys, and runs the clock.
import { Session, stageEnd, stagePlay, stageStart } from './session.js';
import { drawFrame, statusLine } from './render.js';
import { PLATES } from './plates/index.js';
import { PRINTS } from './layout.js';
import { bell, chime, knock, mute, prime } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

const seed = Math.max(1, parseInt(params.get('seed') ?? '1', 10) || 1);
const shot = params.get('shot');
const silent = params.get('sound') === 'off' || shot !== null;
if (silent) mute();

const session = new Session();
let rec = null;
const lens = { on: false, x: 0, y: 0 };
const cursor = { x: 40 + 271, y: 126 + 230 };
let keyCursor = false;

if (shot === 'play') stagePlay(session);
else if (shot === 'end') stageEnd(session);
else if (shot === 'start') stageStart(session);
else if (shot === 'plate') {
  const n = Math.max(0, Math.min(PLATES.length - 1, parseInt(params.get('n') ?? '0', 10) || 0));
  session.index = n;
}

function paint(now) {
  drawFrame(ctx, session, { now, rec, seed, lens, keyCursor, cursor });
  const line = statusLine(session);
  if (status.textContent !== line) status.textContent = line;
}

// ---------------------------------------------------------------- pointer

function toPlate(ev) {
  const box = canvas.getBoundingClientRect();
  const sx = canvas.width / box.width;
  const sy = canvas.height / box.height;
  const x = (ev.clientX - box.left) * sx;
  const y = (ev.clientY - box.top) * sy;
  return atCanvas(x, y);
}

/** The print a canvas point falls on, with the point in that print's own plate coordinates. */
function atCanvas(x, y) {
  for (let i = 0; i < PRINTS.length; i += 1) {
    const p = PRINTS[i];
    if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) {
      return { print: i, x: x - p.x, y: y - p.y, cx: x, cy: y };
    }
  }
  // off the prints, the nearer one is the one a stray click or a key press means
  const i = x < 618 ? 0 : 1;
  const p = PRINTS[i];
  return { print: -1, x: x - p.x, y: y - p.y, cx: x, cy: y };
}

function tapAt(pl, now) {
  if (pl.print < 0) return;
  prime();
  const result = session.tap(pl.x, pl.y, now);
  if (result === 'found') {
    chime();
    if (session.scene === 'won') bell();
  } else if (result === 'miss') {
    knock();
    session.missMarks[session.missMarks.length - 1].print = pl.print;
  }
  if (shot === null) paint(now);
}

canvas.addEventListener('mousedown', (ev) => {
  if (ev.button === 0 && ev.shiftKey) {
    const pl = toPlate(ev);
    lens.on = pl.print >= 0;
    lens.x = pl.cx;
    lens.y = pl.cy;
    return;
  }
  tapAt(toPlate(ev), performance.now());
});

canvas.addEventListener('mousemove', (ev) => {
  const pl = toPlate(ev);
  cursor.x = pl.cx;
  cursor.y = pl.cy;
  keyCursor = false;
  if (lens.on) {
    lens.on = pl.print >= 0;
    lens.x = pl.cx;
    lens.y = pl.cy;
  }
});

window.addEventListener('mouseup', () => {
  lens.on = false;
});

canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

// ---------------------------------------------------------------- keys

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const k = ev.key;
  if (k === 'l' || k === 'L') {
    lens.on = true;
    lens.x = cursor.x;
    lens.y = cursor.y;
    ev.preventDefault();
    return;
  }
  if (k === 'h' || k === 'H') {
    prime();
    if (session.hint()) paint(now);
    ev.preventDefault();
    return;
  }
  if (k === 'r' || k === 'R') {
    session.restart();
    prime();
    paint(now);
    ev.preventDefault();
    return;
  }
  if (k === ' ' || k === 'Enter') {
    prime();
    if (session.scene === 'interlude') session.nextPlate();
    else if (session.scene === 'won' || session.scene === 'timeup') session.restart();
    else tapAt(atCanvas(cursor.x, cursor.y), now);
    paint(now);
    ev.preventDefault();
    return;
  }
  const step = ev.shiftKey ? 2 : 7;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  if (moves[k]) {
    keyCursor = true;
    cursor.x = Math.max(PRINTS[0].x, Math.min(PRINTS[1].x + PRINTS[1].w - 1, cursor.x + moves[k][0]));
    cursor.y = Math.max(PRINTS[0].y, Math.min(PRINTS[0].y + PRINTS[0].h - 1, cursor.y + moves[k][1]));
    lens.x = cursor.x;
    lens.y = cursor.y;
    paint(now);
    ev.preventDefault();
  }
});

window.addEventListener('keyup', (ev) => {
  if (ev.key === 'l' || ev.key === 'L') lens.on = false;
});

// ---------------------------------------------------------------- hooks

window.paperMoon = () => session.snapshot();
window.paperMoonReset = (n) => {
  session.restart();
  session.index = Math.max(0, Math.min(PLATES.length - 1, Number(n) | 0));
  paint(performance.now());
  return session.plate.key;
};
window.paperMoonAudit = () => {
  const list = [];
  drawFrame(ctx, session, { now: 0, rec: list, seed, lens: { on: false, x: 0, y: 0 } });
  return list;
};

// ---------------------------------------------------------------- run

let last = performance.now();
function loop(now) {
  const dt = Math.min(100, now - last);
  last = now;
  session.advance(dt);
  paint(now);
  requestAnimationFrame(loop);
}

if (shot !== null) {
  paint(0);
  last = performance.now();
} else {
  paint(performance.now());
  requestAnimationFrame(loop);
}
