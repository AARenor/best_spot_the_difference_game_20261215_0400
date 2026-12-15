// The bakery's props. Each painter draws inside the box it is given and stands its base on the box's
// bottom edge, so a prop painted on a shelf board sits on it and a prop on the floor casts its own
// shadow. `variant` 0 is the printed plate; a shift paints the same prop at 1 or 2 instead, which is
// why the two plates are always one room twice and never two drawings.
//
// Everything here is chosen to survive the judge's 0.585 downscale: a silhouette no smaller than
// about 40 px on the plate, ink outlines at 3 px or more, and no detail that only works up close.
import { box, disc, ring, poly, bell, line, loaf, text, pen, spaced } from './paint.js';

/* ------------------------------------------------------------------ shelf props */

/** A jar with a lid and a paper band. 1: ochre lid. 2: no band. */
function jar(ctx, p, K, v) {
  const w = p.w;
  const h = p.h;
  box(ctx, p.x, p.y + 10, w, h - 10, v === 2 ? K.white : p.fill ?? K.sage, K.ink, 5, 3);
  box(ctx, p.x - 3, p.y, w + 6, 13, v === 1 ? K.ochre : K.rust, K.ink, 4, 3);
  if (v !== 2) box(ctx, p.x + 4, p.y + h * 0.44, w - 8, h * 0.2, K.ochre, K.ink, 2, 2.2);
}

/** A stack of bowls seen from the side. 1: two bowls. 2: top bowl rust. */
function bowls(ctx, p, K, v) {
  const n = v === 1 ? 2 : 3;
  const bh = p.h / 3.1;
  for (let i = 0; i < n; i++) {
    const w = p.w - i * 5;
    const y = p.y + p.h - (i + 1) * bh;
    ctx.beginPath();
    ctx.moveTo(p.x + (p.w - w) / 2, y);
    ctx.quadraticCurveTo(p.x + p.w / 2, y + bh * 1.7, p.x + (p.w + w) / 2, y);
    ctx.closePath();
    ctx.fillStyle = i === n - 1 && v === 2 ? K.rust : i % 2 === 0 ? K.cream : K.sage;
    ctx.fill();
    pen(ctx, K.ink, 3);
    ctx.stroke();
  }
}

/** A tin of tea or coffee, taller than a jar, with a lid and a label. 1: lid low. 2: label off. */
function tin(ctx, p, K, v) {
  const h = v === 1 ? p.h * 0.82 : p.h;
  box(ctx, p.x, p.y + p.h - h, p.w, h, K.rust, K.ink, 4, 3);
  box(ctx, p.x - 2, p.y + p.h - h - 8, p.w + 4, 10, K.slabDark, K.ink, 3);
  if (v !== 2) box(ctx, p.x + 5, p.y + p.h - h * 0.58, p.w - 10, h * 0.3, K.cream, K.ink, 2, 2.2);
}

/** Three loaves on a board. 1: two loaves. 2: browner crust. */
function loaves(ctx, p, K, v) {
  const n = v === 1 ? 2 : 3;
  const crust = v === 2 ? K.rust : K.ochre;
  const lw = (p.w - 8) / 3;
  for (let i = 0; i < n; i++) loaf(ctx, p.x + 4 + i * lw, p.y + p.h * 0.1, lw - 4, p.h * 0.9, crust, K.ink, 2);
}

/** A bottle on a shelf, cork and all. 1: shorter neck. 2: pale glass. */
function bottle(ctx, p, K, v) {
  const bodyW = p.w;
  const neckW = v === 1 ? 12 : 9;
  const nk = v === 1 ? p.h * 0.34 : p.h * 0.26;
  const glass = v === 2 ? K.sage : K.sky;
  box(ctx, p.x + (bodyW - neckW) / 2, p.y, neckW, nk, glass, K.ink, 3, 3);
  box(ctx, p.x, p.y + nk - 2, bodyW, p.h - nk + 2, glass, K.ink, 5, 3);
  box(ctx, p.x + (bodyW - neckW) / 2 - 1, p.y - 8, neckW + 2, 10, K.slab, K.ink, 3);
  line(ctx, p.x + 5, p.y + nk + 8, p.x + 5, p.y + p.h - 8, K.cream, 3);
}

