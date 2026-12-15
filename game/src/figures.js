// The flat shapes both prints are made of: balloons, clouds, tents, hangars, trucks, trees and the
// small crowd. Every shape takes plain numbers and paints in the one ink outline, so a change is a
// different argument in a scene file and never a different drawing routine.
import { INK, CREAM, ink } from './palette.js';

const OUT = 2.2;

/** A balloon: envelope with vertical gores, ropes and a basket, all pivoting on `tilt`. */
export function balloon(ctx, { x, y, r, tilt = 0, skin, basket = '#8a5a34', gores = 4, glow = null }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  if (glow) {
    const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.1);
    g.addColorStop(0, glow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  const top = -r * 1.06;
  const waist = r * 0.34;
  const foot = r * 0.94;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.bezierCurveTo(r * 0.92, top + r * 0.22, r * 1.02, r * 0.56, waist, foot);
  ctx.bezierCurveTo(r * 0.2, foot + r * 0.12, -r * 0.2, foot + r * 0.12, -waist, foot);
  ctx.bezierCurveTo(-r * 1.02, r * 0.56, -r * 0.92, top + r * 0.22, 0, top);
  ctx.closePath();
  ctx.fillStyle = skin[0];
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 1; i < gores; i++) {
    const t = i / gores;
    ctx.beginPath();
    const w0 = (t * 2 - 1) * r * 0.95;
    const w1 = (t * 2 - 1) * waist;
    ctx.moveTo(w0, top);
    ctx.quadraticCurveTo(w0 * 1.16, r * 0.1, w1, foot);
    ctx.lineTo(w1 + (r * 1.4) / gores, foot);
    ctx.quadraticCurveTo(w0 * 1.16 + (r * 1.4) / gores, r * 0.1, w0 + (r * 1.4) / gores, top);
    ctx.closePath();
    ctx.fillStyle = skin[i % skin.length];
    ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = OUT;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // Ropes and basket.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-waist * 0.8, foot);
  ctx.lineTo(-r * 0.2, foot + r * 0.36);
  ctx.moveTo(waist * 0.8, foot);
  ctx.lineTo(r * 0.2, foot + r * 0.36);
  ctx.stroke();
  const bw = r * 0.34;
  const bh = r * 0.3;
  ctx.beginPath();
  ctx.rect(-bw, foot + r * 0.36, bw * 2, bh);
  ctx.fillStyle = basket;
  ctx.fill();
  ctx.lineWidth = OUT;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

/** A cloud: three overlapping discs with a flat underside. */
export function cloud(ctx, { x, y, w, h, colour = CREAM, alpha = 0.9 }) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x - w * 0.3, y, h * 0.62, 0, Math.PI * 2);
  ctx.arc(x, y - h * 0.28, h * 0.86, 0, Math.PI * 2);
  ctx.arc(x + w * 0.32, y, h * 0.56, 0, Math.PI * 2);
  ctx.rect(x - w * 0.46, y, w * 0.92, h * 0.56);
  ctx.fill();
  ctx.restore();
}

/** A sun: a flat disc, with optional rays. */
export function sun(ctx, { x, y, r, colour, rays = 0, rayColour = colour }) {
  ctx.save();
  if (rays > 0) {
    ctx.strokeStyle = rayColour;
    ctx.lineWidth = r * 0.14;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28);
      ctx.lineTo(x + Math.cos(a) * r * 1.62, y + Math.sin(a) * r * 1.62);
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

/** A hill: a soft band filled to the bottom of the panel. */
export function hill(ctx, { x, y, w, h, colour }) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w * 0.1, y + h);
  ctx.quadraticCurveTo(x + w * 0.5, y - h * 0.35, x + w * 1.1, y + h);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

/** A marquee tent with a door and a pennant on its ridge. */
export function tent(ctx, { x, y, w, h, skin, door = 0, pennant = null }) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fillStyle = skin[0];
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 4; i++) {
    if (i % 2) continue;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + (i * w) / 4, y);
    ctx.lineTo(x - w / 2 + ((i + 1) * w) / 4, y);
    ctx.lineTo(x - w / 2 + ((i + 1) * w) / 4, y - h);
    ctx.closePath();
    ctx.fillStyle = skin[1];
    ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = OUT;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (door !== 0) {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.12, y);
    ctx.quadraticCurveTo(x, y - h * 0.34, x + w * 0.12, y);
    ctx.closePath();
    ctx.fillStyle = door;
    ctx.fill();
    ctx.stroke();
  }
  if (pennant) {
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x, y - h - 30);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - h - 30);
    if (pennant.dir > 0) ctx.lineTo(x + 34, y - h - 21);
    else ctx.lineTo(x - 34, y - h - 21);
    ctx.lineTo(x, y - h - 12);
    ctx.closePath();
    ctx.fillStyle = pennant.colour;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

