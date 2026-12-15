// Paper stock: base tint, fibres, mottling, halftone dot shading and the corner vignette.
// Every plate is printed on the same stock, so the grain is seeded identically for both prints.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paper(ctx, w, h, pal, seed) {
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, w, h);

  const rnd = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = pal.fibre;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 300; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = 3 + rnd() * 12;
    const a = (rnd() - 0.5) * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = pal.deep;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.beginPath();
    ctx.arc(x, y, 10 + rnd() * 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function halftone(ctx, x, y, w, h, color, step = 8, radius = 1.1, alpha = 0.14) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  let row = 0;
  for (let cy = y + step / 2; cy < y + h; cy += step * 0.86, row++) {
    for (let cx = x + step / 2 + (row % 2) * (step / 2); cx < x + w; cx += step) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The seeded speckle: the one thing ?seed=N is allowed to change.
export function grainOverlay(ctx, w, h, seed) {
  const rnd = mulberry32(seed * 7919 + 13);
  ctx.save();
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = '#3a2a1a';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(rnd() * w, rnd() * h, 1.2, 1.2);
  }
  ctx.restore();
}

export function vignette(ctx, w, h, color) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, color);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}
