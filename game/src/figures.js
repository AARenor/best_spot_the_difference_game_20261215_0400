// Spice Row's painter library. A plan is an array of plain objects; paintPlan walks it in order and
// hands each item to the painter its `kind` names. Every painter takes its whole shape from the
// item it is handed, so the game recolours, moves, resizes, empties or removes one object by editing
// that item and nothing else. Each painter stays inside its own footprint (the print's 604x596 space
// is clipped on the way in), and nothing here is random: the same plan paints the same pixels on
// every machine.
import { INK, darken, lighten, mix, wash } from './palette.js';
import { TYPE, chalk, roundRect, tracked } from './lettering.js';

const TAU = Math.PI * 2;
const PRINT_W = 604;
const PRINT_H = 596;
const CREAM = '#fff2d6'; // a painted sign's warm cream
const LABEL = '#f4e3bd'; // the paper a jar's label is cut from

/* -------------------------------------------------------------------------- */
/* helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Fill and outline a path built by `draw`, which must not open its own path. */
function painted(ctx, draw, fill, stroke = INK, width = 2) {
  ctx.beginPath();
  draw();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && width > 0) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

/** A rectangle, filled and optionally outlined. */
function rect(ctx, x, y, w, h, fill, stroke = INK, width = 2) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.strokeRect(x, y, w, h);
  }
}

/** An ellipse, the shape most of the stall is built from. */
function oval(ctx, cx, cy, rx, ry, fill, stroke = null, width = 0) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.4, rx), Math.max(0.4, ry), 0, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && width > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

/** A single stroke from one point to another. */
function line(ctx, x0, y0, x1, y1, colour, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** How wide `text` would draw at this size, weight, font and letter spacing. */
function widthOf(ctx, text, size, weight, font, spacing) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  let total = 0;
  for (const letter of text) total += ctx.measureText(letter).width + spacing;
  ctx.restore();
  return Math.max(0, total - spacing);
}

/** The largest size at or under `size` at which `text` still fits inside `max` pixels. */
function fitSize(ctx, text, max, size, weight, font, spacing, floor = 5) {
  let guess = size;
  while (guess > floor && widthOf(ctx, text, guess, weight, font, spacing) > max) guess -= 0.5;
  return Math.max(floor, guess);
}

