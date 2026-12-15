// Scene 1 — "Sorting Room at Midnight". The back room of a night post: a wall of pigeonholes,
// a lamp over the sorting table, parcels, an open ledger and the office cat asleep on the stack.
// The picture is drawn twice from this one function: `v` is 0 for the left frame (the original)
// and 1 for the right frame, where each of the six shifts below has been made.
import { PALETTE } from '../config.js';
import { backdrop, box, contact, glow, hatch, lightCone, litBox, rr, sheet, vgrad, writing } from '../props.js';
import { createRandom } from '../random.js';

/** Where the six differences sit in the picture, in picture pixels: a hint points here. */
export const differences = [
  { id: 'clock-hands', label: 'the clock hands', x: 486, y: 88, r: 34 },
  { id: 'slot-letter', label: 'a letter in the pigeonholes', x: 222, y: 180, r: 46 },
  { id: 'parcel-label', label: 'the parcel label', x: 96, y: 396, r: 36 },
  { id: 'cat-tail', label: "the cat's tail", x: 180, y: 338, r: 40 },
  { id: 'mug-handle', label: 'the mug handle', x: 254, y: 444, r: 32 },
  { id: 'broom-tie', label: 'the broom tie', x: 594, y: 552, r: 30 },
];

/** The floorboards, the wall and the skirting: the room before anything stands in it. */
function room(ctx) {
  backdrop(ctx, 170, 150);
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, 540, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.28)']);
  ctx.fillRect(0, 300, 610, 240);
  // floor
  ctx.fillStyle = vgrad(ctx, 0, 528, 0, 82, ['#6b4326', '#4a2d18']);
  ctx.fillRect(0, 528, 610, 82);
  for (let y = 536; y < 610; y += 13) {
    ctx.strokeStyle = 'rgba(24, 14, 8, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(610, y + 0.5);
    ctx.stroke();
  }
  box(ctx, 0, 522, 610, 10, 0, '#3d2513');
}

/** The pigeonhole shelf: four columns of three slots, letters in most of them. */
function pigeonholes(ctx, v) {
  const x = 30;
  const y = 142;
  const w = 300;
  const h = 192;
  box(ctx, x - 8, y - 8, w + 16, h + 16, 4, PALETTE.woodDark);
  box(ctx, x - 3, y - 3, w + 6, h + 6, 2, PALETTE.wood);
  const cols = 4;
  const rows = 3;
  const cw = w / cols;
  const rh = h / rows;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = x + col * cw;
      const sy = y + row * rh;
      const inner = vgrad(ctx, 0, sy, 0, sy + rh, ['#1a1209', '#0e0a05']);
      ctx.fillStyle = inner;
      ctx.fillRect(sx + 3, sy + 3, cw - 6, rh - 6);
      // a couple of letters standing in the slot, edges showing
      if ((row + col) % 3 !== 1) {
        for (let k = 0; k < 2; k += 1) {
          ctx.fillStyle = k === 0 ? PALETTE.paper : PALETTE.paperShade;
          ctx.fillRect(sx + 10 + k * 5, sy + rh - 40, cw - 24, 32);
          ctx.strokeStyle = 'rgba(120, 100, 70, 0.6)';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx + 10.5 + k * 5, sy + rh - 39.5, cw - 25, 31);
        }
      }
    }
  }
  // the one slot that loses its letter on the right frame
  const lx = x + cw * 2 + 12;
  const ly = y + rh - 42;
  if (v === 0) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(lx, ly, cw - 26, 34);
    ctx.strokeStyle = 'rgba(120, 100, 70, 0.75)';
    ctx.strokeRect(lx + 0.5, ly + 0.5, cw - 27, 33);
    writing(ctx, lx + 7, ly + 12, cw - 40, 2, '#6a5a44', 0.7);
  } else {
    ctx.fillStyle = '#0e0a05';
    ctx.fillRect(lx, ly, cw - 26, 34);
  }
}

/** The wall clock: a brass rim, a cream dial and two hands. */
function clock(ctx, v) {
  const cx = 470;
  const cy = 104;
  const r = 45;
  ctx.fillStyle = glow(ctx, cx, cy, 90, 'rgba(255, 196, 107, 0.16)', 'rgba(255, 196, 107, 0)');
  ctx.fillRect(cx - 90, cy - 90, 180, 180);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 44, 24, 0.55)';
  ctx.lineWidth = 1.4;
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * (r - 12), cy + Math.sin(angle) * (r - 12));
    ctx.lineTo(cx + Math.cos(angle) * (r - 7), cy + Math.sin(angle) * (r - 7));
    ctx.stroke();
  }
  // short hour hand at eleven, long minute hand: 11:05 on the left, 11:20 on the right.
  const minuteAngle = v === 0 ? -Math.PI / 2 : -Math.PI / 2 + (15 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#2a2118';
  ctx.lineCap = 'round';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(-Math.PI / 2 - Math.PI / 6) * 20, cy + Math.sin(-Math.PI / 2 - Math.PI / 6) * 20);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 31, cy + Math.sin(minuteAngle) * 31);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.seal;
  ctx.fill();
}

