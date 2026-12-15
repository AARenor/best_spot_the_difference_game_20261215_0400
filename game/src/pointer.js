// Job: mouse aim and click, arrow-key aim in even steps, and Enter/Space/H/M/R.
const STEP = 16;

export function wirePointer(canvas, run, opts) {
  const scale = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (canvas.width / r.width), y: (ev.clientY - r.top) * (canvas.height / r.height) };
  };
  const onMark = (x, y) => {
    const res = run.mark(x, y);
    if (res !== 'none') opts.onResult(res);
  };

  canvas.addEventListener('mousemove', (ev) => {
    const p = scale(ev);
    const pt = run.plateAt(p.x, p.y);
    canvas.style.cursor = pt ? 'crosshair' : 'default';
  });
  canvas.addEventListener('mousedown', (ev) => {
    ev.preventDefault();
    canvas.focus();
    const p = scale(ev);
    run.aim.on = false;
    onMark(p.x, p.y);
  });
  canvas.addEventListener('touchstart', (ev) => {
    const t = ev.changedTouches[0];
    if (!t) return;
    ev.preventDefault();
    const p = scale(t);
    onMark(p.x, p.y);
  }, { passive: false });

  canvas.addEventListener('keydown', (ev) => {
    const aim = run.aim;
    const bump = (dx, dy) => {
      aim.x = Math.max(0, Math.min(615, aim.x + dx));
      aim.y = Math.max(0, Math.min(615, aim.y + dy));
      aim.on = true;
      ev.preventDefault();
    };
    switch (ev.key) {
      case 'ArrowLeft': bump(-STEP, 0); break;
      case 'ArrowRight': bump(STEP, 0); break;
      case 'ArrowUp': bump(0, -STEP); break;
      case 'ArrowDown': bump(0, STEP); break;
      case 'Enter':
      case ' ':
        ev.preventDefault();
        if (run.over) opts.onRestart();
        else opts.onMarkAt(aim.x, aim.y);
        break;
      case 'h':
      case 'H':
        ev.preventDefault();
        opts.onHint();
        break;
      case 'm':
      case 'M':
        ev.preventDefault();
        opts.onMute();
        break;
      case 'r':
      case 'R':
        ev.preventDefault();
        opts.onRestart();
        break;
      default:
        break;
    }
  });
}
