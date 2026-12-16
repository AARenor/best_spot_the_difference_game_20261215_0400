// The stall's brushes. A plan is an ordered array of plain objects, each naming a kind and the numbers
// that place it; this module turns every kind into pixels in the print's own 604x596 space. Because a
// change edits those numbers and nothing else, one painter serves both prints, and the pixel diff in
// compare.js can measure exactly what a change did. Poster shapes, an ink outline, one shade per
// object: at the judge sheet's scale every object must still read as a silhouette, not as texture.
import { INK, darken, lighten, wash } from './palette.js';
import { TYPE, chalk, roundRect, tracked, trackedWidth } from './lettering.js';

const TAU = Math.PI * 2;

/** Fill a rectangle; the commonest single act in the whole module. */
function slab(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

/** A filled, outlined ellipse: a lid, a base, a lemon, a bulb. */
function blob(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

/** A ball lit from upper left: the radial shade that makes a lemon or a lemon bowl read as round. */
function globe(ctx, x, y, rx, ry, fill) {
  const lit = ctx.createRadialGradient(x - rx * 0.34, y - ry * 0.42, 1, x, y, Math.max(rx, ry));
  lit.addColorStop(0, lighten(fill, 0.32));
  lit.addColorStop(0.62, fill);
  lit.addColorStop(1, darken(fill, 0.3));
  blob(ctx, x, y, rx, ry, lit);
}

/** The back wall: a wash from a lit top through the colour to its shaded foot, with faint boards. */
function paintWall(ctx, it) {
  const wash = ctx.createLinearGradient(it.x, it.y, it.x, it.y + it.h);
  wash.addColorStop(0, lighten(it.colour, 0.14));
  wash.addColorStop(0.58, it.colour);
  wash.addColorStop(1, it.shade);
  slab(ctx, it.x, it.y, it.w, it.h, wash);
  ctx.save();
  ctx.globalAlpha = 0.09;
  for (let row = 0; row < 9; row += 1) slab(ctx, it.x, it.y + 26 + row * 34, it.w, 1.4, INK);
  ctx.restore();
}

/** The striped canopy: alternating gores, a scalloped hem, a dark rail and the shadow it throws. */
function paintAwning(ctx, it) {
  const step = it.w / it.count;
  for (let i = 0; i < it.count; i += 1) {
    const gore = i % 2 === 0 ? it.stripeA : it.stripeB;
    slab(ctx, it.x + i * step, it.y, step + 1, it.h, gore);
    ctx.beginPath();
    ctx.arc(it.x + i * step + step / 2, it.y + it.h, step / 2, 0, Math.PI);
    ctx.fillStyle = gore;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = wash(INK, 0.5);
    ctx.stroke();
  }
  slab(ctx, it.x, it.y, it.w, 5, darken(it.stripeA, 0.42));
  ctx.save();
  ctx.globalAlpha = 0.2;
  slab(ctx, it.x, it.y + it.h - 2, it.w, 22, INK);
  ctx.restore();
}

/** The shop board: a dark rim, an inner hairline, the name in cream capitals and its subtitle below. */
function paintSign(ctx, it) {
  roundRect(ctx, it.x, it.y, it.w, it.h, 4);
  ctx.fillStyle = it.colour;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, it.x + 5, it.y + 5, it.w - 10, it.h - 10, 3);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = wash('#ffe6ae', 0.7);
  ctx.stroke();
  tracked(ctx, it.text, it.x + it.w / 2, it.y + it.h * 0.42, {
    size: 29, spacing: 4, align: 'center', colour: '#ffe9b8', weight: 900,
  });
  tracked(ctx, it.sub, it.x + it.w / 2, it.y + it.h * 0.75, {
    size: 11, spacing: 2.4, align: 'center', colour: '#f3c98b', font: TYPE.mono,
  });
  for (const stud of [it.x + 15, it.x + it.w - 15]) blob(ctx, stud, it.y + it.h / 2, 3.4, 3.4, '#ffd47a');
}

/** A plank with a lit top edge, a dark underside and three brackets carrying it. */
function paintShelf(ctx, it) {
  slab(ctx, it.x, it.y, it.w, it.h, it.colour);
  slab(ctx, it.x, it.y, it.w, 2.6, lighten(it.colour, 0.4));
  slab(ctx, it.x, it.y + it.h - 3, it.w, 3, darken(it.colour, 0.42));
  for (const foot of [it.x + 14, it.x + it.w / 2 - 20, it.x + it.w - 48]) {
    ctx.beginPath();
    ctx.moveTo(foot, it.y + it.h);
    ctx.lineTo(foot + 34, it.y + it.h);
    ctx.lineTo(foot + 17, it.y + it.h + 15);
    ctx.closePath();
    ctx.fillStyle = darken(it.colour, 0.3);
    ctx.fill();
  }
}

/** A hanging lantern: a halo when it is lit, a brass hood, a glass box and a cord up to the awning. */
function paintLantern(ctx, it) {
  slab(ctx, it.x - 1.4, it.y - it.h, 2.8, it.h * 0.36, INK);
  const hood = it.y - it.h * 0.64;
  if (it.lit > 0) {
    const reach = it.h * 0.76;
    const halo = ctx.createRadialGradient(it.x, hood + it.h * 0.3, 2, it.x, hood + it.h * 0.3, reach);
    halo.addColorStop(0, wash(it.glow, 0.5 * it.lit));
    halo.addColorStop(0.46, wash(it.glow, 0.15 * it.lit));
    halo.addColorStop(1, wash(it.glow, 0));
    ctx.beginPath();
    ctx.arc(it.x, hood + it.h * 0.3, reach, 0, TAU);
    ctx.fillStyle = halo;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(it.x - it.h * 0.26, hood);
  ctx.lineTo(it.x + it.h * 0.26, hood);
  ctx.lineTo(it.x + it.h * 0.16, hood - it.h * 0.18);
  ctx.lineTo(it.x - it.h * 0.16, hood - it.h * 0.18);
  ctx.closePath();
  ctx.fillStyle = it.brass;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, it.x - it.h * 0.15, hood, it.h * 0.3, it.h * 0.32, 3);
  ctx.fillStyle = it.lit > 0 ? wash(it.glow, 0.88) : '#37312b';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  slab(ctx, it.x - 2, hood - it.h * 0.18, 4, it.h * 0.18, darken(it.brass, 0.3));
}

/**
 * Anything hung on a thread and counted out down it: the chilli string and the garlic braid share this
 * one loop, so both lose their last item from the foot and leave a bare stretch of thread behind.
 */
function hangOnThread(ctx, it, drawItem) {
  slab(ctx, it.x - 0.8, it.y, 1.6, it.h, it.thread ?? '#6b3a2a');
  for (let i = 0; i < it.count; i += 1) {
    const at = it.y + 10 + i * ((it.h - 14) / Math.max(1, it.count));
    drawItem(at, i);
  }
}

/** A chilli pod hung alternately left and right of its thread. */
function paintChillies(ctx, it) {
  hangOnThread(ctx, it, (at, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    ctx.save();
    ctx.translate(it.x, at);
    ctx.rotate(side * 0.4);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * 9, 6, side * 11, 21, side * 3, 29);
    ctx.bezierCurveTo(-side, 21, -side * 3, 8, 0, 0);
    ctx.closePath();
    ctx.fillStyle = i % 3 === 0 ? darken(it.colour, 0.18) : it.colour;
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
  });
}

