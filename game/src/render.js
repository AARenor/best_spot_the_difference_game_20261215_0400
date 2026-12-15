import { printPlate } from './board.js';
import {
  BOARD_HEIGHT, BOARD_WIDTH, BURST_SECONDS, CHIP_SECONDS, CLEAR_POINTS, CLOCK_FONT,
  CLOCK_SECONDS, COVER_ACTION, FOOTER_Y, HINT_RADIUS, HINTS_PER_ROOM, INK, MARK_RADIUS,
  MASTHEAD_HEIGHT, PLATE_RIM, PLATE_SIZE, PLATE_X, PLATE_Y, PRINT, UI_FONT,
} from './config.js';
import { caps, disc, label, numeral, poly, rect, ring, strokeLine } from './paint.js';

const GAME_NAME = "Baker's Dozen";
const plates = new WeakMap();
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function plateImages(room) {
  let images = plates.get(room);
  if (!images) {
    images = [0, 1].map(edition => {
      const image = document.createElement('canvas');
      image.width = image.height = PLATE_SIZE;
      printPlate(image.getContext('2d'), room.palette, room, edition);
      return image;
    });
    plates.set(room, images);
  }
  return images;
}

function rule(ctx, x, y, w, color = PRINT.rule, height = 2) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, height);
}

function diamond(ctx, x, y, r, fill = PRINT.gold) {
  poly(ctx, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]], fill);
}

