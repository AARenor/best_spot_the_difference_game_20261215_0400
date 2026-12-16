// figures.js — the brushes of Spice Row.
//
// A stall is a plan: an ordered array of plain objects, each with a `kind`.
// `paintPlan` walks the plan in order and hands every object to the painter
// named by its kind: wall, awning, sign, lantern, chilliString, garlic, slate,
// shelf, jar, tin, sack, bowl, cone, counter, drawers, cloth, cat, lemons and
// scale. Painters draw flat poster shapes — a saturated fill, a dark ink
// outline, one highlight or shade — inside the print's own 604x596 space, and
// each one clips itself to the footprint its numbers describe, so a change can
// only ever touch the pixels of the object it changes.
//
// There is no randomness, no clock and no image here: the same plan paints the
// same pixels on every machine, which is what lets the game measure a change by
// diffing two renderings of the same stall.

import { INK, darken, lighten, mix, wash } from './palette.js';
import { TYPE, chalk, roundRect, tracked } from './lettering.js';

const TAU = Math.PI * 2;

// The warm cream every painted label and shop board is lettered in.
const CREAM = '#fff0cf';

/** The item of a plan with this id; throws when the plan has no such item. */
export function byId(plan, id) {
  const item = Array.isArray(plan) ? plan.find((entry) => entry.id === id) : undefined;
  if (!item) throw new Error(`unknown plan id ${id}`);
  return item;
}

/**
 * Paint a whole plan, in order, into a context already working in the print's
 * own 604x596 space. The context is saved first and restored in a `finally`, so
 * a painter that throws cannot leave a clip or a transform behind.
 */
export function paintPlan(ctx, plan) {
  ctx.save();
  try {
    for (const item of plan) {
      const painter = PAINTERS.get(item.kind);
      if (!painter) throw new Error(`unknown plan kind ${item.kind}`);
      painter(ctx, item);
    }
  } finally {
    ctx.restore();
  }
}

// Every kind the stall is made of, by the name it carries in a plan.
const PAINTERS = new Map([
  ['wall', paintWall],
  ['awning', paintAwning],
  ['sign', paintSign],
  ['lantern', paintLantern],
  ['chilliString', paintChilliString],
  ['garlic', paintGarlic],
  ['slate', paintSlate],
  ['shelf', paintShelf],
  ['jar', paintJar],
  ['tin', paintTin],
  ['sack', paintSack],
  ['bowl', paintBowl],
  ['cone', paintCone],
  ['counter', paintCounter],
  ['drawers', paintDrawers],
  ['cloth', paintCloth],
  ['cat', paintCat],
  ['lemons', paintLemons],
  ['scale', paintScale],
]);

// --- small shared helpers ---------------------------------------------------

// The print every painter draws into. Clipping to it in `within` means no
// painter can mark the paper beyond the print's own edge, whatever numbers an
// item carries.
const PRINT = { w: 604, h: 596 };

/**
 * Run `draw` with the context clipped to a rectangle, restored afterwards even
 * if the drawing throws. Every painter goes through this, which is what keeps a
 * shape inside its own footprint and inside the print. A box that fell wholly
 * off the print draws nothing at all — which is what makes moving an item to
 * `x: -400` remove it cleanly.
 */
function within(ctx, x, y, w, h, draw) {
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, y);
  const x1 = Math.min(PRINT.w, x + Math.max(1, w));
  const y1 = Math.min(PRINT.h, y + Math.max(1, h));
  if (x1 - x0 < 0.5 || y1 - y0 < 0.5) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, x1 - x0, y1 - y0);
  ctx.clip();
  try {
    draw();
  } finally {
    ctx.restore();
  }
}

/** A vertical or horizontal linear gradient from a list of [stop, colour]. */
function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

/** A radial gradient from a list of [stop, colour]. */
function radial(ctx, cx, cy, inner, outer, stops) {
  const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

/** Set the stroke style painters use for ink outlines. */
function ink(ctx, width = 2, colour = INK) {
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

/** Fill the current path with `fill`, then outline it in ink when `width` > 0. */
function fillPath(ctx, fill, width = 2, stroke = INK) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width > 0) {
    ink(ctx, width, stroke);
    ctx.stroke();
  }
}

/**
 * The largest size at or under `size` at which `text` fits `maxWidth` when
 * drawn letter by letter, so a tag grows to fill its card but never spills off
 * it. Measures with the same font `tracked` will use.
 */
function fittedSize(ctx, text, size, maxWidth, { weight = 800, font = TYPE.sans, spacing = 1 } = {}) {
  let s = size;
  ctx.save();
  for (let guard = 0; guard < 24 && s > 4; guard += 1) {
    ctx.font = `${weight} ${s}px ${font}`;
    const glyphs = String(text).split('');
    let width = 0;
    for (const glyph of glyphs) width += ctx.measureText(glyph).width + spacing;
    if (width - spacing <= maxWidth) break;
    s -= Math.max(0.5, s * 0.06);
  }
  ctx.restore();
  return s;
}

/** Build an ellipse path; radii are floored so degenerate numbers still draw. */
function ellipsePath(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
}

/** Fill and outline the current ellipse. */
function ellipse(ctx, cx, cy, rx, ry, fill, width = 2) {
  ellipsePath(ctx, cx, cy, rx, ry);
  fillPath(ctx, fill, width);
}

/** A soft dark shadow on the shelf or floor under a standing object. */
function floorShadow(ctx, cx, cy, rx, ry, alpha = 0.2) {
  ctx.fillStyle = wash(INK, alpha);
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  ctx.fill();
}

// --- the back of the stall --------------------------------------------------

/**
 * The back wall: a vertical wash from a light top to the pass's shade, with
 * faint plank seams sagging across it.
 */
function paintWall(ctx, it) {
  const { x, y, w, h, colour, shade } = it;
  within(ctx, x, y, w, h, () => {
    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [
      [0, lighten(colour, 0.26)],
      [0.45, colour],
      [1, shade],
    ]);
    ctx.fillRect(x, y, w, h);

    const rows = Math.max(3, Math.round(h / 42));
    const gap = h / rows;
    for (let i = 1; i < rows; i += 1) {
      const ly = y + i * gap;
      const sag = i % 2 ? 1.5 : -1.2;
      ctx.beginPath();
      ctx.moveTo(x, ly);
      ctx.quadraticCurveTo(x + w * 0.5, ly + sag, x + w, ly);
      ink(ctx, 1.4, wash(INK, 0.15));
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, ly + 1.8);
      ctx.quadraticCurveTo(x + w * 0.5, ly + 1.8 + sag, x + w, ly + 1.8);
      ink(ctx, 1.1, wash(lighten(colour, 0.55), 0.3));
      ctx.stroke();
    }

    ctx.fillStyle = linear(ctx, 0, y + h * 0.55, 0, y + h, [
      [0, wash(shade, 0)],
      [1, wash(darken(shade, 0.3), 0.34)],
    ]);
    ctx.fillRect(x, y + h * 0.55, w, h * 0.45);
  });
}

/**
 * The striped canopy: `count` stripes alternating the two colours, a scalloped
 * hem, a dark top rail, and one stripe repainted when `highlight` names it.
 */