/** A garlic bulb, pale and cloved, with its dry stalk above it. */
function paintGarlic(ctx, it) {
  hangOnThread(ctx, it, (at) => {
    blob(ctx, it.x, at, 11, 9, it.skin);
    ctx.save();
    ctx.globalAlpha = 0.4;
    for (const dx of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(it.x + dx, at - 6);
      ctx.quadraticCurveTo(it.x + dx * 1.4, at, it.x + dx, at + 6);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#9d8256';
      ctx.stroke();
    }
    ctx.restore();
    slab(ctx, it.x - 1, at - 11, 2, 4, '#7d6a45');
  });
}

/** The framed chalkboard; a line too long for the board is set smaller until it fits the frame. */
function paintSlate(ctx, it) {
  roundRect(ctx, it.x, it.y, it.w, it.h, 3);
  ctx.fillStyle = it.frame;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, it.x + 6, it.y + 6, it.w - 12, it.h - 12, 2);
  ctx.fillStyle = '#25322c';
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = wash('#dff2e4', 0.25);
  ctx.stroke();
  it.lines.forEach((line, index) => {
    let size = line.size ?? 12;
    while (size > 7 && trackedWidth(ctx, line.text, 1.1, size) > it.w - 26) size -= 1;
    chalk(ctx, line.text, it.x + it.w / 2, it.y + 24 + index * 17, {
      size, colour: line.colour ?? '#f4f8ef', align: 'center', spacing: 1.1,
    });
  });
}

