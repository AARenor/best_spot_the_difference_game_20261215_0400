// The hand props of the plates, in flat ink with halftone shading: clocks, cans, reels, seats.
import { alpha, curve, disc, fill, halftone, label, line, poly, rect, rounded, ring, SERIF } from './pen.js';

export function clockFace(ctx, p, cx, cy, r, hourAngle, minuteAngle) {
  disc(ctx, cx, cy, r, alpha(p.deep, 0.95), p.ink, 2.2);
  ring(ctx, cx, cy, r - 4.5, alpha(p.ink, 0.3), 1);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? r - 10 : r - 6.5;
    const lw = i % 3 === 0 ? 2.2 : 1.1;
    line(ctx, cx + Math.sin(a) * inner, cy - Math.cos(a) * inner, cx + Math.sin(a) * (r - 3.5), cy - Math.cos(a) * (r - 3.5), p.ink, lw, 'butt');
  }
  halftone(ctx, cx - r + 3, cy - r + 3, r * 2 - 6, r * 0.55, 5, p.ink, 0.1, 1);
  const ha = (hourAngle / 360) * Math.PI * 2;
  const ma = (minuteAngle / 360) * Math.PI * 2;
  // both hands are broad, so the reading is plain at this size
  line(ctx, cx - Math.sin(ha) * 5, cy + Math.cos(ha) * 5, cx + Math.sin(ha) * r * 0.55, cy - Math.cos(ha) * r * 0.55, p.ink, 5.2);
  line(ctx, cx, cy, cx + Math.sin(ma) * r * 0.82, cy - Math.cos(ma) * r * 0.82, p.ink, 3.4);
  disc(ctx, cx, cy, 3.4, p.accent, p.ink, 1.2);
}

export function moonGlyph(ctx, p, cx, cy, r, field) {
  disc(ctx, cx, cy, r, p.deep);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  disc(ctx, cx + r * 0.46, cy - r * 0.18, r * 0.94, field);
  ctx.restore();
  disc(ctx, cx, cy, r, null, p.ink, 2.2);
}

export function sunGlyph(ctx, p, cx, cy, r, field) {
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const l = i % 2 ? r * 0.42 : r * 0.6;
    line(ctx, cx + Math.sin(a) * (r + 2), cy - Math.cos(a) * (r + 2), cx + Math.sin(a) * (r + 2 + l), cy - Math.cos(a) * (r + 2 + l), p.accent, i % 2 ? 2 : 2.6);
  }
  disc(ctx, cx, cy, r, p.accentSoft, p.ink, 2.2);
  halftone(ctx, cx - r, cy - r, r * 2, r * 2, 5, p.ink, 0.16, 1);
  void field;
}

export function filmCan(ctx, p, x, y, w, h) {
  const lid = h * 0.28;
  rect(ctx, x, y + lid, w, h - lid, alpha(p.deep, 0.95), p.ink, 1.8);
  rect(ctx, x, y, w, lid + 2, alpha(p.accentSoft, 0.85), p.ink, 1.8);
  line(ctx, x, y + lid + 2, x + w, y + lid + 2, alpha(p.ink, 0.7), 1.4);
  rect(ctx, x + 5, y + lid + 9, w - 10, 8, alpha(p.paper, 0.55), null, 0);
  halftone(ctx, x + 1, y + lid + 3, w - 2, h - lid - 4, 4, p.ink, 0.12, 1);
}

export function shelfBar(ctx, p, x, y, w) {
  fill(ctx, x, y, w, 7, alpha(p.deep, 1));
  line(ctx, x, y + 0.6, x + w, y + 0.6, p.ink, 2);
  line(ctx, x, y + 7, x + w, y + 7, alpha(p.ink, 0.7), 1.4);
  for (let bx = x + 10; bx < x + w - 6; bx += 62) {
    line(ctx, bx, y + 7, bx + 8, y + 17, alpha(p.ink, 0.75), 1.6);
    line(ctx, bx + 8, y + 17, bx + 16, y + 7, alpha(p.ink, 0.75), 1.6);
  }
}

