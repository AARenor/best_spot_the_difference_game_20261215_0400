// Starts the press, binds input and exposes the inspection HUD.
import { audio } from './audio.js';
import { frame } from './frame.js';
import { bindPointer } from './pointer.js';
import { probe } from './probe.js';
import { Session } from './session.js';
import { pose } from './stills.js';
import { PLACES } from './theme.js';

const board = document.querySelector('#board');
const ctx = board.getContext('2d', { alpha: false, willReadFrequently: true });
ctx.lineCap = ctx.lineJoin = 'round';
const status = document.querySelector('#status');
const params = new URLSearchParams(location.search);
const seed = (params.get('seed') ?? '1').slice(0, 64);
const run = new Session(PLACES.map((_, i) => probe(i, seed)));
const sound = audio();
let frozen = pose(run, params.get('shot'), seed);
let last = performance.now();
let pending = 0;
let summary = '';

function draw() {
  frame(ctx, run);
  const report = run.scene === 'won' ? `All three rooms cleared. Score ${run.score}. Press R to restart.` :
    run.scene === 'lost' ? 'Out of time. Press R to restart.' :
      `Room ${run.index + 1}. ${run.hidden} still hidden. Score ${run.score}. Misses ${run.misses}. ${run.hints} hints left.${run.muted ? ' Muted.' : ''}`;
  if (report !== summary) { status.textContent = report; summary = report; }
}

function sync(now) {
  if (!frozen) run.advance(Math.max(0, (now - last) / 1000));
  last = now;
}

function drawLater() {
  if (!pending && !frozen && run.scene === 'playing') pending = requestAnimationFrame(loop);
}

function loop(now) {
  pending = 0;
  const second = run.seconds;
  const hint = run.hintShift;
  sync(now);
  if (run.seconds !== second || run.hintShift !== hint || run.scene !== 'playing') draw();
  drawLater();
}

bindPointer(board, run, {
  input(event, act) {
    if (frozen) return;
    sync(performance.now());
    const note = act();
    if (event.isTrusted) sound.enable(run.muted);
    sound.mute(run.muted);
    sound.play(note, run.muted);
    draw();
  },
  restart(event) {
    frozen = false;
    run.restart();
    last = performance.now();
    if (event.isTrusted) sound.enable(run.muted);
    draw();
    drawLater();
  },
});

window.__run = run;
window.__hud = () => run.hud();
draw();
window.__frameReady = true;
drawLater();