/** A little brass stud, used on the sign. */
function stud(ctx, x, y, r, brass) {
  oval(ctx, x, y, r, r, brass, INK, 1.6);
  ctx.beginPath();
  ctx.arc(x - r * 0.22, y - r * 0.22, r * 0.36, Math.PI * 0.9, Math.PI * 1.7);
  ctx.strokeStyle = lighten(brass, 0.5);
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/* -------------------------------------------------------------------------- */
/* the backdrop                                                               */
/* -------------------------------------------------------------------------- */

/** The back wall of the stall: a plastered wall in the pass's colour, boards faintly ruled in. */
function wall(ctx, { x, y, w, h, colour, shade }) {
  const plaster = ctx.createLinearGradient(0, y, 0, y + h);
  plaster.addColorStop(0, lighten(colour, 0.22));
  plaster.addColorStop(0.58, colour);
  plaster.addColorStop(1, shade);
  ctx.fillStyle = plaster;
  ctx.fillRect(x, y, w, h);

  for (let row = 46; row < h - 8; row += 46) {
    const ly = Math.round(y + row) + 0.5;
    line(ctx, x, ly, x + w, ly, wash(INK, 0.1), 1.4);
    line(ctx, x, ly + 1.4, x + w, ly + 1.4, wash('#ffffff', 0.07), 1);
  }
}

/**
 * The striped canopy: `count` stripes alternating the two cloth colours, each ending in half circles
 * that bulge below the hem, a dark rail along the top, and one stripe picked out by `highlight`.
 */
function awning(ctx, { x, y, w, h, stripeA, stripeB, count, highlight }) {
  const stripes = Math.max(1, Math.round(count));
  const step = w / stripes;
  const rail = Math.max(8, h * 0.22);
  // shallow frills: enough half circles per stripe that none of them overshoots the cloth
  const wanted = Math.min(step / 2, Math.max(4, h * 0.18));
  const per = Math.max(1, Math.round(step / (2 * wanted)));
  const radius = step / (2 * per);
  const hem = y + h - radius;
  const colourOf = (i) => (highlight && highlight.index === i ? highlight.colour : i % 2 ? stripeB : stripeA);

  // each stripe: a rectangle down to the hem, closed off by its half circles
  const stripePath = (sx, fill) => {
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + step, y);
    ctx.lineTo(sx + step, hem);
    for (let j = per - 1; j >= 0; j -= 1) {
      ctx.arc(sx + (j + 0.5) * radius * 2, hem, radius, 0, Math.PI);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };

  for (let i = 0; i < stripes; i += 1) stripePath(x + i * step, colourOf(i));

  // seams between the stripes, faint so the cloth still reads as one piece
  for (let i = 1; i < stripes; i += 1) {
    const sx = x + i * step;
    line(ctx, sx, y + rail, sx, hem, wash(INK, 0.26), 1.2);
  }

  // the hem itself, inked so each half circle reads
  ctx.beginPath();
  ctx.moveTo(x, hem);
  for (let i = 0; i < stripes; i += 1) {
    const sx = x + i * step;
    ctx.lineTo(sx, hem);
    for (let j = 0; j < per; j += 1) {
      ctx.arc(sx + (j + 0.5) * radius * 2, hem, radius, Math.PI, 0, true);
    }
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // the top rail the cloth is nailed to
  ctx.fillStyle = darken(stripeB, 0.45);
  ctx.fillRect(x, y, w, rail);
  line(ctx, x, y + rail, x + w, y + rail, INK, 2.2);
  line(ctx, x, y + rail - 2.6, x + w, y + rail - 2.6, wash('#ffffff', 0.16), 1.4);
}

/* -------------------------------------------------------------------------- */
/* the shop's furniture                                                       */
/* -------------------------------------------------------------------------- */

/** The shop board: a painted panel, a dark rim, an inner hairline, the name and a smaller line. */
function sign(ctx, { x, y, w, h, colour, text, sub }) {
  roundRect(ctx, x, y, w, h, 7);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 5);
  ctx.lineWidth = 6;
  ctx.strokeStyle = darken(colour, 0.42);
  ctx.stroke();

  roundRect(ctx, x + 11, y + 11, w - 22, h - 22, 4);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = wash(CREAM, 0.55);
  ctx.stroke();

  stud(ctx, x + 15, y + h / 2, 4.2, '#d8a641');
  stud(ctx, x + w - 15, y + h / 2, 4.2, '#d8a641');

  const name = fitSize(ctx, text, w - 54, 34, 900, TYPE.sans, 5);
  tracked(ctx, text, x + w / 2, y + h * 0.43, {
    size: name, weight: 900, spacing: 5, align: 'center', colour: CREAM,
  });
  if (sub) {
    const small = fitSize(ctx, sub, w - 44, 11, 700, TYPE.mono, 1.8);
    tracked(ctx, sub, x + w / 2, y + h * 0.76, {
      size: small, weight: 700, spacing: 1.8, align: 'center', font: TYPE.mono,
      colour: lighten(colour, 0.6),
    });
  }
}

/** A hanging lantern: a halo when it is lit, a cord, a brass hood, a glass box and a brass base. */
function lantern(ctx, { x, y, h, brass, lit, glow }) {
  const top = y - h;
  const warm = Math.max(0, Math.min(1, Number(lit) || 0));
  const glassW = Math.round(h * 0.34);
  const half = glassW / 2;
  const hoodTop = top + h * 0.14;
  const hoodH = h * 0.11;

  if (warm > 0) {
    const reach = h * 0.8;
    const halo = ctx.createRadialGradient(x, y - h * 0.42, h * 0.05, x, y - h * 0.42, reach);
    halo.addColorStop(0, wash(glow, 0.26 + 0.4 * warm));
    halo.addColorStop(0.42, wash(glow, 0.12 + 0.22 * warm));
    halo.addColorStop(1, wash(glow, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.42, reach, 0, TAU);
    ctx.fill();
  }

  // the cord and the ring it hangs from
  line(ctx, x, top + 3, x, hoodTop + 1, darken(brass, 0.55), 2.2);
  oval(ctx, x, top + 3, 3.4, 3.4, lighten(brass, 0.2), INK, 1.4);

  // the hood
  painted(ctx, () => {
    ctx.moveTo(x - half * 0.44, hoodTop);
    ctx.lineTo(x + half * 0.44, hoodTop);
    ctx.lineTo(x + half, hoodTop + hoodH);
    ctx.lineTo(x - half, hoodTop + hoodH);
    ctx.closePath();
  }, brass, INK, 2);
  line(ctx, x - half * 0.5, hoodTop + 3, x + half * 0.5, hoodTop + 3, lighten(brass, 0.35), 1.4);

  // the glass box
  const glassTop = hoodTop + hoodH;
  const glassBot = y - h * 0.1;
  const glassFill = mix('#cfd8c6', glow, 0.15 + 0.55 * warm);
  roundRect(ctx, x - half, glassTop, glassW, glassBot - glassTop, 3);
  ctx.fillStyle = glassFill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  if (warm > 0) {
    // the flame, a small bright core inside the glass
    oval(ctx, x, glassBot - (glassBot - glassTop) * 0.32, half * 0.26, (glassBot - glassTop) * 0.2,
      mix('#fff6cf', glow, 0.35));
  }
  line(ctx, x + half * 0.16, glassTop + 2, x + half * 0.16, glassBot - 2, wash('#ffffff', 0.4), 1.6);
  line(ctx, x - half, (glassTop + glassBot) / 2, x + half, (glassTop + glassBot) / 2, wash(brass, 0.9), 1.4);

  // the base
  painted(ctx, () => {
    ctx.moveTo(x - half * 0.86, glassBot);
    ctx.lineTo(x + half * 0.86, glassBot);
    ctx.lineTo(x + half * 0.7, y);
    ctx.lineTo(x - half * 0.7, y);
    ctx.closePath();
  }, brass, INK, 2);
  line(ctx, x - half * 0.5, glassBot + 3, x + half * 0.5, glassBot + 3, lighten(brass, 0.3), 1.3);
}

/* -------------------------------------------------------------------------- */
/* the hanging strings                                                        */
/* -------------------------------------------------------------------------- */

/** One chilli pod, hanging from its stalk and curving out to its side. */
function chilliPod(ctx, cx, cy, length, width, colour, side) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(side * 0.38);

  painted(ctx, () => {
    ctx.moveTo(0, -length * 0.5);
    ctx.bezierCurveTo(width * 1.02, -length * 0.16, width * 0.6, length * 0.26, 0, length * 0.5);
    ctx.bezierCurveTo(-width * 0.62, length * 0.24, -width * 0.4, -length * 0.2, 0, -length * 0.5);
    ctx.closePath();
  }, colour, INK, 1.6);

  ctx.beginPath();
  ctx.moveTo(-width * 0.14, -length * 0.3);
  ctx.quadraticCurveTo(-width * 0.38, 0, -width * 0.12, length * 0.24);
  ctx.strokeStyle = lighten(colour, 0.34);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -length * 0.48);
  ctx.lineTo(side * 1.4, -length * 0.5 - 4.4);
  ctx.strokeStyle = '#4d7a36';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/**
 * A string of chillies hung from a nail, small pods alternating down the thread. A string short of its
 * full `count` is short at the top: the nail end keeps its bare thread and every pod still on the
 * string stays exactly where it was. The steps are tight enough that a full string clears the shelf of
 * jars in front of it, and the pod a count change removes is at the top, well away from the jar lids.
 */
function chilliString(ctx, { x, y, h, count, colour, thread }) {
  const pods = Math.max(0, Math.round(count));
  const slots = Math.max(7, pods);
  const pitch = h / 14;
  const length = Math.min(17, Math.max(12, pitch * 1.7));

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 4, y + h * 0.5, x, y + h);
  ctx.strokeStyle = thread;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  oval(ctx, x, y + 1.6, 2.8, 2.8, darken(thread, 0.25));

  for (let i = 0; i < pods; i += 1) {
    const slot = slots - pods + i;
    const side = slot % 2 === 0 ? -1 : 1;
    // pods take fixed steps from the nail, so losing one from `count` leaves the rest in place
    chilliPod(ctx, x + side * 7, y + 10 + slot * pitch, length, length * 0.5, colour, side);
  }
}

