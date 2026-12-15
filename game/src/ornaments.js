// Job: one draw function per prop kind; variant 0 is the original, variant 1 the reprint's change.
import { COLORS as C } from './theme.js';
import { box, disc, line, poly, leafPath, potPath, glow } from './stroke.js';

const K = C.ink;

// Every prop repaints its own backdrop first, so a change can never spill out of its box.
function art(ctx, pal, b, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.clip();
  pal.back(ctx, pal.light);
  fn();
  ctx.restore();
}

function pot(ctx, cx, base, w, h, fill) {
  const rim = Math.max(5, h * 0.24);
  potPath(ctx, cx - w / 2, base - h + rim, w, h - rim);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = K;
  ctx.stroke();
  box(ctx, cx - w / 2 - 3, base - h, w + 6, rim, fill, K, 3, 2);
}

function leaf(ctx, x, y, len, ang, wid, fill) {
  leafPath(ctx, x, y, len, ang, wid);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = K;
  ctx.stroke();
}

function mirror(ctx, b, on, fn) {
  ctx.save();
  if (on) {
    ctx.translate(2 * (b.x + b.w / 2), 0);
    ctx.scale(-1, 1);
  }
  fn();
  ctx.restore();
}

export function crate(ctx, pal, b) {
  art(ctx, pal, b, () => {
    const x = b.x + 4;
    const y = b.y + 4;
    const w = b.w - 8;
    const h = b.h - 8;
    box(ctx, x, y, w, h, C.terraHi, K, 3, 4);
    const slats = 2 + (pal.die('crate').rnd() > 0.5 ? 1 : 0);
    for (let i = 1; i <= slats; i += 1) {
      const yy = y + (h * i) / (slats + 1);
      line(ctx, x + 7, yy, x + w - 7, yy, C.terra, 4);
    }
    line(ctx, x + 6, y + 4, x + w - 6, y + 4, C.cream, 3);
  });
}

export function spray(ctx, pal, b) {
  art(ctx, pal, b, () => {
    const d = pal.die('spray');
    const x0 = b.x + 12;
    const y0 = b.y + b.h;
    line(ctx, x0, y0, b.x + b.w - 16, b.y + 10, C.leafLo, 4);
    for (let i = 0; i < 5; i += 1) {
      const len = b.w * (0.3 + 0.18 * d.rnd());
      leaf(ctx, x0 + i * b.w * 0.15, y0 - i * b.h * 0.17, len, -0.55 - i * 0.18, b.h * 0.13,
        i % 2 ? C.leafHi : C.leaf);
    }
  });
}

export function stack(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const base = b.y + b.h;
    const hb = b.h * 0.34;
    const hm = b.h * 0.33;
    const ht = b.h * 0.33;
    pot(ctx, cx, base, b.w, hb, C.terra);
    pot(ctx, cx, base - hb, b.w * 0.82, hm, v ? C.dim : C.terraHi);
    pot(ctx, cx, base - hb - hm, b.w * 0.64, ht, C.terraHi);
    leaf(ctx, cx, base - hb - hm - ht + 8, 38, -1.35, 10, C.leaf);
    leaf(ctx, cx, base - hb - hm - ht + 12, 32, -1.95, 9, C.leafHi);
  });
}

export function can(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    mirror(ctx, b, v === 1, () => {
      box(ctx, b.x + 34, b.y + 44, b.w - 68, b.h - 62, C.glass, K, 3, 9);
      poly(ctx, [[b.x + 38, b.y + 74], [b.x + 8, b.y + 20], [b.x + 26, b.y + 12], [b.x + 62, b.y + 58]],
        C.glass, K, 3);
      disc(ctx, b.x + 16, b.y + 16, 12, C.glass, K, 3);
      ctx.beginPath();
      ctx.arc(cx + (b.w / 2 - 40), b.y + 56, 26, -Math.PI * 0.52, Math.PI * 0.52);
      ctx.lineWidth = 11;
      ctx.strokeStyle = K;
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = C.glass;
      ctx.stroke();
      line(ctx, b.x + 40, b.y + 56, b.x + b.w - 38, b.y + 56, C.cream, 3);
    });
  });
}

