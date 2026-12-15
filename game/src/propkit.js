// The props every plate is built from: a papered wall, a ticket window, a marble counter, film cans,
// a wall clock, a poster frame, a potted fern, a desk lamp and a row of seats. Each one draws into
// the plate's 542 by 460 space so a change lands where the plate's own box says it will.

export const PLATE = { w: 542, h: 460 };

export function wall(pen, opts = {}) {
  const { room } = pen;
  const floorY = opts.floorY ?? 392;
  const railY = opts.railY ?? 286;
  pen.flat(0, 0, PLATE.w, floorY, room.paper);
  // striped wallpaper above the rail
  for (let x = 14; x < PLATE.w; x += 42) {
    pen.flat(x, 0, 16, railY, room.paperDeep);
    pen.dots(x, 0, 16, railY, { colour: room.ink, step: 11, size: 0.9, alpha: 0.12 });
  }
  pen.flat(0, railY, PLATE.w, 12, room.inkSoft);
  pen.line(0, railY - 1, PLATE.w, railY - 1, { stroke: room.ink, width: 2.4 });
  pen.line(0, railY + 12, PLATE.w, railY + 12, { stroke: room.ink, width: 2.4 });
  // panelled dado under the rail
  pen.flat(0, railY + 12, PLATE.w, floorY - railY - 12, room.paperDeep);
  for (let x = 16; x < PLATE.w - 16; x += 88) {
    pen.rect(x, railY + 22, 70, floorY - railY - 46, { stroke: room.ink, width: 1.4, fill: 'rgba(0,0,0,0)' });
  }
  pen.hatch(0, railY + 12, PLATE.w, floorY - railY - 12, { colour: room.ink, step: 16, alpha: 0.10 });
}

export function floorboards(pen, floorY = 392, height = PLATE.h - floorY, hue) {
  const { room } = pen;
  pen.flat(0, floorY, PLATE.w, height, hue ?? room.paperDeep);
  pen.dots(0, floorY, PLATE.w, height, { colour: room.ink, step: 8, size: 1, alpha: 0.13 });
  pen.line(0, floorY, PLATE.w, floorY, { stroke: room.ink, width: 3 });
  for (let x = -60; x < PLATE.w + 80; x += 62) {
    pen.line(x, floorY, x - 34, floorY + height, { stroke: room.ink, width: 1.1, alpha: 0.26 });
  }
}

// The ticket window: an arch of ink with a lit interior, a brass sill and a grille.
export function ticketWindow(pen, x, y, w, h) {
  const { room } = pen;
  const lip = 22;
  pen.poly(
    [[x - 10, y + h], [x - 10, y + lip], [x + w / 2, y], [x + w + 10, y + lip], [x + w + 10, y + h]],
    { fill: room.ink },
  );
  pen.poly(
    [[x, y + h], [x, y + lip], [x + w / 2, y + 9], [x + w, y + lip], [x + w, y + h]],
    { fill: room.inkSoft, stroke: null },
  );
  pen.clipTo(x, y + 9, w, h - 9, () => {
    pen.hatch(x, y, w, h, { colour: room.paper, step: 9, alpha: 0.16 });
    // a bulb on a cord behind the glass
    pen.line(x + w / 2, y + 9, x + w / 2, y + 52, { stroke: room.paper, width: 1.6 });
    pen.circle(x + w / 2, y + 62, 11, { fill: room.paper, stroke: room.paper, width: 1 });
    pen.circle(x + w / 2, y + 62, 34, { fill: 'rgba(246,236,214,0.12)', stroke: null });
    // a stack of tickets on the counter inside
    pen.flat(x + 16, y + h - 34, w - 32, 5, room.paper);
    for (let i = 0; i < 4; i += 1) {
      pen.rect(x + 30 + i * 2, y + h - 44 - i * 6, 54, 11, { fill: room.paper, stroke: room.accent, width: 1.2 });
    }
  });
  // grille bars
  for (let bx = x + 16; bx < x + w - 8; bx += 26) {
    pen.line(bx, y + lip, bx, y + h, { stroke: room.ink, width: 1.8, alpha: 0.45 });
  }
  pen.flat(x - 16, y + h, w + 32, 13, room.accent);
  pen.rect(x - 16, y + h, w + 32, 13, { stroke: room.ink, width: 2.4 });
  pen.text(x + w / 2, y + h + 10, 'TICKETS', {
    align: 'center',
    size: 10,
    weight: 700,
    colour: room.paper,
    spacing: '3px',
  });
}

// The counter the box office trades over: a marble top and a panelled front.
export function counter(pen, x, y, w, bottom) {
  const { room } = pen;
  pen.flat(x, y, w, 14, room.accent);
  pen.rect(x, y, w, 14, { stroke: room.ink, width: 2.4 });
  pen.flat(x, y + 14, w, bottom - y - 14, room.inkSoft);
  const panels = Math.max(2, Math.round(w / 150));
  const step = w / panels;
  for (let i = 0; i < panels; i += 1) {
    pen.rect(x + 12 + i * step, y + 24, step - 24, bottom - y - 36, {
      stroke: room.ink,
      width: 1.6,
      fill: 'rgba(246,236,214,0.09)',
    });
  }
  pen.line(x, bottom - 4, x + w, bottom - 4, { stroke: room.ink, width: 2.2 });
}

