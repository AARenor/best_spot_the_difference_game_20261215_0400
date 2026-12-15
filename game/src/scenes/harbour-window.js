// Scene 3 — "Harbour Window Before Dawn". The night post's last stop: a desk at the harbour
// window, the mailboat at its buoy, the lighthouse sweeping, gulls on the sill and a brass
// telescope on its stand. Ten shifts on the right-hand frame, the hardest of the three.
import { PALETTE } from '../config.js';
import { backdrop, box, contact, glow, hatch, litBox, rr, sheet, vgrad, writing } from '../props.js';
import { createRandom } from '../random.js';

/** Where the ten differences sit, in picture pixels. */
export const differences = [
  { id: 'moon-phase', label: 'the moon over the water', x: 126, y: 96, r: 34 },
  { id: 'star-pair', label: 'a pair of stars', x: 306, y: 84, r: 34 },
  { id: 'lighthouse-beam', label: 'the lighthouse beam', x: 500, y: 240, r: 66 },
  { id: 'sail-patch', label: 'the sail of the mailboat', x: 422, y: 286, r: 40 },
  { id: 'buoy-bell', label: 'the buoy bell', x: 288, y: 356, r: 34 },
  { id: 'gull-count', label: 'a gull on the sill', x: 198, y: 342, r: 36 },
  { id: 'rope-coil', label: 'the coil of rope', x: 120, y: 480, r: 52 },
  { id: 'telescope-ring', label: 'the telescope ring', x: 492, y: 420, r: 34 },
  { id: 'chart-route', label: 'the route on the chart', x: 292, y: 486, r: 34 },
  { id: 'lantern-glass', label: 'the lamp glass', x: 552, y: 486, r: 34 },
];

/** The window wall, the sill and the desk under it. */
function room(ctx) {
  backdrop(ctx, 340, 130);
  // stone jambs around the window
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, 400, ['#33454f', '#25343d']);
  ctx.fillRect(0, 0, 610, 388);
  ctx.fillStyle = glow(ctx, 320, 170, 380, 'rgba(120, 170, 200, 0.12)', 'rgba(120, 170, 200, 0)');
  ctx.fillRect(0, 0, 610, 388);
  // the desk
  ctx.fillStyle = vgrad(ctx, 0, 388, 0, 610, [PALETTE.woodLight, '#6c4326']);
  ctx.fillRect(0, 388, 610, 222);
  hatch(ctx, 0, 390, 610, 220, 40, 'rgba(84, 50, 24, 0.42)', 0.7, true);
  box(ctx, 0, 382, 610, 14, 2, PALETTE.woodLight);
  box(ctx, 0, 394, 610, 6, 2, PALETTE.woodDark);
}

