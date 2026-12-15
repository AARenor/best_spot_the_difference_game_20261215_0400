// One draw function per prop kind. Signature: (ctx, palette, box, variant), variant 0 = original,
// variant 1 = the reprint with that prop's change. A prop that moves restores its own backdrop first,
// so every changed pixel stays inside the prop's box and is attributed to it by measure.js.

import {
  glow, inkCircle, inkEllipse, inkLine, inkRect, leafPath, potPath, tint, wash,
} from './ink.js';

function at(b, w, h) {
  return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2 };
}

// A prop that changes position paints the wall back over its box, then its own ledges, so both
// plates carry the same backdrop and only the prop itself differs.
function backdrop(ctx, p, b) {
  if (!b.back) return;
  ctx.fillStyle = p[b.back];
  ctx.fillRect(b.x, b.y, b.w, b.h);
  for (const ledge of b.ledges ?? []) shelfBoard(ctx, p, ledge.x, ledge.y, ledge.w, ledge.h);
}

function shelfBoard(ctx, p, x, y, w, h = 14) {
  inkRect(ctx, x, y, w, h, p.terra, { r: 3 });
  inkLine(ctx, x + 6, y + h - 4, x + w - 6, y + h - 4, { lw: 2, colour: p.terraHi });
}

// --- room 1: potting bench -------------------------------------------------

function pot(ctx, p, b, v) {
  const w = Math.min(b.w, 68);
  const h = Math.min(b.h, 66);
  const { x, y } = at(b, w, h);
  const body = v ? p.coolClay : p.terra;
  const lip = v ? tint(p.coolClay, p.light, 0.32) : p.terraHi;
  potPath(ctx, x, y + 8, w, h - 8, 14);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  inkRect(ctx, x - 4, y, w + 8, 16, lip, { r: 4 });
  inkEllipse(ctx, x + w / 2, y + 2, w * 0.34, 5, p.ink, { lw: 0 });
}

function fern(ctx, p, b, v) {
  const w = Math.min(b.w, 62);
  const soilY = b.y + b.h - 44;
  const baseX = b.x + b.w / 2;
  potPath(ctx, baseX - w / 2, soilY, w, 44, 10);
  ctx.fillStyle = p.terra;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  inkRect(ctx, baseX - w / 2 - 4, soilY - 8, w + 8, 14, p.terraHi, { r: 4 });
  const fronds = [
    [-2.5, 0.95, 30], [-2.05, 0.9, 26], [-1.5, 1.0, 24], [-0.95, 0.85, 20],
    [-0.35, 0.8, 18], [0.35, 0.9, 22], [0.85, 0.85, 22], [1.4, 0.8, 24],
  ];
  if (!v) fronds.push([2.2, 0.9, 34]);
  const top = soilY - 6;
  for (const [angle, scale, len] of fronds) {
    const tip = len * scale * 1.6;
    const tx = baseX + Math.cos(angle - Math.PI / 2) * tip;
    const ty = top + Math.sin(angle - Math.PI / 2) * tip;
    inkLine(ctx, baseX, top, tx, ty, { lw: 3, colour: p.leafLo });
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const px = baseX + (tx - baseX) * t;
      const py = top + (ty - top) * t;
      const spread = 15 - i * 1.6;
      leafPath(ctx, px, py, angle - Math.PI / 2 - 0.85, spread, 5.5);
      ctx.fillStyle = i % 2 ? p.leaf : p.leafHi;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.ink;
      ctx.stroke();
      leafPath(ctx, px, py, angle - Math.PI / 2 + 0.85, spread, 5.5);
      ctx.fillStyle = i % 2 ? p.leafHi : p.leaf;
      ctx.fill();
      ctx.stroke();
    }
  }
}

function stool(ctx, p, b, v) {
  backdrop(ctx, p, b);
  const w = Math.min(b.w - 14, 108);
  const h = Math.min(b.h, 108);
  const x = b.x + (b.w - w) / 2 + (v ? 12 : 0);
  const y = b.y + b.h - h;
  inkLine(ctx, x + 16, y + 18, x + 22, y + h - 8, { lw: 7, colour: p.leafLo });
  inkLine(ctx, x + w - 16, y + 18, x + w - 26, y + h - 8, { lw: 7, colour: p.leafLo });
  inkRect(ctx, x - 4, y, w + 8, 18, p.terra, { r: 6 });
  inkLine(ctx, x + 12, y + 32, x + w - 12, y + 32, { lw: 4, colour: p.terraHi });
}