/** A glass jar of spice under a metal lid, with a paper tag ruled and lettered. */
function paintJar(ctx, it) {
  const body = it.y + it.h * 0.18;
  roundRect(ctx, it.x, body, it.w, it.h * 0.82, 5);
  ctx.fillStyle = '#dfeef2';
  ctx.fill();
  ctx.save();
  roundRect(ctx, it.x, body, it.w, it.h * 0.82, 5);
  ctx.clip();
  const level = it.y + it.h * 0.28;
  slab(ctx, it.x, level, it.w, it.y + it.h - level, it.contents);
  slab(ctx, it.x, level, it.w, 3, lighten(it.contents, 0.45));
  ctx.globalAlpha = 0.16;
  slab(ctx, it.x + it.w * 0.16, it.y, it.w * 0.16, it.h, '#ffffff');
  ctx.restore();
  roundRect(ctx, it.x, body, it.w, it.h * 0.82, 5);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  roundRect(ctx, it.x - 1.5, it.y, it.w + 3, it.h * 0.2, 3);
  ctx.fillStyle = it.lid;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  slab(ctx, it.x + 2, it.y + 2.5, it.w - 4, 2, lighten(it.lid, 0.4));
  const tagW = it.w * 0.8;
  roundRect(ctx, it.x + (it.w - tagW) / 2, it.y + it.h * 0.58, tagW, it.h * 0.24, 2);
  ctx.fillStyle = '#f6ead0';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = wash(INK, 0.6);
  ctx.stroke();
  tracked(ctx, it.tag, it.x + it.w / 2, it.y + it.h * 0.7, {
    size: 7, spacing: 0.5, align: 'center', colour: '#3a2417', weight: 800,
  });
}

/** A cylindrical tin: a lit left edge, a paper band round its middle and an elliptical lid. */
function paintTin(ctx, it) {
  roundRect(ctx, it.x, it.y + it.h * 0.1, it.w, it.h * 0.9, 4);
  ctx.fillStyle = it.colour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  slab(ctx, it.x + 1, it.y + it.h * 0.36, it.w - 2, it.h * 0.34, it.band);
  slab(ctx, it.x + 1, it.y + it.h * 0.36, it.w - 2, 2, lighten(it.band, 0.4));
  blob(ctx, it.x + it.w / 2, it.y + it.h * 0.11, it.w / 2, 4.6, lighten(it.colour, 0.3));
  slab(ctx, it.x + it.w * 0.18, it.y + it.h * 0.14, it.w * 0.1, it.h * 0.82, wash('#ffffff', 0.22));
}

/** A bulging cloth sack, its neck rolled and its contents heaped at the mouth. */
function paintSack(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(it.x + it.w * 0.26, it.y + it.h * 0.2);
  ctx.bezierCurveTo(it.x - it.w * 0.06, it.y + it.h * 0.55, it.x + it.w * 0.04, it.y + it.h, it.x + it.w * 0.5, it.y + it.h);
  ctx.bezierCurveTo(it.x + it.w * 0.96, it.y + it.h, it.x + it.w * 1.06, it.y + it.h * 0.55, it.x + it.w * 0.74, it.y + it.h * 0.2);
  ctx.closePath();
  ctx.fillStyle = it.colour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  blob(ctx, it.x + it.w * 0.5, it.y + it.h * 0.22, it.w * 0.36, it.h * 0.15, it.contents);
  slab(ctx, it.x + it.w * 0.1, it.y + it.h * 0.62, it.w * 0.3, it.h * 0.4, wash(INK, 0.12));
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(it.x + it.w * 0.24, it.y + it.h * 0.22);
  ctx.lineTo(it.x + it.w * 0.76, it.y + it.h * 0.22);
  ctx.lineTo(it.x + it.w * 0.68, it.y - it.h * 0.04);
  ctx.lineTo(it.x + it.w * 0.32, it.y - it.h * 0.04);
  ctx.closePath();
  ctx.fillStyle = darken(it.colour, 0.16);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  slab(ctx, it.x + it.w * 0.26, it.y + it.h * 0.1, it.w * 0.48, 4, darken(it.colour, 0.45));
}