/** One garlic bulb: a pale papery teardrop with faint clove lines and a dry stalk. */
function garlicBulb(ctx, cx, cy, r, skin) {
  ctx.save();
  ctx.translate(cx, cy);

  painted(ctx, () => {
    ctx.moveTo(0, -r * 1.15);
    ctx.bezierCurveTo(r * 0.92, -r * 0.86, r * 1.0, r * 0.5, 0, r * 0.95);
    ctx.bezierCurveTo(-r * 1.0, r * 0.5, -r * 0.92, -r * 0.86, 0, -r * 1.15);
    ctx.closePath();
  }, skin, INK, 1.5);

  for (const k of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(k * r * 0.36, -r * 0.7);
    ctx.quadraticCurveTo(k * r * 0.54, 0, k * r * 0.28, r * 0.62);
    ctx.strokeStyle = wash(INK, k === 0 ? 0.12 : 0.17);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.05);
  ctx.lineTo(0, -r * 1.42);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#b6a26a';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/**
 * A braid of garlic bulbs hung beside the board, each bulb tied back to the thread. Bulbs hang at a
 * fixed pitch from the nail, alternating sides and sized to the pitch, so no two bulbs overlap and one
 * bulb fewer leaves the rest of the braid where it was.
 */
function garlic(ctx, { x, y, h, count, skin, thread }) {
  const pitch = h * 0.197;
  const bulbs = Math.max(0, Math.round(count));
  const r = Math.min(9, Math.max(6.5, pitch * 0.44));

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 3.5, y + h * 0.5, x, y + h);
  ctx.strokeStyle = thread;
  ctx.lineWidth = 2;
  ctx.stroke();
  oval(ctx, x, y + 1.6, 2.8, 2.8, darken(thread, 0.25));

  for (let i = 0; i < bulbs; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const bx = x + side * r * 0.85;
    const by = y + 11 + i * pitch;
    line(ctx, bx + side * r * 0.4, by - r, x, by - r - 6, thread, 1.4);
    garlicBulb(ctx, bx, by, r, skin);
  }
}

/* -------------------------------------------------------------------------- */
/* the shelf and what stands on it                                            */
/* -------------------------------------------------------------------------- */

/**
 * The chalkboard of the day's prices: a framed slate, its lines drawn in chalk. Each line keeps its
 * own row from the top of the board, so striking the last line off leaves the others in place.
 */
function slate(ctx, { x, y, w, h, frame, lines }) {
  roundRect(ctx, x, y, w, h, 5);
  ctx.fillStyle = frame;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  const inset = 9;
  const bx = x + inset;
  const by = y + inset;
  const bw = w - inset * 2;
  const bh = h - inset * 2 - 6;

  rect(ctx, bx, by, bw, bh, '#25312f', INK, 1.6);
  line(ctx, bx + 4, by + 4, bx + bw - 4, by + 4, wash('#e6f0e2', 0.12), 2);

  const step = 23;
  (lines ?? []).forEach((entry, i) => {
    // the line keeps its own size unless that size would run off the board
    const size = fitSize(ctx, entry.text, bw - 10, entry.size ?? 14, 700, TYPE.sans, 1.5, 7);
    chalk(ctx, entry.text, x + w / 2, by + 22 + i * step, {
      size,
      colour: entry.colour ?? CREAM,
      align: 'center',
      spacing: 1.5,
    });
  });

  // the chalk ledge along the bottom of the frame
  rect(ctx, x + 5, y + h - 8, w - 10, 5, darken(frame, 0.34), INK, 1.2);
}