function paintAwning(ctx, it) {
  const { x, y, w, h, stripeA, stripeB, count, highlight } = it;
  const n = Math.max(1, Math.round(count || 1));
  const sw = w / n;
  // the scallops stay in the canopy's own band, so the hem never reaches the
  // sign or the lanterns below it
  const dip = Math.max(5, Math.min(sw * 0.3, h * 0.2));
  const hot = highlight && Number.isFinite(highlight.index) ? highlight : null;

  within(ctx, x, y, w, h + dip + 4, () => {
    for (let i = 0; i < n; i += 1) {
      const left = x + i * sw;
      const mid = left + sw / 2;
      const repainted = hot && hot.index === i;
      const base = repainted ? hot.colour : i % 2 ? stripeB : stripeA;

      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(left + sw, y);
      ctx.lineTo(left + sw, y + h);
      ctx.ellipse(mid, y + h, sw / 2, dip, 0, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = linear(ctx, 0, y, 0, y + h + dip, [
        [0, lighten(base, 0.18)],
        [0.5, base],
        [1, darken(base, repainted ? 0.12 : 0.26)],
      ]);
      ctx.fill();
      ink(ctx, 1.6, wash(INK, 0.5));
      ctx.stroke();

      // the lit crown of each stripe, just under the rail
      ctx.beginPath();
      ctx.moveTo(left + 3, y + 11);
      ctx.lineTo(left + sw - 3, y + 11);
      ink(ctx, 3, wash(lighten(base, 0.5), 0.28));
      ctx.stroke();
    }

    // dark top rail with a lit upper edge
    ctx.fillStyle = linear(ctx, 0, y, 0, y + 9, [
      [0, mix(INK, stripeB, 0.34)],
      [0.35, mix(INK, stripeB, 0.2)],
      [1, INK],
    ]);
    ctx.fillRect(x, y, w, 9);
    ctx.fillStyle = wash(lighten(stripeA, 0.6), 0.3);
    ctx.fillRect(x, y + 1, w, 1.6);
    ctx.fillStyle = wash(INK, 0.35);
    ctx.fillRect(x, y + 9, w, 1.4);

    // a soft shade the canopy throws on itself above the hem
    ctx.fillStyle = linear(ctx, 0, y + h - 10, 0, y + h + 1, [
      [0, wash(INK, 0)],
      [1, wash(INK, 0.18)],
    ]);
    ctx.fillRect(x, y + h - 10, w, 11);
  });
}

/**
 * The painted shop board: dark rim, inner hairline, the shop name in warm
 * cream capitals, the pass name in small gold beneath, two corner studs.
 */
function paintSign(ctx, it) {
  const { x, y, w, h, colour, text, sub } = it;
  const r = Math.min(8, h * 0.12);
  within(ctx, x - 2, y - 2, w + 4, h + 8, () => {
    ctx.fillStyle = wash(INK, 0.2);
    roundRect(ctx, x + 3, y + 4, w, h, r);
    ctx.fill();

    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [
      [0, lighten(colour, 0.14)],
      [0.6, colour],
      [1, darken(colour, 0.22)],
    ]);
    ctx.fill();
    ink(ctx, 3);
    ctx.stroke();

    roundRect(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(2, r - 3));
    ink(ctx, 1.2, wash(lighten(colour, 0.6), 0.7));
    ctx.stroke();

    // the painter's own highlight along the top of the board
    ctx.fillStyle = linear(ctx, 0, y + 3, 0, y + h * 0.5, [
      [0, wash(CREAM, 0.16)],
      [1, wash(CREAM, 0)],
    ]);
    ctx.fillRect(x + 4, y + 4, w - 8, h * 0.46);

    const bigSize = Math.min(34, h * 0.46);
    const bigSpacing = Math.max(2, bigSize * 0.12);
    const big = fittedSize(ctx, text, bigSize, w - 44, {
      weight: 800,
      font: TYPE.sans,
      spacing: bigSpacing,
    });
    const subSize = fittedSize(ctx, sub, Math.max(9, Math.min(12, h * 0.16)), w - 34, {
      weight: 700,
      font: TYPE.sans,
      spacing: 1.8,
    });
    tracked(ctx, text, x + w / 2, y + h * 0.41, {
      size: big,
      weight: 800,
      font: TYPE.sans,
      spacing: bigSpacing,
      colour: wash(INK, 0.5),
      align: 'center',
    });
    tracked(ctx, text, x + w / 2, y + h * 0.39, {
      size: big,
      weight: 800,
      font: TYPE.sans,
      spacing: bigSpacing,
      colour: CREAM,
      align: 'center',
    });
    tracked(ctx, sub, x + w / 2, y + h * 0.75, {
      size: subSize,
      weight: 700,
      font: TYPE.sans,
      spacing: 1.8,
      colour: mix(CREAM, '#ffc857', 0.6),
      align: 'center',
    });

    for (const sx of [x + 14, x + w - 14]) {
      ellipse(ctx, sx, y + h * 0.5, 3.4, 3.4, lighten(colour, 0.45), 1.2);
      ellipsePath(ctx, sx - 1, y + h * 0.5 - 1, 1.2, 1.2);
      ctx.fillStyle = wash(CREAM, 0.9);
      ctx.fill();
    }
  });
}

/**
 * A paper lantern on a cord: brass hood, glass box, brass base, and a radial
 * glow behind it that grows with `lit` and tints the glass.
 */
function paintLantern(ctx, it) {
  const { x, y, h, brass, glow } = it;
  const lit = Math.max(0, Math.min(1, Number(it.lit) || 0));
  const top = y - h;
  const cx = x;
  const glassTop = top + h * 0.33;
  const glassBottom = top + h * 0.83;
  const glassMid = (glassTop + glassBottom) / 2;
  const halfW = Math.max(6, h * 0.16);
  // the halo's own reach; the clip is the halo's box, so its soft edge is never
  // cut off by the clip itself
  const halo = h * 0.8;

  within(ctx, cx - halo, glassMid - halo, halo * 2, halo * 2, () => {
    if (lit > 0) {
      // a halo that hugs the lantern: bright at the glass, fading out well
      // before it can wash the wall, the awning or the garlic beside it
      ctx.fillStyle = radial(ctx, cx, glassMid, 1, halo, [
        [0, wash(glow, 0.2 + 0.52 * lit)],
        [0.24, wash(glow, 0.12 + 0.3 * lit)],
        [0.46, wash(glow, 0.03 + 0.11 * lit)],
        [1, wash(glow, 0)],
      ]);
      ctx.beginPath();
      ctx.arc(cx, glassMid, halo, 0, TAU);
      ctx.fill();
    }

    ellipse(ctx, cx, top + 2.5, 3.2, 3.6, lighten(brass, 0.3), 1.3);
    ctx.beginPath();
    ctx.moveTo(cx, top + 5);
    ctx.quadraticCurveTo(cx + 1.4, top + h * 0.13, cx, top + h * 0.25);
    ink(ctx, 2, darken(brass, 0.5));
    ctx.stroke();

    // hood
    ctx.beginPath();
    ctx.moveTo(cx - h * 0.07, top + h * 0.2);
    ctx.lineTo(cx + h * 0.07, top + h * 0.2);
    ctx.lineTo(cx + halfW, top + h * 0.33);
    ctx.quadraticCurveTo(cx, top + h * 0.36, cx - halfW, top + h * 0.33);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, top + h * 0.2, 0, top + h * 0.34, [
      [0, lighten(brass, 0.4)],
      [0.55, brass],
      [1, darken(brass, 0.34)],
    ]);
    ctx.fill();
    ink(ctx, 1.8);
    ctx.stroke();

    // glass box, tinted by the glow when it is lit
    const glass = mix('#e7efe9', glow, lit > 0 ? 0.28 + 0.5 * lit : 0.08);
    ctx.beginPath();
    ctx.moveTo(cx - halfW, glassTop);
    ctx.lineTo(cx + halfW, glassTop);
    ctx.lineTo(cx + halfW * 0.86, glassBottom);
    ctx.lineTo(cx - halfW * 0.86, glassBottom);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, cx - halfW, 0, cx + halfW, 0, [
      [0, lighten(glass, 0.22)],
      [0.6, glass],
      [1, darken(glass, 0.22)],
    ]);
    ctx.fill();
    ink(ctx, 1.8);
    ctx.stroke();

    if (lit > 0.05) {
      // the flame and its hot core
      const fh = h * 0.15 * (0.7 + 0.3 * lit);
      ctx.beginPath();
      ctx.moveTo(cx, glassMid + fh * 0.7);
      ctx.bezierCurveTo(cx - fh * 0.55, glassMid + fh * 0.2, cx - fh * 0.2, glassMid - fh * 0.7, cx, glassMid - fh);
      ctx.bezierCurveTo(cx + fh * 0.24, glassMid - fh * 0.55, cx + fh * 0.5, glassMid + fh * 0.25, cx, glassMid + fh * 0.7);
      ctx.closePath();
      ctx.fillStyle = mix('#ffb648', glow, 0.4);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, glassMid + fh * 0.1, fh * 0.16, fh * 0.3, 0, 0, TAU);
      ctx.fillStyle = mix('#fff3c8', glow, 0.35);
      ctx.fill();
    }

    // glass frame bars and a long window highlight
    ink(ctx, 1.4, wash(INK, 0.65));
    for (const bar of [-0.45, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(cx + halfW * bar, glassTop + 2);
      ctx.lineTo(cx + halfW * bar * 0.9, glassBottom - 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - halfW * 0.62, glassTop + 5);
    ctx.lineTo(cx - halfW * 0.54, glassBottom - 5);
    ink(ctx, 2.6, wash('#ffffff', 0.3));
    ctx.stroke();

    // base
    ctx.beginPath();
    ctx.moveTo(cx - halfW, glassBottom);
    ctx.lineTo(cx + halfW, glassBottom);
    ctx.lineTo(cx + halfW * 0.9, y);
    ctx.lineTo(cx - halfW * 0.9, y);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, glassBottom, 0, y, [
      [0, lighten(brass, 0.26)],
      [0.5, brass],
      [1, darken(brass, 0.3)],
    ]);
    ctx.fill();
    ink(ctx, 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - halfW * 0.68, glassBottom + h * 0.05);
    ctx.lineTo(cx + halfW * 0.68, glassBottom + h * 0.05);
    ink(ctx, 1.2, wash(lighten(brass, 0.6), 0.55));
    ctx.stroke();
  });
}