const FROND_ANGLES = [-1.2, -0.78, -0.36, 0.02, 0.42, 0.86];

export function fern(ctx, p, cx, baseY, fronds) {
  const top = baseY - 30;
  for (let i = 0; i < fronds; i += 1) {
    const a = FROND_ANGLES[i];
    const len = i === fronds - 1 && fronds === 6 ? 64 : 58 - Math.abs(a) * 12;
    const tipX = cx + Math.sin(a) * len;
    const tipY = top - Math.cos(a) * len;
    const stem = [
      cx, top,
      cx + Math.sin(a) * len * 0.3, top - Math.cos(a) * len * 0.45,
      cx + Math.sin(a) * len * 0.72, top - Math.cos(a) * len * 0.7,
      tipX, tipY,
    ];
    curve(ctx, stem, p.ink, 1.6);
    for (let k = 1; k <= 5; k += 1) {
      const t = k / 6;
      const px = cx + (tipX - cx) * t * (0.55 + t * 0.45);
      const py = top - (top - tipY) * t * (0.62 + t * 0.38);
      const ls = 9 - k;
      const dir = a + (k % 2 ? 0.85 : -0.85);
      poly(ctx, [
        px, py,
        px + Math.sin(dir) * ls, py - Math.cos(dir) * ls,
        px + Math.sin(dir) * ls * 1.7, py - Math.cos(dir) * ls * 0.5 + 2,
        px + Math.sin(dir) * ls * 0.6, py + 2.5,
      ], alpha(p.accent, 0.55), p.ink, 1.1);
    }
  }
  poly(ctx, [cx - 17, top - 2, cx + 17, top - 2, cx + 12, baseY, cx - 12, baseY], alpha(p.accent, 0.7), p.ink, 2);
  rect(ctx, cx - 20, top - 8, 40, 8, alpha(p.accentSoft, 0.9), p.ink, 2);
  line(ctx, cx - 14, top + 8, cx - 10, baseY - 4, alpha(p.ink, 0.35), 1.2);
}

export function deskBell(ctx, p, x, baseY, w) {
  const cx = x + w / 2;
  rounded(ctx, x, baseY - 7, w, 7, 3, alpha(p.deep, 0.95), p.ink, 1.8);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.32, baseY - 7);
  ctx.bezierCurveTo(cx - w * 0.34, baseY - 26, cx + w * 0.34, baseY - 26, cx + w * 0.32, baseY - 7);
  ctx.closePath();
  ctx.fillStyle = alpha(p.accentSoft, 0.95);
  ctx.fill();
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, cx - w * 0.16, baseY - 17, cx - w * 0.06, baseY - 22, alpha(p.paper, 0.75), 2);
  disc(ctx, cx, baseY - 27, 3.4, p.accent, p.ink, 1.4);
  fill(ctx, x + 2, baseY - 3, w - 4, 2, alpha(p.ink, 0.5));
}

export function reel(ctx, p, cx, cy, r) {
  disc(ctx, cx, cy, r, alpha(p.soft, 0.75), p.ink, 2);
  disc(ctx, cx, cy, r * 0.8, alpha(p.deep, 0.95), alpha(p.ink, 0.55), 1.2);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    disc(ctx, cx + Math.sin(a) * r * 0.5, cy - Math.cos(a) * r * 0.5, r * 0.2, alpha(p.paper, 0.9));
  }
  disc(ctx, cx, cy, r * 0.17, p.accent, p.ink, 1.4);
}