/* ------------------------------------------------------------------ wall props */

/** Two-tier cake stand. 1: one tier. 2: sage plate. */
function cakeStand(ctx, p, K, v) {
  const cx = p.x + p.w / 2;
  p = { ...p, x: cx };
  box(ctx, cx - 5, p.y + p.h * 0.45, 10, p.h * 0.55, K.cream, K.ink, 2, 2.6);
  disc(ctx, p.x, p.y + p.h, p.w / 2, v === 2 ? K.sage : K.cream, K.ink, 3.4);
  const tiers = v === 1 ? 1 : 2;
  for (let i = 0; i < tiers; i++) {
    const w = p.w * (i === 0 ? 0.66 : 0.46);
    const y = p.y + p.h - 12 - i * 32;
    box(ctx, cx - w / 2, y - 24, w, 24, i === 0 ? K.cream : K.ochre, K.ink, 5, 3);
    box(ctx, cx - w / 2 - 2, y - 30, w + 4, 7, K.rust, K.ink, 3);
  }
}

/** A wall clock. 1: ochre face. 2: hands at another hour. */
function clock(ctx, p, K, v) {
  p = { ...p, x: p.x + p.w / 2 };
  const r = p.w / 2;
  disc(ctx, p.x, p.y, r, v === 1 ? K.ochre : K.cream, K.ink, 4);
  ring(ctx, p.x, p.y, r - 9, K.ink, 2.4);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    disc(ctx, p.x + Math.cos(a) * (r - 15), p.y + Math.sin(a) * (r - 15), 2.6, K.ink, null);
  }
  const hour = v === 2 ? -0.95 : -0.35;
  const min = v === 2 ? 2.3 : -0.15;
  line(ctx, p.x, p.y, p.x + Math.cos(hour) * (r * 0.45), p.y + Math.sin(hour) * (r * 0.45), K.ink, 4.5);
  line(ctx, p.x, p.y, p.x + Math.cos(min) * (r * 0.7), p.y + Math.sin(min) * (r * 0.7), K.ink, 3);
  disc(ctx, p.x, p.y, 3.4, K.ink, null);
}

/** A pendant lamp on its cord. 1: ochre shade. 2: longer cord. */
function lamp(ctx, p, K, v) {
  p = { ...p, x: p.x + p.w / 2 };
  const drop = v === 2 ? p.y + p.h + 30 : p.y + p.h;
  line(ctx, p.x, 0, p.x, p.y, K.ink, 3.4);
  ctx.beginPath();
  ctx.moveTo(p.x - p.w / 2, drop);
  ctx.quadraticCurveTo(p.x, p.y - 8, p.x + p.w / 2, drop);
  ctx.closePath();
  ctx.fillStyle = v === 1 ? K.ochre : K.cream;
  ctx.fill();
  pen(ctx, K.ink, 3.4);
  ctx.stroke();
  disc(ctx, p.x, drop + 8, 5.5, K.ink, null);
}

/** A hanging rail of pans. 1: three pans. 2: the last pan turns copper. */
function rail(ctx, p, K, v) {
  p = { ...p, x: p.x + p.w / 2 };
  const y = p.y;
  line(ctx, p.x - p.w / 2, y, p.x + p.w / 2, y, K.ink, 5);
  const n = v === 1 ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const cx = p.x - p.w / 2 + (p.w / (n + 1)) * (i + 1);
    line(ctx, cx, y, cx, y + p.h * 0.34, K.ink, 3);
    const copper = v === 2 && i === 3;
    disc(ctx, cx, y + p.h * 0.34 + p.h * 0.36, p.h * 0.34, copper ? K.ochre : i % 2 === 0 ? K.rust : K.slab, K.ink, 3.2);
  }
}