/** A plank shelf on three triangular brackets. */
function shelf(ctx, { x, y, w, h, colour }) {
  const drop = Math.max(10, h * 1.1);
  for (const at of [0.16, 0.5, 0.84]) {
    const cx = x + w * at;
    painted(ctx, () => {
      ctx.moveTo(cx - 7, y + h - 1);
      ctx.lineTo(cx + 7, y + h - 1);
      ctx.lineTo(cx, y + h + drop);
      ctx.closePath();
    }, darken(colour, 0.44), INK, 1.6);
  }

  rect(ctx, x, y, w, h, colour, INK, 2);
  ctx.fillStyle = lighten(colour, 0.3);
  ctx.fillRect(x + 2, y + 2, w - 4, Math.max(2, h * 0.26));
  ctx.fillStyle = darken(colour, 0.36);
  ctx.fillRect(x + 2, y + h - 3, w - 4, 2.5);
}

/** A glass jar of spice under a metal lid, with a paper label and its name on it. */
function jar(ctx, { x, y, w, h, contents, lid: lidColour, tag }) {
  const lidH = Math.max(7, h * 0.12);
  const bodyX = x + 2;
  const bodyY = y + lidH * 0.8;
  const bodyW = w - 4;
  const bodyH = y + h - bodyY;

  // the glass, tinted by whatever is in it
  roundRect(ctx, bodyX, bodyY, bodyW, bodyH, 7);
  ctx.fillStyle = lighten(contents, 0.72);
  ctx.fill();

  ctx.save();
  roundRect(ctx, bodyX, bodyY, bodyW, bodyH, 7);
  ctx.clip();
  const fillTop = bodyY + bodyH * 0.26;
  ctx.fillStyle = contents;
  ctx.fillRect(bodyX, fillTop, bodyW, bodyY + bodyH - fillTop);
  ctx.fillStyle = lighten(contents, 0.28);
  ctx.fillRect(bodyX, fillTop, bodyW, 2.6);
  ctx.fillStyle = darken(contents, 0.24);
  ctx.fillRect(bodyX, bodyY + bodyH - 5, bodyW, 5);
  ctx.fillStyle = wash('#ffffff', 0.34);
  ctx.fillRect(bodyX + 4, bodyY + 6, Math.max(3, bodyW * 0.16), bodyH - 14);
  ctx.restore();

  roundRect(ctx, bodyX, bodyY, bodyW, bodyH, 7);
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // the lid
  roundRect(ctx, x + 1, y, w - 2, lidH, 3);
  ctx.fillStyle = lidColour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  line(ctx, x + 3.5, y + 3, x + w - 3.5, y + 3, lighten(lidColour, 0.36), 1.8);

  // the label, with two ruled lines and the spice's name
  const lw = w - 8;
  const lx = x + (w - lw) / 2;
  const lh = Math.min(32, bodyH * 0.36);
  const ly = bodyY + bodyH * 0.55;
  roundRect(ctx, lx, ly, lw, lh, 2.5);
  ctx.fillStyle = LABEL;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  line(ctx, lx + 4, ly + lh * 0.26, lx + lw - 4, ly + lh * 0.26, wash(INK, 0.3), 1);
  line(ctx, lx + 4, ly + lh * 0.44, lx + lw - 4, ly + lh * 0.44, wash(INK, 0.3), 1);

  const size = fitSize(ctx, tag, lw - 6, 8.4, 700, TYPE.sans, 0.3, 4.6);
  tracked(ctx, tag, lx + lw / 2, ly + lh * 0.74, {
    size, weight: 700, spacing: 0.3, align: 'center', colour: INK,
  });
}

/** A cylindrical tin: a lit left edge, a shaded right edge, a band round the middle, an oval lid. */
function tin(ctx, { x, y, w, h, colour, band }) {
  const cx = x + w / 2;
  const ry = Math.max(5, w * 0.16);
  const shape = () => {
    ctx.moveTo(x, y + ry);
    ctx.lineTo(x, y + h - ry);
    ctx.ellipse(cx, y + h - ry, w / 2, ry, 0, Math.PI, 0, true);
    ctx.lineTo(x + w, y + ry);
    ctx.closePath();
  };

  ctx.beginPath();
  shape();
  ctx.fillStyle = colour;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  shape();
  ctx.clip();
  ctx.fillStyle = lighten(colour, 0.26);
  ctx.fillRect(x, y, w * 0.18, h);
  ctx.fillStyle = darken(colour, 0.3);
  ctx.fillRect(x + w * 0.8, y, w * 0.2, h);
  const bandH = Math.max(9, h * 0.17);
  const bandY = y + (h - ry) * 0.45;
  ctx.fillStyle = band;
  ctx.fillRect(x, bandY, w, bandH);
  ctx.fillStyle = lighten(band, 0.3);
  ctx.fillRect(x, bandY, w, 2);
  ctx.fillStyle = darken(band, 0.3);
  ctx.fillRect(x, bandY + bandH - 2.5, w, 2.5);
  ctx.restore();

  ctx.beginPath();
  shape();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  oval(ctx, cx, y + ry, w / 2, ry, lighten(colour, 0.14), INK, 2);
  oval(ctx, cx, y + ry, w / 2 - 4.5, ry - 2.2, null, wash(INK, 0.35), 1.2);
}

