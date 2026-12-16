// Every shape the stall is made of: one painter per kind of object, each drawn in the print's own
// 604x596 space from the numbers in its plan item. A change to those numbers is a change to the
// picture, so the same painter serves both prints and the difference between them is measurable.
// Flat poster shapes, a dark ink outline and one highlight or shade each, so every object still
// reads as a shape when the whole board is scaled down into a judge's contact sheet cell.
import { INK, darken, lighten, wash } from './palette.js';
import { TYPE, chalk, roundRect, tracked, trackedWidth } from './lettering.js';

const TAU = Math.PI * 2;

const box = (ctx, x, y, w, h, colour) => {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
};

function ellipse(ctx, x, y, rx, ry, colour, ink = INK, width = 1.8) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = colour;
  ctx.fill();
  if (ink) {
    ctx.lineWidth = width;
    ctx.strokeStyle = ink;
    ctx.stroke();
  }
}

/** A round object lit from the upper left: a radial shade from a lightened tone to a darkened one. */
function round(ctx, x, y, rx, ry, colour) {
  const shade = ctx.createRadialGradient(x - rx * 0.34, y - ry * 0.42, 1, x, y, Math.max(rx, ry));
  shade.addColorStop(0, lighten(colour, 0.32));
  shade.addColorStop(0.62, colour);
  shade.addColorStop(1, darken(colour, 0.3));
  ellipse(ctx, x, y, rx, ry, shade);
}

// ---- the stall's structure ---------------------------------------------------------------------

function wall(ctx, { x, y, w, h, colour, shade }) {
  const band = ctx.createLinearGradient(x, y, x, y + h);
  band.addColorStop(0, lighten(colour, 0.14));
  band.addColorStop(0.58, colour);
  band.addColorStop(1, shade);
  box(ctx, x, y, w, h, band);
  // Faint board lines, so the wall is a surface and not a flat field of colour.
  ctx.save();
  ctx.globalAlpha = 0.09;
  for (let row = 0; row < 9; row += 1) box(ctx, x, y + 26 + row * 34, w, 1.4, INK);
  ctx.restore();
}

function awning(ctx, { x, y, w, h, stripeA, stripeB, count }) {
  const step = w / count;
  for (let i = 0; i < count; i += 1) {
    const colour = i % 2 === 0 ? stripeA : stripeB;
    box(ctx, x + i * step, y, step + 1, h, colour);
    ctx.beginPath();
    ctx.arc(x + i * step + step / 2, y + h, step / 2, 0, Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = wash(INK, 0.5);
    ctx.stroke();
  }
  box(ctx, x, y, w, 5, darken(stripeA, 0.42));
  ctx.save();
  ctx.globalAlpha = 0.2;
  box(ctx, x, y + h - 2, w, 22, INK);
  ctx.restore();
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
    size: 29, spacing: 4, align: 'center', colour: '#ffe9b8', weight: 900,
  });
  tracked(ctx, sub, x + w / 2, y + h * 0.75, {
    size: 11, spacing: 2.4, align: 'center', colour: '#f3c98b', font: TYPE.mono,
  });
  for (const stud of [x + 15, x + w - 15]) ellipse(ctx, stud, y + h / 2, 3.4, 3.4, '#ffd47a', INK, 1.2);
}

function shelf(ctx, { x, y, w, h, colour }) {
  box(ctx, x, y, w, h, colour);
  box(ctx, x, y, w, 2.6, lighten(colour, 0.4));
  box(ctx, x, y + h - 3, w, 3, darken(colour, 0.42));
  for (const bx of [x + 14, x + w / 2 - 20, x + w - 48]) {
    ctx.beginPath();
    ctx.moveTo(bx, y + h);
    ctx.lineTo(bx + 34, y + h);
    ctx.lineTo(bx + 17, y + h + 15);
    ctx.closePath();
    ctx.fillStyle = darken(colour, 0.3);
    ctx.fill();
  }
}

