import { INK, PLATE_SIZE } from './config.js';
import { disc, poly, rect, strokeLine } from './paint.js';

export function bakeryShell(ctx, p, horizon, dadoBottom) {
  const tileTop = dadoBottom - 111;
  ctx.fillStyle = p.wall;
  ctx.fillRect(0, 0, PLATE_SIZE, horizon);
  ctx.fillStyle = p.plaster;
  ctx.fillRect(0, 14, PLATE_SIZE, tileTop - 14);
  ctx.save();
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 29; i++) {
    const x = 14 + (i * 181) % 593, y = 33 + (i * 71) % (tileTop - 46);
    strokeLine(ctx, [[x, y + 3], [x + 5, y], [x + 13 + (i % 5) * 2, y]], p.wall);
  }
  ctx.restore();

  ctx.fillStyle = p.grout;
  ctx.fillRect(0, tileTop, PLATE_SIZE, dadoBottom - tileTop);
  for (let row = 0; row < 3; row++) {
    const y = tileTop + row * 37 + 2;
    for (let col = 0, x = row % 2 ? -30 : 0; x < PLATE_SIZE; col++, x += 62) {
      ctx.fillStyle = p.tile[(row + col) % 3];
      ctx.fillRect(x + 2, y, 58, 34);
      ctx.fillStyle = p.plaster;
      ctx.fillRect(x + 7, y + 4, 17, 3);
    }
  }
  strokeLine(ctx, [[0, tileTop - 1], [PLATE_SIZE, tileTop - 1]], INK);

  const seams = [-154, -48, 55, 160, 263, 366, 469, 573, 677, 781];
  const vanish = PLATE_SIZE / 2;
  const start = x => vanish + (x - vanish) * 0.55;
  const depth = PLATE_SIZE - horizon;
  const atDepth = (x, t) => start(x) + (x - start(x)) * t;
  ctx.fillStyle = p.floor[0];
  ctx.fillRect(0, horizon, PLATE_SIZE, depth);
  for (let i = 0; i < seams.length - 1; i++) {
    const a = seams[i], b = seams[i + 1];
    const t = [0.26, 0.66, 0.46, 0.84][i % 4];
    poly(ctx, [[start(a), horizon], [start(b), horizon], [b, PLATE_SIZE + 1], [a, PLATE_SIZE + 1]], p.floor[i % 3]);
    strokeLine(ctx, [[atDepth(a, t), horizon + depth * t], [atDepth(b, t), horizon + depth * t]], p.grain);
    for (const fraction of [0.31, 0.64]) {
      const x = a + (b - a) * fraction;
      const k = fraction + (i % 3 - 1) * 0.11;
      ctx.save();
      ctx.globalAlpha = 0.58;
      strokeLine(ctx, [[atDepth(x, k - 0.17), horizon + depth * (k - 0.17)],
        [atDepth(x, k - 0.03), horizon + depth * (k - 0.03)],
        [atDepth(x, k + 0.19), horizon + depth * (k + 0.19)]], p.grain);
      ctx.restore();
    }
  }

  rect(ctx, -4, dadoBottom - 1, PLATE_SIZE + 8, horizon - dadoBottom + 2, p.endgrain);
  strokeLine(ctx, [[0, dadoBottom + 5], [PLATE_SIZE, dadoBottom + 5]], p.honey);
}

export function ledge(ctx, p, x, topY, width) {
  for (const bx of [x + 24, x + width - 25]) {
    poly(ctx, [[bx - 7, topY + 9], [bx + 12, topY + 9], [bx + 1, topY + 26],
      [bx - 6, topY + 36], [bx - 12, topY + 36], [bx - 12, topY + 12]], p.endgrain);
    strokeLine(ctx, [[bx - 5, topY + 17], [bx - 5, topY + 23]], p.honey);
  }
  rect(ctx, x + 1.5, topY + 1.5, width - 3, 10, p.honey, 3);
  strokeLine(ctx, [[x + 9, topY + 6], [x + width - 9, topY + 6]], p.cream);
}

export function cabinet(ctx, p, x, topY, width, bottomY) {
  const bodyY = topY + 16;
  const bodyH = bottomY - bodyY - 5;
  const panelW = (width - 63) / 2;
  rect(ctx, x + 15, bottomY - 15, width - 30, 13.5, p.endgrain, 3);
  rect(ctx, x + 9, bodyY, width - 18, bodyH, p.oak, 4);
  for (const px of [x + 24, x + 39 + panelW]) {
    rect(ctx, px, bodyY + 12, panelW, bodyH - 23, p.endgrain, 5);
    rect(ctx, px + 6, bodyY + 18, panelW - 12, bodyH - 35, p.oak, 3);
    strokeLine(ctx, [[px + 17, bodyY + bodyH - 22], [px + panelW - 17, bodyY + bodyH - 22]], p.honey);
    const knob = px + (px < x + width / 2 ? panelW - 21 : 21);
    disc(ctx, knob, bodyY + 28, 4.5, p.gold);
  }
  rect(ctx, x + 1.5, topY + 1.5, width - 3, 15, p.honey, 5);
  strokeLine(ctx, [[x + 12, topY + 7], [x + width - 12, topY + 7]], p.cream);
}

export function runner(ctx, p, x, topY, width, depth) {
  const bottom = topY + depth;
  for (let y = topY + 5; y < bottom - 1; y += 6) {
    const taper = 22 * (bottom - y) / depth;
    strokeLine(ctx, [[x + taper - 7, y], [x + taper + 4, y]], p.cream);
    strokeLine(ctx, [[x + width - taper - 4, y], [x + width - taper + 7, y]], p.cream);
  }
  poly(ctx, [[x + 22, topY], [x + width - 22, topY], [x + width, bottom], [x, bottom]], p.endgrain);
  poly(ctx, [[x + 29, topY + 6], [x + width - 29, topY + 6], [x + width - 12, bottom - 7], [x + 12, bottom - 7]], p.rust);
  strokeLine(ctx, [[x + 36, topY + 13], [x + width - 36, topY + 13]], p.honey);
  strokeLine(ctx, [[x + 26, bottom - 14], [x + width - 26, bottom - 14]], p.honey);
  const cy = topY + depth / 2;
  for (let cx = x + 62; cx < x + width - 40; cx += 51) {
    poly(ctx, [[cx - 16, cy], [cx, cy - 9], [cx + 16, cy], [cx, cy + 9]], p.honey);
  }
}

export function shadow(ctx, cx, cy, rx) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.19);
  const shade = ctx.createRadialGradient(0, 0, rx * 0.16, 0, 0, rx);
  shade.addColorStop(0, '#2c211c70');
  shade.addColorStop(1, '#2c211c00');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