/**
 * A bulging cloth sack, rolled at the neck with its contents heaped in the mouth: the body, then the
 * heap standing above it, then the roll of cloth across the mouth and the tie under it.
 */
function sack(ctx, { x, y, w, h, colour, contents }) {
  const cx = x + w / 2;
  const ny = y + h * 0.26;
  const mouthW = w * 0.23;
  const mouthH = h * 0.085;

  painted(ctx, () => {
    ctx.moveTo(cx - w * 0.2, y + h * 0.22);
    ctx.bezierCurveTo(x - w * 0.03, y + h * 0.34, x + w * 0.03, y + h * 0.86, cx, y + h * 0.99);
    ctx.bezierCurveTo(x + w * 0.97, y + h * 0.86, x + w * 1.03, y + h * 0.34, cx + w * 0.2, y + h * 0.22);
    ctx.closePath();
  }, colour, INK, 2.4);

  // the cloth's folds, from the neck down to the hem
  for (const [fx, fy] of [[0.3, 0.9], [0.62, 0.96], [0.74, 0.84]]) {
    ctx.beginPath();
    ctx.moveTo(cx, y + h * fy);
    ctx.quadraticCurveTo(x + w * fx, y + h * 0.7, x + w * (fx + 0.1), y + h * 0.34);
    ctx.strokeStyle = darken(colour, 0.18);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // the contents, heaped up out of the mouth
  oval(ctx, cx, ny - mouthH * 0.9, mouthW * 1.05, mouthH * 1.35, contents, INK, 2);
  for (const [gx, gy] of [[-0.34, -0.5], [0.08, -0.8], [0.36, -0.3], [-0.06, -0.2]]) {
    ctx.beginPath();
    ctx.ellipse(cx + mouthW * gx, ny + mouthH * gy, 2.4, 1.5, -0.4, 0, TAU);
    ctx.fillStyle = darken(contents, 0.18);
    ctx.fill();
  }

  // the roll of cloth round the mouth, drawn in front of the heap
  ctx.beginPath();
  ctx.ellipse(cx, ny, mouthW, mouthH, 0, 0, TAU);
  ctx.fillStyle = darken(colour, 0.12);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, ny - mouthH * 0.18, mouthW * 0.82, mouthH * 0.62, 0, 0, TAU);
  ctx.fillStyle = lighten(colour, 0.16);
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = wash(INK, 0.45);
  ctx.stroke();

  // the tie under the neck
  line(ctx, cx - w * 0.21, ny + mouthH * 1.5, cx + w * 0.21, ny + mouthH * 1.5, darken(colour, 0.34), 2.4);
}

/**
 * The chilli bowl: a terracotta bowl cut off flat at `y`, its contents mounded up above the rim and
 * spilling over it, with a few pale seeds on top.
 */
