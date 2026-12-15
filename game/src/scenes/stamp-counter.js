// Scene 2 — "Stamp Counter at Closing". The public counter of the night post: the brass scale,
// the trays of stamps, the ink pad, the rubber stamp, a fern in a pot and the shutter going down
// outside. Eight shifts on the right-hand frame.
import { PALETTE } from '../config.js';
import { backdrop, box, contact, glow, hatch, litBox, rr, sheet, vgrad, writing } from '../props.js';
import { createRandom } from '../random.js';

/** Where the eight differences sit, in picture pixels. */
export const differences = [
  { id: 'shutter-slats', label: 'the shutter outside', x: 486, y: 210, r: 60 },
  { id: 'stamp-queen', label: 'the stamp on the wall', x: 264, y: 168, r: 46 },
  { id: 'fern-leaf', label: 'a frond of the fern', x: 84, y: 360, r: 46 },
  { id: 'scale-weight', label: 'the brass weight', x: 124, y: 392, r: 34 },
  { id: 'scale-needle', label: 'the scale needle', x: 180, y: 354, r: 30 },
  { id: 'ink-pad', label: 'the ink pad lid', x: 340, y: 438, r: 46 },
  { id: 'pen-nib', label: 'the pen nib', x: 456, y: 438, r: 30 },
  { id: 'tray-letters', label: 'the letter tray', x: 548, y: 424, r: 48 },
  { id: 'frame-plaque', label: 'the plaque under the frame', x: 270, y: 228, r: 34 },
];

/** The counter, the back wall and the floor. */
function room(ctx) {
  backdrop(ctx, 300, 200);
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, 470, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.24)']);
  ctx.fillRect(0, 260, 610, 210);
  // wainscot panelling along the back wall
  for (let index = 0; index < 5; index += 1) {
    const x = 18 + index * 118;
    box(ctx, x, 250, 104, 200, 3, '#2b3c48');
    box(ctx, x + 5, 255, 94, 190, 2, '#334654');
  }
  // counter top in front
  ctx.fillStyle = vgrad(ctx, 0, 468, 0, 610, [PALETTE.woodLight, '#6c4326']);
  ctx.fillRect(0, 468, 610, 142);
  hatch(ctx, 0, 470, 610, 140, 34, 'rgba(84, 50, 24, 0.5)', 0.7, true);
  box(ctx, 0, 462, 610, 14, 2, PALETTE.woodLight);
  box(ctx, 0, 474, 610, 6, 2, PALETTE.woodDark);
}

