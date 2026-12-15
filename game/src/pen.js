// Drawing primitives: ink fills, outlines, lettering, rings, and the audit log of every text item drawn.

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Arial, Helvetica, sans-serif';

let audit = null;

export function beginAudit() {
  audit = { items: [], chips: [] };
}

export function takeAudit() {
  if (!audit) return [];
  const out = [...audit.items, ...audit.chips];
  audit = null;
  return out;
}

export function noteChip(label, box, inner) {
  if (!audit) return;
  audit.chips.push({ text: `chip:${label}`, box: { x: box.x, y: box.y, w: box.w, h: box.h, inner } });
}

export function text(ctx, str, x, y, o = {}) {
  const size = o.size ?? 13;
  const spacing = o.spacing ?? 0;
  const align = o.align ?? 'left';
  ctx.save();
  ctx.font = `${o.weight ?? 400} ${size}px ${o.font === 'sans' ? SANS : SERIF}`;
  ctx.fillStyle = o.color ?? '#2b2133';
  ctx.textBaseline = 'alphabetic';
  const chars = [...str];
  const adv = chars.map((c) => ctx.measureText(c).width + spacing);
  const width = spacing ? adv.reduce((a, b) => a + b, 0) - spacing : ctx.measureText(str).width;
  const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  if (spacing) {
    ctx.textAlign = 'left';
    let cur = left;
    chars.forEach((c, i) => {
      ctx.fillText(c, cur, y);
      cur += adv[i];
    });
  } else {
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
  }
  ctx.restore();
  if (audit) audit.items.push({ text: str, x, y, w: width, right: left + width, size, chrome: Boolean(o.chrome) });
  return width;
}

export function fill(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

export function roundPath(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.lineTo(x + w - k, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + k);
  ctx.lineTo(x + w, y + h - k);
  ctx.quadraticCurveTo(x + w, y + h, x + w - k, y + h);
  ctx.lineTo(x + k, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - k);
  ctx.lineTo(x, y + k);
  ctx.quadraticCurveTo(x, y, x + k, y);
  ctx.closePath();
}

export function box(ctx, x, y, w, h, o = {}) {
  ctx.save();
  if (o.radius) roundPath(ctx, x, y, w, h, o.radius);
  else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
  if (o.fill) {
    ctx.fillStyle = o.fill;
    ctx.fill();
  }
  if (o.stroke) {
    ctx.strokeStyle = o.stroke;
    ctx.lineWidth = o.width ?? 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

export function poly(ctx, pts, o = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (o.closed !== false) ctx.closePath();
  if (o.fill) {
    ctx.fillStyle = o.fill;
    ctx.fill();
  }
  if (o.stroke) {
    ctx.strokeStyle = o.stroke;
    ctx.lineWidth = o.width ?? 1.8;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function line(ctx, x1, y1, x2, y2, color, width = 1.6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function dot(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ring(ctx, x, y, r, o = {}) {
  ctx.save();
  ctx.strokeStyle = o.color ?? '#000';
  ctx.lineWidth = o.width ?? 2;
  if (o.dash) ctx.setLineDash(o.dash);
  if (o.phase) ctx.lineDashOffset = o.phase;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function disc(ctx, x, y, r, fillColor, strokeColor, width = 1.4) {
  dot(ctx, x, y, r, fillColor);
  if (strokeColor) ring(ctx, x, y, r, { color: strokeColor, width });
}