/** The lamp over the table: a cord, a tin shade and the cone of light under it. */
function lamp(ctx) {
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(560, 0);
  ctx.lineTo(560, 52);
  ctx.stroke();
  lightCone(ctx, 560, 70, 470, 210, 'rgba(255, 196, 107, 0.85)', 0.2);
  ctx.beginPath();
  ctx.moveTo(524, 74);
  ctx.lineTo(596, 74);
  ctx.lineTo(578, 52);
  ctx.lineTo(542, 52);
  ctx.closePath();
  ctx.fillStyle = PALETTE.tealDeep;
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 236, 190, 0.9)';
  ctx.beginPath();
  ctx.ellipse(560, 75, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = glow(ctx, 560, 86, 60, 'rgba(255, 214, 140, 0.55)', 'rgba(255, 214, 140, 0)');
  ctx.beginPath();
  ctx.arc(560, 86, 60, 0, Math.PI * 2);
  ctx.fill();
}

/** The table: a thick top on two legs, with a rail across the front. */
function table(ctx) {
  box(ctx, 14, 466, 582, 26, 3, PALETTE.woodLight);
  box(ctx, 14, 486, 582, 8, 2, PALETTE.woodDark);
  box(ctx, 44, 492, 18, 96, 2, PALETTE.woodDark);
  box(ctx, 548, 492, 18, 96, 2, PALETTE.woodDark);
  hatch(ctx, 14, 468, 582, 18, 26, 'rgba(90, 52, 24, 0.45)', 0.6, true);
}

/** The parcel stack, with a label and a length of twine: the cat sleeps on the top one. */
function parcels(ctx, v) {
  contact(ctx, 118, 468, 92, 12, 0.4);
  litBox(ctx, 44, 414, 148, 52, 3, '#b98a58', 'rgba(255, 240, 210, 0.28)');
  litBox(ctx, 58, 372, 118, 44, 3, '#c99b67', 'rgba(255, 240, 210, 0.3)');
  // twine on the lower parcel
  ctx.strokeStyle = 'rgba(120, 84, 44, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(118, 414);
  ctx.lineTo(118, 466);
  ctx.moveTo(44, 440);
  ctx.lineTo(192, 440);
  ctx.stroke();
  // the label on the top parcel: teal on the left, cream on the right
  ctx.save();
  ctx.translate(70, 390);
  ctx.rotate(-0.05);
  ctx.fillStyle = v === 0 ? PALETTE.teal : PALETTE.cream;
  rr(ctx, 0, 0, 44, 24, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 30, 18, 0.4)';
  ctx.lineWidth = 1;
  rr(ctx, 0.5, 0.5, 43, 23, 2);
  ctx.stroke();
  writing(ctx, 6, 7, 32, 2, v === 0 ? 'rgba(240, 235, 220, 0.75)' : '#6a5a44', 0.8);
  ctx.restore();
}

/** The office cat, asleep: a curled body, a head tucked down and a tail. */
function cat(ctx, v) {
  const cx = 118;
  const cy = 352;
  // a warm ginger coat, so the cat reads against the dark pigeonholes behind it
  ctx.fillStyle = '#a8663a';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 46, 22, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c47c47';
  ctx.beginPath();
  ctx.ellipse(cx - 4, cy - 6, 42, 16, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // tabby stripes along the back
  ctx.strokeStyle = 'rgba(90, 46, 22, 0.5)';
  ctx.lineWidth = 2.2;
  for (let index = 0; index < 5; index += 1) {
    const sx = cx - 22 + index * 13;
    ctx.beginPath();
    ctx.moveTo(sx, cy - 18);
    ctx.quadraticCurveTo(sx + 3, cy - 10, sx - 1, cy - 2);
    ctx.stroke();
  }
  // tail: curled across the parcel on the left, hanging off the edge on the right
  ctx.strokeStyle = '#a8663a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (v === 0) {
    ctx.moveTo(cx + 42, cy + 4);
    ctx.quadraticCurveTo(cx + 66, cy + 4, cx + 62, cy - 14);
  } else {
    ctx.moveTo(cx + 42, cy + 6);
    ctx.quadraticCurveTo(cx + 70, cy + 16, cx + 74, cy + 36);
  }
  ctx.stroke();
  // a pale tip on the tail, so the curl reads at a glance
  ctx.strokeStyle = '#e8c49a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (v === 0) {
    ctx.moveTo(cx + 60, cy - 2);
    ctx.lineTo(cx + 62, cy - 14);
  } else {
    ctx.moveTo(cx + 68, cy + 24);
    ctx.lineTo(cx + 74, cy + 36);
  }
  ctx.stroke();
  // head
  ctx.fillStyle = '#b97243';
  ctx.beginPath();
  ctx.ellipse(cx - 40, cy - 2, 17, 14, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8663a';
  ctx.beginPath();
  ctx.moveTo(cx - 52, cy - 12);
  ctx.lineTo(cx - 46, cy - 24);
  ctx.lineTo(cx - 38, cy - 14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 38, cy - 15);
  ctx.lineTo(cx - 32, cy - 25);
  ctx.lineTo(cx - 27, cy - 12);
  ctx.closePath();
  ctx.fill();
  // closed eyes and whiskers
  ctx.strokeStyle = 'rgba(40, 22, 12, 0.9)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 45, cy - 4);
  ctx.quadraticCurveTo(cx - 41, cy - 1, cx - 37, cy - 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 244, 224, 0.7)';
  ctx.lineWidth = 0.9;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 4 + index * 2);
    ctx.lineTo(cx - 16, cy - 8 + index * 4);
    ctx.stroke();
  }
}