/** The window onto the street, with the lamp and the closing shutter outside it. */
function window_(ctx, v) {
  box(ctx, 386, 96, 190, 168, 4, PALETTE.woodDark);
  ctx.fillStyle = vgrad(ctx, 392, 102, 0, 258, ['#132435', '#0d1826']);
  ctx.fillRect(392, 102, 178, 156);
  // rooftops across the street
  ctx.fillStyle = '#1d3145';
  ctx.beginPath();
  ctx.moveTo(392, 232);
  ctx.lineTo(430, 208);
  ctx.lineTo(470, 226);
  ctx.lineTo(512, 196);
  ctx.lineTo(570, 232);
  ctx.lineTo(570, 258);
  ctx.lineTo(392, 258);
  ctx.closePath();
  ctx.fill();
  // lit windows in the roofs
  for (let index = 0; index < 5; index += 1) {
    ctx.fillStyle = 'rgba(255, 196, 107, 0.6)';
    ctx.fillRect(408 + index * 32, 236 + (index % 2) * 8, 5, 6);
  }
  // the street lamp, its post and pool of light
  ctx.fillStyle = '#2a3a48';
  ctx.fillRect(548, 168, 4, 90);
  ctx.fillStyle = glow(ctx, 550, 164, 34, 'rgba(255, 214, 140, 0.75)', 'rgba(255, 214, 140, 0)');
  ctx.beginPath();
  ctx.arc(550, 164, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe3a6';
  ctx.beginPath();
  ctx.arc(550, 164, 5, 0, Math.PI * 2);
  ctx.fill();
  // the shutter: slats down to the sill on the left, only part way on the right
  const bottom = v === 0 ? 258 : 196;
  ctx.save();
  ctx.beginPath();
  ctx.rect(392, 102, 178, 156);
  ctx.clip();
  ctx.fillStyle = '#5d7285';
  ctx.fillRect(392, 102, 178, bottom - 102);
  ctx.strokeStyle = 'rgba(24, 34, 44, 0.55)';
  ctx.lineWidth = 2;
  for (let y = 104; y < bottom; y += 9) {
    ctx.beginPath();
    ctx.moveTo(392, y + 0.5);
    ctx.lineTo(570, y + 0.5);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(392, 102, 178, 4);
  ctx.restore();
  // muntins and a sill
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(481, 102);
  ctx.lineTo(481, 258);
  ctx.moveTo(392, 178);
  ctx.lineTo(570, 178);
  ctx.stroke();
  box(ctx, 380, 258, 202, 10, 2, PALETTE.woodDark);
}

/** The framed stamp on the wall: a wide cream mount, a deep blue stamp with an engraved head. */
function framedStamp(ctx, v) {
  box(ctx, 214, 116, 108, 104, 3, '#3b2a19');
  box(ctx, 219, 121, 98, 94, 2, PALETTE.paper);
  // perforated edge: a dotted line of punched holes around the stamp
  ctx.fillStyle = v === 0 ? '#1f4f78' : '#7a3f6b';
  ctx.fillRect(238, 138, 60, 60);
  ctx.save();
  ctx.fillStyle = PALETTE.paper;
  for (let index = 0; index < 8; index += 1) {
    ctx.beginPath();
    ctx.arc(240 + index * 8.4, 138, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(240 + index * 8.4, 198, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(238, 140 + index * 8.4, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(298, 140 + index * 8.4, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // engraved head: a plain silhouette in the stamp's own light ink
  ctx.fillStyle = 'rgba(244, 230, 200, 0.85)';
  ctx.beginPath();
  ctx.ellipse(268, 160, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(252, 190);
  ctx.quadraticCurveTo(268, 170, 284, 190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 230, 200, 0.6)';
  ctx.font = '6px serif';
  ctx.textAlign = 'center';
  ctx.fillText('POSTAGE', 268, 194);
  // a brass plaque is screwed under the frame on the shifted plate only
  if (v === 1) {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(244, 224, 48, 13);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(245, 225, 46, 11);
    ctx.fillStyle = 'rgba(50, 36, 18, 0.75)';
    ctx.font = '5px serif';
    ctx.fillText('1907', 268, 233);
  }
}

/** The fern in its pot on the counter's left end. */
function fern(ctx, v) {
  contact(ctx, 74, 470, 34, 8, 0.42);
  ctx.fillStyle = vgrad(ctx, 44, 400, 0, 470, ['#b9663f', '#8d4526']);
  ctx.beginPath();
  ctx.moveTo(44, 404);
  ctx.lineTo(104, 404);
  ctx.lineTo(95, 468);
  ctx.lineTo(53, 468);
  ctx.closePath();
  ctx.fill();
  box(ctx, 40, 398, 68, 12, 3, '#c87a4e');
  // fronds: one on the right frame is missing, leaving a bare stem
  const fronds = [
    { a: -2.5, len: 86, gone: false },
    { a: -1.95, len: 74, gone: false },
    { a: -1.4, len: 82, gone: true },
    { a: -0.75, len: 70, gone: false },
    { a: -0.25, len: 60, gone: false },
  ];  for (let index = 0; index < fronds.length; index += 1) {
    const frond = fronds[index];
    const gone = v === 1 && frond.gone;
    const bx = 74;
    const by = 400;
    ctx.strokeStyle = gone ? '#4d6b3d' : '#6f9550';
    ctx.lineWidth = gone ? 2 : 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    const tipX = bx + Math.cos(frond.a) * frond.len;
    const tipY = by + Math.sin(frond.a) * frond.len;
    ctx.quadraticCurveTo(bx + Math.cos(frond.a) * frond.len * 0.5, by + Math.sin(frond.a) * frond.len * 0.4, tipX, tipY);
    ctx.stroke();
    if (gone) continue;
    for (let k = 1; k < 6; k += 1) {
      const t = k / 6;
      const px = bx + (tipX - bx) * t;
      const py = by + (tipY - by) * t;
      ctx.strokeStyle = '#7ba85b';
      ctx.lineWidth = 1.8;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(frond.a + side * 1.05) * 11, py + Math.sin(frond.a + side * 1.05) * 11);
        ctx.stroke();
      }
    }
  }
}

/** The brass balance: a base, an upright, a beam, two pans and a weight. */
function scale(ctx, v) {
  contact(ctx, 176, 470, 56, 9, 0.42);
  box(ctx, 116, 452, 120, 16, 3, PALETTE.brassDark);
  box(ctx, 122, 446, 108, 8, 2, PALETTE.brass);
  box(ctx, 170, 372, 12, 78, 2, PALETTE.brass);
  // beam and pans
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 368);
  ctx.lineTo(234, 368);
  ctx.stroke();
  for (const [px, py] of [[124, 368], [230, 368]]) {
    ctx.strokeStyle = 'rgba(227, 173, 70, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + 18);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.ellipse(px, py + 20, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(px, py + 18, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // the weight: a squat bell on the left pan, a taller one in its place on the shifted plate
  if (v === 0) {
    ctx.fillStyle = '#e8c778';
    ctx.beginPath();
    ctx.moveTo(114, 386);
    ctx.lineTo(134, 386);
    ctx.lineTo(138, 400);
    ctx.lineTo(110, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(90, 60, 20, 0.5)';
    ctx.fillRect(114, 386, 20, 2);
  } else {
    ctx.fillStyle = '#f2d494';
    ctx.beginPath();
    ctx.moveTo(118, 358);
    ctx.lineTo(132, 358);
    ctx.lineTo(138, 400);
    ctx.lineTo(112, 400);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(90, 60, 20, 0.55)';
    ctx.fillRect(118, 358, 14, 2.5);
    ctx.fillRect(112, 396, 26, 3);
    ctx.fillStyle = 'rgba(255, 252, 232, 0.35)';
    ctx.fillRect(119, 362, 4, 32);
  }
  // the needle over a printed dial, pointing level on the left and tilted on the right
  const tilt = v === 0 ? 0 : 0.42;
  ctx.save();
  ctx.translate(176, 368);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -24);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PALETTE.seal;
  ctx.beginPath();
  ctx.arc(176, 368, 3.4, 0, Math.PI * 2);
  ctx.fill();
}

/** The stamp trays: two open boxes of stamps, one lid on. */
function stampTray(ctx) {
  contact(ctx, 300, 470, 66, 8, 0.34);
  box(ctx, 244, 436, 76, 32, 3, '#3f5766');
  for (let index = 0; index < 4; index += 1) {
    ctx.fillStyle = index % 2 === 0 ? '#8fb7c9' : '#a9c8d6';
    ctx.fillRect(250 + index * 18, 430, 15, 26);
    ctx.fillStyle = 'rgba(30, 60, 78, 0.35)';
    ctx.fillRect(250 + index * 18, 430, 15, 6);
  }
  box(ctx, 326, 440, 60, 28, 3, '#3f5766');
  ctx.fillStyle = '#c6dadf';
  ctx.fillRect(332, 436, 46, 20);
  ctx.fillStyle = 'rgba(30, 60, 78, 0.3)';
  ctx.fillRect(332, 436, 46, 5);
}

/** The ink pad: a squat tin with a felt face; the lid flipped open on the left only. */
function inkPad(ctx, v) {
  contact(ctx, 330, 470, 34, 6, 0.36);
  box(ctx, 296, 448, 68, 20, 3, '#3a2b22');
  ctx.fillStyle = '#20242c';
  rr(ctx, 300, 452, 60, 12, 2);
  ctx.fill();
  if (v === 0) {
    box(ctx, 288, 430, 66, 14, 3, '#6d7d8a');
    box(ctx, 288, 430, 66, 5, 2, '#92a3ae');
  } else {
    box(ctx, 340, 424, 56, 12, 3, '#6d7d8a');
    box(ctx, 340, 424, 56, 4, 2, '#92a3ae');
  }
}

/** The rubber stamp standing by the pad, and the pen lying across the ledger. */
function tools(ctx, v) {
  // rubber stamp: handle and base
  ctx.fillStyle = PALETTE.woodLight;
  rr(ctx, 400, 424, 34, 16, 4);
  ctx.fill();
  box(ctx, 392, 440, 50, 14, 2, '#2c3a44');
  box(ctx, 396, 452, 42, 6, 2, '#151c24');
  // pen: a nib and a barrel, the nib short on the right frame
  ctx.strokeStyle = '#1b2430';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(462, 436);
  ctx.lineTo(520, 452);
  ctx.stroke();
  // the nib: a long gold point on the left plate, a stub on the right
  ctx.fillStyle = '#d9b062';
  if (v === 0) {
    ctx.beginPath();
    ctx.moveTo(462, 436);
    ctx.lineTo(436, 428);
    ctx.lineTo(448, 444);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 60, 20, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(452, 432);
    ctx.lineTo(462, 436);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(462, 436);
    ctx.lineTo(451, 434);
    ctx.lineTo(456, 442);
    ctx.closePath();
    ctx.fill();
  }
  sheet(ctx, 496, 462, 62, 26, 0.02, PALETTE.paper);
  writing(ctx, 504, 470, 44, 2, '#6a5a44', 0.6);
}

/** The wooden tray of sorted letters waiting to go through the shutter. */
function letterTray(ctx, v) {
  contact(ctx, 544, 470, 56, 9, 0.4);
  box(ctx, 492, 428, 108, 42, 3, PALETTE.woodDark);
  box(ctx, 496, 432, 100, 34, 2, '#8a5a33');
  const count = v === 0 ? 5 : 3;
  for (let index = 0; index < count; index += 1) {
    ctx.fillStyle = index % 2 === 0 ? PALETTE.paper : '#efe2c4';
    ctx.fillRect(504 + index * 3, 400 + index * 5, 76, 34);
    ctx.strokeStyle = 'rgba(150, 128, 96, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(504.5 + index * 3, 400.5 + index * 5, 75, 33);
    writing(ctx, 512 + index * 3, 412 + index * 5, 34, 2, '#6a5a44', 0.45);
  }
  ctx.strokeStyle = '#8a6b46';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(490, 428);
  ctx.lineTo(490, 470);
  ctx.moveTo(492, 468);
  ctx.lineTo(600, 468);
  ctx.stroke();
}

/** Paint the whole scene for frame variant `v` (0 = original, 1 = shifted). */
export function draw(ctx, v) {
  const rng = createRandom(778211);
  room(ctx);
  window_(ctx, v);
  framedStamp(ctx, v);
  letterTray(ctx, v);
  fern(ctx, v);
  scale(ctx, v);
  stampTray(ctx);
  inkPad(ctx, v);
  tools(ctx, v);
  ctx.save();
  ctx.globalAlpha = 0.4;
  for (let index = 0; index < 26; index += 1) {
    ctx.fillStyle = 'rgba(255, 214, 150, 0.3)';
    ctx.beginPath();
    ctx.arc(120 + rng() * 380, 120 + rng() * 300, 0.7 + rng() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const scene = {
  id: 'stamp-counter',
  name: 'Stamp Counter at Closing',
  subtitle: 'the shutter comes down',
  differences,
  draw,
};