/** A fence: rails between posts, `posts` of them. */
export function fence(ctx, { x, y, w, h, posts, colour }) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.68);
  ctx.lineTo(x + w, y - h * 0.62);
  ctx.moveTo(x, y - h * 0.32);
  ctx.lineTo(x + w, y - h * 0.26);
  ctx.stroke();
  for (let i = 0; i < posts; i++) {
    const px = x + (w * i) / Math.max(1, posts - 1);
    ctx.beginPath();
    ctx.rect(px - 2.6, y - h, 5.2, h);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  ctx.restore();
}

/** A tree: trunk and three canopy discs. */
export function tree(ctx, { x, y, h, canopy, trunk = '#6b4a2f' }) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - h * 0.05, y - h * 0.42, h * 0.1, h * 0.42);
  ctx.fillStyle = trunk;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - h * 0.62, h * 0.26, 0, Math.PI * 2);
  ctx.arc(x - h * 0.18, y - h * 0.48, h * 0.19, 0, Math.PI * 2);
  ctx.arc(x + h * 0.19, y - h * 0.5, h * 0.21, 0, Math.PI * 2);
  ctx.fillStyle = canopy;
  ctx.fill();
  ctx.restore();
}

/** A string of bunting between two points, `sag` pixels lower in the middle. */
export function bunting(ctx, { x1, y1, x2, y2, sag, flags, colours, skip = -1 }) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2);
  ctx.stroke();
  for (let i = 0; i < flags; i++) {
    const skipped = Array.isArray(skip) ? skip.includes(i) : i === skip;
    if (skipped) continue;
    const t = (i + 0.5) / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2;
    // Flags are drawn large enough to read when the print is shown at two thirds of its size.
    ctx.beginPath();
    ctx.moveTo(px - 10, py);
    ctx.lineTo(px + 10, py);
    ctx.lineTo(px, py + 21);
    ctx.closePath();
    ctx.fillStyle = colours[i % colours.length];
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.restore();
}

/** One standing figure: head, body, and an optional hat in its own colour. */
export function person(ctx, { x, y, h, coat, hat = null, skin = '#f0c9a0' }) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y - h * 0.82, h * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - h * 0.16, y);
  ctx.quadraticCurveTo(x - h * 0.2, y - h * 0.62, x, y - h * 0.66);
  ctx.quadraticCurveTo(x + h * 0.2, y - h * 0.62, x + h * 0.16, y);
  ctx.closePath();
  ctx.fillStyle = coat;
  ctx.fill();
  if (hat) {
    ctx.beginPath();
    ctx.arc(x, y - h * 0.86, h * 0.23, Math.PI, 0);
    ctx.fillStyle = hat;
    ctx.fill();
    ctx.beginPath();
    ctx.rect(x - h * 0.29, y - h * 0.875, h * 0.58, h * 0.08);
    ctx.fill();
  }
  ctx.restore();
}

/** A bird: two thin wings, big enough that one taking flight is a fair find. */
export function bird(ctx, { x, y, size = 9, colour = INK }) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.8, x, y);
  ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.8, x + size, y);
  ctx.stroke();
  ctx.restore();
}

/** A star: a four-point sparkle. */
export function star(ctx, { x, y, r, colour }) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

/** A lantern hanging from a point, with its glow. */
export function lantern(ctx, { x, y, r, colour, glow = null, lit = true }) {
  ctx.save();
  if (glow && lit) {
    const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 5.5);
    g.addColorStop(0, glow);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.rect(x - r, y - r * 1.25, r * 2, r * 2.4);
  ctx.fillStyle = lit ? colour : '#2a2f3d';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

/** Ground shadow: a squashed dark ellipse. */
export function shadow(ctx, { x, y, rx, ry, alpha = 0.18 }) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = ink(alpha);
  ctx.fill();
  ctx.restore();
}