export function filmStrip(ctx, p, x, y, w, h, blankFrame) {
  rect(ctx, x, y, w, h, alpha(p.ink, 0.92), null, 0);
  const holes = Math.floor(w / 12);
  for (let i = 0; i < holes; i += 1) {
    fill(ctx, x + 4 + i * 12, y + 3, 5, 4, alpha(p.paper, 0.8));
    fill(ctx, x + 4 + i * 12, y + h - 7, 5, 4, alpha(p.paper, 0.8));
  }
  const frames = 4;
  const fw = (w - 8) / frames;
  for (let i = 0; i < frames; i += 1) {
    const fx = x + 4 + i * fw + 1.5;
    const blank = i === blankFrame;
    fill(ctx, fx, y + 9, fw - 3, h - 18, blank ? alpha(p.paper, 0.92) : alpha(p.accentSoft, 0.55));
    if (!blank) {
      poly(ctx, [fx + 4, y + h - 12, fx + fw * 0.4, y + 14, fx + fw * 0.62, y + h - 12], alpha(p.accent, 0.5), null, 0);
      disc(ctx, fx + fw * 0.68, y + 16, 2.4, alpha(p.paper, 0.8));
    }
    ctx.strokeStyle = alpha(p.ink, 0.8);
    ctx.lineWidth = 1;
    ctx.strokeRect(fx + 0.5, y + 9.5, fw - 4, h - 19);
  }
}

export function coffeeCup(ctx, p, x, baseY) {
  fill(ctx, x - 1, baseY - 6, 48, 6, alpha(p.deep, 0.9));
  line(ctx, x - 1, baseY - 6, x + 47, baseY - 6, p.ink, 1.6);
  ctx.beginPath();
  ctx.moveTo(x + 8, baseY - 6);
  ctx.lineTo(x + 12, baseY - 30);
  ctx.lineTo(x + 36, baseY - 30);
  ctx.lineTo(x + 40, baseY - 6);
  ctx.closePath();
  ctx.fillStyle = alpha(p.paper, 0.95);
  ctx.fill();
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  line(ctx, x + 12, baseY - 27, x + 36, baseY - 27, alpha(p.accent, 0.8), 2.4);
  ctx.beginPath();
  ctx.arc(x + 40, baseY - 19, 6.5, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  curve(ctx, [x + 20, baseY - 34, x + 17, baseY - 39, x + 22, baseY - 43, x + 21, baseY - 47], alpha(p.soft, 0.7), 1.4);
}

export function switchPlate(ctx, p, x, y, w, h, down) {
  rounded(ctx, x, y, w, h, 4, alpha(p.deep, 0.95), p.ink, 2);
  disc(ctx, x + 7, y + 7, 1.6, alpha(p.ink, 0.6));
  disc(ctx, x + w - 7, y + h - 7, 1.6, alpha(p.ink, 0.6));
  for (let i = 0; i < 4; i += 1) fill(ctx, x + 6, y + h * 0.5 - 6 + i * 4, w - 12, 1.6, alpha(p.ink, 0.16));
  const cy = y + h * 0.5;
  const ly = down ? cy + 17 : cy - 17;
  // the lever sits in a slot, so its thrown end clears the plate's own face
  rounded(ctx, x + w / 2 - 6, cy - 20, 12, 40, 5, alpha(p.ink, 0.16), null, 0);
  line(ctx, x + w / 2, cy, x + w / 2, ly, p.accent, 6, 'round');
  disc(ctx, x + w / 2, ly, 4.5, p.accent, p.ink, 1.4);
}

export function calendarCard(ctx, p, x, y, w, h, day, rec) {
  rect(ctx, x, y, w, h, alpha(p.paper, 0.96), p.ink, 2);
  fill(ctx, x, y, w, 13, p.accent);
  line(ctx, x, y + 13, x + w, y + 13, p.ink, 1.6);
  disc(ctx, x + 11, y + 7, 1.8, alpha(p.paper, 0.85));
  disc(ctx, x + w - 11, y + 7, 1.8, alpha(p.paper, 0.85));
  // the day is circled in red ink, so the reading is plain at this size
  ring(ctx, x + w / 2, y + h - 20, 19, alpha(p.accent, 0.85), 2.4);
  label(ctx, rec, String(day), x + w / 2, y + h - 8, { size: 34, font: SERIF, weight: 'bold', color: p.ink, align: 'center' });
  for (let i = 0; i < 3; i += 1) fill(ctx, x + 7 + i * 11, y + h - 5, 7, 1.6, alpha(p.ink, 0.3));
  halftone(ctx, x + 2, y + 16, w - 4, h - 18, 5, p.ink, 0.06, 1);
}

export function knob(ctx, p, cx, cy, r, angleDeg) {
  disc(ctx, cx, cy, r, alpha(p.deep, 1), p.ink, 2.2);
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    line(ctx, cx + Math.sin(a) * (r - 2.5), cy - Math.cos(a) * (r - 2.5), cx + Math.sin(a) * r, cy - Math.cos(a) * r, alpha(p.ink, 0.6), 1);
  }
  disc(ctx, cx, cy, r * 0.62, alpha(p.soft, 0.35), alpha(p.ink, 0.5), 1.2);
  const a = (angleDeg / 360) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(a) * r * 0.66, cy - Math.cos(a) * r * 0.66, p.accent, 4.6);
  // the pointer's own tick on the rim, so the turn reads at a glance
  poly(ctx, [
    cx + Math.sin(a) * (r - 1.5), cy - Math.cos(a) * (r - 1.5),
    cx + Math.sin(a + 0.2) * (r - 8), cy - Math.cos(a + 0.2) * (r - 8),
    cx + Math.sin(a - 0.2) * (r - 8), cy - Math.cos(a - 0.2) * (r - 8),
  ], p.accent, p.ink, 1.2);
  disc(ctx, cx, cy, 3, p.ink);
}