/**
 * One chilli pod, hanging from the twine at `ax`, `ay` and leaning outward on
 * `side`: a curved teardrop with a lit edge and a green stalk at the thread.
 */
function paintPod(ctx, ax, ay, side, len, colour) {
  const wdt = len * 0.34;
  ctx.save();
  ctx.translate(ax, ay);
  // the pod hangs from the thread and leans away from it on its own side
  ctx.rotate(-side * 0.58);

  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.bezierCurveTo(-wdt * 1.05, len * 0.2, -wdt * 0.9, len * 0.82, wdt * 0.18, len);
  ctx.bezierCurveTo(wdt * 0.85, len * 0.78, wdt * 0.85, len * 0.24, 0, -1);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -wdt, 0, wdt, 0, [
    [0, lighten(colour, 0.32)],
    [0.42, colour],
    [1, darken(colour, 0.32)],
  ]);
  ctx.fill();
  ink(ctx, 1.2, darken(colour, 0.6));
  ctx.stroke();

  // the shoulder highlight, a short bright stroke down the lit side
  ctx.beginPath();
  ctx.moveTo(-wdt * 0.4, len * 0.16);
  ctx.quadraticCurveTo(-wdt * 0.58, len * 0.44, -wdt * 0.3, len * 0.66);
  ink(ctx, 1.3, wash(lighten(colour, 0.75), 0.6));
  ctx.stroke();

  // green stalk and the little cap where it meets the pod
  ctx.beginPath();
  ctx.moveTo(0, -2.6);
  ctx.lineTo(0, len * 0.1);
  ink(ctx, 1.8, mix('#5f8a3c', colour, 0.12));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-wdt * 0.5, len * 0.06);
  ctx.quadraticCurveTo(0, len * 0.19, wdt * 0.5, len * 0.06);
  ink(ctx, 1.4, mix('#6f9a44', colour, 0.1));
  ctx.stroke();
  ctx.restore();
}

/**
 * A string of chillies: a twine from `y` to `y+h`, pods alternating left and
 * right. The pitch is fixed by `h` alone, so taking the last chilli off the
 * bottom never shifts the ones above it. Four rows always fit, which is what
 * lets the count go up to eight without any pod falling off the thread.
 */
function paintChilliString(ctx, it) {
  const { x, y, h, colour, thread } = it;
  const rows = 4;
  const step = h / (rows + 0.6);
  // the longest pod whose four rows still end inside the thread
  const len = Math.max(9, Math.min(step * 1.25, h - 6 - (rows - 1) * step));
  const n = Math.min(Math.max(0, Math.round(Number(it.count) || 0)), rows * 2);
  within(ctx, x - len * 1.7, y - 5, len * 3.4, h + 12, () => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 2.4, y + h * 0.35, x - 2.4, y + h * 0.7, x, y + h);
    ink(ctx, 1.8, thread);
    ctx.stroke();
    ellipse(ctx, x, y + h + 1.5, 2.2, 2.6, thread, 1);

    for (let i = 0; i < n; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      paintPod(ctx, x + side * 1.4, y + 4 + row * step, side, len, colour);
    }
  });
}

/**
 * A braid of garlic: a twine from `y` to `y+h` with pale bulbs alternating left
 * and right, each with clove lines and a papery stalk. Fixed pitch from `h`, so
 * losing the bottom bulb leaves the braid above it where it was. The braid is
 * kept narrow around its thread so it fits the wall beside the stall's edge.
 */
function paintGarlic(ctx, it) {
  const { x, y, h, skin, thread } = it;
  const rows = 3;
  const step = h / (rows + 0.35);
  const r = step * 0.5;
  const n = Math.min(Math.max(0, Math.round(Number(it.count) || 0)), rows * 2);
  // how far a bulb's body reaches sideways from the thread
  const out = r * 0.66;
  const wide = r * 0.86;
  within(ctx, x - out - wide - 4, y - 5, (out + wide + 4) * 2, h + 12, () => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 2, y + h * 0.3, x + 2, y + h * 0.72, x, y + h);
    ink(ctx, 1.8, thread);
    ctx.stroke();
    ellipse(ctx, x, y + h + 1.5, 2.2, 2.6, thread, 1);

    for (let i = 0; i < n; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const bx = x + side * out;
      const by = y + r * 1.05 + row * step;

      ctx.beginPath();
      ctx.moveTo(x, by - r * 1.05);
      ctx.lineTo(bx, by - r * 0.4);
      ink(ctx, 1.2, darken(skin, 0.4));
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bx, by - r * 1.05);
      ctx.bezierCurveTo(bx + wide * 1.2, by - r * 0.86, bx + wide * 1.25, by + r * 0.72, bx, by + r * 0.95);
      ctx.bezierCurveTo(bx - wide * 1.25, by + r * 0.72, bx - wide * 1.2, by - r * 0.86, bx, by - r * 1.05);
      ctx.closePath();
      ctx.fillStyle = linear(ctx, bx - wide, 0, bx + wide, 0, [
        [0, lighten(skin, 0.22)],
        [0.55, skin],
        [1, darken(skin, 0.24)],
      ]);
      ctx.fill();
      ink(ctx, 1.5, darken(skin, 0.5));
      ctx.stroke();

      ink(ctx, 1, wash(darken(skin, 0.45), 0.5));
      for (const t of [-0.45, 0, 0.45]) {
        ctx.beginPath();
        ctx.moveTo(bx + wide * t, by - r * 0.88);
        ctx.quadraticCurveTo(bx + wide * t * 1.4, by, bx + wide * t * 1.05, by + r * 0.8);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(bx, by - r * 1.05);
      ctx.lineTo(bx + side * 2, by - r * 1.5);
      ink(ctx, 1.6, darken(skin, 0.55));
      ctx.stroke();
    }
  });
}

/**
 * The chalkboard in its wooden frame: a dark slate, four lines of chalk priced
 * down it, the chalk dust a little wider than the letters.
 */
function paintSlate(ctx, it) {
  const { x, y, w, h, frame } = it;
  const lines = Array.isArray(it.lines) ? it.lines : [];
  within(ctx, x - 2, y - 2, w + 6, h + 8, () => {
    ctx.fillStyle = wash(INK, 0.22);
    roundRect(ctx, x + 3, y + 4, w, h, 5);
    ctx.fill();

    roundRect(ctx, x, y, w, h, 5);
    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [
      [0, lighten(frame, 0.24)],
      [0.5, frame],
      [1, darken(frame, 0.3)],
    ]);
    ctx.fill();
    ink(ctx, 2.4);
    ctx.stroke();

    const bx = x + 9;
    const by = y + 9;
    const bw = w - 18;
    const bh = h - 18;
    roundRect(ctx, bx, by, bw, bh, 3);
    ctx.fillStyle = linear(ctx, 0, by, 0, by + bh, [
      [0, mix('#2b3a32', INK, 0.2)],
      [1, mix('#131d18', INK, 0.3)],
    ]);
    ctx.fill();
    ink(ctx, 1.5, wash(INK, 0.7));
    ctx.stroke();

    // a couple of dusty smudges so the slate does not read as flat black
    ctx.fillStyle = wash(CREAM, 0.05);
    ctx.beginPath();
    ctx.ellipse(bx + bw * 0.3, by + bh * 0.72, bw * 0.22, bh * 0.12, -0.2, 0, TAU);
    ctx.fill();

    const sizes = lines.map((line) => Math.max(8, Number(line.size) || 12));
    const gap = Math.max(4, bh * 0.02);
    const total = sizes.reduce((sum, size) => sum + size, 0) + gap * Math.max(0, lines.length - 1);
    let cy = by + (bh - total) / 2;
    lines.forEach((line, i) => {
      const size = sizes[i];
      cy += size / 2;
      chalk(ctx, String(line.text), bx + bw / 2, cy, {
        size,
        weight: 700,
        font: /[0-9]/.test(String(line.text)) ? TYPE.mono : TYPE.sans,
        spacing: size * 0.14,
        colour: line.colour || CREAM,
        align: 'center',
      });
      cy += size / 2 + gap;
    });

    // chalk ledge and two sticks of chalk
    ctx.fillStyle = darken(frame, 0.42);
    ctx.fillRect(x + 12, y + h - 8, w - 24, 4);
    ink(ctx, 1, wash(INK, 0.7));
    ctx.beginPath();
    ctx.moveTo(x + 12, y + h - 8);
    ctx.lineTo(x + w - 12, y + h - 8);
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.fillRect(x + w * 0.3, y + h - 11, 14, 3);
    ctx.fillStyle = mix('#ff8a6a', CREAM, 0.2);
    ctx.fillRect(x + w * 0.56, y + h - 11, 10, 3);
  });
}

