// Job: the small canvas primitives the props and the frame are drawn with.

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export function font(ctx, size, weight = 400, mono = false) {
  ctx.font = `${weight} ${size}px ${mono ? 'ui-monospace, "DejaVu Sans Mono", monospace' : '"DejaVu Sans", "Helvetica Neue", Arial, sans-serif'}`;
}

export function box(ctx, x, y, w, h, fill, line = null, lw = 3, r = 0) {
  ctx.beginPath();
  const rr = Math.min(r, w / 2, h / 2);
  if (rr > 0) ctx.roundRect(x, y, w, h, rr);
  else ctx.rect(x, y, w, h);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (line) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = line;
    ctx.stroke();
  }
}

export function disc(ctx, x, y, r, fill, line = null, lw = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (line) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = line;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, lw = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = lw;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
}

export function poly(ctx, pts, fill, out = null, lw = 3) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (out) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = out;
    ctx.stroke();
  }
}

export function check(ctx, x, y, s, color, lw = 3) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.08);
  ctx.lineTo(x + s * 0.36, y + s * 0.5);
  ctx.lineTo(x + s, y - s * 0.44);
  ctx.lineWidth = lw;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.lineCap = 'butt';
}

export function wash(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.68, rgba(color, alpha * 0.82));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function leafPath(ctx, x, y, len, ang, wid) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.42, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.42, wid, 0, 0);
  ctx.restore();
}

export function potPath(ctx, x, y, w, h) {
  const bw = w * 0.76;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w / 2 + bw / 2, y + h);
  ctx.lineTo(x + w / 2 - bw / 2, y + h);
  ctx.closePath();
}

export function archPath(ctx, x, y, w, h) {
  const r = Math.min(w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

export function dotted(ctx, x, y, w, h, color, lw = 4, dash = [9, 8], r = 14) {
  ctx.save();
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
  ctx.lineWidth = lw;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.restore();
}

export function trackedWidth(ctx, text, size, track = 0, weight = 400, mono = false) {
  font(ctx, size, weight, mono);
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + track;
  return Math.max(0, w - track);
}

export function tracked(ctx, text, x, y, size, weight = 400, track = 0, color = '#22333a', align = 'left', mono = false) {
  font(ctx, size, weight, mono);
  const w = trackedWidth(ctx, text, size, track, weight, mono);
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + track;
  }
  return w;
}

export function tick(ctx, x, y, h, color, lw = 3) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h);
  ctx.lineWidth = lw;
  ctx.strokeStyle = color;
  ctx.stroke();
}
