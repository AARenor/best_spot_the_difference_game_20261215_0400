import { CLOCK_FONT, INK, PRINT, UI_FONT } from './config.js';
import { bell as dome, caps, disc, inkPath, label, pen, poly, rect, strokeLine } from './paint.js';

function motif(width, height, draw) {
  function painter(ctx, palette, box, variant = 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.translate(box.x, box.y);
    if (box.w !== width || box.h !== height) ctx.scale(box.w / width, box.h / height);
    draw(ctx, palette, variant);
    ctx.restore();
  }
  return Object.assign(painter, { width, height });
}

function leaf(ctx, x, y, dx, dy, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dx * 0.3 + dy * 0.43, y + dy * 0.3 - dx * 0.43, x + dx, y + dy);
  ctx.quadraticCurveTo(x + dx * 0.7 - dy * 0.43, y + dy * 0.7 + dx * 0.43, x, y);
  inkPath(ctx, fill);
}

function bread(ctx, p, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x + 4, y + h);
  ctx.bezierCurveTo(x - 9, y + h * 0.49, x + w * 0.13, y, x + w * 0.47, y);
  ctx.bezierCurveTo(x + w * 0.8, y, x + w + 4, y + h * 0.38, x + w - 2, y + h);
  ctx.closePath();
  inkPath(ctx, p.crust);
  for (let i = 1; i <= 3; i++) {
    const slash = x + w * (0.15 + 0.17 * i);
    strokeLine(ctx, [[slash - w * 0.06, y + h * 0.48], [slash, y + h * 0.28], [slash + w * 0.06, y + h * 0.18]], p.cream);
  }
}

const casement = motif(180, 166, (ctx, p, variant) => {
  rect(ctx, 10, 4, 160, 148, p.oak, 6);
  rect(ctx, 19, 13, 142, 128, p.sky, 3);
  ctx.save();
  ctx.beginPath();
  ctx.rect(21, 15, 138, 124);
  ctx.clip();
  const sunX = variant === 1 ? 128 : 52;
  disc(ctx, sunX, 47, 19, p.sunrise);
  strokeLine(ctx, [[25, 82], [63, 82]], p.cream);
  strokeLine(ctx, [[104, 35], [117, 35]], p.cream);
  poly(ctx, [[15, 114], [45, 98], [63, 101], [105, 88], [177, 114], [177, 144], [15, 144]], p.sage);
  poly(ctx, [[19, 125], [41, 106], [63, 125], [63, 145], [19, 145]], p.roof);
  poly(ctx, [[110, 125], [137, 108], [163, 128], [163, 145], [110, 145]], p.roof);
  strokeLine(ctx, [[40, 130], [48, 130]], p.cream);
  strokeLine(ctx, [[134, 133], [143, 133]], p.cream);
  ctx.restore();
  rect(ctx, 85, 13, 10, 131, p.honey, 2);
  rect(ctx, 18, 83, 144, 9, p.honey, 2);
  if (variant === 2) {
    poly(ctx, [[96, 93], [158, 93], [151, 129], [103, 140]], p.sky);
    poly(ctx, [[96, 93], [103, 140], [111, 130], [107, 96]], p.honey);
    strokeLine(ctx, [[115, 123], [144, 116]], p.cream);
  }
  rect(ctx, 4, 145, 172, 16, p.honey, 3);
  strokeLine(ctx, [[15, 150], [165, 150]], p.cream);
});

const picture = motif(90, 94, (ctx, p, variant) => {
  const top = variant === 1 ? 8 : 26;
  disc(ctx, 45, 4, 2, p.endgrain);
  strokeLine(ctx, [[29, top + 5], [45, 5], [61, top + 5]]);
  rect(ctx, 5, top, 80, 85 - top, p.endgrain, 4);
  rect(ctx, 12, top + 7, 66, 71 - top, p.cream, 2);
  bread(ctx, p, 20, (top + 73) / 2 - 7, 51, 18);
  if (variant === 1) strokeLine(ctx, [[33, 65], [57, 65]], p.crust);
});