/**
 * A wooden shelf: a lit top edge, a dark underside, and three triangular
 * brackets carrying it.
 */
function paintShelf(ctx, it) {
  const { x, y, w, h, colour } = it;
  const drop = Math.max(9, h * 0.9);
  within(ctx, x - 2, y - 2, w + 4, h + drop + 6, () => {
    for (const t of [0.12, 0.5, 0.88]) {
      const bx = x + w * t;
      ctx.beginPath();
      ctx.moveTo(bx - 7, y + h - 2);
      ctx.lineTo(bx + 7, y + h - 2);
      ctx.lineTo(bx, y + h + drop);
      ctx.closePath();
      ctx.fillStyle = darken(colour, 0.3);
      ctx.fill();
      ink(ctx, 1.5);
      ctx.stroke();
    }

    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [
      [0, lighten(colour, 0.28)],
      [0.45, colour],
      [1, darken(colour, 0.34)],
    ]);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lighten(colour, 0.55);
    ctx.fillRect(x, y, w, Math.max(2, h * 0.2));
    ctx.fillStyle = darken(colour, 0.6);
    ctx.fillRect(x, y + h - Math.max(2, h * 0.2), w, Math.max(2, h * 0.2));
    ink(ctx, 1.8);
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  });
}

/**
 * A glass spice jar: contents filling from a quarter down, a highlight down the
 * glass, a cream label with its tag, and a coloured metal lid.
 */
function paintJar(ctx, it) {
  const { x, y, w, h, contents, lid, tag } = it;
  const lidH = Math.max(8, h * 0.13);
  const bodyTop = y + lidH * 0.8;
  const radius = Math.min(9, w * 0.2);
  const fillTop = y + h * 0.26;

  within(ctx, x - 3, y - 3, w + 6, h + 7, () => {
    roundRect(ctx, x, bodyTop, w, h - (bodyTop - y), radius);
    ctx.fillStyle = wash('#e8f1f1', 0.62);
    ctx.fill();

    ctx.save();
    roundRect(ctx, x, bodyTop, w, h - (bodyTop - y), radius);
    ctx.clip();

    ctx.fillStyle = linear(ctx, 0, fillTop, 0, y + h, [
      [0, lighten(contents, 0.24)],
      [1, darken(contents, 0.3)],
    ]);
    ctx.beginPath();
    ctx.moveTo(x, fillTop + 3);
    ctx.quadraticCurveTo(x + w * 0.28, fillTop - 4, x + w * 0.55, fillTop + 1);
    ctx.quadraticCurveTo(x + w * 0.8, fillTop + 5, x + w, fillTop - 2);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = wash(darken(contents, 0.5), 0.35);
    ctx.beginPath();
    ctx.moveTo(x, fillTop + 3);
    ctx.quadraticCurveTo(x + w * 0.28, fillTop - 4, x + w * 0.55, fillTop + 1);
    ctx.quadraticCurveTo(x + w * 0.8, fillTop + 5, x + w, fillTop - 2);
    ctx.lineTo(x + w, fillTop + 3);
    ctx.lineTo(x, fillTop + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = wash('#ffffff', 0.4);
    roundRect(ctx, x + w * 0.14, bodyTop + h * 0.09, Math.max(3, w * 0.1), h * 0.6, 2);
    ctx.fill();

    ctx.fillStyle = linear(ctx, x + w * 0.55, 0, x + w, 0, [
      [0, wash(INK, 0)],
      [1, wash(INK, 0.22)],
    ]);
    ctx.fillRect(x + w * 0.55, bodyTop, w * 0.45, h);
    ctx.restore();

    roundRect(ctx, x, bodyTop, w, h - (bodyTop - y), radius);
    ink(ctx, 2.2);
    ctx.stroke();

    // label
    const lw = w * 0.76;
    const lh = h * 0.3;
    const lx = x + (w - lw) / 2;
    const ly = y + h * 0.56;
    roundRect(ctx, lx, ly, lw, lh, 2.5);
    ctx.fillStyle = linear(ctx, 0, ly, 0, ly + lh, [[0, '#f8e9c6'], [1, '#eddab0']]);
    ctx.fill();
    ink(ctx, 1.3, wash(INK, 0.8));
    ctx.stroke();

    ink(ctx, 1, wash(INK, 0.45));
    for (const t of [0.24, 0.44]) {
      ctx.beginPath();
      ctx.moveTo(lx + lw * 0.22, ly + lh * t);
      ctx.lineTo(lx + lw * 0.78, ly + lh * t);
      ctx.stroke();
    }
    tracked(ctx, tag || '', lx + lw / 2, ly + lh * 0.74, {
      size: fittedSize(ctx, tag || '', Math.max(5.4, Math.min(8.6, lw / 4.6)), lw - 9, {
        weight: 800,
        font: TYPE.sans,
        spacing: 0.5,
      }),
      weight: 800,
      font: TYPE.sans,
      spacing: 0.5,
      colour: darken(contents, 0.72),
      align: 'center',
    });

    // metal lid
    const lidTop = y;
    roundRect(ctx, x - 1.5, lidTop, w + 3, lidH, 3);
    ctx.fillStyle = linear(ctx, 0, lidTop, 0, lidTop + lidH, [
      [0, lighten(lid, 0.35)],
      [0.45, lid],
      [1, darken(lid, 0.32)],
    ]);
    ctx.fill();
    ink(ctx, 1.8);
    ctx.stroke();
    ink(ctx, 1, wash(INK, 0.22));
    for (let ry = lidTop + 4; ry < lidTop + lidH - 2; ry += 4.5) {
      ctx.beginPath();
      ctx.moveTo(x + 2, ry);
      ctx.lineTo(x + w - 2, ry);
      ctx.stroke();
    }
    ctx.fillStyle = wash('#ffffff', 0.3);
    ctx.fillRect(x + 3, lidTop + 2, w * 0.34, 2);
  });
}

/**
 * A cylindrical tin: a lit left edge, a coloured band round its middle and an
 * elliptical lid on top.
 */
function paintTin(ctx, it) {
  const { x, y, w, h, colour, band } = it;
  const cx = x + w / 2;
  const ry = Math.max(3, Math.min(w * 0.18, h * 0.09));
  const bandTop = y + h * 0.4;
  const bandH = h * 0.22;

  within(ctx, x - 3, y - 3, w + 6, h + 6, () => {
    ctx.beginPath();
    ctx.moveTo(x, y + ry);
    ctx.lineTo(x, y + h - ry);
    ctx.ellipse(cx, y + h - ry, w / 2, ry, 0, Math.PI, 0, true);
    ctx.lineTo(x + w, y + ry);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [
      [0, lighten(colour, 0.24)],
      [0.35, colour],
      [0.8, darken(colour, 0.2)],
      [1, darken(colour, 0.36)],
    ]);
    ctx.fill();
    ink(ctx, 2.2);
    ctx.stroke();

    // the band around the middle, curving with the tin
    ctx.beginPath();
    ctx.moveTo(x + 1, bandTop);
    ctx.quadraticCurveTo(cx, bandTop + ry * 1.4, x + w - 1, bandTop);
    ctx.lineTo(x + w - 1, bandTop + bandH);
    ctx.quadraticCurveTo(cx, bandTop + bandH + ry * 1.4, x + 1, bandTop + bandH);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [
      [0, lighten(band, 0.28)],
      [0.4, band],
      [1, darken(band, 0.3)],
    ]);
    ctx.fill();
    ink(ctx, 1.4, wash(INK, 0.75));
    ctx.stroke();

    // lid
    ellipsePath(ctx, cx, y + ry, w / 2, ry);
    ctx.fillStyle = linear(ctx, 0, y, 0, y + ry * 2, [
      [0, lighten(colour, 0.42)],
      [1, darken(colour, 0.16)],
    ]);
    ctx.fill();
    ink(ctx, 2);
    ctx.stroke();
    ellipsePath(ctx, cx, y + ry, w / 2 - 4, ry * 0.62);
    ink(ctx, 1, wash(lighten(colour, 0.6), 0.55));
    ctx.stroke();

    ctx.fillStyle = linear(ctx, 0, y + ry * 2, 0, y + h * 0.2, [
      [0, wash(INK, 0.22)],
      [1, wash(INK, 0)],
    ]);
    ctx.fillRect(x + 1, y + ry * 2, w - 2, h * 0.2 - ry * 2);

    ctx.fillStyle = wash('#ffffff', 0.28);
    roundRect(ctx, x + 3, y + ry * 2.2, Math.max(2, w * 0.07), h * 0.56, 2);
    ctx.fill();
  });
}