/** A lantern with a handle, a glass body and a small flame. */
function lantern(ctx) {
  contact(ctx, 208, 468, 24, 6, 0.42);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(208, 424, 12, Math.PI, 0);
  ctx.stroke();
  box(ctx, 196, 428, 24, 8, 2, PALETTE.brassDark);
  ctx.fillStyle = vgrad(ctx, 196, 436, 0, 468, ['rgba(255, 196, 107, 0.85)', 'rgba(255, 138, 76, 0.65)']);
  ctx.fillRect(196, 436, 24, 30);
  ctx.fillStyle = '#ffd27d';
  ctx.beginPath();
  ctx.ellipse(208, 454, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  box(ctx, 194, 436, 3, 30, 1, PALETTE.brassDark);
  box(ctx, 219, 436, 3, 30, 1, PALETTE.brassDark);
  box(ctx, 194, 464, 28, 6, 2, PALETTE.brassDark);
  ctx.fillStyle = glow(ctx, 208, 452, 58, 'rgba(255, 200, 120, 0.30)', 'rgba(255, 200, 120, 0)');
  ctx.beginPath();
  ctx.arc(208, 452, 58, 0, Math.PI * 2);
  ctx.fill();
}

/** The mug: body, band, steam and a handle on one side. */
function mug(ctx, v) {
  contact(ctx, 254, 468, 20, 5, 0.4);
  const handleLeft = v === 1;
  ctx.strokeStyle = '#c9d3cf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (handleLeft) ctx.arc(238, 446, 8, Math.PI * 0.55, Math.PI * 1.6);
  else ctx.arc(268, 446, 8, -Math.PI * 0.6, Math.PI * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#dde5e2';
  rr(ctx, 238, 432, 28, 34, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.seal;
  ctx.fillRect(238, 440, 28, 6);
  ctx.fillStyle = '#f4faf7';
  ctx.beginPath();
  ctx.ellipse(252, 432, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 246, 244, 0.4)';
  ctx.lineWidth = 1.6;
  for (let index = 0; index < 2; index += 1) {
    ctx.beginPath();
    ctx.moveTo(246 + index * 8, 426);
    ctx.quadraticCurveTo(240 + index * 8, 416, 248 + index * 8, 406);
    ctx.stroke();
  }
}

/** The open ledger with a pen across it. */
function ledger(ctx) {
  contact(ctx, 404, 468, 62, 8, 0.4);
  ctx.save();
  ctx.translate(352, 436);
  ctx.fillStyle = '#f6ead0';
  rr(ctx, 0, 0, 108, 32, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 118, 84, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(54, 2);
  ctx.lineTo(54, 30);
  ctx.stroke();
  writing(ctx, 6, 10, 40, 3, '#5c5240', 0.55);
  writing(ctx, 60, 10, 40, 3, '#5c5240', 0.55);
  ctx.restore();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(360, 420);
  ctx.lineTo(392, 436);
  ctx.stroke();
}

/** A bundle of letters tied with string, standing on the table. */
function bundle(ctx) {
  contact(ctx, 516, 468, 40, 7, 0.4);
  for (let index = 0; index < 5; index += 1) {
    ctx.fillStyle = index % 2 === 0 ? PALETTE.paper : '#efe2c4';
    ctx.fillRect(482 + index * 2, 430 + index * 2, 60, 38);
  }
  ctx.strokeStyle = '#8a6b46';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(512, 430);
  ctx.lineTo(512, 468);
  ctx.moveTo(482, 448);
  ctx.lineTo(544, 448);
  ctx.stroke();
  ctx.fillStyle = PALETTE.seal;
  ctx.beginPath();
  ctx.arc(512, 448, 4.6, 0, Math.PI * 2);
  ctx.fill();
}

/** The night-post poster: a moon over a row of rooftops, pinned to the wall. */
function poster(ctx) {
  box(ctx, 352, 196, 84, 126, 2, PALETTE.woodDark);
  ctx.fillStyle = vgrad(ctx, 356, 200, 0, 318, ['#16283a', '#0e1926']);
  ctx.fillRect(356, 200, 76, 118);
  ctx.fillStyle = '#f2dfae';
  ctx.beginPath();
  ctx.arc(392, 224, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#16283a';
  ctx.beginPath();
  ctx.arc(397, 220, 9, 0, Math.PI * 2);
  ctx.fill();
  for (let index = 0; index < 4; index += 1) {
    const bx = 360 + index * 19;
    const bh = 26 + ((index * 13) % 22);
    ctx.fillStyle = index % 2 === 0 ? '#22384c' : '#1a2c3e';
    ctx.fillRect(bx, 318 - bh, 15, bh);
    ctx.fillStyle = 'rgba(255, 196, 107, 0.55)';
    ctx.fillRect(bx + 4, 318 - bh + 8, 4, 4);
  }
  ctx.fillStyle = 'rgba(244, 230, 200, 0.6)';
  ctx.font = '7px serif';
  ctx.textAlign = 'center';
  ctx.fillText('NIGHT POST', 394, 210);
}

/** The broom leaning in the corner, tied with a red band on the left frame only. */
function broom(ctx, v) {
  contact(ctx, 596, 600, 26, 6, 0.4);
  ctx.save();
  ctx.translate(590, 600);
  ctx.rotate(0.06);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -230);
  ctx.lineTo(0, -60);
  ctx.stroke();
  ctx.fillStyle = '#c9a463';
  ctx.beginPath();
  ctx.moveTo(-13, -60);
  ctx.lineTo(13, -60);
  ctx.lineTo(19, 0);
  ctx.lineTo(-19, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 90, 40, 0.7)';
  ctx.lineWidth = 1;
  for (let index = -3; index <= 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(index * 4.6, -56);
    ctx.lineTo(index * 5.4, -2);
    ctx.stroke();
  }
  if (v === 0) {
    ctx.fillStyle = PALETTE.seal;
    ctx.fillRect(-17, -56, 34, 11);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(-17, -56, 34, 4);
    ctx.strokeStyle = 'rgba(60, 16, 8, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-17, -45);
    ctx.lineTo(17, -45);
    ctx.stroke();
  }
  ctx.restore();
}

/** The mail sack on the floor and a letter that fell out of it. */
function mailSack(ctx) {
  contact(ctx, 430, 600, 62, 12, 0.45);
  ctx.fillStyle = vgrad(ctx, 386, 520, 0, 600, ['#b7a98b', '#8d7f63']);
  ctx.beginPath();
  ctx.moveTo(392, 596);
  ctx.quadraticCurveTo(372, 540, 404, 522);
  ctx.quadraticCurveTo(430, 512, 458, 524);
  ctx.quadraticCurveTo(490, 542, 470, 596);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70, 58, 40, 0.6)';
  ctx.lineWidth = 1.4;
  for (let index = 0; index < 5; index += 1) {
    ctx.beginPath();
    ctx.moveTo(398 + index * 15, 528);
    ctx.lineTo(394 + index * 15, 594);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b5b42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(418, 518);
  ctx.lineTo(446, 516);
  ctx.stroke();
  sheet(ctx, 214, 566, 42, 28, -0.12, PALETTE.paper);
  writing(ctx, 222, 578, 26, 2, '#6a5a44', 0.6);
}

/** Paint the whole scene for frame variant `v` (0 = original, 1 = shifted). */
export function draw(ctx, v) {
  const rng = createRandom(20261215);
  room(ctx);
  lamp(ctx);
  poster(ctx);
  pigeonholes(ctx, v);
  clock(ctx, v);
  broom(ctx, v);
  mailSack(ctx);
  table(ctx);
  parcels(ctx, v);
  cat(ctx, v);
  lantern(ctx);
  mug(ctx, v);
  ledger(ctx);
  bundle(ctx);
  ctx.save();
  // lamp dust: the last thing over the picture, so both frames share it exactly
  ctx.globalAlpha = 0.5;
  for (let index = 0; index < 40; index += 1) {
    const dx = 380 + rng() * 220;
    const dy = 90 + rng() * 340;
    ctx.fillStyle = 'rgba(255, 216, 150, 0.35)';
    ctx.beginPath();
    ctx.arc(dx, dy, 0.8 + rng() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const scene = {
  id: 'sorting-room',
  name: 'Sorting Room at Midnight',
  subtitle: 'the night shift begins',
  differences,
  draw,
};