/** A bowl cut flat at its rim, its contents mounded above it and a few seeds on top. */
function paintBowl(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(it.x, it.y);
  ctx.bezierCurveTo(it.x, it.y + it.h, it.x + it.w, it.y + it.h, it.x + it.w, it.y);
  ctx.closePath();
  ctx.fillStyle = it.colour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(it.x + 2, it.y);
  ctx.bezierCurveTo(it.x + 2, it.y + it.h - 2, it.x + it.w - 2, it.y + it.h - 2, it.x + it.w - 2, it.y);
  ctx.closePath();
  ctx.clip();
  blob(ctx, it.x + it.w / 2, it.y + it.h * 0.08, it.w * 0.46, it.h * 0.4, it.contents);
  slab(ctx, it.x + it.w * 0.1, it.y + it.h * 0.7, it.w * 0.3, it.h * 0.5, wash(INK, 0.18));
  ctx.restore();
  blob(ctx, it.x + it.w / 2, it.y, it.w / 2, 5.2, lighten(it.contents, 0.1));
  for (let i = 0; i < it.specks; i += 1) {
    blob(ctx, it.x + it.w * (0.24 + i * 0.15), it.y - 1 - (i % 2) * 2.4, 2.6, 2, darken(it.contents, 0.4));
  }
}

/** A heaped cone of ground spice with a price label pinned on its own lower third. */
function paintCone(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(it.x, it.y + it.h);
  ctx.quadraticCurveTo(it.x + it.w * 0.14, it.y + it.h * 0.16, it.x + it.w * 0.5, it.y + it.h * 0.06);
  ctx.quadraticCurveTo(it.x + it.w * 0.86, it.y + it.h * 0.16, it.x + it.w, it.y + it.h);
  ctx.closePath();
  const mound = ctx.createLinearGradient(it.x, it.y, it.x + it.w, it.y + it.h);
  mound.addColorStop(0, lighten(it.colour, 0.24));
  mound.addColorStop(0.48, it.colour);
  mound.addColorStop(1, darken(it.colour, 0.3));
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
    ctx.moveTo(it.x + it.w * t, it.y + it.h * (0.52 + t * 0.4));
    ctx.quadraticCurveTo(it.x + it.w * (t + 0.06), it.y + it.h * 0.74, it.x + it.w * (t + 0.12), it.y + it.h * (0.93 - t * 0.2));
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = wash('#ffffff', 0.55);
    ctx.stroke();
  }
  ctx.restore();
  blob(ctx, it.x + it.w / 2, it.y + it.h, it.w / 2, 7, darken(it.colour, 0.2));
  const tagW = Math.min(it.w * 0.86, 96);
  const tagY = it.y + it.h - 34;
  roundRect(ctx, it.x + (it.w - tagW) / 2, tagY, tagW, 22, 3);
  ctx.fillStyle = it.tagColour;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  tracked(ctx, it.tag, it.x + it.w / 2, tagY + 12, {
    size: 11, spacing: 1.4, align: 'center', colour: INK, weight: 900,
  });
}

