// Every shape the stall is made of. One painter per kind of object, each drawn in the print's own
// 604x596 space from the numbers in its plan item, so a change is a change to those numbers and the
// same object can be measured, moved, recoloured or left out. Nothing here is random: the same plan
// paints the same pixels on every machine, which is what makes ?seed= reproducible.
import { INK, darken, lighten, mix, wash } from './palette.js';
import { TYPE, chalk, roundRect, tracked } from './lettering.js';

const TAU = Math.PI * 2;

const fill = (ctx, x, y, w, h, colour) => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
};

function ellipse(ctx, x, y, rx, ry, colour, ink = INK, lineWidth = 1.8) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = colour;
  ctx.fill();
  if (ink) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }
}

function shadedEllipse(ctx, x, y, rx, ry, colour) {
  const gradient = ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 1, x, y, Math.max(rx, ry));
  gradient.addColorStop(0, lighten(colour, 0.32));
  gradient.addColorStop(0.62, colour);
  gradient.addColorStop(1, darken(colour, 0.28));
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

// ---- back wall and structure -------------------------------------------------------------------

function wall(ctx, { x, y, w, h, colour, shade }) {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  gradient.addColorStop(0, lighten(colour, 0.16));
  gradient.addColorStop(0.55, colour);
  gradient.addColorStop(1, shade);
  fill(ctx, x, y, w, h, gradient);
  ctx.save();
  ctx.globalAlpha = 0.1;
  for (let row = 0; row < 9; row += 1) {
    fill(ctx, x, y + 26 + row * 34, w, 1.4, INK);
  }
  ctx.restore();
}

function beam(ctx, { x, y, w, h, colour }) {
  fill(ctx, x, y, w, h, colour);
  fill(ctx, x, y + 2, w, 2.2, lighten(colour, 0.34));
  fill(ctx, x, y + h - 3, w, 2, darken(colour, 0.4));
}

function sign(ctx, { x, y, w, h, colour, text, sub }) {
  roundRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 3);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = wash('#ffe6ae', 0.7);
  ctx.stroke();
  tracked(ctx, text, x + w / 2, y + h * 0.42, {
    size: 30, spacing: 4.2, align: 'center', colour: '#ffe9b8', weight: 900,
  });
  tracked(ctx, sub, x + w / 2, y + h * 0.74, {
    size: 11, spacing: 2.6, align: 'center', colour: '#f3c98b', weight: 700, font: TYPE.mono,
  });
  for (const stud of [x + 15, x + w - 15]) {
    ellipse(ctx, stud, y + h / 2, 3.4, 3.4, '#ffd47a', INK, 1.2);
  }
}