export function torch(ctx, p, x, y) {
  const bodyW = 34;
  rounded(ctx, x + 8, y + 6, bodyW, 13, 4, alpha(p.soft, 0.7), p.ink, 1.8);
  rect(ctx, x + 4, y + 3, 9, 19, alpha(p.deep, 0.95), p.ink, 1.8);
  fill(ctx, x + 5.5, y + 5, 6, 15, alpha(p.accent, 0.85));
  poly(ctx, [x + 42, y + 5, x + 52, y + 1, x + 52, y + 24, x + 42, y + 20], alpha(p.accentSoft, 0.9), p.ink, 1.8);
  line(ctx, x + 14, y + 10, x + 34, y + 10, alpha(p.paper, 0.5), 1.6);
  fill(ctx, x + 12, y + 19, 26, 2, alpha(p.ink, 0.4));
}

export function exitSign(ctx, p, x, y, w, h, lit, rec) {
  rect(ctx, x, y, w, h, lit ? p.accent : alpha(p.soft, 0.55), p.ink, 2);
  rect(ctx, x + 4, y + 4, w - 8, h - 8, null, lit ? alpha(p.paper, 0.6) : alpha(p.ink, 0.5), 1.2);
  const col = lit ? alpha(p.paper, 0.98) : alpha(p.ink, 0.75);
  label(ctx, rec, 'EXIT', x + w / 2, y + h / 2 + 5, { size: 15, weight: 'bold', ls: 2, color: col, align: 'center' });
  if (lit) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    fill(ctx, x - 4, y - 4, w + 8, h + 8, p.accentSoft);
    ctx.restore();
  }
  fill(ctx, x + w / 2 - 2, y - 5, 4, 5, alpha(p.ink, 0.8));
}

export function seat(ctx, p, x, y, w, h) {
  rounded(ctx, x, y, w, h * 0.78, 6, alpha(p.accent, 0.55), p.ink, 1.8);
  rect(ctx, x + 3, y + h * 0.6, w - 6, h * 0.2, alpha(p.ink, 0.3), null, 0);
  rounded(ctx, x + 1, y + h * 0.74, w - 2, h * 0.26, 4, alpha(p.deep, 0.95), p.ink, 1.8);
  line(ctx, x + 8, y + 7, x + w - 8, y + 7, alpha(p.paper, 0.35), 1.6);
}

export function loveSeat(ctx, p, x, y, w, h) {
  rounded(ctx, x, y, w, h * 0.78, 7, alpha(p.accent, 0.55), p.ink, 1.8);
  rect(ctx, x + 3, y + h * 0.6, w - 6, h * 0.2, alpha(p.ink, 0.3), null, 0);
  line(ctx, x + w / 2, y + 6, x + w / 2, y + h * 0.58, alpha(p.ink, 0.28), 1.2);
  rounded(ctx, x + 1, y + h * 0.74, w - 2, h * 0.26, 4, alpha(p.deep, 0.95), p.ink, 1.8);
  line(ctx, x + 10, y + 7, x + w - 10, y + 7, alpha(p.paper, 0.35), 1.6);
}