/** A framed picture of a loaf: the wall's own decoration. 1: ochre mount. 2: taller frame. */
function frame(ctx, p, K, v) {
  const h = v === 2 ? p.h * 1.12 : p.h;
  box(ctx, p.x, p.y + p.h - h, p.w, h, v === 1 ? K.ochre : K.cream, K.ink, 3, 4.4);
  box(ctx, p.x + 11, p.y + p.h - h + 11, p.w - 22, h - 22, K.skyLow, K.ink, 2, 2.6);
  loaf(ctx, p.x + 20, p.y + p.h - h + h * 0.32, p.w - 40, h * 0.42, K.ochre, K.ink, 2);
}

/** A shelf card, propped: today's line. 1: two lines. 2: blank. */
function card(ctx, p, K, v) {
  box(ctx, p.x, p.y, p.w, p.h, K.cream, K.ink, 3, 2.8);
  poly(ctx, [[p.x, p.y], [p.x + 16, p.y], [p.x, p.y + 16]], K.wallAlt, K.ink, true, 2.4);
  const rows = v === 1 ? 2 : v === 2 ? 0 : 3;
  for (let i = 0; i < rows; i++) {
    line(ctx, p.x + 9, p.y + 26 + i * 15, p.x + p.w * (i === 0 ? 0.52 : 0.74), p.y + 26 + i * 15, K.slabDark, 3.2);
  }
}

/** A window on the morning. 1: one lower pane propped open. 2: the sun sits on the other side. */
function windowProp(ctx, p, K, v) {
  box(ctx, p.x, p.y, p.w, p.h, K.sky, K.ink, 4, 4);
  const sunX = v === 2 ? p.x + p.w * 0.26 : p.x + p.w * 0.72;
  disc(ctx, sunX, p.y + p.h * 0.3, p.h * 0.1, K.ochre, K.ink, 2.6);
  line(ctx, p.x + p.w / 2, p.y, p.x + p.w / 2, p.y + p.h, K.ink, 4.4);
  line(ctx, p.x, p.y + p.h / 2, p.x + p.w, p.y + p.h / 2, K.ink, 4.4);
  if (v === 1) {
    // The lower-left pane swings out on its hinge: one change, where the player can ring it.
    const x0 = p.x + 8;
    const x1 = p.x + p.w / 2 - 6;
    const y0 = p.y + p.h / 2 + 8;
    const y1 = p.y + p.h - 8;
    poly(ctx, [[x0, y0], [x1, y0], [x0 + (x1 - x0) * 0.42, y1]], K.cream, K.ink, true, 3.4);
    line(ctx, x0, y1, x0 + (x1 - x0) * 0.42, y1, K.slabDark, 4);
  }
  box(ctx, p.x - 7, p.y + p.h, p.w + 14, 13, K.cream, K.ink, 3, 3);
}

/* ------------------------------------------------------------------ counter props */

/** A till. 1: drawer out. 2: one key. */
function till(ctx, p, K, v) {
  box(ctx, p.x, p.y, p.w, p.h, K.sage, K.ink, 6, 3.4);
  box(ctx, p.x + 9, p.y + 9, p.w - 18, p.h * 0.32, K.cream, K.ink, 3, 2.6);
  if (v === 1) box(ctx, p.x - 10, p.y + p.h - 13, p.w + 20, 13, K.slab, K.ink, 3, 3);
  const keys = v === 2 ? 2 : 4;
  for (let i = 0; i < keys; i++) disc(ctx, p.x + 15 + i * 15, p.y + p.h * 0.68, 5, K.cream, K.ink, 2.4);
}

