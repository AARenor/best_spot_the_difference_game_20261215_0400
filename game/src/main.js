// The page's own entry: one canvas, one run, one frame loop. A query string can stage a frame for
// the screenshots (?shot=start|play|end) and a seed, and nothing else in the page reaches outside
// the folder: no font, no image, no request.
import { BOARD, PANEL, MARK, FONT_UI } from './config.js';
import { createRun } from './rules.js';
import { draw, setBest } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { chime, knock, fanfare, blip, setMuted } from './sound.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shot = params.get('shot');

const board = document.getElementById('board');
const ctx = board.getContext('2d');
const status = document.getElementById('status');
const run = createRun(seed);

const BEST_KEY = 'bakers-dozen.best.v1';
function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}
function writeBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    /* a host that refuses storage still plays */
  }
}
setBest(readBest());

let titleOpen = shot ? false : true;
let lens = null;
let last = performance.now();
let muted = false;

const staged = shot ? stageShot(shot, run) : false;
if (shot && staged) {
  // A staged frame is the state the screenshot should show: no title card, no loop-driven drift.
  titleOpen = false;
}

function announce(text) {
  if (status) status.textContent = text;
}

function bestUpdate() {
  const best = readBest();
  if (run.score > best) {
    writeBest(run.score);
    setBest(run.score);
  }
}

const actions = {
  wake() {
    if (titleOpen) return;
  },
  titleOpen: () => titleOpen,
  advance() {
    if (titleOpen && !staged) {
      titleOpen = false;
      blip();
      announce('The mix counter, five forty. Find the six shifts.');
      return;
    }
    if (run.ended) actions.restart();
  },
  mark(hit) {
    const diff = run.tap(hit.x, hit.y, hit.panel);
    if (diff) {
      chime(run.streak);
      announce(`${run.totalFound()} of ${run.totalShifts()} shifts found.`);
      if (run.ended && run.won) { fanfare(); bestUpdate(); }
    } else {
      knock();
      announce(`Not a shift. ${run.totalRemaining()} still hidden.`);
    }
  },
  hint() {
    const diff = run.useHint();
    if (diff) {
      blip();
      announce('A hint rings where a shift hides.');
    }
  },
  restart() {
    bestUpdate();
    run.restart();
    titleOpen = false;
    announce('A new morning.');
  },
  title() {
    titleOpen = true;
  },
  mute() {
    muted = !muted;
    setMuted(muted);
    announce(muted ? 'Sound off.' : 'Sound on.');
  },
};

lens = attachInput(board, run, actions);

// A small read-only handle on the run, for the screenshot and play-through tools that drive this
// page from a browser test: it lets a check click a real shift without guessing where one is.
Object.defineProperty(window, '__run', { value: run, configurable: true });

function lensRing(ctx2) {
  if (!lens || !lens.on || titleOpen) return;
  ctx2.save();
  ctx2.setLineDash([6, 6]);
  ctx2.strokeStyle = 'rgba(43,33,24,0.75)';
  ctx2.lineWidth = 2.2;
  ctx2.beginPath();
  ctx2.arc(lens.x, lens.y, MARK.hit * 0.62, 0, Math.PI * 2);
  ctx2.stroke();
  ctx2.setLineDash([]);
  ctx2.restore();
}

function paint() {
  draw(ctx, run, { title: titleOpen });
  lensRing(ctx);
  if (shot && staged) {
    // A staged frame still keeps its clock exactly where the frame says: nothing drifts.
    window.__shotReady = true;
  }
}

let acc = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  if (!shot && !titleOpen && !run.ended) {
    run.tick(dt);
    if (run.ended && run.won) { fanfare(); bestUpdate(); }
  } else if (!shot && run.ended) {
    run.tick(dt);
  }
  paint();
  requestAnimationFrame(loop);
}

if (shot && staged) {
  // No requestAnimationFrame before the screenshot: the frame is painted once and held.
  paint();
} else {
  requestAnimationFrame(loop);
}

board.focus?.();