function awning(ctx, { x, y, w, h, stripeA, stripeB, count, highlight }) {
  const step = w / count;
  for (let i = 0; i < count; i += 1) {
    const stripe = i % 2 === 0 ? stripeA : stripeB;
    const colour = highlight && highlight.index === i ? highlight.colour : stripe;
    fill(ctx, x + i * step, y, step + 1, h, colour);
    ctx.beginPath();
    ctx.arc(x + i * step + step / 2, y + h, step / 2, 0, Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = wash(INK, 0.55);
    ctx.stroke();
  }
  fill(ctx, x, y, w, 5, darken(stripeA, 0.45));
  ctx.save();
  ctx.globalAlpha = 0.22;
  fill(ctx, x, y + h - 2, w, 26, INK);
  ctx.restore();
}

function post(ctx, { x, y, h, w, colour }) {
  fill(ctx, x - w / 2, y, w, h, colour);
  fill(ctx, x - w / 2 + 2, y, 2.4, h, lighten(colour, 0.26));
  fill(ctx, x + w / 2 - 4, y, 3, h, darken(colour, 0.36));
}

function shelf(ctx, { x, y, w, h, colour }) {
  fill(ctx, x, y, w, h, colour);
  fill(ctx, x, y, w, 2.6, lighten(colour, 0.4));
  fill(ctx, x, y + h - 3, w, 3, darken(colour, 0.42));
  for (const bx of [x + 12, x + w / 2 - 22, x + w - 46]) {
    ctx.beginPath();
    ctx.moveTo(bx, y + h);
    ctx.lineTo(bx + 34, y + h);
    ctx.lineTo(bx + 17, y + h + 15);
    ctx.closePath();
    ctx.fillStyle = darken(colour, 0.3);
    ctx.fill();
  }
}

function drawers(ctx, { x, y, w, h, colour, face, handle, missingHandle = -1 }) {
  const count = 4;
  const gap = 8;
  const dw = (w - gap * (count + 1)) / count;
  for (let i = 0; i < count; i += 1) {
    const dx = x + gap + i * (dw + gap);
    roundRect(ctx, dx, y, dw, h, 4);
    ctx.fillStyle = face;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = darken(colour, 0.5);
    ctx.stroke();
    roundRect(ctx, dx + 4, y + 4, dw - 8, h * 0.34, 3);
    ctx.fillStyle = wash('#ffe3ac', 0.35);
    ctx.fill();
    const labelW = dw * 0.58;
    roundRect(ctx, dx + (dw - labelW) / 2, y + h * 0.52, labelW, h * 0.26, 2);
    ctx.fillStyle = '#f4e3c2';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = wash(INK, 0.55);
    ctx.stroke();
    for (let line = 0; line < 2; line += 1) {
      fill(ctx, dx + (dw - labelW) / 2 + 3, y + h * 0.57 + line * 5, labelW - 6, 1.4, wash(INK, 0.45));
    }
    if (i !== missingHandle) ellipse(ctx, dx + dw / 2, y + h * 0.26, 6.4, 6.4, handle, INK, 1.6);
  }
}

function cloth(ctx, { x, y, w, h, colour, edge }) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h * 0.72);
  for (let i = 6; i >= 0; i -= 1) {
    const px = x + (w * i) / 6;
    ctx.lineTo(px, y + h * (i % 2 ? 0.92 : 0.78));
  }
  ctx.closePath();
  const fold = ctx.createLinearGradient(x, y, x + w, y);
  fold.addColorStop(0, colour);
  fold.addColorStop(0.5, lighten(colour, 0.18));
  fold.addColorStop(1, darken(colour, 0.18));
  ctx.fillStyle = fold;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  for (let i = 1; i < 5; i += 1) {
    const px = x + (w * i) / 5;
    ctx.beginPath();
    ctx.moveTo(px, y + 3);
    ctx.lineTo(px, y + h * 0.74);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(edge, 0.55);
    ctx.stroke();
  }
}

// ---- the goods ---------------------------------------------------------------------------------

function jar(ctx, { x, y, w, h, contents, lid, tag }) {
  const glass = '#dfeef2';
  roundRect(ctx, x, y + h * 0.18, w, h * 0.82, 5);
  ctx.fillStyle = glass;
  ctx.fill();
  const level = y + h * 0.26;
  ctx.save();
  roundRect(ctx, x, y + h * 0.18, w, h * 0.82, 5);
  ctx.clip();
  fill(ctx, x, level, w, y + h - level, contents);
  fill(ctx, x, level, w, 3, lighten(contents, 0.45));
  ctx.globalAlpha = 0.16;
  fill(ctx, x + w * 0.16, y, w * 0.16, h, '#ffffff');
  ctx.restore();
  roundRect(ctx, x, y + h * 0.18, w, h * 0.82, 5);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, x - 1.5, y, w + 3, h * 0.2, 3);
  ctx.fillStyle = lid;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  fill(ctx, x + 2, y + 2.5, w - 4, 2, lighten(lid, 0.4));
  const tagW = w * 0.72;
  roundRect(ctx, x + (w - tagW) / 2, y + h * 0.6, tagW, h * 0.2, 2);
  ctx.fillStyle = '#f6ead0';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = wash(INK, 0.6);
  ctx.stroke();
  for (let i = 0; i < 2; i += 1) {
    fill(ctx, x + (w - tagW) / 2 + 2, y + h * 0.66 + i * 5, tagW - 4, 1.6, wash(INK, 0.5));
  }
  if (tag) {
    tracked(ctx, tag, x + w / 2, y + h * 0.42, { size: 7, spacing: 0.6, align: 'center', colour: '#3a2417' });
  }
}

function sack(ctx, { x, y, w, h, colour, contents }) {
  ctx.beginPath();
  ctx.moveTo(x + w * 0.26, y + h * 0.2);
  ctx.bezierCurveTo(x - w * 0.06, y + h * 0.55, x + w * 0.04, y + h, x + w * 0.5, y + h);
  ctx.bezierCurveTo(x + w * 0.96, y + h, x + w * 1.06, y + h * 0.55, x + w * 0.74, y + h * 0.2);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ellipse(ctx, x + w * 0.5, y + h * 0.22, w * 0.38, h * 0.16, contents, null);
  fill(ctx, x + w * 0.1, y + h * 0.62, w * 0.3, h * 0.4, wash(INK, 0.12));
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.24, y + h * 0.22);
  ctx.lineTo(x + w * 0.76, y + h * 0.22);
  ctx.lineTo(x + w * 0.68, y - h * 0.04);
  ctx.lineTo(x + w * 0.32, y - h * 0.04);
  ctx.closePath();
  ctx.fillStyle = darken(colour, 0.16);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  fill(ctx, x + w * 0.26, y + h * 0.1, w * 0.48, 4, darken(colour, 0.45));
}