export function fern(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const base = b.y + b.h;
    pot(ctx, cx, base, b.w * 0.54, b.h * 0.3, C.terra);
    const top = base - b.h * 0.3;
    for (let i = 0; i < 6; i += 1) {
      if (v === 1 && i === 3) continue;
      const a = -Math.PI / 2 + (i - 2.5) * 0.35;
      const len = b.h * (0.5 + 0.07 * ((i * 7) % 3));
      leaf(ctx, cx + Math.cos(a) * 5, top + 4, len, a, b.h * 0.055, i % 2 ? C.leaf : C.leafHi);
    }
  });
}

export function jar(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const x = b.x + 9;
    const y = b.y + 18;
    const w = b.w - 18;
    const h = b.h - 18;
    box(ctx, x, y, w, h, C.glass, K, 3, 7);
    box(ctx, x + 7, y + 8, 4, h * 0.55, C.cream, null, 0, 2);
    box(ctx, x + 4, y + h * 0.52, w - 8, h * 0.42, C.terra, null, 0, 3);
    box(ctx, x - 5, y - 7, w + 10, 9, C.cream, K, 3, 3);
    if (v === 1) box(ctx, b.x + b.w * 0.3, b.y, b.w * 0.4, 20, C.terraHi, K, 3, 4);
  });
}

export function stool(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const x = b.x + 8 + (v ? 12 : 0);
    const y = b.y + 4;
    box(ctx, x, y, 94, 13, C.terraHi, K, 3, 3);
    line(ctx, x + 12, y + 13, x + 5, y + 84, K, 6);
    line(ctx, x + 82, y + 13, x + 89, y + 84, K, 6);
    line(ctx, x + 48, y + 13, x + 48, y + 74, C.terra, 6);
    line(ctx, x + 8, y + 56, x + 86, y + 56, C.terra, 5);
  });
}

export function trug(ctx, pal, b) {
  art(ctx, pal, b, () => {
    const x = b.x + 6;
    const w = b.w - 12;
    const y = b.y + b.h * 0.34;
    const h = b.h * 0.62;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 2, w * 0.4, Math.PI * 1.02, Math.PI * 1.98);
    ctx.lineWidth = 12;
    ctx.strokeStyle = K;
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = C.terra;
    ctx.stroke();
    poly(ctx, [[x, y], [x + w, y], [x + w - 13, y + h], [x + 13, y + h]], C.terraHi, K, 3);
    for (let i = 1; i < 4; i += 1) {
      const fx = x + (w * i) / 4;
      line(ctx, fx, y + 6, fx - 6, y + h - 6, C.terra, 3);
    }
    line(ctx, x + 8, y + 5, x + w - 8, y + 5, C.cream, 3);
  });
}

export function potRow(ctx, pal, b) {
  art(ctx, pal, b, () => {
    const d = pal.die('potrow');
    for (let i = 0; i < 3; i += 1) {
      const cx = b.x + b.w * (0.19 + 0.31 * i);
      const h = b.h * (0.42 + 0.1 * d.rnd());
      pot(ctx, cx, b.y + b.h, b.w * 0.25, h, i === 1 ? C.terraHi : C.terra);
      leaf(ctx, cx, b.y + b.h - h + 4, 26, -1.35, 8, C.leafHi);
      leaf(ctx, cx, b.y + b.h - h + 7, 21, -1.95, 7, C.leaf);
    }
  });
}

export function potCluster(ctx, pal, b) {
  art(ctx, pal, b, () => {
    pot(ctx, b.x + b.w * 0.34, b.y + b.h, b.w * 0.5, b.h * 0.62, C.terraHi);
    pot(ctx, b.x + b.w * 0.74, b.y + b.h, b.w * 0.42, b.h * 0.44, C.terra);
    leaf(ctx, b.x + b.w * 0.34, b.y + b.h * 0.4, 24, -1.4, 8, C.leaf);
  });
}