/**
 * A bulging cloth sack with a rolled neck and its goods heaped over the mouth.
 */
function paintSack(ctx, it) {
  const { x, y, w, h, colour, contents } = it;
  const cx = x + w / 2;
  const neckY = y + h * 0.22;
  const neckW = w * 0.2;
  const baseY = y + h * 0.95;

  within(ctx, x - 4, y - 3, w + 8, h + 6, () => {
    floorShadow(ctx, cx, y + h - 2, w * 0.44, 5, 0.16);

    ctx.beginPath();
    ctx.moveTo(cx - neckW, neckY);
    ctx.bezierCurveTo(cx - w * 0.36, y + h * 0.36, x + w * 0.01, y + h * 0.64, x + w * 0.06, baseY - h * 0.06);
    ctx.quadraticCurveTo(cx, baseY + h * 0.06, x + w - w * 0.06, baseY - h * 0.06);
    ctx.bezierCurveTo(x + w * 0.99, y + h * 0.64, cx + w * 0.36, y + h * 0.36, cx + neckW, neckY);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, neckY, 0, baseY, [
      [0, lighten(colour, 0.2)],
      [0.45, colour],
      [1, darken(colour, 0.32)],
    ]);
    ctx.fill();
    ink(ctx, 2.4);
    ctx.stroke();

    ctx.save();
    ctx.clip();

    // folds down the cloth, and a lit belly on the left
    ink(ctx, 2.2, wash(darken(colour, 0.4), 0.45));
    for (const t of [-0.22, 0.16, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(cx + w * t * 0.5, neckY + h * 0.06);
      ctx.quadraticCurveTo(cx + w * t, y + h * 0.6, cx + w * t * 0.7, baseY);
      ctx.stroke();
    }
    ctx.fillStyle = radial(ctx, cx - w * 0.2, y + h * 0.52, 2, w * 0.34, [
      [0, wash(lighten(colour, 0.55), 0.34)],
      [1, wash(lighten(colour, 0.55), 0)],
    ]);
    ctx.fillRect(x - 2, neckY, w + 4, h - (neckY - y));

    // a stitched repair patch
    ctx.fillStyle = lighten(colour, 0.16);
    roundRect(ctx, cx + w * 0.06, y + h * 0.66, w * 0.24, h * 0.18, 2);
    ctx.fill();
    ink(ctx, 1.2, wash(darken(colour, 0.5), 0.8));
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + w * 0.08 + i * w * 0.06, y + h * 0.66);
      ctx.lineTo(cx + w * 0.08 + i * w * 0.06, y + h * 0.68);
      ctx.stroke();
    }
    ctx.restore();

    // rolled neck
    roundRect(ctx, cx - w * 0.24, neckY - h * 0.06, w * 0.48, h * 0.12, 5);
    ctx.fillStyle = linear(ctx, 0, neckY - h * 0.06, 0, neckY + h * 0.06, [
      [0, lighten(colour, 0.3)],
      [0.55, lighten(colour, 0.06)],
      [1, darken(colour, 0.3)],
    ]);
    ctx.fill();
    ink(ctx, 2);
    ctx.stroke();
    ink(ctx, 1.2, wash(darken(colour, 0.45), 0.6));
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.2, neckY);
    ctx.quadraticCurveTo(cx, neckY + h * 0.02, cx + w * 0.2, neckY);
    ctx.stroke();

    // the dark mouth and its heap
    ellipsePath(ctx, cx, neckY - h * 0.055, w * 0.17, h * 0.045);
    ctx.fillStyle = darken(colour, 0.62);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - w * 0.19, neckY - h * 0.05);
    ctx.bezierCurveTo(cx - w * 0.16, y + h * 0.02, cx + w * 0.1, y + h * 0.0, cx + w * 0.18, neckY - h * 0.06);
    ctx.quadraticCurveTo(cx, neckY + h * 0.01, cx - w * 0.19, neckY - h * 0.05);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, neckY, [
      [0, lighten(contents, 0.34)],
      [1, darken(contents, 0.16)],
    ]);
    ctx.fill();
    ink(ctx, 1.6, wash(INK, 0.65));
    ctx.stroke();

    ink(ctx, 1, wash(darken(contents, 0.5), 0.45));
    for (const t of [-0.1, 0.04, 0.12]) {
      ctx.beginPath();
      ctx.moveTo(cx + w * t, y + h * 0.045);
      ctx.quadraticCurveTo(cx + w * (t + 0.03), y + h * 0.08, cx + w * (t + 0.05), y + h * 0.05);
      ctx.stroke();
    }
  });
}

/**
 * A bowl cut off flat at its rim, with its contents mounded above the rim and
 * a scatter of seeds on the mound.
 */
function paintBowl(ctx, it) {
  const { x, y, w, h, colour, contents } = it;
  const cx = x + w / 2;
  const rimRy = Math.max(4, w * 0.13);
  const depth = h;
  const mound = h * 0.52;
  const specks = Number(it.specks);
  const seedCount = Number.isFinite(specks) ? Math.max(0, Math.min(14, Math.round(specks))) : 9;
  const seedSlots = [
    [0.3, 0.34], [0.46, 0.5], [0.62, 0.3], [0.38, 0.16], [0.55, 0.66],
    [0.24, 0.52], [0.7, 0.52], [0.5, 0.24], [0.34, 0.72], [0.66, 0.74],
    [0.44, 0.8], [0.58, 0.12], [0.28, 0.2], [0.72, 0.68],
  ];

  within(ctx, x - 4, y - mound - 10, w + 8, depth + mound + 18, () => {
    floorShadow(ctx, cx, y + depth - 1, w * 0.42, 5, 0.16);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w * 0.02, y + depth * 0.62, cx - w * 0.2, y + depth * 0.99, cx, y + depth);
    ctx.bezierCurveTo(cx + w * 0.2, y + depth * 0.99, x + w * 0.98, y + depth * 0.62, x + w, y);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, y + depth, [
      [0, lighten(colour, 0.24)],
      [0.55, colour],
      [1, darken(colour, 0.34)],
    ]);
    ctx.fill();
    ink(ctx, 2.2);
    ctx.stroke();

    // the heap
    ctx.beginPath();
    ctx.moveTo(x + w * 0.05, y + 1);
    ctx.bezierCurveTo(x + w * 0.18, y - mound * 0.78, x + w * 0.42, y - mound, cx, y - mound * 0.95);
    ctx.bezierCurveTo(x + w * 0.6, y - mound * 0.92, x + w * 0.83, y - mound * 0.62, x + w - w * 0.05, y + 1);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y - mound, 0, y + 2, [
      [0, lighten(contents, 0.3)],
      [0.7, contents],
      [1, darken(contents, 0.24)],
    ]);
    ctx.fill();
    ink(ctx, 1.8, wash(INK, 0.8));
    ctx.stroke();

    for (let i = 0; i < seedCount; i += 1) {
      const [u, v] = seedSlots[i];
      // the mound is an arc from rim to rim; a seed sits just below its top,
      // pushed down the slope by `v`, so it always lies on the heap
      const t = 0.08 + 0.84 * u;
      const sx = x + w * t;
      const crown = Math.min(y - 1, y - mound * 0.95 * Math.sin(Math.PI * t));
      const sy = crown + (y - crown) * 0.18 + v * (y - crown) * 0.62;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((u - 0.5) * 1.6);
      ellipsePath(ctx, 0, 0, w * 0.045 + 1.2, w * 0.028 + 0.8);
      ctx.fillStyle = lighten(contents, 0.12);
      ctx.fill();
      ink(ctx, 0.8, wash(darken(contents, 0.55), 0.85));
      ctx.stroke();
      ctx.restore();
    }

    // the lip, painted over the bottoms of the contents
    ctx.beginPath();
    ctx.ellipse(cx, y, w / 2, rimRy, 0, 0, Math.PI);
    ctx.ellipse(cx, y + 5, w / 2, rimRy, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, y + 5, [
      [0, lighten(colour, 0.3)],
      [1, lighten(colour, 0.05)],
    ]);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, y, w / 2, rimRy, 0, 0, Math.PI);
    ink(ctx, 1.8);
    ctx.stroke();
  });
}

/**
 * The tapering silhouette of a cone of ground spice. The skirt stops just
 * inside the item's box, so its ink outline lands on the box edge rather than
 * a pixel or two into whatever stands beside it.
 */