const clock = motif(86, 84, (ctx, p, variant) => {
  disc(ctx, 43, 42, 38, p.endgrain);
  disc(ctx, 43, 42, 31, variant === 2 ? p.gold : p.cream);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const c = Math.cos(angle), s = Math.sin(angle), inner = i % 3 === 0 ? 21 : 24;
    strokeLine(ctx, [[43 + c * inner, 42 + s * inner], [43 + c * 26, 42 + s * 26]]);
  }
  strokeLine(ctx, variant === 1 ? [[59, 39], [43, 42], [31, 23]] : [[28, 50], [43, 42], [50, 20]], INK, 4);
  disc(ctx, 43, 42, 3.5, p.rust);
});

const lamp = motif(102, 151, (ctx, p, variant) => {
  const y = variant === 1 ? 92 : 67;
  strokeLine(ctx, [[51, 0], [51, y + 7]], INK, 4);
  rect(ctx, 42, y - 9, 18, 15, p.endgrain, 4);
  disc(ctx, 51, y + 35, 13, p.cream, 12);
  dome(ctx, 7, y, 88, 34, variant === 2 ? p.rust : p.forest);
  disc(ctx, 51, y + 34, 44, p.honey, 5);
  strokeLine(ctx, [[24, y + 20], [28, y + 14], [37, y + 9]], p.cream);
});

const apron = motif(103, 149, (ctx, p, variant) => {
  disc(ctx, 51, 6, 3.5, p.honey);
  pen(ctx, 6);
  ctx.beginPath();
  ctx.moveTo(36, 44);
  ctx.bezierCurveTo(35, 28, 64, -11, 67, 44);
  ctx.stroke();
  poly(ctx, [[23, 79], [5, 96], [19, 96], [27, 88]], p.cream);
  poly(ctx, [[78, 79], [98, 91], [98, 101], [75, 89]], p.cream);
  ctx.beginPath();
  ctx.moveTo(35, 42);
  ctx.lineTo(68, 42);
  ctx.quadraticCurveTo(67, 69, 84, 79);
  ctx.lineTo(91, 137);
  ctx.quadraticCurveTo(52, 151, 13, 137);
  ctx.lineTo(20, 79);
  ctx.quadraticCurveTo(36, 68, 35, 42);
  ctx.closePath();
  inkPath(ctx, p.rust);
  strokeLine(ctx, [[23, 130], [50, 134], [81, 130]], p.cream);
  if (variant !== 1) rect(ctx, 36, 88, 32, 30, p.honey, 4);
});

const jar = motif(66, 81, (ctx, p, variant) => {
  rect(ctx, 8, 15, 50, 64.5, p.wine, 12);
  strokeLine(ctx, [[16, 29], [16, 55]], p.cream);
  if (variant !== 2) {
    rect(ctx, 8, 38, 50, 23, p.cream, 3);
    leaf(ctx, 27, 54, 14, -10, p.sage);
  }
  rect(ctx, 6, 6, 54, 15, variant === 1 ? p.gold : p.sage, 5);
  strokeLine(ctx, [[15, 12], [50, 12]], p.cream);
});

const tin = motif(68, 74, (ctx, p, variant) => {
  const top = variant === 1 ? 19 : 6;
  rect(ctx, 8, top + 5, 52, 67.5 - top, p.sage, 9);
  if (variant !== 2) {
    rect(ctx, 16, 34, 36, 26, p.cream, 5);
    poly(ctx, [[34, 39], [43, 47], [34, 55], [25, 47]], p.gold);
  }
  rect(ctx, 5, top, 58, 15, p.forest, 6);
  strokeLine(ctx, [[14, top + 5], [53, top + 5]], p.cream);
});

const bowls = motif(88, 70, (ctx, p, variant) => {
  const tier = (y, fill, w) => {
    const x = (88 - w) / 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 5, y + 18, x + 17, y + 19.5);
    ctx.lineTo(x + w - 17, y + 19.5);
    ctx.quadraticCurveTo(x + w - 4, y + 18, x + w, y);
    ctx.closePath();
    inkPath(ctx, fill);
    disc(ctx, 44, y, w / 2, p.cream, 5);
  };
  tier(49, p.forest, 79);
  tier(30, p.sage, 68);
  if (variant !== 1) tier(11, variant === 2 ? p.gold : p.rust, 57);
});