// A shelf plank with its bracket.
export function shelf(pen, x, y, w) {
  const { room } = pen;
  pen.flat(x, y, w, 9, room.ink);
  pen.rect(x, y, w, 9, { stroke: room.ink, width: 1.4 });
  pen.poly([[x + 10, y + 9], [x + 34, y + 9], [x + 10, y + 30]], { fill: room.ink, stroke: room.ink, width: 1 });
  pen.poly([[x + w - 10, y + 9], [x + w - 34, y + 9], [x + w - 10, y + 30]], { fill: room.ink, stroke: room.ink, width: 1 });
}

// One film can: a squat cylinder with two paper bands and a label dot.
export function filmCan(pen, x, y, w, h, tint) {
  const { room } = pen;
  pen.round(x, y, w, h, 4, { fill: tint ?? room.inkSoft, stroke: room.ink, width: 2 });
  pen.flat(x, y + h * 0.26, w, 3, room.paper);
  pen.flat(x, y + h * 0.62, w, 3, room.paper);
  pen.circle(x + w / 2, y + h * 0.46, Math.max(2.4, w * 0.1), { fill: room.accent, stroke: room.ink, width: 1 });
}

// The desk bell on the counter, with a stem and a foot.
export function bell(pen, cx, baseY, scale = 1) {
  const { room } = pen;
  const s = scale;
  pen.flat(cx - 20 * s, baseY - 5 * s, 40 * s, 5 * s, room.ink);
  pen.poly(
    [[cx - 19 * s, baseY - 5 * s], [cx + 19 * s, baseY - 5 * s], [cx + 13 * s, baseY - 24 * s], [cx - 13 * s, baseY - 24 * s]],
    { fill: room.accent, stroke: room.ink, width: 2 },
  );
  pen.flat(cx - 4 * s, baseY - 31 * s, 8 * s, 8 * s, room.ink);
  pen.circle(cx, baseY - 32 * s, 5 * s, { fill: room.accentSoft, stroke: room.ink, width: 1.6 });
}

// A wall clock; the two hands are given in hours and minutes so a change is a turned hand.
export function wallClock(pen, cx, cy, r, hours, minutes) {
  const { room } = pen;
  pen.circle(cx, cy, r + 5, { fill: room.accent, stroke: room.ink, width: 2.4 });
  pen.circle(cx, cy, r, { fill: room.paper, stroke: room.ink, width: 1.8 });
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const len = i % 3 === 0 ? r * 0.20 : r * 0.11;
    pen.line(
      cx + Math.sin(a) * (r - 4),
      cy - Math.cos(a) * (r - 4),
      cx + Math.sin(a) * (r - 4 - len),
      cy - Math.cos(a) * (r - 4 - len),
      { width: i % 3 === 0 ? 2.2 : 1.2 },
    );
  }
  const ha = (hours / 12) * Math.PI * 2;
  const ma = (minutes / 60) * Math.PI * 2;
  pen.line(cx, cy, cx + Math.sin(ha) * r * 0.52, cy - Math.cos(ha) * r * 0.52, { width: 3.6 });
  pen.line(cx, cy, cx + Math.sin(ma) * r * 0.74, cy - Math.cos(ma) * r * 0.74, { width: 2.4 });
  pen.circle(cx, cy, 3, { fill: room.ink, stroke: room.ink, width: 1 });
}

// A framed poster: ink frame, tinted stock, and dots for the print's grain.
export function posterFrame(pen, x, y, w, h) {
  const { room } = pen;
  pen.flat(x, y, w, h, room.ink);
  pen.flat(x + 5, y + 5, w - 10, h - 10, room.paper);
  pen.dots(x + 6, y + 6, w - 12, h - 12, { colour: room.ink, step: 7, size: 0.8, alpha: 0.14 });
  pen.rect(x, y, w, h, { stroke: room.ink, width: 1.6, fill: 'rgba(0,0,0,0)' });
}

// An art-deco sun: a disc with rays. Its counterpart, the crescent, is what a change turns it into.
export function sunDisc(pen, cx, cy, r, rays = 12) {
  const { room } = pen;
  pen.circle(cx, cy, r * 0.62, { fill: room.accent, stroke: room.ink, width: 2 });
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    pen.line(cx + Math.sin(a) * r * 0.74, cy - Math.cos(a) * r * 0.74, cx + Math.sin(a) * r, cy - Math.cos(a) * r, {
      width: 2.2,
    });
  }
}

export function crescentMoon(pen, cx, cy, r) {
  const { room } = pen;
  pen.circle(cx, cy, r * 0.72, { fill: room.accentSoft, stroke: room.ink, width: 2 });
  pen.circle(cx + r * 0.36, cy - r * 0.24, r * 0.62, { fill: room.paper, stroke: null });
}