function conePath(ctx, cx, y, w, h) {
  const baseY = y + h;
  const half = w * 0.5 - 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - half, baseY - 5);
  ctx.bezierCurveTo(cx - half * 0.7, baseY - h * 0.4, cx - w * 0.12, y + h * 0.1, cx - w * 0.04, y + 3);
  ctx.quadraticCurveTo(cx + w * 0.005, y - 2, cx + w * 0.07, y + h * 0.07);
  ctx.bezierCurveTo(cx + w * 0.22, y + h * 0.32, cx + half * 0.8, baseY - h * 0.36, cx + half, baseY - 6);
  ctx.quadraticCurveTo(cx, baseY + 2, cx - half, baseY - 5);
  ctx.closePath();
}

/**
 * A heaped cone of spice: lit down its left slope, shaded down its right, with
 * three brushed highlights and a price card on its lower third.
 */
function paintCone(ctx, it) {
  const { x, y, w, h, colour, tag, tagColour } = it;
  const cx = x + w / 2;
  const baseY = y + h;

  within(ctx, x - 1, y - 4, w + 2, h + 3, () => {
    // the shadow it casts on the counter, an ellipse peeking out past the skirt
    floorShadow(ctx, cx, baseY - 2.5, w * 0.5, 5.5, 0.22);

    conePath(ctx, cx, y, w, h);
    ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [
      [0, lighten(colour, 0.3)],
      [0.34, colour],
      [0.72, darken(colour, 0.2)],
      [1, darken(colour, 0.4)],
    ]);
    ctx.fill();
    ink(ctx, 2.4);
    ctx.stroke();

    ctx.save();
    conePath(ctx, cx, y, w, h);
    ctx.clip();

    ctx.fillStyle = radial(ctx, cx - w * 0.16, y + h * 0.42, 2, w * 0.5, [
      [0, wash(lighten(colour, 0.55), 0.45)],
      [1, wash(lighten(colour, 0.55), 0)],
    ]);
    ctx.fillRect(x, y - 2, w, h + 6);

    ctx.fillStyle = linear(ctx, cx + w * 0.1, 0, x + w, 0, [
      [0, wash(darken(colour, 0.45), 0)],
      [1, wash(darken(colour, 0.45), 0.4)],
    ]);
    ctx.fillRect(x, y, w, h + 4);

    ink(ctx, 2.4, wash(lighten(colour, 0.62), 0.5));
    for (let i = 0; i < 3; i += 1) {
      const t = 0.2 + i * 0.1;
      ctx.beginPath();
      ctx.moveTo(cx - w * (0.36 - i * 0.06), y + h * t);
      ctx.quadraticCurveTo(cx - w * (0.3 - i * 0.06), y + h * (t + 0.1), cx - w * (0.24 - i * 0.06), y + h * (t + 0.14));
      ctx.stroke();
    }

    // a dusting of the powder along the base
    ctx.fillStyle = wash(lighten(colour, 0.2), 0.35);
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 4, w * 0.48, 5, 0, 0, Math.PI);
    ctx.fill();
    ctx.restore();

    // the price card sitting on the cone's lower third
    const lw = Math.min(w * 0.8, 94);
    const lh = Math.max(24, Math.min(31, h * 0.21));
    const lx = cx - lw / 2;
    const ly = Math.min(y + h * 0.68, y + h - lh - 6);
    ctx.fillStyle = wash(INK, 0.24);
    roundRect(ctx, lx + 2, ly + 3, lw, lh, 3);
    ctx.fill();
    roundRect(ctx, lx, ly, lw, lh, 3);
    ctx.fillStyle = linear(ctx, 0, ly, 0, ly + lh, [[0, lighten(tagColour, 0.16)], [1, darken(tagColour, 0.12)]]);
    ctx.fill();
    ink(ctx, 2);
    ctx.stroke();
    roundRect(ctx, lx + 3.5, ly + 3.5, lw - 7, lh - 7, 2);
    ink(ctx, 1, wash(INK, 0.35));
    ctx.stroke();
    tracked(ctx, tag || '', cx, ly + lh / 2 + 0.5, {
      size: Math.min(17, lh * 0.6),
      weight: 800,
      font: TYPE.sans,
      spacing: 1.5,
      colour: INK,
      align: 'center',
    });
  });
}

/**
 * The counter: a lit lip, a dark line under it, a grained front panel with
 * diamonds of trim, and a dark plinth at the floor.
 */
function paintCounter(ctx, it) {
  const { x, y, w, h, top, front, trim } = it;
  within(ctx, x, y, w, h + 2, () => {
    ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [
      [0, lighten(front, 0.1)],
      [0.45, front],
      [1, darken(front, 0.32)],
    ]);
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = linear(ctx, 0, y, 0, y + 15, [
      [0, lighten(top, 0.34)],
      [0.6, top],
      [1, darken(top, 0.22)],
    ]);
    ctx.fillRect(x, y, w, 15);
    ctx.fillStyle = lighten(top, 0.6);
    ctx.fillRect(x, y, w, 3);

    ctx.fillStyle = darken(front, 0.66);
    ctx.fillRect(x, y + 15, w, 4);

    ctx.fillStyle = linear(ctx, 0, y + h - 16, 0, y + h, [
      [0, darken(front, 0.5)],
      [1, darken(front, 0.72)],
    ]);
    ctx.fillRect(x, y + h - 16, w, 16);
    ctx.fillStyle = wash(INK, 0.35);
    ctx.fillRect(x, y + h - 16, w, 1.4);

    // the trim row just under the lip, clear of anything stacked on the front
    const n = Math.max(3, Math.round(w / 88));
    const dy = y + 27;
    const s = 8;
    for (let i = 0; i < n; i += 1) {
      const dx = x + (i + 0.5) * (w / n);
      ctx.beginPath();
      ctx.moveTo(dx, dy - s);
      ctx.lineTo(dx + s * 0.66, dy);
      ctx.lineTo(dx, dy + s);
      ctx.lineTo(dx - s * 0.66, dy);
      ctx.closePath();
      ctx.fillStyle = trim;
      ctx.fill();
      ink(ctx, 1.3, wash(INK, 0.65));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dx - 2, dy - s + 2.6);
      ctx.lineTo(dx - 4, dy - 1);
      ink(ctx, 1.6, wash(lighten(trim, 0.65), 0.7));
      ctx.stroke();
    }

    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [
      [0, wash(INK, 0.12)],
      [0.2, wash(INK, 0)],
      [1, wash(INK, 0.14)],
    ]);
    ctx.fillRect(x, y, w, h);

    ink(ctx, 2.4);
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  });
}

/**
 * Four counter drawers in a row, each with a bevelled face, a ruled label and a
 * round handle — except the one `missingHandle` names.
 */
function paintDrawers(ctx, it) {
  const { x, y, w, h, colour, face, handle } = it;
  const missing = Number(it.missingHandle);
  const n = 4;
  const dw = w / n;
  const gap = Math.max(4, dw * 0.07);

  within(ctx, x - 2, y - 2, w + 4, h + 4, () => {
    ctx.fillStyle = linear(ctx, 0, y, 0, y + h, [
      [0, lighten(colour, 0.1)],
      [1, darken(colour, 0.34)],
    ]);
    ctx.fillRect(x, y, w, h);
    ink(ctx, 2.4);
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    for (let i = 0; i < n; i += 1) {
      const fx = x + i * dw + gap / 2;
      const fw = dw - gap;
      const fy = y + gap;
      const fh = h - gap * 2;

      roundRect(ctx, fx, fy, fw, fh, 3);
      ctx.fillStyle = linear(ctx, 0, fy, 0, fy + fh, [
        [0, lighten(face, 0.2)],
        [0.2, face],
        [0.8, face],
        [1, darken(face, 0.24)],
      ]);
      ctx.fill();
      ink(ctx, 1.7);
      ctx.stroke();

      ctx.fillStyle = lighten(face, 0.5);
      ctx.fillRect(fx + 3, fy + 3, fw - 6, 2.4);
      ctx.fillStyle = wash(INK, 0.18);
      ctx.fillRect(fx + 3, fy + fh - 3, fw - 6, 2);

      const lw = Math.min(fw * 0.6, 36);
      const lh = Math.max(16, fh * 0.24);
      const lx = fx + (fw - lw) / 2;
      const ly = y + h * 0.3;
      roundRect(ctx, lx, ly, lw, lh, 2);
      ctx.fillStyle = linear(ctx, 0, ly, 0, ly + lh, [[0, '#f8ebcd'], [1, '#e9d6ad']]);
      ctx.fill();
      ink(ctx, 1.2, wash(INK, 0.7));
      ctx.stroke();
      ink(ctx, 1, wash(INK, 0.4));
      for (const t of [0.32, 0.66]) {
        ctx.beginPath();
        ctx.moveTo(lx + lw * 0.16, ly + lh * t);
        ctx.lineTo(lx + lw * 0.84, ly + lh * t);
        ctx.stroke();
      }

      if (!(Number.isFinite(missing) && missing === i)) {
        const hx = fx + fw / 2;
        const hy = y + h * 0.75;
        // the handle's own shade, then the knob and its lit pip, so a drawer
        // that lost its handle reads at a glance
        ctx.fillStyle = wash(INK, 0.18);
        ctx.beginPath();
        ctx.ellipse(hx + 1.2, hy + 1.6, 8.4, 8.4, 0, 0, TAU);
        ctx.fill();
        ellipse(ctx, hx, hy, 8, 8, handle, 1.8);
        ellipsePath(ctx, hx - 2.4, hy - 2.4, 2.2, 2.2);
        ctx.fillStyle = wash('#fff7e0', 0.8);
        ctx.fill();
      }
    }
  });
}