function bowl(ctx, { x, y, w, h, colour, contents, specks }) {
  const cx = x + w / 2;
  const rimY = Math.min(h * 0.66, w * 0.62);
  const lip = Math.max(2.6, rimY * 0.24);
  const wall = () => {
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w * 0.02, y + rimY * 0.7, x + w * 0.24, y + rimY, cx, y + rimY);
    ctx.bezierCurveTo(x + w * 0.76, y + rimY, x + w * 0.98, y + rimY * 0.7, x + w, y);
    ctx.closePath();
  };

  // the bowl itself
  painted(ctx, wall, colour, INK, 2.4);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.13, y + lip * 0.9);
  ctx.quadraticCurveTo(x + w * 0.15, y + rimY * 0.7, x + w * 0.33, y + rimY * 0.86);
  ctx.strokeStyle = lighten(colour, 0.32);
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // the mound of chilli heaped above the rim, sitting down into the bowl
  const heap = Math.min(w * 0.44, h * 0.46);
  oval(ctx, cx, y - heap * 0.62, w * 0.41, heap, contents, INK, 2);
  for (const [sx, sy] of [[-0.34, -0.72], [0.06, -0.94], [0.4, -0.6], [-0.06, -0.34], [0.26, -0.28]]) {
    ctx.beginPath();
    ctx.ellipse(cx + sx * w * 0.36, y - heap * 0.62 + sy * heap * 0.62, 2, 1.3, -0.5, 0, TAU);
    ctx.fillStyle = specks;
    ctx.fill();
  }

  // the near half of the rim, painted over the foot of the heap
  ctx.beginPath();
  ctx.ellipse(cx, y, w / 2 - 1, lip, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = lighten(colour, 0.12);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

/** A heaped cone of ground spice with a price card pinned on its lower third. */
function cone(ctx, { x, y, w, h, colour, tag, tagColour }) {
  const cx = x + w / 2;
  const mound = () => {
    ctx.moveTo(x + w * 0.03, y + h * 0.95);
    ctx.quadraticCurveTo(x + w * 0.2, y + h * 0.3, cx - w * 0.02, y + h * 0.03);
    ctx.quadraticCurveTo(cx + w * 0.22, y + h * 0.28, x + w * 0.97, y + h * 0.95);
    ctx.quadraticCurveTo(cx, y + h * 1.02, x + w * 0.03, y + h * 0.95);
    ctx.closePath();
  };

  oval(ctx, cx, y + h * 0.96, w * 0.5, h * 0.045, wash(INK, 0.18));

  ctx.beginPath();
  mound();
  ctx.fillStyle = colour;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  mound();
  ctx.clip();
  ctx.fillStyle = lighten(colour, 0.17);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + h + 6);
  ctx.lineTo(x + w * 0.47, y - 6);
  ctx.lineTo(x - 6, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = darken(colour, 0.2);
  ctx.beginPath();
  ctx.moveTo(x + w + 6, y + h + 6);
  ctx.lineTo(x + w * 0.77, y - 6);
  ctx.lineTo(x + w + 6, y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  mound();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = INK;
  ctx.stroke();

  ctx.save();
  ctx.lineCap = 'round';
  for (const [fx, fy, len] of [[0.3, 0.42, 0.15], [0.25, 0.6, 0.12], [0.36, 0.72, 0.09]]) {
    const sx = x + w * fx;
    const sy = y + h * fy;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + w * 0.04, sy + h * len * 0.5, sx - w * 0.02, sy + h * len);
    ctx.strokeStyle = lighten(colour, 0.32);
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();

  const tw = Math.min(w * 0.66, 108);
  const th = Math.max(18, Math.min(28, h * 0.17));
  const tx = cx - tw / 2;
  const ty = y + h * 0.68;
  roundRect(ctx, tx, ty, tw, th, 3);
  ctx.fillStyle = tagColour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const size = fitSize(ctx, tag, tw - 12, th * 0.56, 800, TYPE.sans, 1.2);
  tracked(ctx, tag, cx, ty + th / 2, { size, weight: 800, spacing: 1.2, align: 'center', colour: INK });
}

/* -------------------------------------------------------------------------- */
/* the counter                                                                */
/* -------------------------------------------------------------------------- */

/**
 * The stall counter: a top lip, a panelled front and a dark base, with the front picked out in a row
 * of `trim` diamonds just under the lip, where the drawers and the cloth do not cover them.
 */
function counter(ctx, { x, y, w, h, top, front, trim }) {
  const lip = Math.max(10, h * 0.12);

  const face = ctx.createLinearGradient(0, y + lip, 0, y + h);
  face.addColorStop(0, lighten(front, 0.1));
  face.addColorStop(0.62, front);
  face.addColorStop(1, darken(front, 0.3));
  ctx.fillStyle = face;
  ctx.fillRect(x, y + lip, w, h - lip);

  // the trim: a row of small diamonds along the front, just under the lip
  const dy = y + lip + Math.min(11, h * 0.075);
  const size = Math.min(6, (h - lip) * 0.05 + 2);
  for (let i = 0; i < 10; i += 1) {
    const dx = x + w * (0.05 + i * 0.1);
    painted(ctx, () => {
      ctx.moveTo(dx, dy - size);
      ctx.lineTo(dx + size, dy);
      ctx.lineTo(dx, dy + size);
      ctx.lineTo(dx - size, dy);
      ctx.closePath();
    }, trim, INK, 1.4);
  }

  rect(ctx, x, y, w, lip, top, INK, 2);
  ctx.fillStyle = lighten(top, 0.24);
  ctx.fillRect(x, y + 2, w, Math.max(2, lip * 0.26));

  ctx.fillStyle = darken(front, 0.55);
  ctx.fillRect(x, y + lip, w, 3);
  ctx.fillStyle = darken(front, 0.5);
  ctx.fillRect(x, y + h - 9, w, 9);
  line(ctx, x, y + h - 9, x + w, y + h - 9, INK, 1.8);
}

/** Four counter drawers, each with a label and a round handle; one may have lost its handle. */
function drawers(ctx, item) {
  const { x, y, w, h, colour, face, handle, missingHandle } = item;
  const gap = 6;
  const count = 4;
  const dw = (w - gap * (count - 1)) / count;
  const bare = typeof missingHandle === 'number' && missingHandle >= 0 ? missingHandle : -1;

  for (let i = 0; i < count; i += 1) {
    const dx = x + i * (dw + gap);
    roundRect(ctx, dx, y, dw, h, 4);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRect(ctx, dx + 4, y + 6, dw - 8, h - 12, 3);
    ctx.fillStyle = face;
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = wash(INK, 0.5);
    ctx.stroke();

    ctx.fillStyle = lighten(face, 0.28);
    ctx.fillRect(dx + 6, y + 8, dw - 12, 4);

    const lw = dw * 0.64;
    const lh = Math.min(26, h * 0.3);
    const lx = dx + (dw - lw) / 2;
    const ly = y + h * 0.3;
    rect(ctx, lx, ly, lw, lh, LABEL, INK, 1.2);
    line(ctx, lx + 4, ly + lh * 0.36, lx + lw - 4, ly + lh * 0.36, wash(INK, 0.36), 1);
    line(ctx, lx + 4, ly + lh * 0.66, lx + lw - 4, ly + lh * 0.66, wash(INK, 0.36), 1);

    if (i !== bare) {
      const hx = dx + dw / 2;
      const hy = y + h * 0.76;
      oval(ctx, hx, hy, 8, 8, handle, INK, 2);
      ctx.beginPath();
      ctx.arc(hx, hy, 5, Math.PI * 0.85, Math.PI * 1.6);
      ctx.strokeStyle = lighten(handle, 0.42);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
}

/** A cloth thrown over the counter, its hem cut into soft points and its folds picked out pale. */
function cloth(ctx, { x, y, w, h, colour, edge }) {
  const bottom = y + h - 6;
  const point = 11;
  const folds = 3;
  const step = w / folds;

  const drape = () => {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, bottom);
    for (let i = folds; i > 0; i -= 1) {
      const right = x + i * step;
      ctx.quadraticCurveTo(right - step / 2, bottom - point * 1.7, right - step, bottom);
    }
    ctx.closePath();
  };

  painted(ctx, drape, colour, INK, 2.2);

  ctx.save();
  ctx.beginPath();
  drape();
  ctx.clip();
  for (let i = 1; i < folds + 2; i += 1) {
    const fx = x + (w * i) / (folds + 1);
    ctx.beginPath();
    ctx.moveTo(fx, y + 12);
    ctx.quadraticCurveTo(fx + 5, y + h * 0.5, fx - 3, bottom - 8);
    ctx.strokeStyle = wash(edge, 0.55);
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  ctx.restore();

  // the band across the top where the cloth is folded over the counter
  rect(ctx, x, y, w, 9, edge, INK, 1.6);
  line(ctx, x + 2, y + 11.5, x + w - 2, y + 11.5, darken(colour, 0.3), 1.4);
}

/* -------------------------------------------------------------------------- */
/* the cat and the fruit                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The shop cat, curled asleep: a tabby body with darker stripes, a tail curling up on one side, and a
 * head resting clear of the body at the left with two ears, closed eyes and a nose.
 */
function cat(ctx, { x, y, r, fur, furDark, stripe, tail }) {
  const side = tail >= 0 ? 1 : -1;
  const hx = x - r * 0.66;
  const hy = y - r * 0.4;
  const hr = r * 0.36;

  // the tail first, so the body sits in front of it
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + side * r * 0.42, y + r * 0.18);
  ctx.bezierCurveTo(x + side * r * 1.06, y + r * 0.5, x + side * r * 1.22, y - r * 0.1,
    x + side * r * 0.88, y - r * 0.38);
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 0.3;
  ctx.stroke();
  ctx.strokeStyle = fur;
  ctx.lineWidth = r * 0.21;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + side * r * 0.98, y + r * 0.24);
  ctx.quadraticCurveTo(x + side * r * 1.14, y - r * 0.02, x + side * r * 0.96, y - r * 0.26);
  ctx.strokeStyle = stripe;
  ctx.lineWidth = r * 0.1;
  ctx.stroke();
  ctx.restore();

  // the body
  oval(ctx, x, y, r, r * 0.5, fur, INK, 2.4);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.5, 0, 0, TAU);
  ctx.clip();
  for (const [at, colour] of [[-0.34, furDark], [-0.02, stripe], [0.32, furDark], [0.62, stripe]]) {
    const sx = x + at * r;
    ctx.beginPath();
    ctx.moveTo(sx - r * 0.05, y - r * 0.6);
    ctx.quadraticCurveTo(sx + r * 0.14, y, sx - r * 0.05, y + r * 0.6);
    ctx.strokeStyle = colour;
    ctx.lineWidth = r * 0.11;
    ctx.stroke();
  }
  ctx.restore();

  // the ears, behind the head
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(hx + s * hr * 0.62, hy - hr * 0.62);
    ctx.rotate(s * 0.42);
    painted(ctx, () => {
      ctx.moveTo(-hr * 0.34, hr * 0.36);
      ctx.lineTo(0, -hr * 0.7);
      ctx.lineTo(hr * 0.34, hr * 0.36);
      ctx.closePath();
    }, fur, INK, 1.8);
    painted(ctx, () => {
      ctx.moveTo(-hr * 0.15, hr * 0.22);
      ctx.lineTo(0, -hr * 0.34);
      ctx.lineTo(hr * 0.15, hr * 0.22);
      ctx.closePath();
    }, furDark, null, 0);
    ctx.restore();
  }

  // the head, resting against the body
  oval(ctx, hx, hy, hr, hr * 0.96, fur, INK, 2.2);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(hx, hy, hr, hr * 0.96, 0, 0, TAU);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(hx - hr * 0.1, hy - hr);
  ctx.quadraticCurveTo(hx + hr * 0.16, hy, hx - hr * 0.08, hy + hr);
  ctx.strokeStyle = furDark;
  ctx.lineWidth = hr * 0.13;
  ctx.stroke();
  ctx.restore();

  // closed eyes and a nose
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hx + s * hr * 0.36, hy - hr * 0.06, hr * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  painted(ctx, () => {
    ctx.moveTo(hx - hr * 0.12, hy + hr * 0.34);
    ctx.lineTo(hx + hr * 0.12, hy + hr * 0.34);
    ctx.lineTo(hx, hy + hr * 0.5);
    ctx.closePath();
  }, '#d98d86', INK, 1);
}