const loafboard = motif(154, 83, (ctx, p, variant) => {
  rect(ctx, 4, 57, 145, 24.5, p.oak, 8);
  strokeLine(ctx, [[15, 74], [39, 74], [43, 72]], p.honey);
  if (variant === 2) {
    bread(ctx, p, 13, 16, 81, 44);
    disc(ctx, 93, 42, 10, p.cream, 18);
    ctx.save();
    ctx.translate(111, 52);
    ctx.rotate(0.33);
    disc(ctx, 0, 0, 12, p.cream, 17);
    strokeLine(ctx, [[-3, -6], [-3, 5]], p.honey);
    ctx.restore();
  } else {
    bread(ctx, p, 14, 14, 112, 47);
  }
  if (variant !== 1) {
    poly(ctx, [[68, 71], [79, 64], [125, 62], [125, 69], [82, 74]], p.cream);
    rect(ctx, 117, 61, 29, 10, p.endgrain, 4);
  }
});

const flour = motif(96, 95, (ctx, p, variant) => {
  const t = variant === 1 ? 21 : 5;
  const inset = variant === 1 ? 9 : 0;
  ctx.beginPath();
  ctx.moveTo(15 + inset, t + 5);
  ctx.lineTo(78 - inset, t + 5);
  ctx.quadraticCurveTo(79 - inset, t + 24, 86 - inset, 63);
  ctx.quadraticCurveTo(94 - inset, 87, 81 - inset, 93.5);
  ctx.lineTo(15 + inset, 93.5);
  ctx.quadraticCurveTo(3 + inset, 90, 8 + inset, 67);
  ctx.quadraticCurveTo(14 + inset, 36, 15 + inset, t + 5);
  ctx.closePath();
  inkPath(ctx, p.cream);
  poly(ctx, [[15 + inset, t + 4], [78 - inset, t], [80 - inset, t + 15], [25 + inset, t + 20]], p.honey);
  const labelWidth = variant === 1 ? 53 : 58;
  rect(ctx, 48 - labelWidth / 2, 46 + inset, labelWidth, 23, p.gold, 4);
  label(ctx, 'FLOUR', 48, 58 + inset, 15, INK, CLOCK_FONT);
  strokeLine(ctx, [[26 + inset, 81], [46, 85], [69 - inset, 80]], p.crust);
});

const mixer = motif(124, 111, (ctx, p, variant) => {
  rect(ctx, 83, 31, 28, 68, p.forest, 8);
  rect(ctx, 8, 96, 108, 13.5, p.forest, 5);
  ctx.save();
  ctx.translate(94, 38);
  if (variant === 1) ctx.rotate(0.32);
  strokeLine(ctx, [[-53, 2], [-53, 33]], INK, 5);
  disc(ctx, -53, 30, 8, p.cream, 6);
  rect(ctx, -76, -17, 91, 28, p.rust, 12);
  disc(ctx, 0, -3, 7, p.gold);
  strokeLine(ctx, [[-66, -8], [-40, -8]], p.cream);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(14, 66);
  ctx.quadraticCurveTo(19, 90, 31, 96);
  ctx.lineTo(65, 96);
  ctx.quadraticCurveTo(78, 90, 82, 66);
  ctx.closePath();
  inkPath(ctx, p.sage);
  disc(ctx, 48, 66, 34, p.cream, 6);
  strokeLine(ctx, [[26, 80], [32, 86], [51, 87]], p.cream);
});

const cup = motif(91, 59, (ctx, p, variant) => {
  const x = variant === 1 ? 37 : 49;
  const y = variant === 2 ? 11 : 0;
  if (variant !== 2) disc(ctx, 45, 49, 39, p.cream, 8.5);
  disc(ctx, x + 24, 34 + y, 11, p.gold, 8);
  disc(ctx, x + 25, 34 + y, 4.5, p.wall, 3.5);
  ctx.beginPath();
  ctx.moveTo(x - 24, 25 + y);
  ctx.quadraticCurveTo(x - 23, 44 + y, x - 13, 46.5 + y);
  ctx.lineTo(x + 13, 46.5 + y);
  ctx.quadraticCurveTo(x + 22, 43 + y, x + 23, 25 + y);
  ctx.closePath();
  inkPath(ctx, p.rust);
  disc(ctx, x, 25 + y, 23, p.endgrain, 5);
  strokeLine(ctx, [[x - 7, 17 + y], [x - 9, 12 + y], [x - 5, 6 + y]], p.cream);
  strokeLine(ctx, [[x + 5, 15 + y], [x + 3, 10 + y], [x + 7, 4 + y]], p.cream);
});