/** The night sea seen through the window: sky, stars, sea, the far headland. */
function sea(ctx, v) {
  box(ctx, 56, 60, 498, 322, 3, PALETTE.woodDark);
  ctx.save();
  ctx.beginPath();
  ctx.rect(64, 68, 482, 306);
  ctx.clip();
  ctx.fillStyle = vgrad(ctx, 0, 68, 0, 374, ['#0d1a2a', '#17324a', '#20415a']);
  ctx.fillRect(64, 68, 482, 306);
  // stars
  const rng = createRandom(31415);
  for (let index = 0; index < 90; index += 1) {
    const sx = 64 + rng() * 482;
    const sy = 70 + rng() * 190;
    ctx.fillStyle = 'rgba(240, 235, 210, 0.85)';
    ctx.globalAlpha = 0.25 + rng() * 0.7;
    ctx.beginPath();
    ctx.arc(sx, sy, rng() < 0.15 ? 1.7 : 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // a bright pair of stars, four fingers apart on the left and one on the right
  ctx.fillStyle = '#fff6d8';
  const pairGap = v === 0 ? 18 : 7;
  for (const [sx, sy] of [[292, 76], [292 + pairGap, 84]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, v === 0 ? 2.6 : 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 246, 216, 0.6)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy);
    ctx.lineTo(sx + 7, sy);
    ctx.moveTo(sx, sy - 7);
    ctx.lineTo(sx, sy + 7);
    ctx.stroke();
  }
  // the moon: full over the water on the left, a waning crescent on the right
  ctx.fillStyle = glow(ctx, 118, 104, 66, 'rgba(255, 246, 214, 0.35)', 'rgba(255, 246, 214, 0)');
  ctx.beginPath();
  ctx.arc(118, 104, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf3d2';
  ctx.beginPath();
  ctx.arc(118, 104, 24, 0, Math.PI * 2);
  ctx.fill();
  if (v === 1) {
    ctx.fillStyle = '#17324a';
    ctx.beginPath();
    ctx.arc(128, 96, 21, 0, Math.PI * 2);
    ctx.fill();
  }
  // the far headland and its lighthouse
  ctx.fillStyle = '#0e1c2a';
  ctx.beginPath();
  ctx.moveTo(400, 300);
  ctx.quadraticCurveTo(460, 252, 520, 292);
  ctx.lineTo(546, 300);
  ctx.lineTo(546, 330);
  ctx.lineTo(400, 330);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8e2cf';
  ctx.beginPath();
  ctx.moveTo(498, 250);
  ctx.lineTo(512, 250);
  ctx.lineTo(515, 288);
  ctx.lineTo(495, 288);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b9563b';
  ctx.fillRect(498, 262, 14, 5);
  ctx.fillStyle = '#ffe3a6';
  ctx.beginPath();
  ctx.arc(505, 246, 5, 0, Math.PI * 2);
  ctx.fill();
  // the beam: a wide sweep on the left frame only
  if (v === 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255, 226, 160, 0.22)';
    ctx.beginPath();
    ctx.moveTo(505, 246);
    ctx.lineTo(620, 196);
    ctx.lineTo(620, 262);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 160, 0.1)';
    ctx.beginPath();
    ctx.moveTo(505, 246);
    ctx.lineTo(400, 300);
    ctx.lineTo(470, 306);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // the sea
  ctx.fillStyle = vgrad(ctx, 0, 330, 0, 374, ['#20415a', '#16303f']);
  ctx.fillRect(64, 330, 482, 44);
  ctx.strokeStyle = 'rgba(190, 220, 235, 0.35)';
  ctx.lineWidth = 1;
  for (let index = 0; index < 9; index += 1) {
    const wy = 336 + index * 5;
    ctx.beginPath();
    ctx.moveTo(70 + (index % 3) * 12, wy);
    ctx.lineTo(140 + (index % 4) * 40, wy);
    ctx.stroke();
  }
  // moon path on the water
  ctx.fillStyle = 'rgba(253, 243, 210, 0.18)';
  ctx.fillRect(96, 330, 44, 44);
  // the mailboat: hull, mast, sail with a patch, buoy beside it
  const boatX = 372;
  const boatY = 322;
  ctx.fillStyle = '#20303c';
  ctx.beginPath();
  ctx.moveTo(boatX, boatY);
  ctx.lineTo(boatX + 66, boatY);
  ctx.lineTo(boatX + 58, boatY + 16);
  ctx.lineTo(boatX + 10, boatY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#25333f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(boatX + 34, boatY);
  ctx.lineTo(boatX + 34, boatY - 68);
  ctx.stroke();
  ctx.fillStyle = '#e6dcc2';
  ctx.beginPath();
  ctx.moveTo(boatX + 35, boatY - 66);
  ctx.lineTo(boatX + 62, boatY - 24);
  ctx.lineTo(boatX + 35, boatY - 24);
  ctx.closePath();
  ctx.fill();
  if (v === 1) {
    ctx.fillStyle = '#b9563b';
    ctx.beginPath();
    ctx.moveTo(boatX + 42, boatY - 44);
    ctx.lineTo(boatX + 58, boatY - 33);
    ctx.lineTo(boatX + 42, boatY - 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(60, 30, 18, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(boatX + 42, boatY - 44);
    ctx.lineTo(boatX + 58, boatY - 33);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 226, 160, 0.85)';
  ctx.beginPath();
  ctx.arc(boatX + 18, boatY + 6, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // the buoy with a bell on top
  box(ctx, boatX - 78, 344, 14, 18, 4, '#b9563b');
  ctx.fillStyle = '#d9d2bd';
  ctx.beginPath();
  ctx.arc(boatX - 71, 342, 6, Math.PI, 0);
  ctx.fill();
  // the brass bell hanging beside the buoy: bright and swinging on the left, gone on the right
  if (v === 0) {
    ctx.strokeStyle = '#25333f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(boatX - 84, 336);
    ctx.lineTo(boatX - 84, 348);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(boatX - 94, 366);
    ctx.quadraticCurveTo(boatX - 94, 346, boatX - 84, 346);
    ctx.quadraticCurveTo(boatX - 74, 346, boatX - 74, 366);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(boatX - 96, 364, 24, 3.4);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.arc(boatX - 84, 368, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 252, 232, 0.5)';
    ctx.fillRect(boatX - 88, 350, 3, 12);
  }
  ctx.restore();
  // muntins and a heavy sill
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(305, 68);
  ctx.lineTo(305, 374);
  ctx.moveTo(64, 232);
  ctx.lineTo(546, 232);
  ctx.stroke();
  box(ctx, 44, 374, 522, 16, 3, PALETTE.woodDark);
  box(ctx, 44, 374, 522, 6, 2, '#6a4a2c');
}

/** Two gulls standing on the sill; the right frame has lost one. */
function gulls(ctx, v) {
  const birds = v === 0 ? [[150, 358], [196, 352]] : [[150, 358]];
  for (const [bx, by] of birds) {
    ctx.fillStyle = '#e9e6da';
    ctx.beginPath();
    ctx.ellipse(bx, by - 10, 11, 7, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d8d2c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 6, by - 4);
    ctx.lineTo(bx - 8, by + 2);
    ctx.moveTo(bx + 4, by - 4);
    ctx.lineTo(bx + 6, by + 2);
    ctx.stroke();
    ctx.fillStyle = '#e9e6da';
    ctx.beginPath();
    ctx.arc(bx + 9, by - 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a13f';
    ctx.beginPath();
    ctx.moveTo(bx + 13, by - 16);
    ctx.lineTo(bx + 19, by - 14);
    ctx.lineTo(bx + 13, by - 13);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#26303a';
    ctx.beginPath();
    ctx.arc(bx + 10, by - 17, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The chart unrolled across the desk, with a hand-drawn route and a compass rose. */
function chart(ctx, v) {
  sheet(ctx, 150, 428, 158, 104, -0.02, PALETTE.paper);
  // grid of the chart
  ctx.strokeStyle = 'rgba(120, 150, 160, 0.35)';
  ctx.lineWidth = 0.8;
  for (let index = 1; index < 7; index += 1) {
    ctx.beginPath();
    ctx.moveTo(150 + index * 22, 430);
    ctx.lineTo(150 + index * 22, 530);
    ctx.stroke();
  }
  for (let index = 1; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(152, 428 + index * 20);
    ctx.lineTo(306, 428 + index * 20);
    ctx.stroke();
  }
  // the coast line
  ctx.strokeStyle = 'rgba(70, 100, 110, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(158, 470);
  ctx.quadraticCurveTo(200, 450, 240, 466);
  ctx.quadraticCurveTo(280, 482, 300, 460);
  ctx.stroke();
  // the plotted route: a dotted line of two legs on the left, three on the right
  ctx.strokeStyle = PALETTE.seal;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(186, 508);
  ctx.lineTo(232, 486);
  ctx.lineTo(272, 502);
  if (v === 1) ctx.lineTo(298, 478);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [px, py] of [[186, 508], [272, 502]]) {
    ctx.fillStyle = PALETTE.seal;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (v === 1) {
    ctx.beginPath();
    ctx.arc(298, 478, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // the compass rose in the chart's corner
  ctx.save();
  ctx.translate(284, 448);
  ctx.strokeStyle = 'rgba(60, 80, 90, 0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.seal;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(3, 0);
  ctx.lineTo(0, 8);
  ctx.lineTo(-3, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The coil of rope on the desk's left, tied off at the top. */
function rope(ctx, v) {
  contact(ctx, 92, 512, 42, 8, 0.4);
  for (let index = 0; index < 4; index += 1) {
    ctx.strokeStyle = index % 2 === 0 ? '#c8b28a' : '#b49d76';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(92, 498 - index * 6, 40 - index * 2, 12 - index, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // the loose end falls to the right on the left frame, to the left on the right
  ctx.strokeStyle = '#c8b28a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120, 480);
  if (v === 0) ctx.quadraticCurveTo(146, 486, 150, 508);
  else ctx.quadraticCurveTo(112, 462, 96, 452);
  ctx.stroke();
}

/** The brass telescope on its tripod, pointed out of the window. */
function telescope(ctx, v) {
  contact(ctx, 452, 524, 44, 8, 0.4);
  // tripod
  ctx.strokeStyle = '#5a3a20';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const dx of [-26, 0, 24]) {
    ctx.beginPath();
    ctx.moveTo(452, 440);
    ctx.lineTo(452 + dx, 522);
    ctx.stroke();
  }
  // tube, tipped up to the right
  ctx.save();
  ctx.translate(452, 434);
  ctx.rotate(-0.34);
  const tube = vgrad(ctx, 0, -12, 0, 12, ['#f0c477', '#b98a3c']);
  ctx.fillStyle = tube;
  rr(ctx, -58, -13, 116, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#8a6326';
  rr(ctx, -58, -13, 12, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#2a2118';
  rr(ctx, 56, -10, 10, 20, 5);
  ctx.fill();
  // the brass rings around the tube: two on the left, three on the right
  ctx.fillStyle = '#f7dda6';
  ctx.fillRect(-14, -13, 6, 26);
  ctx.fillRect(22, -13, 6, 26);
  if (v === 1) ctx.fillRect(40, -13, 6, 26);
  ctx.fillStyle = 'rgba(90, 60, 20, 0.5)';
  ctx.fillRect(-14, -13, 1.4, 26);
  ctx.fillRect(22, -13, 1.4, 26);
  if (v === 1) ctx.fillRect(40, -13, 1.4, 26);
  ctx.restore();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(452, 434, 6, 0, Math.PI * 2);
  ctx.fill();
}

/** The storm lamp at the desk's right, its glass bright. */
function lantern(ctx, v) {
  contact(ctx, 560, 520, 26, 6, 0.4);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(560, 452, 13, Math.PI, 0);
  ctx.stroke();
  box(ctx, 546, 456, 28, 8, 2, PALETTE.brassDark);
  const glass = vgrad(ctx, 546, 464, 0, 512, ['rgba(255, 214, 140, 0.92)', 'rgba(255, 150, 80, 0.75)']);
  ctx.fillStyle = glass;
  ctx.fillRect(548, 464, 24, 48);
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath();
  ctx.ellipse(560, 488, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // the glass is frosted along its left edge on the right frame only
  if (v === 1) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillRect(548, 464, 9, 48);
  }
  box(ctx, 545, 464, 3, 48, 1, PALETTE.brassDark);
  box(ctx, 572, 464, 3, 48, 1, PALETTE.brassDark);
  box(ctx, 543, 510, 34, 8, 2, PALETTE.brassDark);
  ctx.fillStyle = glow(ctx, 560, 488, 70, 'rgba(255, 196, 107, 0.28)', 'rgba(255, 196, 107, 0)');
  ctx.beginPath();
  ctx.arc(560, 488, 70, 0, Math.PI * 2);
  ctx.fill();
}

/** Paint the whole scene for frame variant `v` (0 = original, 1 = shifted). */
export function draw(ctx, v) {
  const rng = createRandom(5150);
  room(ctx);
  sea(ctx, v);
  gulls(ctx, v);
  rope(ctx, v);
  chart(ctx, v);
  telescope(ctx, v);
  lantern(ctx, v);
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let index = 0; index < 24; index += 1) {
    ctx.fillStyle = 'rgba(190, 220, 235, 0.25)';
    ctx.beginPath();
    ctx.arc(380 + rng() * 200, 300 + rng() * 200, 0.7 + rng() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const scene = {
  id: 'harbour-window',
  name: 'Harbour Window Before Dawn',
  subtitle: 'the last boat in',
  differences,
  draw,
};