function lantern(ctx, { x, y, h, brass, lit, glow }) {
  // Hung from the awning: a cord above the body, a brass hood, a glass box and, lit, a halo that
  // stays inside the print so a change's ring can close around it.
  box(ctx, x - 1.4, y - h, 2.8, h * 0.36, INK);
  const top = y - h * 0.64;
  if (lit > 0) {
    const radius = h * 0.76;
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
  ctx.fillStyle = lit > 0 ? wash(glow, 0.88) : '#37312b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  box(ctx, x - 2, top - h * 0.18, 4, h * 0.18, darken(brass, 0.3));
}

function chilliString(ctx, { x, y, h, count, colour, thread }) {
  // A thread with `count` pods hung down it, alternating sides. The pods are pitched evenly from the
  // top, so dropping the last one leaves a visible gap at the foot rather than moving the others.
  box(ctx, x - 0.8, y, 1.6, h, thread);
  for (let i = 0; i < count; i += 1) {
    const at = y + 9 + i * ((h - 12) / Math.max(1, count));
    const side = i % 2 === 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x, at);
    ctx.rotate(side * 0.4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * 9, 6, side * 11, 21, side * 3, 29);
    ctx.bezierCurveTo(-side * 1, 21, -side * 3, 8, 0, 0);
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
  // A braid of bulbs on a thread, pitched evenly from the top like the chillies, so losing the last
  // bulb leaves a bare stretch of thread rather than re-spacing the rest.
  box(ctx, x - 0.8, y, 1.6, h, thread);
  for (let i = 0; i < count; i += 1) {
    const at = y + 11 + i * ((h - 14) / Math.max(1, count));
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
    box(ctx, x - 1, at - 11, 2, 4, '#7d6a45');
  }
}

function slate(ctx, { x, y, w, h, frame, lines }) {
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
    // A long line is set smaller until it fits the board, so a replaced word never runs off it.
    let size = line.size ?? 12;
    while (size > 7 && trackedWidth(ctx, line.text, 1.1, size) > w - 26) size -= 1;
    chalk(ctx, line.text, x + w / 2, y + 24 + index * 17, {
      size, colour: line.colour ?? '#f4f8ef', align: 'center', spacing: 1.1,
    });
  });
}

// ---- the goods ---------------------------------------------------------------------------------

function jar(ctx, { x, y, w, h, contents, lid, tag }) {
  const glass = '#dfeef2';
  roundRect(ctx, x, y + h * 0.18, w, h * 0.82, 5);
  ctx.fillStyle = glass;
  ctx.fill();
  const level = y + h * 0.28;
  ctx.save();
  roundRect(ctx, x, y + h * 0.18, w, h * 0.82, 5);
  ctx.clip();
  box(ctx, x, level, w, y + h - level, contents);
  box(ctx, x, level, w, 3, lighten(contents, 0.45));
  ctx.globalAlpha = 0.16;
  box(ctx, x + w * 0.16, y, w * 0.16, h, '#ffffff');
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
  box(ctx, x + 2, y + 2.5, w - 4, 2, lighten(lid, 0.4));
  const tagW = w * 0.8;
  roundRect(ctx, x + (w - tagW) / 2, y + h * 0.58, tagW, h * 0.24, 2);
  ctx.fillStyle = '#f6ead0';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = wash(INK, 0.6);
  ctx.stroke();
  tracked(ctx, tag, x + w / 2, y + h * 0.7, {
    size: 7, spacing: 0.5, align: 'center', colour: '#3a2417', weight: 800,
  });
}

function tin(ctx, { x, y, w, h, colour, band }) {
  roundRect(ctx, x, y + h * 0.1, w, h * 0.9, 4);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  box(ctx, x + 1, y + h * 0.36, w - 2, h * 0.34, band);
  box(ctx, x + 1, y + h * 0.36, w - 2, 2, lighten(band, 0.4));
  ellipse(ctx, x + w / 2, y + h * 0.11, w / 2, 4.6, lighten(colour, 0.3), INK, 1.6);
  box(ctx, x + w * 0.18, y + h * 0.14, w * 0.1, h * 0.82, wash('#ffffff', 0.22));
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
  ellipse(ctx, x + w * 0.5, y + h * 0.22, w * 0.36, h * 0.15, contents, null);
  box(ctx, x + w * 0.1, y + h * 0.62, w * 0.3, h * 0.4, wash(INK, 0.12));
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
  box(ctx, x + w * 0.26, y + h * 0.1, w * 0.48, 4, darken(colour, 0.45));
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
  ellipse(ctx, x + w / 2, y + h * 0.08, w * 0.46, h * 0.4, contents, null);
  box(ctx, x + w * 0.1, y + h * 0.7, w * 0.3, h * 0.5, wash(INK, 0.18));
  ctx.restore();
  ellipse(ctx, x + w / 2, y, w / 2, 5.2, lighten(contents, 0.1), INK, 1.6);
  for (let i = 0; i < specks; i += 1) {
    ellipse(ctx, x + w * (0.24 + i * 0.15), y - 1 - (i % 2) * 2.4, 2.6, 2, darken(contents, 0.4), null);
  }
}

