// Shared props: walls, floors, counters and the objects each plate's changes belong to.
import { box, disc, dot, fill, line, poly, ring, text } from './pen.js';
import { halftone } from './paper.js';

export function paperedWall(ctx, pal, bottom) {
  fill(ctx, 0, 0, 542, bottom, pal.paper);
  ctx.save();
  ctx.globalAlpha = 0.46;
  ctx.fillStyle = pal.deep;
  for (let x = 0; x < 542; x += 34) ctx.fillRect(x, 0, 16, bottom);
  ctx.restore();
  halftone(ctx, 0, 0, 542, bottom, pal.fibre, 9, 1.15, 0.11);
}

export function dadoRail(ctx, pal, y) {
  fill(ctx, 0, y, 542, 7, pal.soft);
  fill(ctx, 0, y - 2, 542, 2, pal.ink);
  fill(ctx, 0, y + 7, 542, 2, pal.ink);
}

export function boardedFloor(ctx, pal, y0, y1) {
  fill(ctx, 0, y0, 542, y1 - y0, pal.deep);
  for (let y = y0 + 9; y < y1; y += 9) line(ctx, 0, y, 542, y, pal.ink, 1);
  for (let x = 23; x < 542; x += 71) line(ctx, x, y0, x, y1, pal.ink, 0.9);
  halftone(ctx, 0, y0, 542, y1 - y0, pal.fibre, 8, 1, 0.14);
}

export function counterFront(ctx, pal, surfaceY, bottomY) {
  fill(ctx, 0, surfaceY, 542, 14, pal.soft);
  fill(ctx, 0, surfaceY, 542, 3, pal.ink);
  fill(ctx, 0, surfaceY + 14, 542, bottomY - surfaceY - 14, pal.deep);
  for (let i = 0; i < 4; i++) {
    const x = 18 + i * 132;
    box(ctx, x, surfaceY + 26, 108, 62, { fill: pal.paper, stroke: pal.ink, width: 1.8, radius: 3 });
    line(ctx, x + 8, surfaceY + 78, x + 100, surfaceY + 78, pal.soft, 1.2);
  }
  halftone(ctx, 0, surfaceY + 14, 542, 40, pal.fibre, 8, 1.1, 0.13);
}

export function clock(ctx, cx, cy, r, hours, minutes, pal) {
  disc(ctx, cx, cy, r, pal.paper, pal.ink, 2.6);
  ring(ctx, cx, cy, r - 4, { color: pal.soft, width: 1.2 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? r - 11 : r - 7;
    line(ctx, cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), pal.ink, i % 3 === 0 ? 2 : 1.1);
  }
  const hourA = ((hours % 12) + minutes / 60) * (Math.PI / 6) - Math.PI / 2;
  const minA = (minutes / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, cx, cy, cx + Math.cos(hourA) * r * 0.52, cy + Math.sin(hourA) * r * 0.52, pal.ink, 4.6);
  line(ctx, cx, cy, cx + Math.cos(minA) * r * 0.78, cy + Math.sin(minA) * r * 0.78, pal.ink, 3);
  dot(ctx, cx, cy, 3, pal.accent);
}

export function filmCan(ctx, x, y, w, h, pal) {
  box(ctx, x, y, w, h, { fill: pal.soft, stroke: pal.ink, width: 2, radius: 3 });
  fill(ctx, x, y + h * 0.3, w, h * 0.4, pal.deep);
  line(ctx, x + 2, y + h * 0.3, x + w - 2, y + h * 0.3, pal.ink, 1.4);
  disc(ctx, x + w / 2, y + h * 0.5, w * 0.16, pal.paper, pal.ink, 1.2);
}

export function posterFrame(ctx, x, y, w, h, pal) {
  box(ctx, x, y, w, h, { fill: pal.ink, stroke: pal.ink, width: 2.2 });
  box(ctx, x + 5, y + 5, w - 10, h - 10, { fill: pal.paper, stroke: pal.soft, width: 1.2 });
}

export function crescent(ctx, cx, cy, r, pal) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = pal.soft;
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx + r * 0.52, cy - r * 0.34, r * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  disc(ctx, cx - r * 0.42, cy + r * 0.5, 2.2, pal.paper);
}

export function sunFace(ctx, cx, cy, r, pal) {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const long = i % 2 === 0 ? r * 0.62 : r * 0.42;
    poly(ctx, [
      [cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98],
      [cx + Math.cos(a + 0.15) * (r + long), cy + Math.sin(a + 0.15) * (r + long)],
      [cx + Math.cos(a - 0.15) * (r + long), cy + Math.sin(a - 0.15) * (r + long)],
    ], { fill: pal.accent, stroke: pal.ink, width: 1 });
  }
  disc(ctx, cx, cy, r, pal.accent, pal.ink, 2.2);
  ring(ctx, cx, cy, r * 0.6, { color: pal.ink, width: 1.2 });
}

