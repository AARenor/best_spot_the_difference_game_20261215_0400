// Job: wire the canvas, build the run, stage a shot, run the frame loop, set window.__frameReady.
import { buildProbe } from './probe.js';
import { createSession } from './session.js';
import { drawFrame } from './frame.js';
import { wirePointer } from './pointer.js';
import { pose } from './stills.js';
import { blip, toggleMute, unmute } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || '1';
const shot = params.get('shot');

const probe = buildProbe(seed);
const run = createSession(probe);

const paint = () => drawFrame(ctx, run);

if (shot) {
  pose(run, shot);
  paint();
  window.__run = run;
  window.__hud = run.hud;
  window.__frameReady = true;
} else {
  paint();
  window.__run = run;
  window.__hud = run.hud;
  window.__frameReady = true;

  const step = (res) => {
    if (res === 'find') blip('find');
    else if (res === 'miss') blip('miss');
    if (run.over) blip('win');
  };

  wirePointer(canvas, run, {
    onResult: step,
    onMarkAt: (x, y) => {
      const res = run.mark(run.plateX[0] + 6 + x, run.plateY + 6 + y);
      if (run.over && res === 'none') return;
      step(res);
    },
    onHint: () => {
      unmute();
      run.useHint();
    },
    onMute: () => {
      unmute();
      toggleMute();
    },
    onRestart: () => run.restart(),
  });

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    run.advance(dt);
    paint();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
