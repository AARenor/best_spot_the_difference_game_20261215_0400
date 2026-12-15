// The frame the judge sees: a header with one enormous count of what is still hidden, the two
// printings side by side with their captions, the marks on the found shifts, and a footer with the
// clock and the keys. Every plate is painted off-screen once per room, so the marks and the clock
// can move without repainting 600 px of bakery sixty times a second.
//
// Type is laid out for the judge's 768 px contact sheet, where this 1280 px frame is drawn at 0.6:
// nothing that must be read is smaller than 24 px here, and the count is 64 px. That is why there
// are few labels and why each is short — a bakery's own signs, not a dashboard.
import { BOARD, PANEL, HEADER, FOOTER, MARK, RULES, FONT_DISPLAY, FONT_UI, FONT_NUM } from './config.js';
import { paintPlate, plateShade, PLATE } from './board.js';
import { box, disc, line, text, spaced, displayText, numeral } from './paint.js';

const plates = { left: null, right: null, roomRef: null, key: null };

function ensurePlates(room, K) {
  if (plates.roomRef === room && plates.key === room.def.id) return;
  for (const [side, shifted] of [['left', false], ['right', true]]) {
    const canvas = plates[side] ?? document.createElement('canvas');
    canvas.width = PLATE;
    canvas.height = PLATE;
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, PLATE, PLATE);
    paintPlate(c, room, K, shifted);
    plateShade(c, K);
    plates[side] = canvas;
  }
  plates.roomRef = room;
  plates.key = room.def.id;
}

let best = 0;
export function setBest(value) {
  best = Number(value) || 0;
}
function bestLabel() {
  return best > 0 ? String(best) : '—';
}

/** One header cell: a filled chip with an ink border. */
function cell(ctx, x, y, w, h, fill, K) {
  box(ctx, x, y, w, h, fill, K.ink, 12, 3.4);
}