export function seedTray(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const x = b.x + 5;
    const w = b.w - 10;
    const y = b.y + b.h * 0.46;
    const h = b.h * 0.5;
    box(ctx, x, y, w, h, C.terraHi, K, 3, 4);
    box(ctx, x + 8, y + 3, w - 16, 9, C.leafLo, null, 0, 2);
    const d = pal.die('seedtray');
    for (let i = 0; i < 4; i += 1) {
      const lx = x + 16 + i * ((w - 32) / 3);
      line(ctx, lx, y + 2, lx - 5, y - 15, C.leafLo, 3);
      leaf(ctx, lx - 5, y - 15, 12, -1.1 - 0.5 * d.rnd(), 5, C.leafHi);
    }
    for (let i = 0; i < 3; i += 1) {
      const sx = x + 10 + i * ((w - 26) / 2);
      box(ctx, sx, y - 12, 11, 32, C.cream, K, 3, 2);
      if (v === 0) box(ctx, sx + 3, y - 9, 5, 26, C.terra, null, 0, 1);
    }
  });
}

export function lantern(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const top = b.y + 12;
    ctx.beginPath();
    ctx.arc(cx, top + 2, 9, Math.PI, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = K;
    ctx.stroke();
    box(ctx, cx - 24, top + 2, 48, 11, C.terra, K, 3, 2);
    box(ctx, cx - 19, top + 13, 38, b.h - 30, C.cream, K, 3, 3);
    if (v === 0) {
      ctx.beginPath();
      ctx.moveTo(cx, b.y + b.h - 20);
      ctx.quadraticCurveTo(cx + 11, b.y + b.h - 40, cx, b.y + b.h - 52);
      ctx.quadraticCurveTo(cx - 11, b.y + b.h - 40, cx, b.y + b.h - 20);
      ctx.fillStyle = C.flame;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = K;
      ctx.stroke();
    }
    line(ctx, cx, top + 13, cx, b.y + b.h - 17, K, 3);
    box(ctx, cx - 24, b.y + b.h - 18, 48, 9, C.terra, K, 3, 2);
  });
}

export function bracket(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    mirror(ctx, b, v === 1, () => {
      box(ctx, b.x + 2, b.y, 10, b.h - 2, C.dim, K, 3, 2);
      line(ctx, b.x + 8, b.y + b.h - 7, b.x + b.w - 8, b.y + 7, C.dim, 10);
      box(ctx, b.x + 2, b.y, b.w - 4, 8, C.dim, K, 3, 2);
    });
  });
}

export function snail(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    if (v === 0) return;
    const cx = b.x + b.w * 0.42;
    const base = b.y + b.h;
    box(ctx, cx - 26, base - 13, 58, 13, C.leafLo, K, 3, 6);
    disc(ctx, cx, base - 18, 16, C.terraHi, K, 3);
    ctx.beginPath();
    ctx.arc(cx, base - 18, 8, 0.4, Math.PI * 1.7);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.terra;
    ctx.stroke();
    line(ctx, cx + 26, base - 11, cx + 33, base - 22, K, 3);
    disc(ctx, cx + 34, base - 24, 3, K);
  });
}

export function potUp(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const base = v ? b.y + 90 : b.y + b.h;
    pot(ctx, cx, base, b.w * 0.74, 58, v ? C.terraHi : C.terra);
    leaf(ctx, cx, base - 52, 32, -1.4, 9, C.leafHi);
    leaf(ctx, cx, base - 50, 26, -1.95, 8, C.leaf);
  });
}

export function hanger(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const base = b.y + b.h - (v ? 46 : 0);
    line(ctx, cx, b.y, cx, base - 36, K, 3);
    pot(ctx, cx, base, 46, 36, C.terraHi);
    line(ctx, b.x + 2, b.y, b.x + b.w - 2, b.y, C.dim, 6);
  });
}

export function trowel(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    box(ctx, cx - 10, b.y + 2, 20, b.h * 0.32, C.terraHi, K, 3, 7);
    if (v === 0) {
      poly(ctx, [[cx - 6, b.y + b.h * 0.34], [cx + 6, b.y + b.h * 0.34], [cx + 18, b.y + b.h * 0.76],
        [cx, b.y + b.h], [cx - 18, b.y + b.h * 0.76]], C.dim, K, 3);
      line(ctx, cx, b.y + b.h * 0.4, cx, b.y + b.h * 0.8, C.cream, 3);
    } else {
      box(ctx, cx - 22, b.y + b.h * 0.34, 44, 9, C.dim, K, 3, 3);
      for (const dx of [-16, 0, 16]) line(ctx, cx + dx * 0.7, b.y + b.h * 0.42, cx + dx, b.y + b.h, C.dim, 6);
      line(ctx, cx - 20, b.y + b.h * 0.9, cx + 20, b.y + b.h * 0.9, C.dim, 6);
    }
  });
}