/** The brass balance: a base, an upright, a beam and two pans hanging from its ends. */
function paintScale(ctx, it) {
  const spine = it.x + it.w / 2;
  slab(ctx, spine - 3, it.y + 16, 6, it.h - 16, it.brass);
  blob(ctx, spine, it.y + it.h, 19, 6, darken(it.brass, 0.2));
  slab(ctx, spine - 18, it.y + it.h - 6, 36, 7, darken(it.brass, 0.35));
  slab(ctx, spine - 3, it.y + 10, 6, 10, darken(it.brass, 0.25));
  ctx.beginPath();
  ctx.moveTo(it.x + 6, it.y + 6);
  ctx.lineTo(it.x + it.w - 6, it.y + 6);
  ctx.lineWidth = 5;
  ctx.strokeStyle = it.brass;
  ctx.stroke();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  blob(ctx, spine, it.y + 6, 6, 6, lighten(it.brass, 0.3));
  for (const side of [-1, 1]) {
    const panX = spine + side * (it.w / 2 - 10);
    for (const hook of [-7, 7]) {
      ctx.beginPath();
      ctx.moveTo(panX + hook * 0.4, it.y + 9);
      ctx.lineTo(panX + hook, it.y + 30);
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    blob(ctx, panX, it.y + 33, 18, 6.5, it.pan);
  }
}

/** The counter: a lit lip, a shaded front panel and diamonds picked out in its trim colour. */
function paintCounter(ctx, it) {
  const panel = ctx.createLinearGradient(0, it.y, 0, it.y + it.h);
  panel.addColorStop(0, lighten(it.front, 0.12));
  panel.addColorStop(1, darken(it.front, 0.24));
  slab(ctx, it.x, it.y, it.w, it.h, panel);
  ctx.save();
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 7; i += 1) {
    const at = it.x + 42 + i * ((it.w - 84) / 6);
    ctx.beginPath();
    ctx.moveTo(at, it.y + 46);
    ctx.lineTo(at + 20, it.y + 82);
    ctx.lineTo(at, it.y + 118);
    ctx.lineTo(at - 20, it.y + 82);
    ctx.closePath();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = it.trim;
    ctx.stroke();
  }
  ctx.restore();
  slab(ctx, it.x, it.y, it.w, 16, it.top);
  slab(ctx, it.x, it.y, it.w, 3, lighten(it.top, 0.4));
  slab(ctx, it.x, it.y + 20, it.w, 3, wash(INK, 0.45));
  slab(ctx, it.x, it.y + it.h - 10, it.w, 10, darken(it.front, 0.45));
}

/** Four counter drawers; the one at `missingHandle` has no pull, which only counting the row reveals. */
function paintDrawers(ctx, it) {
  const gap = 8;
  const wide = (it.w - gap * 5) / 4;
  for (let i = 0; i < 4; i += 1) {
    const dx = it.x + gap + i * (wide + gap);
    roundRect(ctx, dx, it.y, wide, it.h, 4);
    ctx.fillStyle = it.face;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = darken(it.colour, 0.5);
    ctx.stroke();
    roundRect(ctx, dx + 4, it.y + 4, wide - 8, it.h * 0.34, 3);
    ctx.fillStyle = wash('#ffe3ac', 0.35);
    ctx.fill();
    const labelW = wide * 0.58;
    roundRect(ctx, dx + (wide - labelW) / 2, it.y + it.h * 0.52, labelW, it.h * 0.26, 2);
    ctx.fillStyle = '#f4e3c2';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = wash(INK, 0.5);
    ctx.stroke();
    for (let rule = 0; rule < 2; rule += 1) {
      slab(ctx, dx + (wide - labelW) / 2 + 3, it.y + it.h * 0.57 + rule * 5, labelW - 6, 1.4, wash(INK, 0.45));
    }
    if (i !== it.missingHandle) blob(ctx, dx + wide / 2, it.y + it.h * 0.25, 6, 6, it.handle);
  }
}

/** A cloth thrown over the counter: a soft-pointed hem and folds in its edge colour. */
function paintCloth(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(it.x, it.y);
  ctx.lineTo(it.x + it.w, it.y);
  ctx.lineTo(it.x + it.w, it.y + it.h * 0.72);
  for (let i = 6; i >= 0; i -= 1) ctx.lineTo(it.x + (it.w * i) / 6, it.y + it.h * (i % 2 ? 0.92 : 0.78));
  ctx.closePath();
  const drape = ctx.createLinearGradient(it.x, it.y, it.x + it.w, it.y);
  drape.addColorStop(0, it.colour);
  drape.addColorStop(0.5, lighten(it.colour, 0.18));
  drape.addColorStop(1, darken(it.colour, 0.18));
  ctx.fillStyle = drape;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(it.x + (it.w * i) / 4, it.y + 3);
    ctx.lineTo(it.x + (it.w * i) / 4, it.y + it.h * 0.74);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = wash(it.edge, 0.5);
    ctx.stroke();
  }
}