function wateringCan(ctx, p, b, v) {
  const w = Math.min(b.w, 96);
  const h = Math.min(b.h, 74);
  const { x, y } = at(b, w, h);
  ctx.save();
  if (v) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, y);
  }
  inkRect(ctx, 18, 18, w - 40, h - 20, p.glass, { r: 8 });
  inkEllipse(ctx, 30, 18, w * 0.3, 6, p.glass, { lw: 3 });
  ctx.beginPath();
  ctx.moveTo(20, h - 34);
  ctx.lineTo(-6, 6);
  ctx.lineWidth = 10;
  ctx.strokeStyle = p.glass;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  inkCircle(ctx, -6, 5, 9, p.sun);
  ctx.beginPath();
  ctx.arc(w - 24, 22, 20, Math.PI * 1.1, Math.PI * 1.95);
  ctx.lineWidth = 9;
  ctx.strokeStyle = p.glass;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  ctx.lineCap = 'butt';
  inkLine(ctx, 26, 40, w - 26, 40, { lw: 3, colour: p.light });
  ctx.restore();
}

function jar(ctx, p, b, v) {
  const w = Math.min(b.w, 54);
  const h = Math.min(b.h, 84);
  const { x, y } = at(b, w, h);
  const top = y + 16;
  inkRect(ctx, x, top, w, h - 16, tint(p.wall, p.water, 0.55), { r: 8 });
  inkRect(ctx, x + 4, top + 30, w - 8, 26, p.cream, { lw: 2, r: 3 });
  inkLine(ctx, x + 10, top + 40, x + w - 10, top + 40, { lw: 2, colour: p.ink });
  inkRect(ctx, x + 6, y + 4, w - 12, 14, p.glass, { r: 3 });
  if (v) {
    inkRect(ctx, x + 4, y - 8, w - 8, 14, p.terra, { r: 4 });
    inkLine(ctx, x + 8, y - 2, x + w - 8, y - 2, { lw: 2, colour: p.terraHi });
  }
}

// --- room 2: staging shelf -------------------------------------------------

function seedTray(ctx, p, b, v) {
  const w = Math.min(b.w, 132);
  const h = Math.min(b.h, 58);
  const { x, y } = at(b, w, h);
  inkRect(ctx, x, y + 14, w, h - 14, p.terra, { r: 5 });
  inkRect(ctx, x + 6, y + 2, w - 12, 18, p.cream, { lw: 2, r: 2 });
  for (let i = 0; i < 4; i++) {
    const cx = x + 16 + i * ((w - 32) / 3);
    inkRect(ctx, cx - 9, y + 24, 18, 24, p.terraHi, { r: 3 });
    inkLine(ctx, cx, y + 26, cx, y + 46, { lw: 2, colour: p.terra });
  }
  if (!v) {
    for (let i = 0; i < 3; i++) {
      inkLine(ctx, x + 12 + i * 14, y + 5, x + 22 + i * 14, y + 5, { lw: 6, colour: p.leaf });
    }
  } else {
    inkLine(ctx, x + 12, y + 13, x + 76, y + 13, { lw: 2, colour: p.leafLo });
  }
}

function lantern(ctx, p, b, v) {
  const w = Math.min(b.w, 46);
  const h = Math.min(b.h, 78);
  const { x, y } = at(b, w, h);
  inkLine(ctx, x + w / 2, b.y, x + w / 2, y + 6, { lw: 3 });
  inkRect(ctx, x, y + 6, w, h - 6, p.sun, { r: 8 });
  inkRect(ctx, x + 8, y + 16, w - 16, h - 26, v ? p.shadow : tint(p.sun, p.cream, 0.9), { lw: 2 });
  if (!v) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 22);
    ctx.quadraticCurveTo(x + w - 14, y + 36, x + w / 2, y + h - 22);
    ctx.quadraticCurveTo(x + 14, y + 36, x + w / 2, y + 22);
    ctx.fillStyle = p.flame;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.ink;
    ctx.stroke();
  }
  inkRect(ctx, x - 4, y + 2, w + 8, 8, p.ink, { lw: 0, r: 2 });
  inkRect(ctx, x - 4, y + h - 6, w + 8, 8, p.ink, { lw: 0, r: 2 });
}

