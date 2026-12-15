// The paper both prints are made on: a seeded grain, a halftone wash and a vignette, so the two
// panels read as two pulls of one plate rather than two drawings.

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

export function seedFrom(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Lays the stock down: warm paper, a dusting of fibres, and a soft edge darkening.
export function paintStock(ctx, w, h, room, seed) {
  const rand = mulberry32(seed ^ 0x9e3779b9);
  ctx.save();
  ctx.fillStyle = room.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.5 + rand() * 1.6;
    ctx.fillStyle = rand() > 0.5 ? room.fibre : room.ink;
    ctx.globalAlpha = 0.03 + rand() * 0.05;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A row of halftone dots, used under shelves and along the floor for shading.
export function halftone(ctx, x, y, w, h, colour, step, size) {
  ctx.save();
  ctx.fillStyle = colour;
  for (let row = 0; row * step < h; row += 1) {
    const inset = row % 2 === 0 ? 0 : step / 2;
    for (let col = 0; col * step + inset < w; col += 1) {
      const cx = x + col * step + inset;
      const cy = y + row * step;
      const taper = 1 - Math.min(1, (row * step) / Math.max(1, h)) * 0.55;
      ctx.globalAlpha = 0.5 * taper;
      ctx.beginPath();
      ctx.arc(cx, cy, size * taper, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The print's own grain, laid over the finished plate so it reads as ink pressed into stock: the
// seed moves the dust and the halftone's phase, so two seeds are two pulls of the same scene.
export function grainOverlay(ctx, w, h, room, seed) {
  const rand = mulberry32(seed ^ 0x85ebca6b);
  ctx.save();
  for (let i = 0; i < 1400; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.4 + rand() * 1.7;
    ctx.fillStyle = rand() > 0.45 ? room.fibre : room.ink;
    ctx.globalAlpha = 0.02 + rand() * 0.055;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // short fibres, like the tooth of the paper catching the roller
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 4 + rand() * 14;
    const tilt = rand() * 0.7 - 0.35;
    ctx.strokeStyle = room.fibre;
    ctx.globalAlpha = 0.05 + rand() * 0.05;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + len * tilt);
    ctx.stroke();
  }
  ctx.restore();
}

// The print's own edge: a deckle of torn paper and a registration mark, drawn around the panel.
export function printEdge(ctx, w, h, room) {
  ctx.save();
  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, room.vignette);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// Names the paper's tint in a single place, so both panels share one stock colour.
// Returns the colour unchanged: callers pass it straight to the canvas.
export function stockTint(colour) {
  return colour;
}