const herb = motif(79, 104, (ctx, p, variant) => {
  const top = variant === 2 ? 49 : 62;
  strokeLine(ctx, [[38, top + 4], [34, 38], [39, 14]], p.forest, 4);
  strokeLine(ctx, [[44, top + 3], [52, 39], [65, 26]], p.forest, 4);
  strokeLine(ctx, [[33, top + 2], [22, 43], [14, 32]], p.forest, 4);
  leaf(ctx, 37, 26, 7, -21, p.sage);
  leaf(ctx, 25, 47, -17, -19, p.sage);
  leaf(ctx, 55, 37, 15, -16, p.sage);
  if (variant !== 1) {
    leaf(ctx, 35, 41, -15, -19, p.forest);
    leaf(ctx, 35, 36, 16, -16, p.sage);
    leaf(ctx, 48, 49, 20, -8, p.forest);
    leaf(ctx, 26, 49, -19, -4, p.forest);
  }
  if (variant === 2) rect(ctx, 19, 87, 42, 15.5, p.endgrain, 3);
  poly(ctx, [[13, top + 5], [66, top + 5], [58, top + 40.5], [21, top + 40.5]], p.rust);
  rect(ctx, 12, top, 55, 11, p.crust, 3);
  strokeLine(ctx, [[24, top + 18], [28, top + 32]], p.honey);
});

const stool = motif(88, 94, (ctx, p, variant) => {
  const y = variant === 1 ? 29 : 13;
  strokeLine(ctx, [[18, 64], [69, 64]], INK, 10);
  strokeLine(ctx, [[18, 64], [69, 64]], p.honey, 4);
  poly(ctx, [[23, y + 5], [32, y + 5], [23, 92.5], [11, 92.5]], p.oak);
  poly(ctx, [[56, y + 5], [65, y + 5], [77, 92.5], [65, 92.5]], p.oak);
  rect(ctx, 5, y, 78, 16, p.honey, 6);
  strokeLine(ctx, [[17, y + 5], [50, y + 5]], p.cream);
});

const cat = motif(134, 76, (ctx, p, variant) => {
  function tail() {
    ctx.beginPath();
    ctx.moveTo(98, 53);
    if (variant === 1) ctx.bezierCurveTo(122, 60, 109, 71, 83, 65);
    else ctx.bezierCurveTo(125, 63, 136, 46, 119, 38);
    ctx.stroke();
  }
  pen(ctx, 13);
  tail();
  pen(ctx, 7, p.crust);
  tail();
  ctx.beginPath();
  ctx.moveTo(15, 63);
  ctx.bezierCurveTo(23, 51, 38, 54, 42, 41);
  ctx.bezierCurveTo(55, 17, 105, 19, 111, 51);
  ctx.quadraticCurveTo(116, 74, 90, 74.5);
  ctx.lineTo(24, 74.5);
  ctx.quadraticCurveTo(13, 74.5, 15, 63);
  ctx.closePath();
  inkPath(ctx, p.crust);
  if (variant === 1) {
    strokeLine(ctx, [[94, 51], [101, 57], [95, 64], [82, 65]]);
    strokeLine(ctx, [[103, 53], [105, 60], [101, 66]], p.cream);
  }
  if (variant === 2) {
    poly(ctx, [[14, 52], [5, 42], [26, 42], [34, 47], [50, 44], [45, 60]], p.crust);
  } else {
    poly(ctx, [[13, 54], [12, 30], [29, 43], [43, 32], [47, 57]], p.crust);
    strokeLine(ctx, [[17, 40], [22, 44]], p.cream);
  }
  disc(ctx, 28, 59, 19, p.gold, 14);
  strokeLine(ctx, [[16, 57], [20, 60], [24, 57]]);
  strokeLine(ctx, [[32, 57], [36, 60], [40, 57]]);
  disc(ctx, 28, 64, 2, p.rust);
  strokeLine(ctx, [[59, 41], [63, 47]], p.cream);
  strokeLine(ctx, [[69, 37], [74, 45]], p.cream);
  strokeLine(ctx, [[80, 37], [85, 43]], p.cream);
});

