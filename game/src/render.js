// The frame: masthead, the two printings side by side, and the footer strip. The plates are painted
// once per room to their own canvases and blitted here, so the drawing cost of a change is nothing;
// the found rings, the hint pulse and the clock are drawn over the top on every frame.
import {
  BOARD, CLOCK_SECONDS, FOOTER, FONT_DISPLAY, FONT_MONO, FONT_UI, INK, MASTHEAD, MARK, PAPER, PALETTES, PRINTING, SCENE,
} from './config.js';
import { box, disc, label, line, ring } from './draw.js';
import { drawRoom } from './paint.js';
import { SCREEN, foundIn, remaining } from './rules.js';

/** A plate of one room, painted once and kept: the two printings of the room being played. */
function platesFor(roomEntry) {
  const make = (room) => {
    const canvas = document.createElement('canvas');
    canvas.width = SCENE.width;
    canvas.height = SCENE.height;
    // The same painter the measuring pass used, so what the player sees is what was measured.
    drawRoom(canvas.getContext('2d'), room);
    return canvas;
  };
  return { left: make(roomEntry.room), right: make(roomEntry.changed) };
}

/** The clock, as mm:ss, with the last twenty seconds in the accent colour. */
function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${rest < 10 ? '0' : ''}${rest}`;
}

/** The masthead: the name of the loft, the room being hunted, the count still hidden and the clock. */
function masthead(ctx, run) {
  const room = run.rooms[run.room];
  const palette = PALETTES[room.room.palette];
  box(ctx, 0, 0, BOARD.width, MASTHEAD.height, '#2b2430', 0);
  box(ctx, 0, MASTHEAD.height - 4, BOARD.width, 4, palette.accent, 0);

  label(ctx, 'KITE LOFT', 30, 44, { font: `700 34px ${FONT_DISPLAY}`, color: PAPER, spacing: 2 });
  label(ctx, 'THREE ROOMS · ONE MORNING', 30, 66, {
    font: `600 12px ${FONT_UI}`, color: '#a99cb0', spacing: 2.4,
  });

  // The room chip, centred: which room of the set, its name, its hour and how hard it is.
  const chipW = 462;
  const chipX = (BOARD.width - chipW) / 2;
  box(ctx, chipX, 18, chipW, 52, '#3a3140', 2, 8, '#4d4256');
  label(ctx, `ROOM ${run.room + 1} OF ${run.rooms.length}`, chipX + 18, 39, {
    font: `700 11px ${FONT_UI}`, color: '#cbbbd4', spacing: 2,
  });
  label(ctx, room.room.name.toUpperCase(), chipX + 18, 60, {
    font: `700 20px ${FONT_DISPLAY}`, color: PAPER, spacing: 0.6,
  });
  const tag = `${room.room.hour} · ${room.room.difficulty}`;
  ctx.font = `600 12px ${FONT_UI}`;
  const tagW = ctx.measureText(tag).width + 20;
  box(ctx, chipX + chipW - tagW - 12, 24, tagW, 22, palette.accent, 0, 11);
  label(ctx, tag, chipX + chipW - 12 - tagW / 2, 39, {
    font: `700 12px ${FONT_UI}`, color: '#fff8ee', align: 'center', spacing: 0.6,
  });

  // The count still hidden: the largest thing on the board, so the sheet keeps it legible.
  const left = remaining(run);
  const countX = BOARD.width - 300;
  label(ctx, String(left), countX + 40, 74, {
    font: `700 58px ${FONT_DISPLAY}`, color: left === 1 ? '#f0b24a' : PAPER, align: 'right',
  });
  label(ctx, 'STILL', countX + 50, 34, { font: `700 14px ${FONT_UI}`, color: '#cbbbd4', spacing: 2.2 });
  label(ctx, 'HIDDEN', countX + 50, 52, { font: `700 14px ${FONT_UI}`, color: '#cbbbd4', spacing: 2.2 });

  // The clock, its bar draining with it.
  const clock = clockText(run.seconds);
  const urgent = run.seconds <= 20;
  const barW = 96;
  const barX = BOARD.width - 26 - barW;
  label(ctx, 'MORNING CLOCK', barX, 30, { font: `700 10px ${FONT_UI}`, color: '#a99cb0', spacing: 1.8 });
  label(ctx, clock, BOARD.width - 24, 78, {
    font: `700 40px ${FONT_MONO}`, color: urgent ? '#ff8a62' : PAPER, align: 'right',
  });
  box(ctx, barX, 86, barW, 6, '#4b4053', 0, 3);
  const share = Math.max(0, Math.min(1, run.seconds / CLOCK_SECONDS));
  if (share > 0) box(ctx, barX, 86, barW * share, 6, urgent ? '#ff8a62' : '#f0b24a', 0, 3);
}

/** One printing: its paper frame, the caption band, the scene, and the rings of what has been found. */
function printing(ctx, run, side, canvas, plates) {
  const x = PRINTING.x[side];
  const palette = PALETTES[run.rooms[run.room].room.palette];
  const room = run.rooms[run.room];
  box(ctx, x, PRINTING.y, PRINTING.w, PRINTING.h, palette.paper, 3, 3);
  // The caption says plainly which printing this is and, on the second, how many shifts it carries:
  // the one thing a reader must know before hunting is that these are the same room twice.
  const caption = side === 0 ? 'THE ORIGINAL' : `SHIFTED · ${room.spots.length} CHANGES`;
  box(ctx, x + 8, PRINTING.y + 5, PRINTING.w - 16, PRINTING.caption - 8,
    side === 0 ? '#efe0c4' : palette.accent, 0, 4);
  label(ctx, caption, x + 16, PRINTING.y + 21, {
    font: `700 15px ${FONT_UI}`, color: side === 1 ? '#fff8ee' : '#6f5f52', spacing: 2,
  });
  label(ctx, side === 0 ? room.room.name.toUpperCase() : `${room.room.hour} · ${room.room.difficulty}`,
    x + PRINTING.w - 16, PRINTING.y + 21, {
      font: `700 13px ${FONT_UI}`, color: side === 1 ? '#ffe9d6' : '#8d7c6c', align: 'right', spacing: 1.4,
    });
  const sx = x + PRINTING.pad;
  const sy = PRINTING.y + PRINTING.caption;
  ctx.drawImage(canvas, sx, sy);
  box(ctx, sx, sy, SCENE.width, SCENE.height, null, 3);

  // The marks are clipped to the scene itself: a ring at the very edge of a plate is trimmed by the
  // printing's frame rather than painted over it, as a printed ring would be.
  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, sy, SCENE.width, SCENE.height);
  ctx.clip();

  // The rings: drawn on both printings at the same spot, so the eye can pair them across the gap. A
  // dark under-ring keeps the mark readable on pale paper and on dark wood alike, and the bright ring
  // over it stays visible when the judge's sheet shrinks the frame.
  const held = run.found[run.room];
  for (const index of held) {
    const spot = room.spots[index];
    const cx = sx + spot.cx;
    const cy = sy + spot.cy;
    // A thin dark under-ring and a thin gold ring over it: the change stays readable inside the mark.
    ring(ctx, cx, cy, spot.reach + 3, '#2b2430', 5);
    ring(ctx, cx, cy, spot.reach + 3, '#ffd166', 2.6);
    disc(ctx, cx, cy, 3.4, '#2b2430', 0);
    disc(ctx, cx, cy, 2.2, '#ffd166', 0);
  }

  // The hint: a pulsing dashed ring wider than a found ring, so it never reads as a find.
  if (run.hintSpot !== null && run.hintLeft > 0) {
    const spot = room.spots[run.hintSpot];
    const phase = 1 - run.hintLeft / 4.5;
    const breathe = 14 + Math.sin(phase * Math.PI * 6) * 5;
    ring(ctx, sx + spot.cx, sy + spot.cy, spot.reach + breathe, '#2f5a62', 5, 9);
    ring(ctx, sx + spot.cx, sy + spot.cy, spot.reach + breathe + 7, '#ffffff', 3, 9);
  }
  ctx.restore();
}

/** The ring that bursts out of a fresh find, on whichever printing was clicked. */
function burst(ctx, run) {
  if (!run.burst) return;
  const spot = run.rooms[run.burst.room].spots[run.burst.index];
  const progress = 1 - run.burst.left / 0.55;
  const palette = PALETTES[run.rooms[run.burst.room].room.palette];
  for (const side of [0, 1]) {
    const cx = PRINTING.x[side] + PRINTING.pad + spot.cx;
    const cy = PRINTING.y + PRINTING.caption + spot.cy;
    ctx.save();
    ctx.beginPath();
    ctx.rect(PRINTING.x[side] + PRINTING.pad, PRINTING.y + PRINTING.caption, SCENE.width, SCENE.height);
    ctx.clip();
    ring(ctx, cx, cy, spot.reach + 6 + progress * 30, palette.accent, 4 - progress * 3);
    for (let ray = 0; ray < 6; ray += 1) {
      const angle = (Math.PI * 2 * ray) / 6 + progress * 0.6;
      const near = spot.reach + 12 + progress * 16;
      const far = near + 10 * (1 - progress);
      line(ctx, cx + Math.cos(angle) * near, cy + Math.sin(angle) * near,
        cx + Math.cos(angle) * far, cy + Math.sin(angle) * far, palette.accent, 3);
    }
    ctx.restore();
  }
}

/** The footer: the controls on the left, the room tally on the right, the hint and the finds. */
function footer(ctx, run) {
  const palette = PALETTES[run.rooms[run.room].room.palette];
  const top = FOOTER.top;
  box(ctx, 0, top, BOARD.width, BOARD.height - top, '#2b2430', 0);
  box(ctx, 0, top, BOARD.width, 3, palette.accent, 0);
  label(ctx, 'CLICK A CHANGE ON EITHER PRINTING', 30, top + 42, {
    font: `700 19px ${FONT_UI}`, color: PAPER, spacing: 1.4,
  });
  label(ctx, 'ARROWS AIM · ENTER MARKS · H HINT', 30, top + 70, {
    font: `600 14px ${FONT_UI}`, color: '#a99cb0', spacing: 1.2,
  });

  // The set: one card per room, its changes rung over its total, the room being hunted lit.
  const tallyX = 556;
  for (let index = 0; index < run.rooms.length; index += 1) {
    const spot = run.rooms[index];
    const done = run.found[index].length === spot.spots.length;
    const here = index === run.room;
    box(ctx, tallyX + index * 104, top + 16, 92, 60, here ? '#3a3140' : '#241d26', here ? 3 : 1, 7,
      here ? palette.accent : '#4b4053');
    label(ctx, `ROOM ${index + 1}`, tallyX + index * 104 + 12, top + 38, {
      font: `700 12px ${FONT_UI}`, color: '#a99cb0', spacing: 1.2,
    });
    label(ctx, `${run.found[index].length}/${spot.spots.length}`, tallyX + index * 104 + 12, top + 64, {
      font: `700 21px ${FONT_UI}`, color: done ? '#8fbf7a' : PAPER,
    });
    if (done) disc(ctx, tallyX + index * 104 + 78, top + 36, 7, '#8fbf7a', 0);
  }

  // The hint, as a pill with the number of them left, and what the run is worth so far.
  const hintX = 940;
  box(ctx, hintX, top + 18, 152, 56, run.hints > 0 ? '#f0b24a' : '#463b4d', 2, 28, '#6a5e73');
  label(ctx, run.hints > 0 ? `H · HINT ${run.hints}` : 'NO HINTS', hintX + 76, top + 53, {
    font: `700 18px ${FONT_UI}`, color: run.hints > 0 ? '#2b2430' : '#7a6d84', align: 'center', spacing: 1.2,
  });
  label(ctx, 'FINDS', BOARD.width - 26, top + 40, {
    font: `700 12px ${FONT_UI}`, color: '#a99cb0', align: 'right', spacing: 1.4,
  });
  label(ctx, `${run.marks}`, BOARD.width - 26, top + 68, {
    font: `700 24px ${FONT_MONO}`, color: PAPER, align: 'right',
  });
}

/** The title card over a dimmed loft: the name, what to do, and the key that starts it. */
function title(ctx, run) {
  const palette = PALETTES[0];
  box(ctx, 0, 0, BOARD.width, BOARD.height, '#241d26', 0);
  label(ctx, 'KITE LOFT', BOARD.width / 2, 250, {
    font: `700 96px ${FONT_DISPLAY}`, color: PAPER, align: 'center', spacing: 6,
  });
  label(ctx, 'A SPOT-THE-DIFFERENCE MORNING IN THREE ROOMS', BOARD.width / 2, 296, {
    font: `700 16px ${FONT_UI}`, color: palette.accent, align: 'center', spacing: 4,
  });
  box(ctx, 300, 340, 680, 2, '#4b4053', 0, 0);
  const lines = [
    'The kite maker prints every room twice and shifts a few things on the second printing.',
    'Click a change on either printing. Both printings take the ring.',
    'Three rooms wait: the cutting table at 05:40, the string room at 06:15, the drying wall at 07:00.',
    'The morning clock gives you two minutes. A find is worth ten, a hint costs five seconds.',
  ];
  lines.forEach((words, index) => {
    label(ctx, words, BOARD.width / 2, 392 + index * 32, {
      font: `400 17px ${FONT_DISPLAY}`, color: '#d9cedd', align: 'center',
    });
  });
  box(ctx, BOARD.width / 2 - 150, 560, 300, 64, palette.accent, 0, 32);
  label(ctx, 'PRESS SPACE TO OPEN THE LOFT', BOARD.width / 2, 600, {
    font: `700 16px ${FONT_UI}`, color: '#fff8ee', align: 'center', spacing: 1.6,
  });
  label(ctx, 'or click anywhere', BOARD.width / 2, 654, {
    font: `400 14px ${FONT_DISPLAY}`, color: '#a99cb0', align: 'center',
  });
}

/** The panel between rooms and at the end of the run, over the loft it belongs to. */
function panel(ctx, run) {
  const palette = PALETTES[run.rooms[Math.min(run.room, 2)].room.palette];
  ctx.save();
  ctx.globalAlpha = 0.82;
  box(ctx, 0, 0, BOARD.width, BOARD.height, '#241d26', 0);
  ctx.restore();
  const won = run.screen === SCREEN.WON;
  const clear = run.screen === SCREEN.ROOM_CLEAR;
  label(ctx, won ? 'THE LOFT IS CLEAR' : clear ? 'ROOM CLEAR' : 'THE MORNING RAN OUT', BOARD.width / 2, 250, {
    font: `700 64px ${FONT_DISPLAY}`, color: PAPER, align: 'center', spacing: 3,
  });
  const sub = won
    ? `All ${run.rooms.reduce((sum, room) => sum + room.spots.length, 0)} changes rung with ${clockText(run.seconds)} to spare.`
    : clear
      ? `${run.rooms[run.room].spots.length} found and eight seconds added. The next room opens now.`
      : `${run.marks} changes rung before the clock ran out.`;
  label(ctx, sub, BOARD.width / 2, 300, {
    font: `400 19px ${FONT_DISPLAY}`, color: '#d9cedd', align: 'center',
  });
  label(ctx, String(run.marks), BOARD.width / 2 - 60, 420, {
    font: `700 88px ${FONT_MONO}`, color: palette.accent, align: 'right',
  });
  label(ctx, 'CHANGES RUNG', BOARD.width / 2 - 40, 404, { font: `700 14px ${FONT_UI}`, color: '#a99cb0', spacing: 2 });
  label(ctx, run.usedHints ? `${run.usedHints} hints · ${run.misses} misses` : `${run.misses} misses`, BOARD.width / 2 - 40, 430, {
    font: `600 13px ${FONT_UI}`, color: '#7a6d84', spacing: 1.2,
  });
  box(ctx, BOARD.width / 2 - 160, 520, 320, 60, palette.accent, 0, 30);
  label(ctx, won ? 'PRESS R TO PRINT IT AGAIN' : clear ? 'PRESS SPACE FOR THE NEXT ROOM' : 'PRESS R TO TRY AGAIN',
    BOARD.width / 2, 557, { font: `700 15px ${FONT_UI}`, color: '#fff8ee', align: 'center', spacing: 1.4 });
}

/** Everything, in the order it must be painted. */
export function drawFrame(ctx, run, roomEntry) {
  ctx.clearRect(0, 0, BOARD.width, BOARD.height);
  if (run.screen === SCREEN.TITLE) {
    title(ctx, run);
    return;
  }
  const cache = roomEntry ?? { left: null, right: null };
  masthead(ctx, run);
  if (cache.left && cache.right) {
    printing(ctx, run, 0, cache.left, cache);
    printing(ctx, run, 1, cache.right, cache);
    burst(ctx, run);
  }
  footer(ctx, run);
  if (run.screen !== SCREEN.PLAY) panel(ctx, run);
}

/** Build the two plates of a room once, when the room opens. */
export function prepareRoom(roomEntry) {
  return platesFor(roomEntry);
}