/** A cake on a plate under a cloche. 1: no cloche. 2: two candles. */
function cloche(ctx, p, K, v) {
  p = { ...p, x: p.x + p.w / 2 };
  disc(ctx, p.x, p.y + p.h, p.w * 0.5, K.cream, K.ink, 3.4);
  const cakeW = p.w * 0.64;
  box(ctx, p.x - cakeW / 2, p.y + p.h - 32, cakeW, 30, K.ochre, K.ink, 5, 3);
  box(ctx, p.x - cakeW / 2 - 3, p.y + p.h - 36, cakeW + 6, 8, K.rust, K.ink, 4);
  if (v !== 1) {
    ctx.beginPath();
    ctx.arc(p.x, p.y + p.h - 30, p.w * 0.42, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(253,248,236,0.62)';
    ctx.fill();
    pen(ctx, K.ink, 3.4);
    ctx.stroke();
    disc(ctx, p.x, p.y + p.h - 34 - p.w * 0.42, 5, K.slab, K.ink, 2.6);
  }
  if (v === 2) {
    line(ctx, p.x - 12, p.y + p.h - 34, p.x - 12, p.y + p.h - 58, K.rust, 6);
    line(ctx, p.x + 12, p.y + p.h - 34, p.x + 12, p.y + p.h - 58, K.rust, 6);
    disc(ctx, p.x - 12, p.y + p.h - 62, 4, K.ochre, K.ink, 2);
    disc(ctx, p.x + 12, p.y + p.h - 62, 4, K.ochre, K.ink, 2);
  }
}

/** A basket of rolls. 1: two rolls. 2: no cloth. */
function basket(ctx, p, K, v) {
  const n = v === 1 ? 2 : 3;
  const rw = (p.w - 20) / 3;
  for (let i = 0; i < n; i++) loaf(ctx, p.x + 8 + i * rw, p.y - p.h * 0.3, rw - 3, p.h * 0.8, K.ochre, K.ink, 2);
  poly(ctx, [[p.x, p.y], [p.x + p.w, p.y], [p.x + p.w - 10, p.y + p.h], [p.x + 10, p.y + p.h]], K.slab, K.ink, true, 3.4);
  if (v !== 2) box(ctx, p.x + 6, p.y + p.h * 0.42, p.w - 12, 12, K.cream, K.ink, 3, 2.6);
}

/** A cup and saucer. 1: cup on the other side. 2: no saucer. */
function cup(ctx, p, K, v) {
  const cx = v === 1 ? p.x + p.w * 0.72 : p.x + p.w * 0.3;
  if (v !== 2) disc(ctx, cx, p.y + p.h - 4, 17, K.cream, K.ink, 2.8);
  box(ctx, cx - 12, p.y + p.h - 26, 24, 22, K.rust, K.ink, 4, 3);
  ctx.beginPath();
  ctx.arc(cx + 15, p.y + p.h - 15, 7, -1.2, 1.2);
  pen(ctx, K.ink, 3);
  ctx.stroke();
  line(ctx, cx - 6, p.y + p.h - 34, cx - 2, p.y + p.h - 40, K.cream, 2.6);
  line(ctx, cx + 3, p.y + p.h - 34, cx + 7, p.y + p.h - 40, K.cream, 2.6);
}

/** A loaf on a board with a knife. 1: no knife. 2: the loaf cut. */
function board(ctx, p, K, v) {
  box(ctx, p.x, p.y + p.h - 14, p.w, 14, K.slab, K.ink, 4, 3.2);
  loaf(ctx, p.x + 10, p.y + p.h - 14 - p.h * 0.55, p.w - 40, p.h * 0.6, K.ochre, K.ink, v === 2 ? 1 : 3);
  if (v !== 1) {
    line(ctx, p.x + p.w - 34, p.y + p.h - 20, p.x + p.w - 6, p.y + p.h - 44, K.cream, 7);
    line(ctx, p.x + p.w - 34, p.y + p.h - 20, p.x + p.w - 6, p.y + p.h - 44, K.ink, 2.4);
  }
}

/** A flour sack. 1: smaller. 2: no label. */
function sack(ctx, p, K, v) {
  const h = v === 1 ? p.h * 0.8 : p.h;
  const top = p.y + p.h - h;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y + p.h);
  ctx.quadraticCurveTo(p.x + 2, top + 8, p.x + p.w * 0.34, top);
  ctx.lineTo(p.x + p.w * 0.66, top);
  ctx.quadraticCurveTo(p.x + p.w - 2, top + 8, p.x + p.w, p.y + p.h);
  ctx.closePath();
  ctx.fillStyle = K.white;
  ctx.fill();
  pen(ctx, K.ink, 3.2);
  ctx.stroke();
  line(ctx, p.x + p.w * 0.34, top + 4, p.x + p.w * 0.66, top + 4, K.slabDark, 4);
  if (v !== 2) box(ctx, p.x + p.w * 0.24, top + h * 0.42, p.w * 0.52, h * 0.26, K.sage, K.ink, 3, 2.6);
}