function lamp(ctx, p, b, v) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const radius = Math.min(b.w, b.h) / 2 - 4;
  if (v) glow(ctx, cx, cy, radius, p.sun, 0.25);
  inkRect(ctx, cx - 5, cy, 10, b.h - (cy - b.y) - 10, p.glass, { r: 3 });
  inkRect(ctx, cx - 26, b.y + b.h - 12, 52, 12, p.glass, { r: 4 });
  inkRect(ctx, cx - 24, cy - 22, 44, 44, p.sun, { r: 10 });
  inkRect(ctx, cx - 15, cy - 13, 26, 26, p.cream, { lw: 2, r: 6 });
  inkCircle(ctx, cx - 2, cy - 1, 7, p.flame, { lw: 2 });
  inkRect(ctx, cx - 30, cy - 30, 56, 10, p.ink, { lw: 0, r: 3 });
}

function bracket(ctx, p, b, v) {
  const w = Math.min(b.w, 46);
  const h = Math.min(b.h, 38);
  const { x, y } = at(b, w, h);
  const flip = v ? -1 : 1;
  const cx = x + w / 2;
  ctx.beginPath();
  ctx.moveTo(cx - (w / 2) * flip, y);
  ctx.lineTo(cx + (w / 2) * flip, y);
  ctx.lineTo(cx + (w / 2) * flip, y + h);
  ctx.closePath();
  ctx.fillStyle = p.glass;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  inkCircle(ctx, cx - (w / 2 - 7) * flip, y + 8, 3.4, p.sun, { lw: 2 });
}

function snail(ctx, p, b, v) {
  if (!v) return;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h - 12;
  inkEllipse(ctx, cx, cy, 20, 7, p.leafLo, { r: 0 });
  inkCircle(ctx, cx + 2, cy - 8, 11, p.sun);
  ctx.beginPath();
  ctx.arc(cx + 2, cy - 8, 6, 0.4, 4.6);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = p.terra;
  ctx.stroke();
  inkLine(ctx, cx - 14, cy - 4, cx - 20, cy - 14, { lw: 2, colour: p.ink });
  inkCircle(ctx, cx - 20, cy - 15, 2.6, p.ink, { lw: 0 });
}

function climber(ctx, p, b, v) {
  backdrop(ctx, p, b);
  const w = 52;
  const h = 50;
  const cx = b.x + b.w / 2;
  const bottom = v ? b.y + b.h - 50 : b.y + b.h - 8;
  potPath(ctx, cx - w / 2, bottom - h + 6, w, h - 6, 10);
  ctx.fillStyle = p.terra;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  inkRect(ctx, cx - w / 2 - 4, bottom - h, w + 8, 13, p.terraHi, { r: 4 });
  for (let i = 0; i < 3; i++) {
    leafPath(ctx, cx - 8 + i * 8, bottom - h - 4, -Math.PI / 2 + (i - 1) * 0.7, 22, 6);
    ctx.fillStyle = i % 2 ? p.leaf : p.leafHi;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.ink;
    ctx.stroke();
  }
}

function hang(ctx, p, b, v) {
  backdrop(ctx, p, b);
  const cx = b.x + b.w / 2;
  const drop = v ? b.h * 0.42 : b.h * 0.72;
  inkLine(ctx, cx, b.y, cx, b.y + drop, { lw: 3 });
  for (let i = 0; i < 3; i++) {
    inkLine(ctx, cx, b.y + drop - 26 + i * 4, cx - 12 + i * 12, b.y + drop, { lw: 2, colour: p.leafLo });
  }
  inkRect(ctx, cx - 12, b.y + drop - 4, 24, 30, p.terra, { r: 4 });
  inkCircle(ctx, cx, b.y + drop + 10, 5, p.sun, { lw: 2 });
}

function trowel(ctx, p, b, v) {
  const cx = b.x + b.w / 2;
  const base = b.y + b.h - 10;
  inkRect(ctx, cx - 17, base - 4, 34, 6, p.ink, { lw: 0, r: 3 });
  if (!v) {
    inkLine(ctx, cx + 6, base - 6, cx + 22, b.y + 8, { lw: 8, colour: p.terra });
    ctx.beginPath();
    ctx.moveTo(cx - 14, base - 4);
    ctx.quadraticCurveTo(cx + 6, base - 20, cx + 12, base - 6);
    ctx.closePath();
    ctx.fillStyle = p.water;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = p.ink;
    ctx.stroke();
    inkLine(ctx, cx + 12, base - 12, cx + 20, b.y + 10, { lw: 2, colour: p.ink });
  } else {
    inkLine(ctx, cx - 2, base - 6, cx - 2, b.y + 10, { lw: 7, colour: p.terra });
    for (let i = 0; i < 3; i++) {
      inkLine(ctx, cx - 2, b.y + 12, cx - 14 + i * 12, b.y + 2, { lw: 6, colour: p.water });
      inkLine(ctx, cx - 2, b.y + 12, cx - 14 + i * 12, b.y + 2, { lw: 2, colour: p.ink });
    }
    inkRect(ctx, cx - 12, base - 8, 20, 8, p.terra, { lw: 2, r: 3 });
  }
}