/** The cat asleep on the counter; `tail` is +1 or -1 and turns its curl to that side. */
function paintCat(ctx, it) {
  const r = it.r;
  blob(ctx, it.x, it.y, r, r * 0.6, it.fur);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(it.x, it.y, r, r * 0.6, 0, 0, TAU);
  ctx.clip();
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(it.x + i * r * 0.34 - 6, it.y - r);
    ctx.quadraticCurveTo(it.x + i * r * 0.34 + 4, it.y, it.x + i * r * 0.34 - 6, it.y + r);
    ctx.lineWidth = 5;
    ctx.strokeStyle = wash(it.stripe, 0.55);
    ctx.stroke();
  }
  slab(ctx, it.x - r, it.y + r * 0.2, r * 2, r, wash(INK, 0.1));
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(it.x + it.tail * r * 0.5, it.y + r * 0.4);
  ctx.bezierCurveTo(it.x + it.tail * r * 1.28, it.y + r * 0.66, it.x + it.tail * r * 1.3, it.y - r * 0.1, it.x + it.tail * r * 0.9, it.y - r * 0.22);
  ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.strokeStyle = it.furDark;
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = it.fur;
  ctx.stroke();
  const head = { x: it.x - it.tail * r * 0.44, y: it.y - r * 0.32 };
  blob(ctx, head.x, head.y, r * 0.42, r * 0.38, it.fur);
  for (const ear of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(head.x + ear * r * 0.3, head.y - r * 0.26);
    ctx.lineTo(head.x + ear * r * 0.1, head.y - r * 0.6);
    ctx.lineTo(head.x - ear * r * 0.02, head.y - r * 0.24);
    ctx.closePath();
    ctx.fillStyle = it.fur;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  for (const eye of [-0.2, 0.16]) {
    ctx.beginPath();
    ctx.moveTo(head.x + r * eye, head.y + r * 0.02);
    ctx.quadraticCurveTo(head.x + r * (eye + 0.09), head.y + r * 0.1, head.x + r * (eye + 0.18), head.y + r * 0.02);
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  blob(ctx, head.x + r * 0.06, head.y + r * 0.18, 2.6, 2, darken(it.fur, 0.5));
}

/** A shallow dish of lemons; `count` is how many are in it, taken from the end of seven places. */
function paintLemons(ctx, it) {
  ctx.beginPath();
  ctx.moveTo(it.x, it.y);
  ctx.bezierCurveTo(it.x + 2, it.y + 26, it.x + it.w - 2, it.y + 26, it.x + it.w, it.y);
  ctx.closePath();
  ctx.fillStyle = it.bowlColour;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  const places = [
    [0.2, -0.5], [0.42, -0.86], [0.64, -0.86], [0.84, -0.5], [0.32, -0.18], [0.56, -0.2], [0.78, -0.16],
  ];
  const shown = Math.max(0, Math.min(places.length, it.count ?? places.length));
  places.slice(0, shown).forEach(([sx, sy], index) => {
    const tone = index % 3 === 0 ? lighten(it.colour, 0.12) : index % 3 === 1 ? it.colour : darken(it.colour, 0.08);
    globe(ctx, it.x + it.w * sx, it.y + sy * it.r, it.r, it.r * 0.82, tone);
  });
}

const BRUSHES = {
  __proto__: null,
  wall: paintWall,
  awning: paintAwning,
  sign: paintSign,
  shelf: paintShelf,
  lantern: paintLantern,
  chilliString: paintChillies,
  garlic: paintGarlic,
  slate: paintSlate,
  jar: paintJar,
  tin: paintTin,
  sack: paintSack,
  bowl: paintBowl,
  cone: paintCone,
  scale: paintScale,
  counter: paintCounter,
  drawers: paintDrawers,
  cloth: paintCloth,
  cat: paintCat,
  lemons: paintLemons,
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
      const brush = BRUSHES[item.kind];
      if (!brush) throw new Error(`unknown plan kind ${item.kind}`);
      brush(ctx, item);
    }
  } finally {
    ctx.restore();
  }
}