function clockText(clock) {
  const seconds = Math.ceil(clock);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function masthead(ctx, run) {
  ctx.fillStyle = PRINT.paper;
  ctx.fillRect(0, 0, BOARD_WIDTH, PLATE_Y);
  rule(ctx, 0, MASTHEAD_HEIGHT - 2, BOARD_WIDTH, INK, 2);
  rule(ctx, 318, 12, 2, PRINT.rule, 54);
  caps(ctx, 'The Morning Edition', 23, 18, 15, 2.2, PRINT.rust, 'left');
  label(ctx, GAME_NAME, 153, 48, 39);

  const room = run.room();
  caps(ctx, `Room 0${run.index + 1}  /  ${room.hour}`, 338, 23, 15, 1.4, PRINT.rust, 'left');
  caps(ctx, room.name, 338, 51, 17, 1.8, INK, 'left');

  rect(ctx, 561, 6, 200, 66, PRINT.gold, 6);
  numeral(ctx, run.remaining(), 610, 39, 64);
  caps(ctx, 'Still', 669, 26, 17, 2.1, INK, 'left');
  caps(ctx, 'Hidden', 669, 50, 17, 2.1, INK, 'left');

  const urgent = run.clock <= 30;
  numeral(ctx, clockText(run.clock), 875, 33, 44, urgent ? PRINT.red : INK, CLOCK_FONT);
  rect(ctx, 790, 60, 170, 7, PRINT.slip, 3.5);
  rule(ctx, 792, 61, 166 * Math.min(1, run.clock / CLOCK_SECONDS), urgent ? PRINT.red : PRINT.green, 5);
  rule(ctx, 983, 12, 2, PRINT.rule, 54);
  caps(ctx, 'Hints', 1045, 23, 15, 2.2);
  for (let i = 0; i < HINTS_PER_ROOM; i++) disc(ctx, 1020 + i * 25, 52, 7, i < run.hints ? PRINT.gold : PRINT.slip);
  rule(ctx, 1106, 12, 2, PRINT.rule, 54);
  caps(ctx, 'Streak', 1191, 23, 15, 2.2);
  numeral(ctx, `×${run.streak}`, 1191, 51, 25, run.streak > 1 ? PRINT.rust : INK, CLOCK_FONT);
}

function caption(ctx, panel, text) {
  const x = PLATE_X[panel];
  rule(ctx, x + 24, 91, 147, PRINT.rule);
  rule(ctx, x + PLATE_SIZE - 171, 91, 147, PRINT.rule);
  diamond(ctx, x + 16, 92, 3, PRINT.rust);
  diamond(ctx, x + PLATE_SIZE - 16, 92, 3, PRINT.rust);
  caps(ctx, text, x + PLATE_SIZE / 2, 91, 19, 3, INK);
}

function fitRadius({ x, y }, wanted, stroke) {
  const inset = PLATE_RIM + stroke / 2 + 0.5;
  return Math.max(0, Math.min(wanted, x - inset, y - inset, PLATE_SIZE - inset - x, PLATE_SIZE - inset - y));
}

function mark(ctx, shift) {
  // The mark is a soft-cornered frame round the change's own measured box, not a circle: a wide change
  // (a sun moved across a window, a seat raised) fits its frame exactly, and the frame is drawn as two
  // lines only, so nothing inside it is covered — no fill, no number, just a dot at the centre pixel.
  const bounds = shift.bounds;
  if (!bounds) return;
  const pad = shift.markPad ?? 6;
  const x = Math.max(PLATE_RIM + 4, bounds.x - pad);
  const y = Math.max(PLATE_RIM + 4, bounds.y - pad);
  const w = Math.min(PLATE_SIZE - PLATE_RIM - 4, bounds.x + bounds.w + pad) - x;
  const h = Math.min(PLATE_SIZE - PLATE_RIM - 4, bounds.y + bounds.h + pad) - y;
  if (w <= 4 || h <= 4) return;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(14, w / 3, h / 3));
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PRINT.white;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(shift.x, shift.y, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function hint(ctx, { shift, life }) {
  const radius = fitRadius(shift, Math.max(HINT_RADIUS, (shift.reach ?? MARK_RADIUS) + 18), 7);
  if (!radius) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, life / 0.7);
  ctx.setLineDash([9, 9]);
  ring(ctx, shift.x, shift.y, radius, INK, 7);
  ring(ctx, shift.x, shift.y, radius, PRINT.gold, 4);
  ctx.restore();
}

function findBurst(ctx, { shift, life }) {
  const age = 1 - life / BURST_SECONDS;
  const radius = fitRadius(shift, ((shift.reach ?? MARK_RADIUS) + 8) + age * 32, 4);
  if (!radius) return;
  ctx.save();
  ctx.globalAlpha = 1 - age;
  ring(ctx, shift.x, shift.y, radius, PRINT.gold, 4);
  ctx.restore();
}

function lensMark(ctx, { x, y }) {
  const radius = fitRadius({ x, y }, 13, 5);
  if (!radius) return;
  ctx.save();
  ctx.setLineDash([4, 5]);
  ring(ctx, x, y, radius, INK, 5);
  ring(ctx, x, y, radius, PRINT.white, 3);
  ctx.restore();
}

function pointsChips(ctx, run, panel) {
  const placed = [];
  for (let i = run.chips.length - 1; i >= 0; i--) {
    const chip = run.chips[i];
    if (chip.panel !== panel) continue;
    const cleared = chip.clear && chip.roomIndex + 1 === run.index;
    if (!cleared && chip.roomIndex !== run.index) continue;
    const text = cleared ? `+${chip.points + CLEAR_POINTS} · Room clear` : `+${chip.points}`;
    ctx.font = `700 17px ${UI_FONT}`;
    const width = Math.ceil(ctx.measureText(text).width) + 22;
    const rise = (1 - chip.life / CHIP_SECONDS) * 20;
    const x = cleared ? PLATE_SIZE / 2 : chip.shift.x;
    const y = cleared ? 45 : chip.shift.y;
    const options = cleared ? [[x, y - rise]] : [
      [x, y - 45 - rise], [x, y + 49 + rise], [x - width / 2 - 36, y - rise], [x + width / 2 + 36, y - rise],
    ];
    for (const [cx, cy] of options) {
      const left = clamp(cx - width / 2, 12, PLATE_SIZE - width - 12);
      if (cy < 27 || cy > PLATE_SIZE - 27) continue;
      if (placed.some(b => Math.abs(cy - b.y) < 33 && left < b.x + b.w + 5 && left + width + 5 > b.x)) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, chip.life / 0.22);
      rect(ctx, left, cy - 14, width, 28, PRINT.gold, 5);
      label(ctx, text, left + width / 2, cy, 17, INK, UI_FONT);
      ctx.restore();
      placed.push({ x: left, y: cy, w: width });
      break;
    }
  }
}