// A potted fern. `fronds` is the count, so one extra frond is one number.
export function fernPot(pen, cx, baseY, fronds = 5, reach = 1) {
  const { room } = pen;
  const potW = 52;
  const potH = 30;
  pen.poly(
    [[cx - potW / 2, baseY], [cx + potW / 2, baseY], [cx + potW / 2 - 6, baseY - potH], [cx - potW / 2 + 6, baseY - potH]],
    { fill: room.accent, stroke: room.ink, width: 2.2 },
  );
  pen.flat(cx - potW / 2 + 2, baseY - potH, potW - 4, 6, room.ink);
  const topY = baseY - potH;
  for (let i = 0; i < fronds; i += 1) {
    const t = fronds === 1 ? 0 : i / (fronds - 1) - 0.5;
    const tipX = cx + t * 74 * reach;
    const tipY = topY - 46 * reach - (1 - Math.abs(t) * 1.6) * 18;
    pen.poly(
      [[cx, topY], [cx + t * 22 - 11, topY - 26], [tipX, tipY], [cx + t * 22 + 11, topY - 24]],
      { fill: room.inkSoft, stroke: room.ink, width: 1.5 },
    );
    pen.line(cx, topY, tipX, tipY, { stroke: room.paper, width: 1, alpha: 0.45 });
  }
}

// A wall sconce: a bracket, a shade and a pool of light.
export function sconce(pen, cx, y, reach = 34) {
  const { room } = pen;
  pen.line(cx, y, cx, y + 14, { stroke: room.ink, width: 2.4 });
  pen.poly(
    [[cx - reach / 2, y + 14], [cx + reach / 2, y + 14], [cx + reach / 2 - 7, y + 34], [cx - reach / 2 + 7, y + 34]],
    { fill: room.accent, stroke: room.ink, width: 2 },
  );
  pen.circle(cx, y + 40, 5, { fill: room.paper, stroke: room.ink, width: 1.4 });
  pen.circle(cx, y + 42, 26, { fill: 'rgba(246,236,214,0.13)', stroke: null });
}

// A cinema seat seen from the back of the house: a back, a headrest and two arms.
export function seat(pen, x, y, w, h, tint) {
  const { room } = pen;
  pen.round(x, y, w, h, 9, { fill: tint ?? room.inkSoft, stroke: room.ink, width: 2 });
  pen.round(x + 6, y + 6, w - 12, h * 0.34, 6, { fill: 'rgba(246,236,214,0.14)', stroke: null });
  pen.flat(x - 6, y + h - 20, 8, 20, room.ink);
  pen.flat(x + w - 2, y + h - 20, 8, 20, room.ink);
  pen.line(x + w / 2, y + 4, x + w / 2, y + h - 6, { stroke: room.ink, width: 1.2, alpha: 0.35 });
}

// A film reel on a peg: two flanges and the wound stock between them.
export function reel(pen, cx, cy, r) {
  const { room } = pen;
  pen.circle(cx, cy, r, { fill: room.inkSoft, stroke: room.ink, width: 2.4 });
  pen.circle(cx, cy, r * 0.68, { fill: room.paper, stroke: room.ink, width: 1.6 });
  pen.circle(cx, cy, r * 0.16, { fill: room.ink, stroke: room.ink, width: 1.2 });
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    pen.circle(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42, r * 0.12, {
      fill: room.ink,
      stroke: room.ink,
      width: 1,
    });
  }
}

// A strip of film: sprocket holes down both edges, frames in the middle.
export function filmStrip(pen, x, y, w, h, frames = 4) {
  const { room } = pen;
  pen.flat(x, y, w, h, room.ink);
  const step = w / frames;
  for (let i = 0; i < frames; i += 1) {
    pen.flat(x + i * step + 4, y + 5, step - 8, h - 10, room.paper);
  }
  for (let i = 0; i < frames * 2; i += 1) {
    pen.circle(x + 3 + i * (step / 2), y + 2.5, 1.4, { fill: room.paper, stroke: null });
    pen.circle(x + 3 + i * (step / 2), y + h - 2.5, 1.4, { fill: room.paper, stroke: null });
  }
}

// A hanging bulb on a cord, with its pool of light.
export function bulb(pen, cx, topY, drop, radius = 10) {
  const { room } = pen;
  pen.line(cx, topY, cx, topY + drop, { stroke: room.ink, width: 1.6 });
  pen.circle(cx, topY + drop + radius, radius, { fill: room.paper, stroke: room.ink, width: 2 });
  pen.circle(cx, topY + drop + radius, radius * 2.6, { fill: 'rgba(246,236,214,0.10)', stroke: null });
}

// A curtain hanging in folds from a rail.
export function curtain(pen, x, y, w, h, folds = 5) {
  const { room } = pen;
  pen.flat(x, y, w, h, room.accent);
  for (let i = 0; i < folds; i += 1) {
    const fx = x + (i + 0.5) * (w / folds);
    pen.poly(
      [[fx - w / folds / 2, y], [fx + w / folds / 2, y], [fx + w / folds / 2 - 6, y + h], [fx - w / folds / 2 + 6, y + h]],
      { fill: i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(246,236,214,0.14)', stroke: null },
    );
  }
  pen.line(x, y, x + w, y, { stroke: room.ink, width: 3 });
}