const till = motif(117, 88, (ctx, p, variant) => {
  rect(ctx, 18, 7, 81, 29, p.forest, 7);
  rect(ctx, 27, 12, 63, 19, p.cream, 4);
  label(ctx, '3.50', 58, 22, 15, INK, CLOCK_FONT);
  poly(ctx, [[20, 35], [97, 35], [109, 63], [8, 63]], p.sage);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) disc(ctx, 30 + 14 * col, 43 + row * 11, 4, col === 4 ? p.gold : p.cream, 2.5);
  }
  rect(ctx, 7, 62, 103, 24.5, p.forest, 4);
  if (variant === 1) {
    poly(ctx, [[16, 64], [101, 64], [107, 81], [10, 81]], p.endgrain);
    strokeLine(ctx, [[28, 68], [28, 76], [88, 76], [88, 68]], p.honey);
    disc(ctx, 53, 72, 4.6, p.gold, 2.5);
    disc(ctx, 67, 72, 4.6, p.gold, 2.5);
  } else {
    rect(ctx, 15, 68, 87, 13, p.endgrain, 3);
    strokeLine(ctx, [[51, 75], [65, 75]], p.cream);
  }
});

const cloche = motif(100, 92, (ctx, p, variant) => {
  disc(ctx, 50, 83, 45, p.cream, 7.5);
  rect(ctx, 23, 48, 54, 34, p.crust, 5);
  rect(ctx, 23, 47, 54, 13, p.rust, 5);
  strokeLine(ctx, [[29, 69], [71, 69]], p.cream, 4);
  disc(ctx, 50, 46, 6, p.wine, 4);
  if (variant === 2) {
    for (const x of [36, 50, 64]) {
      rect(ctx, x - 2, 32, 4, 16, p.rust, 1);
      disc(ctx, x, 27, 3, p.gold, 5);
    }
  }
  if (variant !== 1) {
    dome(ctx, 7, 11, 86, 70, '#e5f1dc38');
    disc(ctx, 50, 8, 6, p.sky, 5);
    strokeLine(ctx, [[24, 55], [28, 41], [36, 31]], PRINT.white, 4);
  }
});

const slate = motif(118, 112, (ctx, p, variant) => {
  rect(ctx, 5, 5, 108, 102, variant === 2 ? p.gold : p.endgrain, 5);
  rect(ctx, 12, 12, 94, 88, p.forest, 3);
  caps(ctx, 'Menu', 59, 30, 16, 2, PRINT.white);
  strokeLine(ctx, [[23, 44], [95, 44]], p.sage);
  for (let i = 0; i < (variant === 1 ? 2 : 3); i++) {
    const y = 55 + i * 14;
    strokeLine(ctx, [[24, y], [i === 1 ? 63 : 70, y]], PRINT.white);
    strokeLine(ctx, [[86, y], [94, y]], PRINT.white);
  }
});

const bag = motif(80, 96, (ctx, p, variant) => {
  const y = variant === 1 ? 24 : 6;
  poly(ctx, [[12, y + 9], [62, y + 4], [72, 85], [64, 94.5], [12, 94.5], [7, 84]], p.honey);
  poly(ctx, [[56, y + 12], [62, y + 4], [72, 85], [64, 94.5], [56, 86]], p.crust);
  poly(ctx, [[12, y + 5], [61, y], [64, y + 13], [14, y + 18]], p.cream);
  strokeLine(ctx, [[15, 87], [36, 90], [54, 86]], p.crust);
  if (variant !== 2) {
    disc(ctx, 35, 59 + (y - 6) / 3, 15, p.rust);
    leaf(ctx, 29, 64 + (y - 6) / 3, 12, -10, p.cream);
  }
});

const tag = motif(74, 66, (ctx, p, variant) => {
  const top = variant === 1 ? 14 : 27;
  strokeLine(ctx, [[37, 2], [34, top + 6]]);
  poly(ctx, [[13, top + 5], [33, top], [62, top + 3], [64, top + 29], [13, top + 30], [7, top + 17]], p.cream);
  disc(ctx, 18, top + 16, 2.5, p.endgrain);
  label(ctx, '5¢', 42, top + 16, 17, INK, UI_FONT);
});

const panrail = motif(155, 94, (ctx, p, variant) => {
  rect(ctx, 4, 5, 147, 15, p.endgrain, 4);
  for (let i = 0; i < 3; i++) {
    const x = 33 + 45 * i;
    disc(ctx, x, 14, 3, p.gold);
    if (i === 1 && variant === 1) continue;
    strokeLine(ctx, [[x, 20], [x, 47]], INK, 7);
    strokeLine(ctx, [[x, 23], [x, 39]], p.honey);
    disc(ctx, x, 64 + (i % 2) * 4, 19, variant === 2 && i === 2 ? p.gold : p.forest);
    disc(ctx, x, 64 + (i % 2) * 4, 13, variant === 2 && i === 2 ? p.honey : p.sage);
    strokeLine(ctx, [[x - 8, 65], [x - 6, 60], [x - 2, 58]], p.cream);
  }
});