function cone(ctx, { x, y, w, h, colour, tag, tagColour }) {
  // A heaped cone of ground spice: a tapering mound, lit left, shaded right, with its price label
  // pinned on the cone's own lower third so the label always sits in front of it.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.14, y + h * 0.16, x + w * 0.5, y + h * 0.06);
  ctx.quadraticCurveTo(x + w * 0.86, y + h * 0.16, x + w, y + h);
  ctx.closePath();
  const mound = ctx.createLinearGradient(x, y, x + w, y + h);
  mound.addColorStop(0, lighten(colour, 0.24));
  mound.addColorStop(0.48, colour);
  mound.addColorStop(1, darken(colour, 0.3));
  ctx.fillStyle = mound;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 4; i += 1) {
    const t = 0.24 + i * 0.16;
    ctx.beginPath();
    ctx.moveTo(x + w * t, y + h * (0.52 + t * 0.4));
    ctx.quadraticCurveTo(x + w * (t + 0.06), y + h * 0.74, x + w * (t + 0.12), y + h * (0.93 - t * 0.2));
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = wash('#ffffff', 0.55);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, x + w / 2, y + h, w / 2, 7, darken(colour, 0.2), INK, 1.8);
  const tagW = Math.min(w * 0.86, 96);
  const tagY = y + h - 34;
  roundRect(ctx, x + (w - tagW) / 2, tagY, tagW, 22, 3);
  ctx.fillStyle = tagColour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  tracked(ctx, tag, x + w / 2, tagY + 12, {
    size: 11, spacing: 1.4, align: 'center', colour: INK, weight: 900,
  });
}

function scale(ctx, { x, y, w, h, brass, pan }) {
  const cx = x + w / 2;
  box(ctx, cx - 3, y + 16, 6, h - 16, brass);
  ellipse(ctx, cx, y + h, 19, 6, darken(brass, 0.2), INK, 1.8);
  box(ctx, cx - 18, y + h - 6, 36, 7, darken(brass, 0.35));
  box(ctx, cx - 3, y + 10, 6, 10, darken(brass, 0.25));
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

// ---- the counter -------------------------------------------------------------------------------

function counter(ctx, { x, y, w, h, top, front, trim }) {
  const band = ctx.createLinearGradient(0, y, 0, y + h);
  band.addColorStop(0, lighten(front, 0.12));
  band.addColorStop(1, darken(front, 0.24));
  box(ctx, x, y, w, h, band);
  ctx.save();
  ctx.globalAlpha = 0.45;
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
  box(ctx, x, y, w, 16, top);
  box(ctx, x, y, w, 3, lighten(top, 0.4));
  box(ctx, x, y + 20, w, 3, wash(INK, 0.45));
  box(ctx, x, y + h - 10, w, 10, darken(front, 0.45));
}

function drawers(ctx, { x, y, w, h, face, colour, handle, missingHandle = -1 }) {
  // Four drawers in a row. The one at `missingHandle` has no pull, which is a change a reader can see
  // only by counting the pulls across the row.
  const gap = 8;
  const dw = (w - gap * 5) / 4;
  for (let i = 0; i < 4; i += 1) {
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
    ctx.strokeStyle = wash(INK, 0.5);
    ctx.stroke();
    for (let line = 0; line < 2; line += 1) {
      box(ctx, dx + (dw - labelW) / 2 + 3, y + h * 0.57 + line * 5, labelW - 6, 1.4, wash(INK, 0.45));
    }
    if (i !== missingHandle) ellipse(ctx, dx + dw / 2, y + h * 0.25, 6, 6, handle, INK, 1.6);
  }
}

function cloth(ctx, { x, y, w, h, colour, edge }) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h * 0.72);
  for (let i = 6; i >= 0; i -= 1) ctx.lineTo(x + (w * i) / 6, y + h * (i % 2 ? 0.92 : 0.78));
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
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 4, y + 3);
    ctx.lineTo(x + (w * i) / 4, y + h * 0.74);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(edge, 0.5);
    ctx.stroke();
  }
}