// --- room 3: pond corner ---------------------------------------------------

function pad(ctx, p, b, v) {
  if (!v) return;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, b.w / 2 - 3, b.h / 2 - 3, -0.15, 0.5, Math.PI * 2.1);
  ctx.closePath();
  ctx.fillStyle = p.leaf;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = p.ink;
  ctx.stroke();
  inkLine(ctx, cx - b.w / 2 + 8, cy + 4, cx + b.w / 2 - 6, cy - 4, { lw: 3, colour: p.leafHi });
}

function frog(ctx, p, b, v) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h - 18;
  inkEllipse(ctx, cx, cy, 30, 15, p.leaf, { lw: 3 });
  inkCircle(ctx, cx - 18, cy - 14, 11, p.leafHi);
  inkCircle(ctx, cx + 14, cy - 16, 11, p.leafHi);
  inkCircle(ctx, cx - 18, cy - 14, 5.5, p.ink, { lw: 0 });
  inkCircle(ctx, cx + 14, cy - 16, 5.5, p.ink, { lw: 0 });
  if (!v) {
    inkEllipse(ctx, cx - 20, cy - 17, 9, 7, p.cream, { lw: 0 });
    inkEllipse(ctx, cx + 12, cy - 19, 9, 7, p.cream, { lw: 0 });
  }
  for (const side of [-1, 1]) {
    inkLine(ctx, cx + side * 24, cy + 12, cx + side * 34, cy + 18, { lw: 6, colour: p.leafLo });
  }
}

function ripple(ctx, p, b, v) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h - 12;
  const rings = v ? 5 : 3;
  for (let i = 0; i < rings; i++) {
    const rx = 26 + i * 16;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, rx * 0.34, 0, Math.PI * 1.06, Math.PI * 1.94);
    ctx.lineWidth = 3;
    ctx.strokeStyle = p.cream;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy, 14, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = tint(p.water, p.cream, 0.7);
  ctx.fill();
}

function plank(ctx, p, b, v) {
  const x = b.x;
  const y = b.y;
  inkRect(ctx, x, y, b.w, b.h, p.terraHi, { r: 4 });
  const bandX = v ? x + b.w - 20 : x + 6;
  inkRect(ctx, bandX, y + 4, 14, b.h - 8, p.terra, { lw: 2, r: 2 });
  inkLine(ctx, x + 8, y + 10, x + b.w - 10, y + 10, { lw: 2, colour: p.terra });
  inkLine(ctx, x + 8, y + b.h - 10, x + b.w - 10, y + b.h - 10, { lw: 2, colour: p.terra });
}

function pebble(ctx, p, b, v) {
  backdrop(ctx, p, b);
  const x = b.x + (v ? 26 : 2);
  inkEllipse(ctx, x + 16, b.y + b.h / 2, 16, 11, p.shadow);
  inkEllipse(ctx, x + 13, b.y + b.h / 2 - 3, 7, 4, p.cream, { lw: 0 });
}

function dragonfly(ctx, p, b, v) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const wing = tint(p.wall, v ? p.sun : p.water, 0.6);
  for (const [dx, dy] of [[-16, -10], [-16, 6], [6, -12], [6, 4]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, 20, 7, dx < 0 ? -0.25 : 0.25, 0, Math.PI * 2);
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.ink;
    ctx.stroke();
  }
  inkLine(ctx, cx - 18, cy, cx + 22, cy - 2, { lw: 5, colour: p.ink });
  inkCircle(ctx, cx + 24, cy - 2, 6, p.leafHi, { lw: 2 });
}

function bench(ctx, p, b, v) {
  const x = b.x;
  const w = b.w;
  const seatY = b.y + b.h - 70;
  inkRect(ctx, x, seatY, w, 14, p.terra, { r: 4 });
  for (const lx of [x + 8, x + w - 22]) {
    inkRect(ctx, lx, seatY + 14, 14, 52, p.terraHi, { r: 3 });
    if (!v) inkEllipse(ctx, lx + 7, seatY + 70, 15, 8, p.shadow, { lw: 0 });
  }
  inkRect(ctx, x + 10, seatY - 34, w - 20, 10, p.terra, { r: 4 });
  inkRect(ctx, x + 8, seatY - 34, 10, 34, p.terra, { r: 3 });
  inkRect(ctx, x + w - 18, seatY - 34, 10, 34, p.terra, { r: 3 });
}