export function aisleLamp(ctx, p, cx, cy, lit) {
  fill(ctx, cx - 13, cy + 9, 26, 4, alpha(p.deep, 0.9));
  line(ctx, cx - 13, cy + 9, cx + 13, cy + 9, p.ink, 1.4);
  poly(ctx, [cx - 11, cy, cx + 11, cy, cx + 7, cy + 9, cx - 7, cy + 9], lit ? alpha(p.accentSoft, 0.95) : alpha(p.soft, 0.6), p.ink, 1.6);
  poly(ctx, [cx - 9, cy - 6, cx + 9, cy - 6, cx + 11, cy, cx - 11, cy], lit ? alpha(p.accent, 0.85) : alpha(p.ink, 0.45), p.ink, 1.6);
  if (lit) {
    // the glow stays short, so a lamp's whole art fits inside its own change box
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy + 9);
    ctx.lineTo(cx + 11, cy + 9);
    ctx.lineTo(cx + 15, cy + 14);
    ctx.lineTo(cx - 15, cy + 14);
    ctx.closePath();
    ctx.fillStyle = p.accentSoft;
    ctx.fill();
    ctx.restore();
    disc(ctx, cx, cy + 1.5, 4, alpha(p.paper, 0.85));
  }
  disc(ctx, cx, cy + 1.5, 2.4, lit ? alpha(p.paper, 0.9) : alpha(p.ink, 0.55));
}

export function curtainDrop(ctx, p, x, w, y0, y1) {
  const folds = 7;
  for (let i = 0; i < folds; i += 1) {
    const fx = x + (i * w) / folds;
    const fw = w / folds;
    fill(ctx, fx, y0, fw, y1 - y0, i % 2 ? alpha(p.accent, 0.75) : alpha(p.accent, 0.5));
    line(ctx, fx, y0, fx, y1, alpha(p.ink, 0.35), 1);
  }
  const g = ctx.createLinearGradient(x, y0, x + w, y0);
  g.addColorStop(0, alpha(p.ink, 0.22));
  g.addColorStop(0.5, 'rgba(0,0,0,0)');
  g.addColorStop(1, alpha(p.ink, 0.22));
  ctx.fillStyle = g;
  ctx.fillRect(x, y0, w, y1 - y0);
  halftone(ctx, x, y0, w, y1 - y0, 6, p.ink, 0.12, 1);
  fill(ctx, x - 2, y0 - 5, w + 4, 6, alpha(p.deep, 1));
  line(ctx, x - 2, y0 - 5, x + w + 2, y0 - 5, p.ink, 1.8);
  line(ctx, x - 2, y0 + 1, x + w + 2, y0 + 1, alpha(p.ink, 0.7), 1.4);
}

export function tieRope(ctx, p, x, y, w) {
  // the rope loops the curtain and hangs a tassel, so the tie reads at a glance
  curve(ctx, [x, y, x + w * 0.4, y + 16, x + w * 0.3, y + 34, x + w * 0.85, y + 30], p.accentSoft, 4.6);
  curve(ctx, [x + 2, y + 5, x + w * 0.45, y + 20, x + w * 0.35, y + 38, x + w * 0.9, y + 34], p.ink, 1.4);
  disc(ctx, x + w * 0.86, y + 32, 5, p.accentSoft, p.ink, 1.6);
  line(ctx, x + w * 0.9, y + 34, x + w * 0.96, y + 54, alpha(p.accent, 0.95), 3.2);
  poly(ctx, [x + w * 0.9, y + 52, x + w * 1.02, y + 52, x + w * 0.99, y + 70, x + w * 0.93, y + 70], alpha(p.accent, 0.85), p.ink, 1.4);
  for (let i = 0; i < 3; i += 1) line(ctx, x + w * 0.93 + i * 3.4, y + 54, x + w * 0.94 + i * 3.2, y + 68, alpha(p.ink, 0.35), 1);
}