export function lamp(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + 140;
    const ly = b.y + 190;
    glow(ctx, cx, ly, v ? 94 : 84, C.sun, 0.3);
    line(ctx, cx, b.y + b.h, cx, ly + 30, C.dim, 10);
    box(ctx, cx - 34, b.y + b.h - 14, 68, 14, C.dim, K, 3, 4);
    box(ctx, cx - 26, ly - 22, 52, 44, C.cream, K, 3, 5);
    ctx.beginPath();
    ctx.moveTo(cx, ly + 14);
    ctx.quadraticCurveTo(cx + 12, ly - 4, cx, ly - 18);
    ctx.quadraticCurveTo(cx - 12, ly - 4, cx, ly + 14);
    ctx.fillStyle = C.flame;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = K;
    ctx.stroke();
    box(ctx, cx - 30, ly - 34, 60, 13, C.terra, K, 3, 3);
    poly(ctx, [[cx - 22, ly - 34], [cx, ly - 50], [cx + 22, ly - 34]], C.terra, K, 3);
  });
}

export function dragonfly(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2 + 6;
    const body = v ? C.terra : C.glass;
    for (const s of [-1, 1]) {
      for (const k of [0, 1]) {
        ctx.save();
        ctx.translate(cx + s * 5, cy - 6);
        ctx.rotate(s * (0.45 + k * 0.5));
        ctx.beginPath();
        ctx.ellipse(20, 0, 30, 8, 0, 0, Math.PI * 2);
        ctx.fillStyle = C.cream;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = K;
        ctx.stroke();
        ctx.restore();
      }
    }
    box(ctx, cx - 4, cy - 26, 8, 52, body, K, 3, 4);
    disc(ctx, cx, cy - 30, 7, body, K, 3);
    disc(ctx, cx - 2, cy - 32, 2, C.cream);
  });
}

export function sign(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const bx = b.x + b.w / 2;
    box(ctx, b.x + 18, b.y + 34, 10, b.h - 34, C.dim, K, 3, 2);
    box(ctx, bx - 44, b.y + 6, 88, 34, C.terraHi, K, 3, 4);
    const tip = v ? -1 : 1;
    // The arrow: head at one end, a shaft run back from it.
    poly(ctx, [[bx + tip * 30, b.y + 10], [bx + tip * 44, b.y + 23], [bx + tip * 30, b.y + 36]], K);
    line(ctx, bx - tip * 34, b.y + 23, bx + tip * 32, b.y + 23, K, 6);
  });
}

export function bench(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const x = b.x + 8;
    const w = b.w - 16;
    const seat = b.y + b.h * 0.46;
    const ground = b.y + b.h;
    if (v === 0) line(ctx, x + 2, ground - 3, x + 84, ground - 3, pal.light.shadow, 5);
    box(ctx, x + 6, seat, 13, b.h * 0.52, C.terra, K, 3, 2);
    box(ctx, x + w - 19, seat, 13, b.h * 0.52, C.terra, K, 3, 2);
    for (let i = 0; i < 3; i += 1) {
      box(ctx, x, seat - 4 + i * 9, w, 7, C.terraHi, K, 2, 2);
    }
    for (let i = 0; i < 2; i += 1) {
      box(ctx, x + 2, b.y + 8 + i * 16, w - 4, 8, C.terraHi, K, 2, 2);
    }
    box(ctx, x + 4, b.y + 4, 9, b.h * 0.44, C.terra, K, 3, 2);
    box(ctx, x + w - 13, b.y + 4, 9, b.h * 0.44, C.terra, K, 3, 2);
  });
}