/**
 * A cloth thrown over the counter: a rolled top, folds down its length in the
 * edge colour, and a hem of soft points. It hangs inside its own box: the top
 * is drawn slightly narrower than the hem, so the cloth still flares without
 * its paint reaching past `w`.
 */
function paintCloth(ctx, it) {
  const { x, y, w, h, colour, edge } = it;
  const hem = y + h;
  const points = 4;
  const inset = Math.min(6, w * 0.06);
  const right = x + w;
  const left = x;

  within(ctx, x - 1, y - 3, w + 2, h + 14, () => {
    ctx.beginPath();
    ctx.moveTo(x + inset, y);
    ctx.lineTo(x + w - inset, y);
    ctx.lineTo(right, hem - h * 0.1);
    for (let i = 0; i < points; i += 1) {
      const xa = right - w * (i / points);
      const xb = right - w * ((i + 1) / points);
      // alternate points drop further; the deepest stays just inside `h`
      const dip = i % 2 === 0 ? h * 0.035 : h * 0.012;
      ctx.quadraticCurveTo((xa + xb) / 2, hem + dip, xb, hem - h * 0.06);
    }
    ctx.lineTo(left, y);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, hem, [
      [0, lighten(colour, 0.18)],
      [0.55, colour],
      [1, darken(colour, 0.28)],
    ]);
    ctx.fill();
    ink(ctx, 2.2);
    ctx.stroke();

    ctx.save();
    ctx.clip();

    ctx.fillStyle = linear(ctx, x, 0, x + w, 0, [
      [0, wash(lighten(colour, 0.5), 0.3)],
      [0.3, wash(lighten(colour, 0.5), 0)],
      [0.78, wash(INK, 0.05)],
      [1, wash(INK, 0.26)],
    ]);
    ctx.fillRect(x - 1, y, w + 2, h + 12);

    ink(ctx, 3.2, wash(edge, 0.7));
    for (const t of [0.16, 0.4, 0.64, 0.86]) {
      ctx.beginPath();
      ctx.moveTo(x + w * t, y + 3);
      ctx.quadraticCurveTo(x + w * (t + 0.03), y + h * 0.52, x + w * (t - 0.01), hem + 4);
      ctx.stroke();
    }
    ink(ctx, 2, wash(lighten(colour, 0.6), 0.35));
    for (const t of [0.28, 0.52, 0.76]) {
      ctx.beginPath();
      ctx.moveTo(x + w * t, y + 4);
      ctx.quadraticCurveTo(x + w * (t - 0.02), y + h * 0.5, x + w * (t - 0.03), hem - 2);
      ctx.stroke();
    }
    ctx.restore();

    // rolled top hem
    roundRect(ctx, x + inset - 1, y - 1, w - inset * 2 + 2, Math.max(5, h * 0.06), 3);
    ctx.fillStyle = lighten(colour, 0.12);
    ctx.fill();
    ink(ctx, 1.6);
    ctx.stroke();
    ink(ctx, 1, wash(edge, 0.6));
    ctx.beginPath();
    ctx.moveTo(x + inset + 2, y + Math.max(5, h * 0.06));
    ctx.lineTo(x + w - inset - 2, y + Math.max(5, h * 0.06));
    ctx.stroke();
  });
}

/**
 * A cat curled asleep: a tabby body, a tail curling to the side `tail` names,
 * a head resting at the left with ears, closed eyes and a nose.
 */
function paintCat(ctx, it) {
  const { x, y, r, fur, furDark, stripe } = it;
  const side = Number(it.tail) < 0 ? -1 : 1;
  const hx = x - r * 0.56;
  const hy = y - r * 0.1;
  const hr = r * 0.4;

  // the tail reaches past the body on its side and curls under it; the clip is
  // the reach of the whole cat, tail stroke and whiskers included
  within(ctx, x - r * 1.22, y - r * 0.78, r * 2.58, r * 1.66, () => {
    // tail first, so it reads as coming from behind the body
    ctx.beginPath();
    ctx.moveTo(x + side * r * 0.7, y + r * 0.16);
    ctx.bezierCurveTo(
      x + side * r * 1.14, y + r * 0.24,
      x + side * r * 1.16, y + r * 0.72,
      x + side * r * 0.62, y + r * 0.66,
    );
    ink(ctx, r * 0.27, INK);
    ctx.stroke();
    ink(ctx, r * 0.18, fur);
    ctx.stroke();
    // rings down the outer half of the tail
    ink(ctx, r * 0.12, stripe);
    ctx.beginPath();
    ctx.moveTo(x + side * r * 0.96, y + r * 0.36);
    ctx.bezierCurveTo(
      x + side * r * 1.06, y + r * 0.5,
      x + side * r * 0.98, y + r * 0.66,
      x + side * r * 0.78, y + r * 0.68,
    );
    ctx.stroke();

    // body
    ellipsePath(ctx, x, y, r, r * 0.5);
    ctx.fillStyle = radial(ctx, x - r * 0.3, y - r * 0.26, 2, r * 1.15, [
      [0, lighten(fur, 0.18)],
      [0.6, fur],
      [1, furDark],
    ]);
    ctx.fill();
    ink(ctx, 2.4);
    ctx.stroke();

    ctx.save();
    ellipsePath(ctx, x, y, r, r * 0.5);
    ctx.clip();
    ink(ctx, Math.max(3.5, r * 0.13), wash(stripe, 0.9));
    for (const t of [-0.52, -0.2, 0.14, 0.46]) {
      ctx.beginPath();
      ctx.moveTo(x + r * t, y - r * 0.5);
      ctx.quadraticCurveTo(x + r * (t - 0.1), y - r * 0.05, x + r * (t - 0.04), y + r * 0.28);
      ctx.stroke();
    }
    ctx.fillStyle = wash(INK, 0.16);
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.42, r * 0.9, r * 0.28, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx + s * hr * 0.86, hy - hr * 0.42);
      ctx.lineTo(hx + s * hr * 0.98, hy - hr * 1.5);
      ctx.lineTo(hx + s * hr * 0.1, hy - hr * 0.96);
      ctx.closePath();
      ctx.fillStyle = fur;
      ctx.fill();
      ink(ctx, 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx + s * hr * 0.72, hy - hr * 0.55);
      ctx.lineTo(hx + s * hr * 0.82, hy - hr * 1.15);
      ctx.lineTo(hx + s * hr * 0.3, hy - hr * 0.86);
      ctx.closePath();
      ctx.fillStyle = mix(furDark, '#d78a84', 0.55);
      ctx.fill();
    }

    // head
    ellipsePath(ctx, hx, hy, hr, hr * 0.94);
    ctx.fillStyle = radial(ctx, hx - hr * 0.3, hy - hr * 0.4, 1, hr * 1.4, [
      [0, lighten(fur, 0.24)],
      [1, fur],
    ]);
    ctx.fill();
    ink(ctx, 2);
    ctx.stroke();

    // closed eyes, nose, muzzle
    ink(ctx, Math.max(1.4, hr * 0.14));
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(hx + s * hr * 0.42, hy - hr * 0.05, hr * 0.22, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    // a lit muzzle, so the sleeping face has somewhere for the light to land
    ellipsePath(ctx, hx + hr * 0.02, hy + hr * 0.36, hr * 0.42, hr * 0.28);
    ctx.fillStyle = wash(lighten(fur, 0.5), 0.4);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(hx - hr * 0.12, hy + hr * 0.34);
    ctx.lineTo(hx + hr * 0.14, hy + hr * 0.34);
    ctx.lineTo(hx + hr * 0.01, hy + hr * 0.5);
    ctx.closePath();
    ctx.fillStyle = mix(furDark, '#c9705f', 0.6);
    ctx.fill();

    // whiskers sweep out past the muzzle on both sides
    ink(ctx, Math.max(1, hr * 0.06), wash(INK, 0.45));
    for (const s of [-1, 1]) {
      for (const d of [-0.12, 0.16]) {
        ctx.beginPath();
        ctx.moveTo(hx + s * hr * 0.34, hy + hr * 0.4 + d * hr);
        ctx.lineTo(hx + s * hr * 1.45, hy + hr * 0.28 + d * hr * 2.2);
        ctx.stroke();
      }
    }

    // a paw tucked under the chin
    ellipsePath(ctx, hx + hr * 0.62, hy + hr * 1.02, hr * 0.52, hr * 0.3);
    ctx.fillStyle = lighten(fur, 0.14);
    ctx.fill();
    ink(ctx, 1.4);
    ctx.stroke();
    ink(ctx, 1, wash(INK, 0.4));
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx + hr * 0.62 + s * hr * 0.18, hy + hr * 0.86);
      ctx.lineTo(hx + hr * 0.62 + s * hr * 0.18, hy + hr * 1.14);
      ctx.stroke();
    }
  });
}