function roomPlates(ctx, run, lens) {
  const images = plateImages(run.room());
  for (let panel = 0; panel < images.length; panel++) {
    ctx.save();
    ctx.translate(PLATE_X[panel], PLATE_Y);
    ctx.drawImage(images[panel], 0, 0);
    ctx.beginPath();
    ctx.rect(PLATE_RIM, PLATE_RIM, PLATE_SIZE - 2 * PLATE_RIM, PLATE_SIZE - 2 * PLATE_RIM);
    ctx.clip();
    if (run.shake) {
      ctx.drawImage(images[panel], Math.sin(run.shake * 81) * run.shake * 21, 0);
    }
    if (run.flash) {
      ctx.save();
      ctx.globalAlpha = 0.43 * run.flash;
      ctx.fillStyle = PRINT.red;
      ctx.fillRect(0, 0, PLATE_SIZE, PLATE_SIZE);
      if (run.missPoint?.panel === panel) {
        ctx.globalAlpha = Math.min(1, run.flash * 4);
        const x = clamp(run.missPoint.x, 18, PLATE_SIZE - 18);
        const y = clamp(run.missPoint.y, 18, PLATE_SIZE - 18);
        strokeLine(ctx, [[x - 8, y - 8], [x + 8, y + 8]], PRINT.white, 7);
        strokeLine(ctx, [[x - 8, y + 8], [x + 8, y - 8]], PRINT.white, 7);
        strokeLine(ctx, [[x - 8, y - 8], [x + 8, y + 8]], PRINT.red, 4);
        strokeLine(ctx, [[x - 8, y + 8], [x + 8, y - 8]], PRINT.red, 4);
      }
      ctx.restore();
    }
    for (const shift of run.foundHere()) mark(ctx, shift);
    if (run.hintRing) hint(ctx, run.hintRing);
    if (run.burst?.roomIndex === run.index) findBurst(ctx, run.burst);
    if (lens?.panel === panel) lensMark(ctx, lens);
    if (run.chips.length) pointsChips(ctx, run, panel);
    ctx.restore();
  }
}

function footer(ctx, run, muted) {
  ctx.fillStyle = PRINT.slip;
  ctx.fillRect(0, FOOTER_Y, BOARD_WIDTH, BOARD_HEIGHT - FOOTER_Y);
  rule(ctx, 0, FOOTER_Y, BOARD_WIDTH, INK, 3);
  const controls = `Click / Enter mark · Arrows aim · Shift fine · H hint · R restart · M ${muted ? 'unmute' : 'mute'} · Esc title`;
  label(ctx, controls, 535, 780, 22, INK, UI_FONT, 600);
  rect(ctx, 1076, 752, 182, 55, PRINT.paper, 5);
  caps(ctx, 'Score', 1115, 779, 15, 1.1, PRINT.rust);
  numeral(ctx, run.score, 1200, 779, 28);
}

function sprig(ctx, x, y, direction) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  strokeLine(ctx, [[0, 20], [21, 10], [39, -5], [56, -26]], PRINT.rust);
  for (let i = 0; i < 3; i++) {
    const dx = i * 14, dy = -i * 13;
    poly(ctx, [[16 + dx, 12 + dy], [14 + dx, -4 + dy], [19 + dx, -12 + dy], [23 + dx, 5 + dy]], PRINT.gold);
    poly(ctx, [[20 + dx, 12 + dy], [34 + dx, 8 + dy], [41 + dx, 12 + dy], [33 + dx, 17 + dy]], PRINT.gold);
  }
  ctx.restore();
}

function cover(ctx, folio) {
  ctx.fillStyle = PRINT.paper;
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
  rect(ctx, 21, 21, 1238, 778, null, 3);
  for (const x of [36, 1244]) {
    diamond(ctx, x, 36, 4);
    diamond(ctx, x, 784, 4);
  }
  caps(ctx, 'The Bakery Gazette', 56, 49, 16, 2.6, PRINT.rust, 'left');
  caps(ctx, folio, 1224, 49, 16, 2.6, PRINT.rust, 'right');
  rule(ctx, 54, 68, 1172, INK, 3);
  rule(ctx, 54, 774, 1172, PRINT.rule);
}