function sign(ctx, p, b, v) {
  const x = b.x + 6;
  const w = b.w - 12;
  inkRect(ctx, x + w / 2 - 5, b.y + 44, 10, b.h - 44, p.leafLo, { r: 2 });
  inkRect(ctx, x, b.y + 8, w, 42, p.cream, { r: 6 });
  const cx = x + w / 2;
  const dir = v ? -1 : 1;
  inkLine(ctx, cx - 26 * dir, b.y + 29, cx + 14 * dir, b.y + 29, { lw: 7, colour: p.ink });
  ctx.beginPath();
  ctx.moveTo(cx + 30 * dir, b.y + 29);
  ctx.lineTo(cx + 11 * dir, b.y + 17);
  ctx.lineTo(cx + 11 * dir, b.y + 41);
  ctx.closePath();
  ctx.fillStyle = p.ink;
  ctx.fill();
}

// Decorative props, identical on both plates.
function pane(ctx, p, b) {
  wash(ctx, b.x, b.y, b.w, b.h, p.sky, p.light);
  const cols = 4;
  const rows = 2;
  for (let i = 1; i < cols; i++) {
    inkLine(ctx, b.x + (b.w / cols) * i, b.y, b.x + (b.w / cols) * i, b.y + b.h, { lw: 6, colour: p.glass });
  }
  for (let i = 1; i < rows; i++) {
    inkLine(ctx, b.x, b.y + (b.h / rows) * i, b.x + b.w, b.y + (b.h / rows) * i, { lw: 6, colour: p.glass });
  }
  inkRect(ctx, b.x, b.y, b.w, b.h, null, { lw: 3, r: 0 });
}

function shelf(ctx, p, b) {
  shelfBoard(ctx, p, b.x, b.y, b.w, b.h);
}

function ledge(ctx, p, b) {
  shelfBoard(ctx, p, b.x, b.y, b.w, b.h);
}

function crate(ctx, p, b) {
  inkRect(ctx, b.x, b.y, b.w, b.h, p.terra, { r: 4 });
  for (let i = 1; i < 3; i++) {
    inkLine(ctx, b.x + 4, b.y + (b.h / 3) * i, b.x + b.w - 4, b.y + (b.h / 3) * i, { lw: 2, colour: p.terraHi });
  }
}

function potStack(ctx, p, b) {
  for (let i = 0; i < 3; i++) {
    inkRect(ctx, b.x + i * 2, b.y + b.h - 16 - i * 15, b.w - i * 4, 15, i % 2 ? p.terra : p.terraHi, { lw: 3, r: 4 });
  }
}

function leafSpray(ctx, p, b) {
  inkLine(ctx, b.x + 4, b.y + b.h, b.x + b.w - 8, b.y + 4, { lw: 3, colour: p.leafLo });
  for (let i = 0; i < 5; i++) {
    const t = i / 5;
    leafPath(ctx, b.x + 4 + (b.w - 12) * t, b.y + b.h - (b.h - 4) * t, -0.7, 22, 7);
    ctx.fillStyle = i % 2 ? p.leaf : p.leafHi;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = p.ink;
    ctx.stroke();
  }
}

function stones(ctx, p, b) {
  for (let i = 0; i < 4; i++) {
    inkEllipse(ctx, b.x + 12 + i * (b.w / 4.5), b.y + b.h - 8, 11, 7, i % 2 ? p.shadow : p.terraHi);
  }
}

function reed(ctx, p, b) {
  for (let i = 0; i < 4; i++) {
    const x = b.x + 10 + i * 9;
    inkLine(ctx, x, b.y + b.h, x + 2, b.y + 8 + i * 6, { lw: 3, colour: p.leafLo });
    inkEllipse(ctx, x + 2, b.y + 8 + i * 6, 4, 9, p.terra, { lw: 2 });
  }
}

export const PROPS = {
  pot, fern, stool, wateringCan, jar, seedTray, lantern, lamp, bracket, snail, climber, hang,
  trowel, pad, frog, ripple, plank, pebble, dragonfly, bench, sign, pane, shelf, ledge, crate,
  potStack, leafSpray, stones, reed,
};

export function drawProp(ctx, palette, prop, variant) {
  const draw = PROPS[prop.kind];
  if (!draw) throw new Error(`unknown prop ${prop.kind}`);
  draw(ctx, palette, prop.box, variant);
}