/**
 * A shallow bowl of lemons, the dish cut off flat at `y` and the fruit set down in its opening in
 * seven fixed places. `count` says how many are there, so a missing lemon leaves a bare patch of dish
 * and never reshuffles the rest.
 */
function lemons(ctx, item) {
  const { y, colour, bowlColour, count } = item;
  const r = Math.max(3, item.r);
  const x = item.x + 1.5;
  const w = Math.max(8, item.w - 3);
  const cx = x + w / 2;
  const depth = r * 2.2;

  const dish = () => {
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w * 0.04, y + depth * 0.76, x + w * 0.26, y + depth, cx, y + depth);
    ctx.bezierCurveTo(x + w * 0.74, y + depth, x + w * 0.96, y + depth * 0.76, x + w, y);
    ctx.closePath();
  };

  // the bowl itself, then its darker inside showing between the fruit
  painted(ctx, dish, bowlColour, INK, 2.2);
  painted(ctx, () => {
    ctx.ellipse(cx, y + depth * 0.3, w / 2 - 3, depth * 0.3, 0, 0, TAU);
  }, darken(bowlColour, 0.26), INK, 1.4);

  const places = [
    [0.42, -0.5], [0.68, -0.44],
    [0.22, 0.12], [0.48, 0.06], [0.74, 0.1],
    [0.34, 0.66], [0.62, 0.7],
  ];
  const shown = Math.max(0, Math.min(places.length, Math.round(count)));
  for (let i = 0; i < shown; i += 1) {
    const lx = x + w * places[i][0];
    const ly = y + r * places[i][1];
    oval(ctx, lx, ly, r, r * 0.9, colour, INK, 1.8);
    oval(ctx, lx - r * 0.28, ly - r * 0.32, r * 0.42, r * 0.26, lighten(colour, 0.42));
    ctx.beginPath();
    ctx.ellipse(lx, ly + r * 0.3, r * 0.58, r * 0.28, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.strokeStyle = wash(INK, 0.15);
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // the near wall of the dish, painted back over the fruit so they sit down inside it
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 6, y + depth * 0.46, w + 12, depth);
  ctx.clip();
  painted(ctx, dish, bowlColour, INK, 2.2);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y + depth * 0.52);
  ctx.quadraticCurveTo(x + w * 0.22, y + depth * 0.8, x + w * 0.38, y + depth * 0.92);
  ctx.strokeStyle = lighten(bowlColour, 0.32);
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