export function fern(ctx, cx, baseY, fronds, pal, spread = 46) {
  const potTop = baseY - 26;
  box(ctx, cx - 22, potTop, 44, 26, { fill: pal.accent, stroke: pal.ink, width: 2, radius: 2 });
  fill(ctx, cx - 26, potTop - 4, 52, 7, pal.accentSoft);
  box(ctx, cx - 26, potTop - 4, 52, 7, { stroke: pal.ink, width: 1.6, radius: 2 });
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i - (fronds - 1) / 2) * (2.05 / Math.max(1, fronds - 1));
    const len = spread + (i % 2) * 8;
    const tipX = cx + Math.cos(a) * len;
    const tipY = potTop - 6 + Math.sin(a) * len;
    const midX = cx + Math.cos(a) * len * 0.6;
    const midY = potTop - 6 + Math.sin(a) * len * 0.72;
    line(ctx, cx, potTop - 4, midX, midY, pal.ink, 2.2);
    line(ctx, midX, midY, tipX, tipY, pal.ink, 1.6);
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      const px = cx + (tipX - cx) * t;
      const py = potTop - 6 + (tipY - (potTop - 6)) * t;
      const side = k % 2 ? 1 : -1;
      const la = a + side * 0.85;
      line(ctx, px, py, px + Math.cos(la) * 9, py + Math.sin(la) * 9, pal.accent, 1.5);
    }
  }
}

export function deskBell(ctx, cx, baseY, pal) {
  fill(ctx, cx - 20, baseY - 5, 40, 5, pal.ink);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY - 5);
  ctx.quadraticCurveTo(cx - 17, baseY - 26, cx, baseY - 28);
  ctx.quadraticCurveTo(cx + 17, baseY - 26, cx + 18, baseY - 5);
  ctx.closePath();
  ctx.fillStyle = pal.accentSoft;
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  dot(ctx, cx, baseY - 29, 3, pal.ink);
  line(ctx, cx - 18, baseY - 9, cx + 18, baseY - 9, pal.ink, 1.6);
  halftone(ctx, cx - 18, baseY - 26, 36, 18, pal.ink, 6, 0.9, 0.12);
}

export function filmReel(ctx, cx, cy, r, pal) {
  disc(ctx, cx, cy, r, pal.deep, pal.ink, 2.2);
  ring(ctx, cx, cy, r * 0.68, { color: pal.soft, width: 1.4 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    line(ctx, cx + Math.cos(a) * r * 0.12, cy + Math.sin(a) * r * 0.12, cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66, pal.soft, 3);
  }
  disc(ctx, cx, cy, r * 0.2, pal.ink, null);
  disc(ctx, cx, cy, r * 0.07, pal.paper, null);
}

export function filmStrip(ctx, x, y, w, h, blankIndex, pal) {
  fill(ctx, x, y, w, h, pal.ink);
  const frames = 6;
  const fw = (w - 8) / frames;
  for (let i = 0; i < frames; i++) {
    const fx = x + 4 + i * fw + 1.5;
    const blank = i === blankIndex;
    fill(ctx, fx, y + 6, fw - 3, h - 20, blank ? pal.ink : pal.deep);
    if (!blank) {
      poly(ctx, [
        [fx + 2, y + h - 16],
        [fx + fw * 0.45, y + 10],
        [fx + fw * 0.7, y + 10],
        [fx + fw - 4, y + h - 16],
      ], { fill: pal.soft });
      disc(ctx, fx + fw * 0.5, y + 15, 2.4, pal.paper);
    }
  }
  for (let i = 0; i < frames + 1; i++) {
    const sx = x + 4 + i * fw - (i === 0 ? 3 : 0);
    box(ctx, sx, y + 2, 3, 3.4, { fill: pal.paper });
    box(ctx, sx, y + h - 5.4, 3, 3.4, { fill: pal.paper });
  }
}

export function coffeeCup(ctx, x, y, w, h, pal) {
  const bodyW = w * 0.66;
  box(ctx, x, y + 6, bodyW, h - 10, { fill: pal.paper, stroke: pal.ink, width: 2, radius: 3 });
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + bodyW + 2, y + h * 0.45, h * 0.2, -Math.PI / 1.5, Math.PI / 1.5);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
  fill(ctx, x, y, bodyW, 7, pal.accent);
  box(ctx, x, y, bodyW, 7, { stroke: pal.ink, width: 1.6, radius: 3 });
  halftone(ctx, x + 2, y + 10, bodyW - 4, h - 16, pal.ink, 6, 0.9, 0.1);
}