function button(ctx, text, y) {
  const { x, width, height } = COVER_ACTION;
  rect(ctx, x, y + 4, width, height, INK, 6);
  rect(ctx, x, y, width, height, PRINT.gold, 6);
  caps(ctx, text, x + width / 2, y + height / 2, 22, 2.4);
}

function titleCard(ctx, run, best) {
  cover(ctx, 'First Edition  /  A Morning Puzzle');
  caps(ctx, 'A Spot-the-Difference Serial', 640, 101, 19, 3.4, PRINT.rust);
  numeral(ctx, GAME_NAME, 640, 171, 106);
  sprig(ctx, 183, 180, 1);
  sprig(ctx, 1097, 180, -1);
  rule(ctx, 273, 232, 327);
  rule(ctx, 680, 232, 327);
  diamond(ctx, 640, 233, 7);
  label(ctx, 'Two printings. One bakery morning.', 640, 267, 29);
  label(ctx, 'Circle the hidden changes before the clock runs out.', 640, 302, 20, PRINT.dim, UI_FONT, 500);

  for (let i = 0; i < run.rooms.length; i++) {
    const room = run.rooms[i], x = 81 + i * 378;
    rect(ctx, x + 4, 344, 362, 151, PRINT.rule, 5);
    rect(ctx, x, 340, 362, 151, PRINT.white, 5);
    rect(ctx, x, 340, 362, 40, room.palette.tile[0], 5);
    caps(ctx, `0${i + 1}  /  ${room.hour}`, x + 181, 359, 16, 2.7);
    label(ctx, room.name, x + 181, 415, 32);
    caps(ctx, `${room.count} shifts  ·  ${room.grade}`, x + 181, 459, 16, 2, PRINT.rust);
  }

  label(ctx, 'Click either print to mark  ·  Arrows aim, Shift moves less  ·  Enter / Space marks', 640, 549, 22, INK, UI_FONT, 600);
  label(ctx, 'H hint  ·  R restart  ·  M mute  ·  Esc title', 640, 587, 20, PRINT.dim, UI_FONT, 600);
  button(ctx, 'Press Enter to Open', COVER_ACTION.titleY);
  caps(ctx, `Best score  /  ${best}`, 640, 735, 18, 2.3, PRINT.rust);
}

function resultPanel(ctx, run, best) {
  const won = run.scene() === 'won';
  cover(ctx, 'Final Edition  /  The Morning Report');
  caps(ctx, won ? 'All Three Rooms Clear' : 'Out of Time', 640, 135, 23, 4.1, won ? PRINT.green : PRINT.red);
  numeral(ctx, won ? 'The bakery opens!' : 'The press stopped.', 640, 226, 85);
  label(ctx, won ? 'Every shift accounted for. Fresh sheets at the counter.' :
    'Some shifts slipped through this edition. The ovens are still warm.', 640, 305, 22, PRINT.dim, UI_FONT, 500);

  const stats = [
    ['Score', run.score], ['Shifts found', `${run.totalFound()} / ${run.totalShifts()}`],
    ['Misses', run.misses], ['Best score', best],
  ];
  for (let i = 0; i < stats.length; i++) {
    const [name, value] = stats[i], x = 93 + 278 * i;
    rect(ctx, x, 376, 260, 146, i === 0 ? PRINT.gold : PRINT.white, 5);
    caps(ctx, name, x + 130, 411, 17, 2.1);
    numeral(ctx, value, x + 130, 469, 49);
  }
  button(ctx, 'Press R to Bake Again', COVER_ACTION.resultY);
  caps(ctx, 'Esc  /  Return to the cover', 640, 724, 17, 2, PRINT.rust);
}

export function paintFrame(ctx, run, { lens = null, best = 0, muted = false } = {}) {
  if (run.scene() === 'title') {
    titleCard(ctx, run, best);
  } else if (run.scene() !== 'play') {
    resultPanel(ctx, run, best);
  } else {
    ctx.fillStyle = PRINT.paper;
    ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
    masthead(ctx, run);
    caption(ctx, 0, 'As Printed');
    caption(ctx, 1, `With ${run.here().length} Shifts`);
    roomPlates(ctx, run, lens);
    footer(ctx, run, muted);
  }
}