/** An oven with a door, handle and hob. 1: door open. 2: no handle. */
function oven(ctx, p, K, v) {
  box(ctx, p.x, p.y, p.w, p.h, K.slab, K.ink, 6, 4);
  box(ctx, p.x + 12, p.y + 12, p.w - 24, p.h * 0.2, K.slabDark, K.ink, 4, 3);
  for (let i = 0; i < 3; i++) disc(ctx, p.x + 32 + i * 26, p.y + 12 + p.h * 0.1, 7, K.ochre, K.ink, 2.6);
  const dy = p.y + p.h * 0.4;
  const dh = p.h * 0.52;
  if (v === 1) {
    box(ctx, p.x + 14, dy, p.w - 28, dh, '#33231a', K.ink, 5, 3.4);
    box(ctx, p.x + 20, dy + 6, p.w - 40, dh - 8, K.ochre, null, 4, 0);
    box(ctx, p.x + 30, dy + dh * 0.3, p.w - 60, dh * 0.34, K.ochreDark, null, 6, 0);
  } else {
    box(ctx, p.x + 14, dy, p.w - 28, dh, K.slabDark, K.ink, 5, 3.4);
    box(ctx, p.x + 26, dy + 12, p.w - 52, dh * 0.22, K.cream, K.ink, 4, 2.6);
  }
  if (v !== 2) box(ctx, p.x + 22, dy + dh + 10, p.w - 44, 10, K.ink, K.ink, 5);
}

/** A stool. 1: lower seat. 2: no rung. */
function stool(ctx, p, K, v) {
  const seatY = p.y + (v === 1 ? p.h * 0.22 : 0);
  line(ctx, p.x + 10, seatY + 10, p.x + 3, p.y + p.h, K.ink, 6);
  line(ctx, p.x + p.w - 10, seatY + 10, p.x + p.w - 3, p.y + p.h, K.ink, 6);
  box(ctx, p.x, seatY, p.w, 12, K.slab, K.ink, 4, 3.2);
  if (v !== 2) line(ctx, p.x + 5, seatY + (p.y + p.h - seatY) * 0.55, p.x + p.w - 5, seatY + (p.y + p.h - seatY) * 0.55, K.ink, 4);
}

/** A table with a mug. 1: mug other side. 2: no saucer. */
function table(ctx, p, K, v) {
  line(ctx, p.x + 14, p.y + 12, p.x + 22, p.y + p.h, K.ink, 6);
  line(ctx, p.x + p.w - 14, p.y + 12, p.x + p.w - 22, p.y + p.h, K.ink, 6);
  box(ctx, p.x, p.y, p.w, 14, K.slab, K.ink, 4, 3.4);
  const cx = v === 1 ? p.x + p.w - 30 : p.x + 30;
  if (v !== 2) disc(ctx, cx, p.y - 4, 14, K.cream, K.ink, 2.6);
  box(ctx, cx - 10, p.y - 26, 20, 20, K.rust, K.ink, 4, 3);
  ctx.beginPath();
  ctx.arc(cx + 13, p.y - 16, 6, -1.2, 1.2);
  pen(ctx, K.ink, 2.8);
  ctx.stroke();
}

/** A potted herb. 1: three sprigs. 2: taller pot. */
function plant(ctx, p, K, v) {
  const potH = v === 2 ? p.h * 0.6 : p.h * 0.44;
  const sprigs = v === 1 ? 3 : 6;
  box(ctx, p.x + 4, p.y + p.h - potH, p.w - 8, potH, K.rust, K.ink, 4, 3.2);
  box(ctx, p.x, p.y + p.h - potH - 7, p.w, 9, K.rustDark, K.ink, 3);
  for (let i = 0; i < sprigs; i++) {
    const a = -Math.PI / 2 + (i - (sprigs - 1) / 2) * (2.1 / Math.max(2, sprigs - 1));
    const len = p.h * 0.66;
    ctx.beginPath();
    ctx.ellipse(p.x + p.w / 2 + Math.cos(a) * len * 0.46, p.y + p.h - potH - 6 + Math.sin(a) * len * 0.46,
      len * 0.3, 8, a, 0, Math.PI * 2);
    ctx.fillStyle = K.sage;
    ctx.fill();
    pen(ctx, K.ink, 2.8);
    ctx.stroke();
  }
}