function tin(ctx, { x, y, w, h, colour, band }) {
  roundRect(ctx, x, y + h * 0.1, w, h * 0.9, 4);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  fill(ctx, x + 1, y + h * 0.36, w - 2, h * 0.34, band);
  fill(ctx, x + 1, y + h * 0.36, w - 2, 2, lighten(band, 0.4));
  ellipse(ctx, x + w / 2, y + h * 0.11, w / 2, 4.6, lighten(colour, 0.3), INK, 1.6);
  fill(ctx, x + w * 0.18, y + h * 0.14, w * 0.1, h * 0.82, wash('#ffffff', 0.24));
}

function bowl(ctx, { x, y, w, h, colour, contents, specks }) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x, y + h, x + w, y + h, x + w, y);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 2, y);
  ctx.bezierCurveTo(x + 2, y + h - 2, x + w - 2, y + h - 2, x + w - 2, y);
  ctx.closePath();
  ctx.clip();
  ellipse(ctx, x + w / 2, y + h * 0.06, w * 0.46, h * 0.4, contents, null);
  fill(ctx, x + w * 0.1, y + h * 0.7, w * 0.3, h * 0.5, wash(INK, 0.18));
  ctx.restore();
  ellipse(ctx, x + w / 2, y, w / 2, 5.2, lighten(contents, 0.1), INK, 1.6);
  for (let i = 0; i < specks; i += 1) {
    const sx = x + w * (0.24 + i * 0.13);
    ellipse(ctx, sx, y - 1 - (i % 2) * 2.4, 2.6, 2, darken(contents, 0.4), null);
  }
}

function cone(ctx, { x, y, w, h, colour, tag, tagColour }) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.14, y + h * 0.16, x + w * 0.5, y + h * 0.06);
  ctx.quadraticCurveTo(x + w * 0.86, y + h * 0.16, x + w, y + h);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
  gradient.addColorStop(0, lighten(colour, 0.24));
  gradient.addColorStop(0.48, colour);
  gradient.addColorStop(1, darken(colour, 0.3));
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 5; i += 1) {
    const t = 0.2 + i * 0.16;
    ctx.beginPath();
    ctx.moveTo(x + w * t, y + h * (0.5 + t * 0.5));
    ctx.quadraticCurveTo(x + w * (t + 0.06), y + h * 0.72, x + w * (t + 0.13), y + h * (0.94 - t * 0.2));
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = wash('#ffffff', 0.55);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, x + w / 2, y + h, w / 2, 7, darken(colour, 0.2), INK, 1.8);
  // The price label is pinned on the cone's own lower third, never below its base, so it stays in
  // front of the stall counter that is painted after the piles.
  const tagW = Math.min(w * 0.86, 96);
  const tagY = y + h - 34;
  roundRect(ctx, x + (w - tagW) / 2, tagY, tagW, 22, 3);
  ctx.fillStyle = tagColour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  tracked(ctx, tag, x + w / 2, tagY + 12, {
    size: 11, spacing: 1.5, align: 'center', colour: INK, weight: 900,
  });
}

function crate(ctx, { x, y, w, h, colour }) {
  roundRect(ctx, x, y, w, h, 3);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.32;
  for (let i = 1; i < 4; i += 1) fill(ctx, x + 2, y + (h * i) / 4, w - 4, 2, INK);
  fill(ctx, x + w / 2 - 1.5, y + 2, 3, h - 4, INK);
  ctx.restore();
}

// ---- the counter -------------------------------------------------------------------------------

function counter(ctx, { x, y, w, h, top, front, trim }) {
  fill(ctx, x, y, w, h, front);
  const band = ctx.createLinearGradient(0, y, 0, y + h);
  band.addColorStop(0, lighten(front, 0.12));
  band.addColorStop(1, darken(front, 0.24));
  fill(ctx, x, y, w, h, band);
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 7; i += 1) {
    const cx = x + 42 + i * ((w - 84) / 6);
    ctx.beginPath();
    ctx.moveTo(cx, y + 46);
    ctx.lineTo(cx + 20, y + 82);
    ctx.lineTo(cx, y + 118);
    ctx.lineTo(cx - 20, y + 82);
    ctx.closePath();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = trim;
    ctx.stroke();
  }
  ctx.restore();
  fill(ctx, x, y, w, 16, top);
  fill(ctx, x, y, w, 3, lighten(top, 0.4));
  fill(ctx, x, y + 20, w, 3, wash(INK, 0.45));
  fill(ctx, x, y + h - 10, w, 10, darken(front, 0.45));
  ctx.save();
  ctx.globalAlpha = 0.24;
  fill(ctx, x, y + 24, w, 16, INK);
  ctx.restore();
}