export function switchPlate(ctx, cx, top, up, pal) {
  box(ctx, cx - 17, top, 34, 32, { fill: pal.accentSoft, stroke: pal.ink, width: 2, radius: 2 });
  dot(ctx, cx - 12, top + 5, 1.3, pal.ink);
  dot(ctx, cx + 12, top + 5, 1.3, pal.ink);
  dot(ctx, cx - 12, top + 27, 1.3, pal.ink);
  dot(ctx, cx + 12, top + 27, 1.3, pal.ink);
  const pivot = top + 16;
  const tip = up ? pivot - 15 : pivot + 15;
  line(ctx, cx, pivot, cx, tip, pal.ink, 3.4);
  dot(ctx, cx, tip, 5, pal.accent);
  disc(ctx, cx, pivot, 3.4, pal.ink, null);
}

export function calendarCard(ctx, x, y, w, h, day, pal) {
  box(ctx, x, y, w, h, { fill: pal.paper, stroke: pal.ink, width: 2 });
  fill(ctx, x, y, w, 14, pal.accent);
  box(ctx, x, y, w, 14, { stroke: pal.ink, width: 1.4 });
  dot(ctx, x + 8, y + 4, 1.6, pal.paper);
  dot(ctx, x + w - 8, y + 4, 1.6, pal.paper);
  box(ctx, x + w / 2 - 19, y + 20, 38, 34, { fill: pal.ink, stroke: pal.ink, width: 1.4, radius: 2 });
  text(ctx, String(day), x + w / 2, y + h - 12, { size: 26, weight: 700, color: pal.paper, align: 'center' });
  line(ctx, x + 5, y + 16, x + w - 5, y + 16, pal.soft, 1);
}

export function seatBack(ctx, x, y, w, h, pal) {
  box(ctx, x, y, w, h, { fill: pal.accent, stroke: pal.ink, width: 1.8, radius: 6 });
  box(ctx, x + 5, y + 6, w - 10, h - 18, { fill: pal.accentSoft, stroke: pal.ink, width: 1.2, radius: 4 });
  line(ctx, x + 4, y + h - 6, x + w - 4, y + h - 6, pal.ink, 1.6);
}

export function seatArm(ctx, x, y, w, h, pal) {
  box(ctx, x + 1, y + 9, w - 2, h - 10, { fill: pal.soft, stroke: pal.ink, width: 1.6, radius: 3 });
  box(ctx, x + 1, y + 1, w - 2, 9, { fill: pal.deep, stroke: pal.ink, width: 1.6, radius: 3 });
}

export function aisleLight(ctx, cx, cy, lit, pal) {
  box(ctx, cx - 9, cy - 12, 18, 24, { fill: lit ? pal.accentSoft : pal.ink, stroke: pal.ink, width: 1.8, radius: 8 });
  if (lit) {
    dot(ctx, cx, cy, 5, pal.accent);
    ctx.save();
    ctx.globalAlpha = 0.22;
    dot(ctx, cx, cy, 14, pal.accent);
    ctx.restore();
  } else {
    dot(ctx, cx, cy, 4.6, pal.soft);
  }
}

export function curtainDrop(ctx, x, w, h, pal) {
  fill(ctx, x, 0, w, h, pal.accent);
  for (let i = 0; i < w; i += 7) {
    line(ctx, x + i, 0, x + i, h, pal.ink, 0.9);
    line(ctx, x + i + 3, 0, x + i + 3, h, pal.accentSoft, 1.2);
  }
  box(ctx, x, 0, w, h, { stroke: pal.ink, width: 1.6 });
}

export function torchProp(ctx, x, y, w, h, pal) {
  const bx = x + 6;
  box(ctx, bx, y + h * 0.28, w * 0.62, h * 0.46, { fill: pal.soft, stroke: pal.ink, width: 2, radius: 4 });
  poly(ctx, [
    [bx + w * 0.62, y + h * 0.32],
    [x + w - 6, y + h * 0.4],
    [x + w - 6, y + h * 0.62],
    [bx + w * 0.62, y + h * 0.7],
  ], { fill: pal.paper, stroke: pal.ink, width: 2 });
  fill(ctx, x + w - 9, y + h * 0.42, 4, h * 0.18, pal.accentSoft);
  line(ctx, bx + 8, y + h * 0.28, bx + 8, y + h * 0.74, pal.ink, 1.4);
  halftone(ctx, bx, y + h * 0.28, w * 0.6, h * 0.46, pal.ink, 6, 0.8, 0.12);
}

export function exitSign(ctx, x, y, w, h, lit, pal) {
  box(ctx, x, y, w, h, { fill: lit ? pal.accent : pal.ink, stroke: pal.ink, width: 2, radius: 2 });
  text(ctx, 'EXIT', x + w / 2, y + h - 10, {
    size: 17,
    weight: 700,
    spacing: 1.5,
    color: lit ? '#fdf6e3' : pal.soft,
    align: 'center',
  });
  line(ctx, x + w / 2, y, x + w / 2, y - 8, pal.ink, 2);
}
