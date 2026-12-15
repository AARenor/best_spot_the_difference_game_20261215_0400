// The drawing kit every scene uses: rounded boxes, warm gradients, soft ground shadows, wood
// grain and the hatch that gives the pictures their print-like texture. Nothing here knows what
// a scene is; it only paints shapes in the scene's own 610 x 610 picture space.
import { PALETTE } from './config.js';

/** A rounded rectangle path, ready to fill or stroke. */
export function rr(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** Fill a rounded rectangle in one call. */
export function box(ctx, x, y, w, h, radius, fill) {
  rr(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A rounded rectangle with a lighter top edge, the way a painted crate catches the lamp. */
export function litBox(ctx, x, y, w, h, radius, fill, light) {
  box(ctx, x, y, w, h, radius, fill);
  ctx.save();
  rr(ctx, x + 1, y + 1, w - 2, Math.max(2, h * 0.34), radius, radius);
  ctx.fillStyle = light;
  ctx.globalAlpha = 0.5;
  ctx.fill();
  ctx.restore();
}

/** A vertical gradient between two or more colour stops. */
export function vgrad(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (let index = 0; index < stops.length; index += 1) {
    g.addColorStop(index / (stops.length - 1), stops[index]);
  }
  return g;
}

/** A radial gradient: `inner` at the centre, `outer` at the rim. */
export function glow(ctx, cx, cy, radius, inner, outer) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

/** An ellipse of soft shadow at (cx, cy), the way every prop meets the shelf it stands on. */
export function contact(ctx, cx, cy, rx, ry, alpha) {
  ctx.save();
  ctx.fillStyle = `rgba(6, 10, 14, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Evenly spaced thin lines across a box: wood grain, paper rules, brickwork. */
export function hatch(ctx, x, y, w, h, gap, color, alpha, vertical) {
  ctx.save();
  rr(ctx, x, y, w, h, 1);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (vertical) {
    for (let px = x + gap; px < x + w; px += gap) {
      ctx.moveTo(px + 0.5, y);
      ctx.lineTo(px + 0.5, y + h);
    }
  } else {
    for (let py = y + gap; py < y + h; py += gap) {
      ctx.moveTo(x, py + 0.5);
      ctx.lineTo(x + w, py + 0.5);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** A warm lamp cone: a triangle from the bulb down with a soft falloff, clipped to the picture. */
export function lightCone(ctx, x, yTop, yBottom, spread, color, alpha) {
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 26, yTop);
  ctx.lineTo(x + 26, yTop);
  ctx.lineTo(x + spread, yBottom);
  ctx.lineTo(x - spread, yBottom);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Small bright flecks: stars in a window, dust in a lamplight, frost on glass. */
export function flecks(ctx, rng, x, y, w, h, count, colors) {
  ctx.save();
  for (let index = 0; index < count; index += 1) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const size = 0.7 + rng() * 1.6;
    ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor(rng() * colors.length))];
    ctx.globalAlpha = 0.35 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(px, py, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A sheet of paper with a slight tilt, its corner lifted by a shadow beneath it. */
export function sheet(ctx, x, y, w, h, turn, fill) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(turn);
  ctx.fillStyle = 'rgba(6, 10, 14, 0.32)';
  rr(ctx, -w / 2 + 2, -h / 2 + 3, w, h, 2);
  ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, -w / 2, -h / 2, w, h, 2);
  ctx.fill();
  ctx.restore();
}

/** Lines of handwriting on a sheet already drawn: no readable words, only the rhythm of them. */
export function writing(ctx, x, y, w, lines, color, alpha) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (let index = 0; index < lines; index += 1) {
    const py = y + index * 7;
    const length = w * (0.55 + ((index * 37) % 40) / 100);
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + length, py);
    ctx.stroke();
  }
  ctx.restore();
}

/** The scene's outer wall: a deep warm ground with a soft pool of lamplight in one corner. */
export function backdrop(ctx, warmX, warmY) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 610, 610, [PALETTE.wallLit, PALETTE.wall, PALETTE.wallDeep]);
  ctx.fillRect(0, 0, 610, 610);
  ctx.fillStyle = glow(ctx, warmX, warmY, 460, 'rgba(255, 196, 107, 0.30)', 'rgba(255, 196, 107, 0)');
  ctx.fillRect(0, 0, 610, 610);
}

/** A framed pinboard of paper slips, the sort that hangs in every back room. */
export function noticeBoard(ctx, x, y, w, h, slips) {
  box(ctx, x - 6, y - 6, w + 12, h + 12, 6, PALETTE.woodDark);
  box(ctx, x, y, w, h, 4, '#3d2c1d');
  ctx.save();
  for (let index = 0; index < slips; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const sx = x + 14 + col * (w - 28) / 3;
    const sy = y + 16 + row * 46;
    sheet(ctx, sx, sy, 58, 40, (index % 2 === 0 ? -0.04 : 0.05), index % 4 === 0 ? '#efe0bb' : PALETTE.paper);
    writing(ctx, sx + 8, sy + 12, 40, 3, '#6a5a44', 0.7);
    ctx.fillStyle = PALETTE.seal;
    ctx.beginPath();
    ctx.arc(sx + 29, sy + 6, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