function scale(ctx, { x, y, w, h, brass, pan }) {
  const cx = x + w / 2;
  fill(ctx, cx - 3, y + 16, 6, h - 16, brass);
  fill(ctx, cx - 18, y + h - 6, 36, 7, darken(brass, 0.35));
  ellipse(ctx, cx, y + h, 19, 6, darken(brass, 0.2), INK, 1.8);
  fill(ctx, cx - 3, y + 10, 6, 10, darken(brass, 0.25));
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 6, y + 6);
  ctx.lineTo(cx + w / 2 - 6, y + 6);
  ctx.lineWidth = 5;
  ctx.strokeStyle = brass;
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ellipse(ctx, cx, y + 6, 6, 6, lighten(brass, 0.3), INK, 1.6);
  for (const side of [-1, 1]) {
    const px = cx + side * (w / 2 - 10);
    for (const dx of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(px + dx * 0.4, y + 9);
      ctx.lineTo(px + dx, y + 30);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ellipse(ctx, px, y + 33, 18, 6.5, pan, INK, 1.8);
  }
}

function lantern(ctx, { x, y, h, brass, lit, glow }) {
  // Hung from the awning: a cord above the body, a brass hood, a glass box and, when lit, a halo that
  // stays inside the print so a change's ring can close around it.
  fill(ctx, x - 1.4, y - h, 2.8, h * 0.36, INK);
  const top = y - h * 0.64;
  if (lit > 0) {
    const radius = h * 0.78;
    const halo = ctx.createRadialGradient(x, top + h * 0.3, 2, x, top + h * 0.3, radius);
    halo.addColorStop(0, wash(glow, 0.5 * lit));
    halo.addColorStop(0.46, wash(glow, 0.15 * lit));
    halo.addColorStop(1, wash(glow, 0));
    ctx.beginPath();
    ctx.arc(x, top + h * 0.3, radius, 0, TAU);
    ctx.fillStyle = halo;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(x - h * 0.26, top);
  ctx.lineTo(x + h * 0.26, top);
  ctx.lineTo(x + h * 0.16, top - h * 0.18);
  ctx.lineTo(x - h * 0.16, top - h * 0.18);
  ctx.closePath();
  ctx.fillStyle = brass;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, x - h * 0.15, top, h * 0.3, h * 0.32, 3);
  ctx.fillStyle = lit > 0 ? mix('#3a2a1a', glow, 0.74 * lit) : '#37312b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  fill(ctx, x - 2, top - h * 0.18, 4, h * 0.18, darken(brass, 0.3));
}

function slate(ctx, { x, y, w, h, lines, frame }) {
  roundRect(ctx, x, y, w, h, 3);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 2);
  ctx.fillStyle = '#25322c';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = wash('#dff2e4', 0.25);
  ctx.stroke();
  lines.forEach((line, index) => {
    chalk(ctx, line.text, x + w / 2, y + 24 + index * 17, {
      size: line.size ?? 12, colour: line.colour ?? '#f4f8ef', align: 'center', spacing: 1.1,
    });
  });
}

// ---- hanging strings and the cat ----------------------------------------------------------------

function chilliString(ctx, { x, y, h, count, colour, thread }) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = thread;
  ctx.stroke();
  for (let i = 0; i < count; i += 1) {
    const at = y + 10 + i * ((h - 12) / count);
    const side = i % 2 === 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x, at);
    ctx.rotate(side * 0.42);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * 9, 6, side * 11, 22, side * 3, 30);
    ctx.bezierCurveTo(-side * 1, 22, -side * 3, 8, 0, 0);
    ctx.closePath();
    ctx.fillStyle = i % 3 === 0 ? darken(colour, 0.18) : colour;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(side * 2, -5);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3f6b32';
    ctx.stroke();
    ctx.restore();
  }
}