/** The brass balance: a base, an upright, a beam with a boss, and two pans on short cords. */
function scale(ctx, { x, y, w, h, brass, pan }) {
  const cx = x + w / 2;
  const beamY = y + h * 0.15;
  const uprightW = Math.max(8, w * 0.11);
  const baseTop = y + h - Math.max(14, h * 0.17);

  // the foot it stands on
  painted(ctx, () => {
    ctx.moveTo(cx - w * 0.36, y + h);
    ctx.lineTo(cx + w * 0.36, y + h);
    ctx.lineTo(cx + w * 0.24, baseTop);
    ctx.lineTo(cx - w * 0.24, baseTop);
    ctx.closePath();
  }, darken(brass, 0.2), INK, 2.2);
  ctx.fillStyle = lighten(brass, 0.28);
  ctx.fillRect(cx - w * 0.32, baseTop + 2, w * 0.64, 3.4);

  // the upright
  rect(ctx, cx - uprightW / 2, beamY, uprightW, baseTop - beamY, brass, INK, 2);
  ctx.fillStyle = lighten(brass, 0.3);
  ctx.fillRect(cx - uprightW / 2 + 1.6, beamY + 2, Math.max(2, uprightW * 0.3), baseTop - beamY - 6);

  // the beam
  roundRect(ctx, x + 2, beamY - 5, w - 4, 10, 4);
  ctx.fillStyle = lighten(brass, 0.1);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  line(ctx, x + 6, beamY - 2.6, x + w - 6, beamY - 2.6, lighten(brass, 0.42), 1.6);

  // the boss at the centre of the beam
  oval(ctx, cx, beamY, 11, 11, lighten(brass, 0.22), INK, 2.2);
  oval(ctx, cx, beamY, 4.6, 4.6, darken(brass, 0.36));

  // the two pans, hung on short cords from the beam's ends
  const panY = y + h * 0.47;
  for (const s of [-1, 1]) {
    const px = cx + s * (w / 2 - 14);
    line(ctx, px, beamY + 3, px - s * 2.6, panY - 3, darken(brass, 0.3), 1.8);
    line(ctx, px, beamY + 3, px + s * 2.6, panY - 3, darken(brass, 0.3), 1.8);
    painted(ctx, () => {
      ctx.moveTo(px - w * 0.17, panY);
      ctx.quadraticCurveTo(px, panY + 11, px + w * 0.17, panY);
      ctx.closePath();
    }, pan, INK, 2.2);
    ctx.beginPath();
    ctx.ellipse(px, panY, w * 0.17, 3.4, 0, 0, TAU);
    ctx.strokeStyle = lighten(pan, 0.4);
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
}

/* -------------------------------------------------------------------------- */
/* the library itself                                                         */
/* -------------------------------------------------------------------------- */

const PAINTERS = {
  wall,
  awning,
  sign,
  lantern,
  chilliString,
  garlic,
  slate,
  shelf,
  jar,
  tin,
  sack,
  bowl,
  cone,
  counter,
  drawers,
  cloth,
  cat,
  lemons,
  scale,
};

/** The item of a plan with this id, or a plain error naming the id nobody painted. */
export function byId(plan, id) {
  const item = plan.find((entry) => entry.id === id);
  if (!item) throw new Error(`unknown plan id ${id}`);
  return item;
}

/** Paint a whole plan into a context already in the print's own 604x596 space. */
export function paintPlan(ctx, plan) {
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(0, 0, PRINT_W, PRINT_H);
    ctx.clip();
    for (const item of plan) {
      const painter = PAINTERS[item.kind];
      if (!painter) throw new Error(`unknown plan kind ${item.kind}`);
      painter(ctx, item);
    }
  } finally {
    ctx.restore();
  }
}