/** A bread peel leaning on the wall. 1: leaning the other way. */
function peel(ctx, p, K, v) {
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h);
  ctx.rotate(v === 1 ? -0.15 : 0.1);
  box(ctx, -4, -p.h * 0.7, 8, p.h * 0.7, K.slab, K.ink, 3, 2.6);
  ctx.beginPath();
  ctx.ellipse(0, -p.h * 0.85, 20, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = K.slab;
  ctx.fill();
  pen(ctx, K.ink, 3);
  ctx.stroke();
  ctx.restore();
}

/** A cat asleep on its mat. 1: tail tucked. 2: ears down. */
function cat(ctx, p, K, v) {
  ctx.beginPath();
  ctx.ellipse(p.x + p.w / 2, p.y + p.h * 0.62, p.w * 0.42, p.h * 0.34, 0, 0, Math.PI * 2);
  ctx.fillStyle = K.ochre;
  ctx.fill();
  pen(ctx, K.ink, 3.2);
  ctx.stroke();
  disc(ctx, p.x + p.w * 0.76, p.y + p.h * 0.4, p.h * 0.24, K.ochre, K.ink, 3);
  if (v !== 2) {
    poly(ctx, [[p.x + p.w * 0.72, p.y + p.h * 0.24], [p.x + p.w * 0.75, p.y + p.h * 0.04], [p.x + p.w * 0.82, p.y + p.h * 0.24]], K.ochre, K.ink, true, 2.6);
    poly(ctx, [[p.x + p.w * 0.84, p.y + p.h * 0.26], [p.x + p.w * 0.9, p.y + p.h * 0.06], [p.x + p.w * 0.93, p.y + p.h * 0.28]], K.ochre, K.ink, true, 2.6);
  }
  if (v !== 1) {
    ctx.beginPath();
    ctx.moveTo(p.x + p.w * 0.14, p.y + p.h * 0.7);
    ctx.quadraticCurveTo(p.x - p.w * 0.06, p.y + p.h * 0.44, p.x + p.w * 0.08, p.y + p.h * 0.24);
    pen(ctx, K.ink, 7);
    ctx.stroke();
  }
  line(ctx, p.x + p.w * 0.69, p.y + p.h * 0.42, p.x + p.w * 0.75, p.y + p.h * 0.42, K.ink, 2.8);
  line(ctx, p.x + p.w * 0.83, p.y + p.h * 0.42, p.x + p.w * 0.89, p.y + p.h * 0.42, K.ink, 2.8);
}

/** A doormat. 1: stripes the other way. 2: no fringe. */
function mat(ctx, p, K, v) {
  box(ctx, p.x, p.y, p.w, p.h, K.sageDark, K.ink, 4, 3.2);
  const n = 4;
  for (let i = 1; i < n; i++) {
    if (v === 1) line(ctx, p.x, p.y + (p.h / n) * i, p.x + p.w, p.y + (p.h / n) * i, K.sage, 4);
    else line(ctx, p.x + (p.w / n) * i, p.y + 5, p.x + (p.w / n) * i, p.y + p.h - 5, K.sage, 4);
  }
  if (v !== 2) line(ctx, p.x + 6, p.y + p.h + 7, p.x + p.w - 6, p.y + p.h + 7, K.ochre, 5);
}

/** A paper bag. 1: shorter. 2: turned round. */
function bag(ctx, p, K, v) {
  const h = v === 1 ? p.h * 0.74 : p.h;
  const top = p.y + p.h - h;
  poly(ctx, [[p.x, p.y + p.h], [p.x + 6, top], [p.x + p.w - 6, top], [p.x + p.w, p.y + p.h]], v === 2 ? K.wallAlt : K.cream, K.ink, true, 3.4);
  if (v !== 2) {
    poly(ctx, [[p.x + 6, top], [p.x + 15, top - 11], [p.x + p.w - 15, top - 11], [p.x + p.w - 6, top]], K.cream, K.ink, true, 2.8);
    line(ctx, p.x + p.w * 0.2, top + h * 0.44, p.x + p.w * 0.8, top + h * 0.44, K.rust, 4);
  }
}