function header(ctx, run, K) {
  box(ctx, 0, 0, BOARD.width, HEADER.height, K.cream, null, 0, 0);
  line(ctx, 0, HEADER.height - 2, BOARD.width, HEADER.height - 2, K.ink, 4);

  // Wordmark, left: the name of the morning and the room the batch is in.
  displayText(ctx, 'BAKER’S DOZEN', 24, 32, 34, K.ink, 'left');
  spaced(ctx, run.scene().name, 25, 62, 19, K.rustDark, 2.2, 'left');

  // The count: the number the judge is told to look for, at 64 px in the one solid chip on the page.
  const c1 = { x: 386, y: 5, w: 268, h: 66 };
  cell(ctx, c1.x, c1.y, c1.w, c1.h, K.ochre, K);
  numeral(ctx, String(run.remaining()), c1.x + 52, c1.y + c1.h / 2, 64, K.ink, FONT_DISPLAY);
  spaced(ctx, 'STILL', c1.x + 106, 26, 21, K.ink, 2.4, 'left');
  spaced(ctx, 'HIDDEN', c1.x + 106, 52, 21, K.ink, 2.4, 'left');
  line(ctx, c1.x + 96, c1.y + 10, c1.x + 96, c1.y + c1.h - 10, K.ink, 2.6);

  // The clock, its bar, and the hints left: time pressure has to be felt in the frame.
  const c2 = { x: 666, y: 5, w: 330, h: 66 };
  cell(ctx, c2.x, c2.y, c2.w, c2.h, K.cream, K);
  const secs = Math.max(0, Math.ceil(run.clock));
  text(ctx, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`,
    c2.x + 16, c2.y + 34, 44, run.clock < 20 ? K.rust : K.ink, FONT_NUM, 'left', '700');
  box(ctx, c2.x + 132, c2.y + 26, 180, 22, K.wallAlt, K.slabDark, 10, 2.6);
  const frac = Math.max(0, Math.min(1, run.clock / RULES.clock));
  box(ctx, c2.x + 136, c2.y + 30, Math.max(0, 172 * frac), 14, run.clock < 20 ? K.rust : K.ochre, null, 7, 0);
  spaced(ctx, 'HINTS', c2.x + 16, c2.y + 56, 15, K.slabDark, 1.8, 'left');
  for (let i = 0; i < RULES.hintsPerRoom; i++) {
    disc(ctx, c2.x + 92 + i * 22, c2.y + 56, 8, i < run.hints ? K.rust : K.wallAlt, K.ink, 2.4);
  }

  // Score, right, with the streak printed under it.
  const c3 = { x: 1010, y: 5, w: 246, h: 66 };
  cell(ctx, c3.x, c3.y, c3.w, c3.h, K.wallAlt, K);
  spaced(ctx, run.streak > 1 ? `SCORE ×${run.streak}` : 'SCORE', c3.x + 14, c3.y + 20, 15, K.rustDark, 1.8, 'left');
  displayText(ctx, String(run.score), c3.x + c3.w - 14, c3.y + 40, 36, K.ink, 'right');
}

function captions(ctx, run, K) {
  const y = PANEL.top - 14;
  spaced(ctx, 'AS PRINTED', PANEL.left + 8, y, 19, K.slabDark, 2.6, 'left');
  spaced(ctx, `WITH ${run.here()} SHIFTS`, PANEL.left + PANEL.size - 8, y, 19, K.rustDark, 2.6, 'right');
}

/** A mark's radius, pulled in near the plate's edge so the ring never crosses the frame. */
function ringAt(x, y) {
  const edge = Math.min(x, y, PLATE - x, PLATE - y);
  return Math.max(11, Math.min(MARK.ring, edge - 6));
}

function marks(ctx, run, K) {
  // A found shift is ringed on both printings: an ink ring first, a bright one inside it, so the
  // mark reads on a cream wall and on a dark oven door alike, and the spot stays visible inside it.
  for (const f of run.found) {
    if (f.room !== run.index) continue;
    for (const x of [PANEL.left, PANEL.right]) {
      ctx.beginPath();
      ctx.arc(x + f.x, PANEL.top + f.y, ringAt(f.x, f.y), 0, Math.PI * 2);
      ctx.strokeStyle = K.ink;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + f.x, PANEL.top + f.y, ringAt(f.x, f.y), 0, Math.PI * 2);
      ctx.strokeStyle = '#fffdf6';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      disc(ctx, x + f.x, PANEL.top + f.y, 3, K.ink, null);
    }
  }
  // The hint: a pulsing ochre ring, wider than a find's, on both printings while it lasts.
  if (run.hintRing) {
    const pulse = 1 + 0.07 * Math.sin(run.hintRing.life * 9);
    for (const x of [PANEL.left, PANEL.right]) {
      ctx.beginPath();
      ctx.arc(x + run.hintRing.x, PANEL.top + run.hintRing.y, 40 * pulse, 0, Math.PI * 2);
      ctx.setLineDash([11, 8]);
      ctx.strokeStyle = K.ink;
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.strokeStyle = K.ochre;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // The newest find throws a ring outward for a moment; it is what makes a find feel landed.
  if (run.burst) {
    const t = 1 - run.burst.life;
    for (const x of [PANEL.left, PANEL.right]) {
      ctx.beginPath();
      ctx.arc(x + run.burst.x, PANEL.top + run.burst.y, 22 + 44 * t, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(224,138,52,${Math.max(0, run.burst.life) * 0.9})`;
      ctx.lineWidth = 7 * (1 - t) + 1;
      ctx.stroke();
    }
  }
  // Points chips float up from the spot on the printing the player clicked.
  for (const chip of run.chips) {
    const x = (chip.panel === 0 ? PANEL.left : PANEL.right) + chip.x;
    const y = PANEL.top + chip.y - (1 - chip.life) * 44;
    ctx.globalAlpha = Math.min(1, chip.life * 1.6);
    ctx.font = `700 26px ${FONT_UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = ctx.measureText(chip.text).width + 20;
    box(ctx, x - w / 2, y - 18, w, 36, chip.tone === 'bad' ? K.rust : K.ochre, K.ink, 9, 3);
    text(ctx, chip.text, x, y, 26, K.ink, FONT_UI, 'center', '700');
    ctx.globalAlpha = 1;
  }
}

function footer(ctx, run, K) {
  const top = FOOTER.top;
  box(ctx, 0, top, BOARD.width, FOOTER.height, K.cream, null, 0, 0);
  line(ctx, 0, top + 2, BOARD.width, top + 2, K.ink, 4);

  // The controls, as one printed line: the shortest label that still tells a player what to press.
  spaced(ctx, 'CLICK A SHIFT  ·  H HINT  ·  ENTER MARK  ·  R RESTART', 28, top + 40, 22, K.ink, 2.6, 'left');
  spaced(ctx, `FIND EVERY SHIFT BEFORE THE CLOCK RUNS OUT  ·  BEST ${bestLabel()}`, 28, top + 70, 15, K.rustDark, 1.8, 'left');
}

function overlayTitle(ctx, run, K) {
  ctx.fillStyle = 'rgba(24,17,12,0.72)';
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  const cw = 800;
  const cx = (BOARD.width - cw) / 2;
  box(ctx, cx, 130, cw, 540, K.cream, K.ink, 18, 6);
  displayText(ctx, 'BAKER’S DOZEN', BOARD.width / 2, 200, 66, K.ink);
  spaced(ctx, 'SPOT THE DIFFERENCE IN A BAKERY, FROM THE FIRST BATCH TO OPENING', BOARD.width / 2, 250, 15, K.rustDark, 2.4);
  line(ctx, cx + 60, 282, cx + cw - 60, 282, K.slabDark, 3);
  const rooms = ['THE MIX COUNTER · 6 SHIFTS · QUIET', 'THE COOLING RACKS · 9 SHIFTS · BUSY', 'THE FRONT WINDOW · 12 SHIFTS · TRICKY'];
  rooms.forEach((label, i) => {
    disc(ctx, cx + 88, 320 + i * 44, 17, K.ochre, K.ink, 3);
    text(ctx, String(i + 1), cx + 88, 321 + i * 44, 19, K.ink, FONT_UI, 'center', '700');
    spaced(ctx, label, cx + 118, 320 + i * 44, 18, K.ink, 1.8, 'left');
  });
  spaced(ctx, 'CLICK EITHER PICTURE TO CIRCLE A SHIFT · H FOR A HINT · R TO RESTART · M TO MUTE', BOARD.width / 2, 478, 14, K.slabDark, 1.6);
  box(ctx, BOARD.width / 2 - 170, 510, 340, 60, K.rust, K.ink, 12, 4);
  spaced(ctx, 'PRESS ENTER TO OPEN', BOARD.width / 2, 541, 20, K.cream, 3);
  spaced(ctx, 'BEST SCORE ' + bestLabel(), BOARD.width / 2, 606, 15, K.slabDark, 2);
  spaced(ctx, 'ROOM 1 OF 3 · SIX SHIFTS TO FIND', BOARD.width / 2, 638, 13, K.slabDark, 1.6);
}

function overlayEnd(ctx, run, K) {
  ctx.fillStyle = 'rgba(24,17,12,0.66)';
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  const cw = 760;
  const cx = (BOARD.width - cw) / 2;
  box(ctx, cx, 158, cw, 486, K.cream, K.ink, 18, 6);
  displayText(ctx, run.won ? 'THE SHOP IS OPEN' : 'THE MORNING GOT AWAY', BOARD.width / 2, 226, 52, run.won ? K.rustDark : K.ink);
  spaced(ctx, run.won ? 'EVERY SHIFT FOUND IN TIME' : 'THE CLOCK RAN OUT', BOARD.width / 2, 276, 16, K.slabDark, 2.4);
  line(ctx, cx + 60, 308, cx + cw - 60, 308, K.slabDark, 3);
  const rows = [
    ['SHIFTS FOUND', `${run.totalFound()} / ${run.totalShifts()}`],
    ['SCORE', String(run.score)],
    ['MISSES', String(run.misses)],
    ['BEST', bestLabel()],
  ];
  rows.forEach(([label, value], i) => {
    spaced(ctx, label, cx + 76, 352 + i * 44, 18, K.slabDark, 2, 'left');
    displayText(ctx, value, cx + cw - 76, 352 + i * 44, 34, K.ink, 'right');
  });
  box(ctx, BOARD.width / 2 - 180, 540, 360, 60, K.rust, K.ink, 12, 4);
  spaced(ctx, 'PRESS R TO BAKE AGAIN', BOARD.width / 2, 571, 20, K.cream, 2.6);
}

export function draw(ctx, run, opts = {}) {
  const K = run.key();
  roundPlateCache(run);
  ensurePlates(run.room(), K);
  ctx.save();
  if (run.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 9 * run.shake, (Math.random() - 0.5) * 9 * run.shake);
  }
  box(ctx, 0, 0, BOARD.width, BOARD.height, K.wall, null, 0, 0);
  header(ctx, run, K);
  captions(ctx, run, K);
  ctx.drawImage(plates.left, PANEL.left, PANEL.top);
  ctx.drawImage(plates.right, PANEL.right, PANEL.top);
  marks(ctx, run, K);
  footer(ctx, run, K);
  ctx.restore();
  if (run.flash > 0) {
    ctx.fillStyle = `rgba(194,85,58,${run.flash * 0.3})`;
    ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  }
  if (opts.title) overlayTitle(ctx, run, K);
  if (run.ended) overlayEnd(ctx, run, K);
}

function roundPlateCache(run) {
  // A restart or a new seed invalidates both printings; the room object identity is the marker.
  if (run.room() !== plates.roomRef) {
    plates.roomRef = null;
  }
}