function cat(ctx, { x, y, r, fur, furDark, stripe, tail }) {
  // Curled asleep on the counter. `tail` is +1 or -1 and turns the curl to that side, which is a
  // difference a reader has to look for among the marks of the fur.
  ellipse(ctx, x, y, r, r * 0.6, fur, INK, 2);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.6, 0, 0, TAU);
  ctx.clip();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * r * 0.34 - 6, y - r);
    ctx.quadraticCurveTo(x + i * r * 0.34 + 4, y, x + i * r * 0.34 - 6, y + r);
    ctx.lineWidth = 5;
    ctx.strokeStyle = wash(stripe, 0.55);
    ctx.stroke();
  }
  box(ctx, x - r, y + r * 0.2, r * 2, r, wash(INK, 0.1));
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + tail * r * 0.5, y + r * 0.4);
  ctx.bezierCurveTo(x + tail * r * 1.28, y + r * 0.66, x + tail * r * 1.3, y - r * 0.1, x + tail * r * 0.9, y - r * 0.22);
  ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.strokeStyle = furDark;
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = fur;
  ctx.stroke();
  const hx = x - tail * r * 0.44;
  const hy = y - r * 0.32;
  ellipse(ctx, hx, hy, r * 0.42, r * 0.38, fur, INK, 2);
  for (const ear of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx + ear * r * 0.3, hy - r * 0.26);
    ctx.lineTo(hx + ear * r * 0.1, hy - r * 0.6);
    ctx.lineTo(hx - ear * r * 0.02, hy - r * 0.24);
    ctx.closePath();
    ctx.fillStyle = fur;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  for (const eye of [-0.2, 0.16]) {
    ctx.beginPath();
    ctx.moveTo(hx + r * eye, hy + r * 0.02);
    ctx.quadraticCurveTo(hx + r * (eye + 0.09), hy + r * 0.1, hx + r * (eye + 0.18), hy + r * 0.02);
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ellipse(ctx, hx + r * 0.06, hy + r * 0.18, 2.6, 2, darken(fur, 0.5), null);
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
  // Seven places in the dish; `count` is how many lemons are in it, taken from the end, so a missing
  // lemon leaves a bare patch of bowl and the rest stay where they were.
  const places = [
    [0.2, -0.5], [0.42, -0.86], [0.64, -0.86], [0.84, -0.5], [0.32, -0.18], [0.56, -0.2], [0.78, -0.16],
  ];
  const shown = Math.max(0, Math.min(places.length, count ?? places.length));
  places.slice(0, shown).forEach(([sx, sy], index) => {
    const tone = index % 3 === 0 ? lighten(colour, 0.12) : index % 3 === 1 ? colour : darken(colour, 0.08);
    round(ctx, x + w * sx, y + sy * r, r, r * 0.82, tone);
  });
}

// ---- assembly ----------------------------------------------------------------------------------

const PAINTERS = {
  __proto__: null,
  wall, awning, sign, shelf, lantern, chilliString, garlic, slate, jar, tin, sack, bowl, cone, scale,
  counter, drawers, cloth, cat, lemons,
};

/** The plan item with this id; throws, since a change that names no item is a bug in the content. */
export function byId(plan, id) {
  const item = plan.find((one) => one.id === id);
  if (!item) throw new Error(`unknown plan id ${id}`);
  return item;
}

/** Paint a whole plan in order, in its own local space, clipped to the print's rectangle. */
export function paintPlan(ctx, plan) {
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(0, 0, 604, 596);
    ctx.clip();
    for (const item of plan) {
      const paint = PAINTERS[item.kind];
      if (!paint) throw new Error(`unknown plan kind ${item.kind}`);
      paint(ctx, item);
    }
  } finally {
    ctx.restore();
  }
}