/** An apron on its hook. 1: pocket off. 2: sage. */
function apron(ctx, p, K, v) {
  line(ctx, p.x + p.w / 2, p.y - 22, p.x + p.w / 2, p.y - 6, K.ink, 4);
  poly(ctx, [[p.x + 4, p.y], [p.x + p.w - 4, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]],
    v === 2 ? K.sage : K.cream, K.ink, true, 3.4);
  if (v !== 1) box(ctx, p.x + p.w * 0.24, p.y + p.h * 0.44, p.w * 0.52, p.h * 0.26, v === 2 ? K.cream : K.sage, K.ink, 3, 2.6);
  line(ctx, p.x + 4, p.y + 8, p.x + p.w - 4, p.y + 8, K.rust, 4);
}

/** A price tag on a wire. 1: hangs high. 2: sage card. */
function tag(ctx, p, K, v) {
  const y = p.y + (v === 1 ? -20 : 0);
  line(ctx, p.x + p.w / 2, p.y - 26, p.x + p.w / 2, y, K.ink, 2.6);
  poly(ctx, [[p.x, y], [p.x + p.w, y], [p.x + p.w, y + 20], [p.x + p.w / 2, y + 28], [p.x, y + 20]],
    v === 2 ? K.sage : K.cream, K.ink, true, 3);
  line(ctx, p.x + 6, y + 9, p.x + p.w - 6, y + 9, K.ink, 2.6);
}

/** A tray of loaves head on. 1: three loaves. 2: browner crust. */
function tray(ctx, p, K, v) {
  const n = v === 1 ? 3 : 4;
  const lw = p.w / 4.5;
  for (let i = 0; i < n; i++) loaf(ctx, p.x + 6 + i * (lw + 3), p.y + p.h * 0.08, lw, p.h * 0.86, v === 2 ? K.rust : K.ochre, K.ink, 2);
  box(ctx, p.x, p.y + p.h - 12, p.w, 12, K.slab, K.ink, 3, 3);
}

/** A bell over the door. 1: smaller. 2: clapper swung out. */
function bellProp(ctx, p, K, v) {
  const r = v === 1 ? p.w * 0.36 : p.w * 0.46;
  line(ctx, p.x + p.w / 2, p.y - 24, p.x + p.w / 2, p.y - r, K.ink, 3);
  ctx.beginPath();
  ctx.arc(p.x + p.w / 2, p.y, r, Math.PI, 0);
  ctx.lineTo(p.x + p.w / 2 + r, p.y + 8);
  ctx.lineTo(p.x + p.w / 2 - r, p.y + 8);
  ctx.closePath();
  ctx.fillStyle = K.ochre;
  ctx.fill();
  pen(ctx, K.ink, 3.2);
  ctx.stroke();
  disc(ctx, p.x + p.w / 2 + (v === 2 ? 12 : 0), p.y + (v === 2 ? 18 : 12), 4, K.ink, null);
}

/** A menu slate. 1: two lines. 2: ochre border. */
function slate(ctx, p, K, v) {
  box(ctx, p.x, p.y, p.w, p.h, '#2f3a33', v === 2 ? K.ochre : K.slab, 4, 6);
  const rows = v === 1 ? 2 : 3;
  for (let i = 0; i < rows; i++) {
    line(ctx, p.x + 14, p.y + 24 + i * 20, p.x + 14 + p.w * (i === 0 ? 0.56 : 0.4 + i * 0.1), p.y + 24 + i * 20, '#eae3cc', 3.4);
  }
}

export const PROPS = {
  jar, bowls, tin, loaves, bottle, cakeStand, clock, lamp, rail, frame, card, windowProp,
  till, cloche, basket, cup, board, sack, oven, stool, table, plant, peel, cat, mat, bag,
  apron, tag, tray, bellProp, slate,
};

export { text, spaced };