export function plank(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    for (let i = 0; i < 3; i += 1) {
      const y = b.y + i * (b.h / 3);
      box(ctx, b.x + 2, y + 2, b.w - 4, b.h / 3 - 4, C.terraHi, K, 3, 3);
      mirror(ctx, { x: b.x, y: b.y, w: b.w, h: b.h }, v === 1 && i === 1, () => {
        line(ctx, b.x + 16, y + b.h / 6, b.x + b.w - 22, y + b.h / 6, C.terra, 3);
        disc(ctx, b.x + b.w * 0.68, y + b.h / 6, 7, C.terra);
        disc(ctx, b.x + b.w * 0.68, y + b.h / 6, 3, K);
        line(ctx, b.x + 14, y + b.h / 3 - 7, b.x + b.w * 0.4, y + b.h / 3 - 7, C.terra, 3);
      });
    }
  });
}

export function reeds(ctx, pal, b) {
  art(ctx, pal, b, () => {
    const d = pal.die('reeds');
    for (let i = 0; i < 5; i += 1) {
      const x = b.x + 8 + i * ((b.w - 16) / 4);
      const h = b.h * (0.55 + 0.4 * d.rnd());
      line(ctx, x, b.y + b.h, x + 5, b.y + b.h - h, C.leafLo, 4);
      box(ctx, x + 1, b.y + b.h - h - 11, 8, 17, C.terra, K, 2, 4);
    }
  });
}

export function ripple(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const cx = b.x + b.w / 2;
    const y0 = b.y + b.h * 0.72;
    const n = v ? 2 : 3;
    for (let i = 0; i < n; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx, y0, 26 + i * 24, 8 + i * 6, 0, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = C.glass;
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = C.cream;
      ctx.stroke();
    }
  });
}

export function pad(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    if (v === 0) return;
    const cx = b.x + b.w * 0.5;
    const cy = b.y + b.h * 0.52;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 34, -0.45, Math.PI * 2 - 0.95);
    ctx.closePath();
    ctx.fillStyle = C.leaf;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = K;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 22, -0.2, Math.PI * 1.6);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.leafHi;
    ctx.stroke();
    disc(ctx, cx + 20, cy - 14, 7, C.cream, K, 2);
  });
}

export function frog(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    ctx.beginPath();
    ctx.ellipse(b.x + b.w * 0.5, b.y + b.h - 9, b.w * 0.44, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.dim;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = K;
    ctx.stroke();
    const fx = b.x + b.w * 0.48;
    const fy = b.y + b.h - 28;
    box(ctx, fx - 23, fy - 4, 46, 22, C.leafHi, K, 3, 10);
    for (const s of [-1, 1]) {
      disc(ctx, fx + s * 13, fy - 11, 14, C.leafHi, K, 3);
      disc(ctx, fx + s * 13, fy - 11, 8, K);
      if (v === 0) disc(ctx, fx + s * 13 + 4, fy - 15, 5, C.cream);
    }
    line(ctx, fx - 20, fy + 14, fx - 30, fy + 20, C.leafHi, 5);
    line(ctx, fx + 20, fy + 14, fx + 30, fy + 20, C.leafHi, 5);
  });
}

export function pebble(ctx, pal, b, v) {
  art(ctx, pal, b, () => {
    const spots = [[0.26, 0.62], [0.6, 0.44], [0.82, 0.74]];
    if (v === 1) spots[1] = [0.44, 0.26];
    spots.forEach(([fx, fy], i) => {
      ctx.beginPath();
      ctx.ellipse(b.x + b.w * fx, b.y + b.h * fy, 12 + i * 2, 9 + i, 0, 0, Math.PI * 2);
      ctx.fillStyle = i === 1 ? C.terra : C.dim;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = K;
      ctx.stroke();
    });
  });
}

export function stones(ctx, pal, b) {
  art(ctx, pal, b, () => {
    const d = pal.die('stones');
    for (let i = 0; i < 4; i += 1) {
      const fx = 0.14 + i * 0.24;
      ctx.beginPath();
      ctx.ellipse(b.x + b.w * fx, b.y + b.h * (0.55 + 0.2 * d.rnd()), 13 + 4 * (i % 2), 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? C.glass : C.dim;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = K;
      ctx.stroke();
    }
  });
}
