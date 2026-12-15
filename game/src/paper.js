// The paper every plate is printed on: the stock, its fibres and the vignette. The grain is the
// only thing the ?seed query touches, so two seeds differ in the paper alone.

const W = 542;
const H = 460;

function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** The stock, its stains and its fibres. Identical on both prints of a plate. */
export function drawPaper(ctx, p, seed) {
  ctx.fillStyle = p.paper;
  ctx.fillRect(0, 0, W, H);
  const rnd = seededRandom(seed * 2654435761 + 17);
  const [fr, fg, fb] = rgb(p.fibre);

  // soft water stains, so the stock is never a flat field
  for (let i = 0; i < 22; i += 1) {
    const x = rnd() * W;
    const y = rnd() * H;
    const r = 24 + rnd() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${fr}, ${fg}, ${fb}, 0.055)`);
    g.addColorStop(1, `rgba(${fr}, ${fg}, ${fb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // the grain: flecks the seed moves and nothing else does
  const flecks = 720;
  for (let i = 0; i < flecks; i += 1) {
    const x = Math.round(rnd() * W);
    const y = Math.round(rnd() * H);
    const dark = rnd();
    ctx.fillStyle = `rgba(${fr}, ${fg}, ${fb}, ${0.06 + dark * 0.2})`;
    ctx.fillRect(x, y, 1, 1);
    if (dark > 0.86) ctx.fillRect(x + 1, y, 1, 1);
  }
  for (let i = 0; i < 40; i += 1) {
    const x = rnd() * W;
    const y = rnd() * H;
    const len = 6 + rnd() * 22;
    ctx.strokeStyle = `rgba(${fr}, ${fg}, ${fb}, ${0.05 + rnd() * 0.07})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rnd() - 0.5) * 2.4);
    ctx.stroke();
  }
}

const sheets = new Map();

/**
 * The static layers of a plate, painted once and kept: every change repaints its own box from
 * this sheet, so what a change replaces can never differ between the prints.
 */
export function sheet(key, seed, paint) {
  const id = key + ':' + seed;
  let canvas = sheets.get(id);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    paint(canvas.getContext('2d'), seed);
    sheets.set(id, canvas);
  }
  return canvas;
}

/** The printed edge darkens: a vignette laid over the finished plate. */
export function drawVignette(ctx, p) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.72, 'rgba(0,0,0,0)');
  g.addColorStop(1, p.vignette);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