function garlic(ctx, { x, y, h, count, skin, thread }) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = thread;
  ctx.stroke();
  for (let i = 0; i < count; i += 1) {
    const at = y + 12 + i * ((h - 16) / count);
    ellipse(ctx, x, at, 11, 9, skin, INK, 1.5);
    ctx.save();
    ctx.globalAlpha = 0.4;
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, at - 6);
      ctx.quadraticCurveTo(x + dx * 1.4, at, x + dx, at + 6);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#9d8256';
      ctx.stroke();
    }
    ctx.restore();
    fill(ctx, x - 1, at - 11, 2, 4, '#7d6a45');
  }
}

function cat(ctx, { x, y, r, fur, furDark, stripe, tail }) {
  // Curled asleep on the counter: a body ellipse, a head resting on it, ears, a closed eye and a tail
  // that curls the way `tail` says, which is what one of the night pass's changes turns around.
  ellipse(ctx, x, y, r, r * 0.62, fur, INK, 2);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.62, 0, 0, TAU);
  ctx.clip();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * r * 0.34 - 6, y - r);
    ctx.quadraticCurveTo(x + i * r * 0.34 + 4, y, x + i * r * 0.34 - 6, y + r);
    ctx.lineWidth = 5;
    ctx.strokeStyle = wash(stripe, 0.55);
    ctx.stroke();
  }
  fill(ctx, x - r, y + r * 0.2, r * 2, r, wash(INK, 0.1));
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + tail * r * 0.5, y + r * 0.42);
  ctx.bezierCurveTo(x + tail * r * 1.3, y + r * 0.7, x + tail * r * 1.32, y - r * 0.1, x + tail * r * 0.92, y - r * 0.24);
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.strokeStyle = furDark;
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = fur;
  ctx.stroke();
  const hx = x - tail * r * 0.46;
  const hy = y - r * 0.34;
  ellipse(ctx, hx, hy, r * 0.44, r * 0.4, fur, INK, 2);
  for (const ear of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx + ear * r * 0.3, hy - r * 0.28);
    ctx.lineTo(hx + ear * r * 0.1, hy - r * 0.62);
    ctx.lineTo(hx - ear * r * 0.02, hy - r * 0.26);
    ctx.closePath();
    ctx.fillStyle = fur;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(hx - r * 0.2, hy + r * 0.02);
  ctx.quadraticCurveTo(hx - r * 0.08, hy + r * 0.1, hx + r * 0.02, hy + r * 0.02);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx + r * 0.12, hy + r * 0.02);
  ctx.quadraticCurveTo(hx + r * 0.24, hy + r * 0.1, hx + r * 0.34, hy + r * 0.02);
  ctx.stroke();
  ellipse(ctx, hx + r * 0.06, hy + r * 0.19, 2.6, 2, darken(fur, 0.5), null);
}

function lemons(ctx, { x, y, w, r, colour, bowlColour, count }) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + 2, y + 26, x + w - 2, y + 26, x + w, y);
  ctx.closePath();
  ctx.fillStyle = bowlColour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // Seven places in the bowl; `count` is how many lemons are actually in it, front row first, so a
  // missing lemon leaves a bare patch of bowl rather than reshuffling the rest.
  const spots = [
    [0.2, -0.5], [0.42, -0.86], [0.64, -0.86], [0.84, -0.5], [0.32, -0.18], [0.56, -0.2], [0.78, -0.16],
  ];
  spots.slice(0, Math.max(0, Math.min(spots.length, count ?? spots.length))).forEach(([sx, sy], index) => {
    const px = x + w * sx;
    const tone = index % 3 === 0 ? lighten(colour, 0.12) : index % 3 === 1 ? colour : darken(colour, 0.08);
    shadedEllipse(ctx, px, y + sy * r, r, r * 0.82, tone);
  });
}

// ---- assembly ----------------------------------------------------------------------------------

const PAINTERS = {
  __proto__: null,
  wall, beam, sign, awning, post, shelf, jar, sack, tin, bowl, cone, crate, counter, scale,
  lantern, slate, chilliString, garlic, cat, lemons, drawers, cloth,
};

export function byId(plan, id) {
  const item = plan.find((entry) => entry.id === id);
  if (!item) throw new Error(`unknown plan id ${id}`);
  return item;
}

/** Paint a whole plan, in order, in its own local space. The caller clips to the print. */
export function paintPlan(ctx, plan) {
  ctx.save();
  try {
    for (const item of plan) {
      const paint = PAINTERS[item.kind];
      if (!paint) throw new Error(`unknown plan kind ${item.kind}`);
      paint(ctx, item);
    }
  } finally {
    ctx.restore();
  }
}