const bell = motif(66, 83, (ctx, p, variant) => {
  const end = variant === 1 ? 49 : 32;
  strokeLine(ctx, [[32, 5], [29, 16], [36, 23], [32, 37]]);
  disc(ctx, 32, 5, 3, p.endgrain);
  strokeLine(ctx, [[33, 55], [end, 72]], INK, 5);
  disc(ctx, end, 72, 6.5, p.endgrain);
  dome(ctx, 7, 33, 51, 28, variant === 2 ? p.cream : p.gold);
  disc(ctx, 32.5, 61, 25.5, p.honey, 4.5);
  strokeLine(ctx, [[19, 51], [24, 43]], p.cream);
});

const sign = motif(114, 60, (ctx, p, variant) => {
  const y = variant === 1 ? 28 : 15;
  strokeLine(ctx, [[23, y + 4], [57, 3], [91, y + 4]]);
  rect(ctx, 5, y, 104, 28, p.forest, 4);
  disc(ctx, 15, y + 14, 2.2, p.gold);
  disc(ctx, 99, y + 14, 2.2, p.gold);
  caps(ctx, 'Open', 57, y + 14, 20, 2.2, PRINT.white);
});

const peel = motif(77, 146, (ctx, p, variant) => {
  if (variant === 1) {
    ctx.translate(77, 0);
    ctx.scale(-1, 1);
  }
  strokeLine(ctx, [[61, 10], [39, 100]], INK, 13);
  strokeLine(ctx, [[61, 10], [39, 100]], p.honey, 7);
  ctx.beginPath();
  ctx.moveTo(37, 86);
  ctx.quadraticCurveTo(65, 87, 59, 111);
  ctx.lineTo(49, 140);
  ctx.quadraticCurveTo(45, 144.5, 36, 144.5);
  ctx.lineTo(18, 144.5);
  ctx.quadraticCurveTo(5, 142, 8, 130);
  ctx.lineTo(17, 103);
  ctx.quadraticCurveTo(23, 87, 37, 86);
  ctx.closePath();
  inkPath(ctx, p.honey);
  strokeLine(ctx, [[22, 133], [25, 120], [31, 110]], p.oak);
  strokeLine(ctx, [[36, 135], [45, 110]], p.oak);
});

const mat = motif(151, 53, (ctx, p, variant) => {
  for (let x = 13; x <= 139; x += 9) {
    strokeLine(ctx, [[x, 7], [x + 2, 2]], p.endgrain);
    strokeLine(ctx, [[x, 43], [x - 2, 51]], p.endgrain);
  }
  poly(ctx, [[18, 7], [140, 7], [146, 44], [5, 44]], p.endgrain);
  poly(ctx, [[22, 13], [134, 13], [139, 38], [15, 38]], variant === 1 ? p.sage : p.honey);
  if (variant === 1) {
    for (const x of [32, 54, 76, 98, 120]) strokeLine(ctx, [[x + 2, 16], [x - 2, 35]], p.cream, 5);
  } else {
    strokeLine(ctx, [[25, 20], [132, 20]], p.rust, 4);
    strokeLine(ctx, [[22, 30], [135, 30]], p.rust, 4);
  }
});

export const ART = {
  casement, picture, clock, lamp, apron, jar, tin, bowls, loafboard, flour,
  mixer, cup, herb, stool, cat, till, cloche, slate, bag, tag, panrail, bell, sign, peel, mat,
};
for (const [name, painter] of Object.entries(ART)) painter.type = name;

function place(art, x, y, variants) {
  return { id: `${art.type}@${x},${y}`, type: art.type, art, box: { x, y, w: art.width, h: art.height }, variants };
}

export function hang(art, x, y, ...variants) {
  return place(typeof art === 'string' ? ART[art] : art, x, y, variants);
}

export function rest(art, x, baseline, ...variants) {
  const painter = typeof art === 'string' ? ART[art] : art;
  return place(painter, x, baseline - painter.height, variants);
}