// Seven lemons rest in seven fixed places, painted back row first so the nearer
// fruit covers the farther. The list is filled from the back, so a smaller
// count always leaves its gap in the front row where a player can see it.
const LEMON_SLOTS = [
  [0.3, -1.5],
  [0.5, -1.66],
  [0.7, -1.5],
  [0.24, -1.02],
  [0.5, -1.12],
  [0.76, -1.02],
  [0.5, -0.62],
];

/**
 * A shallow bowl of lemons cut off flat at its rim; `count` of the seven fixed
 * places are filled, so a missing lemon never moves the others.
 */
function paintLemons(ctx, it) {
  const { x, y, w, r, colour, bowlColour } = it;
  const cx = x + w / 2;
  const rimRy = Math.max(4, r * 0.5);
  const depth = r * 1.7;
  const count = Math.max(0, Math.min(LEMON_SLOTS.length, Math.round(Number(it.count) || 0)));

  within(ctx, x - 4, y - r * 2.6, w + 8, depth + r * 2.6 + 8, () => {
    floorShadow(ctx, cx, y + depth - 1, w * 0.42, 4, 0.16);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w * 0.02, y + depth * 0.6, cx - w * 0.2, y + depth * 0.98, cx, y + depth);
    ctx.bezierCurveTo(cx + w * 0.2, y + depth * 0.98, x + w * 0.98, y + depth * 0.6, x + w, y);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, y + depth, [
      [0, lighten(bowlColour, 0.26)],
      [0.6, bowlColour],
      [1, darken(bowlColour, 0.32)],
    ]);
    ctx.fill();
    ink(ctx, 2.2);
    ctx.stroke();

    for (let i = 0; i < count; i += 1) {
      const [u, v] = LEMON_SLOTS[i];
      const lx = x + w * u;
      const ly = y + r * v;
      ellipsePath(ctx, lx, ly, r, r * 0.84);
      ctx.fillStyle = linear(ctx, lx - r, ly - r, lx + r, ly + r, [
        [0, lighten(colour, 0.4)],
        [0.5, colour],
        [1, darken(colour, 0.26)],
      ]);
      ctx.fill();
      ellipsePath(ctx, lx - r * 0.28, ly - r * 0.3, r * 0.42, r * 0.26);
      ctx.fillStyle = wash(lighten(colour, 0.7), 0.55);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(lx, ly, r, r * 0.84, 0, 0, TAU);
      ink(ctx, 1.4, wash(darken(colour, 0.55), 0.85));
      ctx.stroke();
      for (const s of [-1, 1]) {
        ellipsePath(ctx, lx + s * r * 0.98, ly, r * 0.1, r * 0.1);
        ctx.fillStyle = darken(colour, 0.3);
        ctx.fill();
      }
    }

    // the bowl's lip, painted over the lemons resting in it
    ctx.beginPath();
    ctx.ellipse(cx, y, w / 2, rimRy, 0, 0, Math.PI);
    ctx.ellipse(cx, y + 5, w / 2, rimRy, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, y, 0, y + 5, [
      [0, lighten(bowlColour, 0.32)],
      [1, bowlColour],
    ]);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, y, w / 2, rimRy, 0, 0, Math.PI);
    ink(ctx, 1.8);
    ctx.stroke();
  });
}

/**
 * A brass balance: base, upright, beam with its central boss, and two pans on
 * short cords. The pans hang clear of the beam and the base so both read.
 */
function paintScale(ctx, it) {
  const { x, y, w, h, brass, pan } = it;
  const cx = x + w / 2;
  const baseW = w * 0.56;
  const baseH = Math.max(9, h * 0.17);
  const baseTop = y + h - baseH;
  const beamY = y + h * 0.14;
  const armX = w * 0.33;
  const panY = beamY + h * 0.3;
  const panRx = Math.max(9, w * 0.19);
  const panDeep = Math.max(6, h * 0.16);

  within(ctx, x - 3, y - 4, w + 6, h + 8, () => {
    floorShadow(ctx, cx, y + h - 1, baseW * 0.6, 4, 0.18);

    // upright, behind the beam and the pans
    const colW = Math.max(5, w * 0.07);
    ctx.fillStyle = linear(ctx, cx - colW, 0, cx + colW, 0, [
      [0, lighten(brass, 0.4)],
      [0.45, brass],
      [1, darken(brass, 0.4)],
    ]);
    ctx.fillRect(cx - colW / 2, beamY - 6, colW, baseTop - beamY + 7);
    ink(ctx, 1.2, wash(INK, 0.85));
    ctx.strokeRect(cx - colW / 2, beamY - 6, colW, baseTop - beamY + 7);

    // base
    roundRect(ctx, cx - baseW / 2, baseTop, baseW, baseH, Math.min(5, baseH / 2));
    ctx.fillStyle = linear(ctx, 0, baseTop, 0, y + h, [
      [0, lighten(brass, 0.26)],
      [0.55, brass],
      [1, darken(brass, 0.42)],
    ]);
    ctx.fill();
    ink(ctx, 2);
    ctx.stroke();
    ctx.fillStyle = wash(lighten(brass, 0.75), 0.55);
    ctx.fillRect(cx - baseW / 2 + 3, baseTop + 2, baseW - 6, 2);

    // beam
    const beamW = armX * 2 + 8;
    roundRect(ctx, cx - beamW / 2, beamY - 2.8, beamW, 5.6, 2.8);
    ctx.fillStyle = linear(ctx, 0, beamY - 3, 0, beamY + 3, [
      [0, lighten(brass, 0.55)],
      [1, darken(brass, 0.32)],
    ]);
    ctx.fill();
    ink(ctx, 1.5);
    ctx.stroke();

    // finial and the boss the beam pivots on
    ellipse(ctx, cx, y + 6, 3.4, 3.4, lighten(brass, 0.24), 1.3);
    ellipse(ctx, cx, beamY, 6, 6, brass, 1.7);
    ellipsePath(ctx, cx - 1.6, beamY - 1.6, 1.6, 1.6);
    ctx.fillStyle = wash('#fff3cf', 0.8);
    ctx.fill();

    for (const s of [-1, 1]) {
      const px = cx + s * armX;

      // the two cords, splayed to the pan's rim
      ctx.beginPath();
      ctx.moveTo(px - 1, beamY + 2);
      ctx.lineTo(px - panRx * 0.66, panY);
      ctx.moveTo(px + 1, beamY + 2);
      ctx.lineTo(px + panRx * 0.66, panY);
      ink(ctx, 1.4, darken(brass, 0.45));
      ctx.stroke();

      // the pan, a shallow dish
      ctx.beginPath();
      ctx.moveTo(px - panRx, panY);
      ctx.quadraticCurveTo(px, panY + panDeep * 2, px + panRx, panY);
      ctx.closePath();
      ctx.fillStyle = linear(ctx, 0, panY, 0, panY + panDeep, [
        [0, lighten(pan, 0.4)],
        [0.5, pan],
        [1, darken(pan, 0.34)],
      ]);
      ctx.fill();
      ink(ctx, 1.8);
      ctx.stroke();

      // its rim and a lit lip along the near side
      ellipsePath(ctx, px, panY, panRx, panRx * 0.3);
      ctx.fillStyle = lighten(pan, 0.24);
      ctx.fill();
      ink(ctx, 1.4);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(px, panY + 0.6, panRx * 0.62, panRx * 0.16, 0, Math.PI * 1.05, Math.PI * 1.95);
      ink(ctx, 1.5, wash('#fff6dc', 0.45));
      ctx.stroke();
    }
  });
}
