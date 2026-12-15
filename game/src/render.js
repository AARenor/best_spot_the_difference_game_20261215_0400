// The board: header, two picture frames side by side, the found marks, the lens, the banners and
// the footer. It reads a run's state and draws it; it never changes a rule.
import { BOARD, FONT, FONT_NUM, FONT_UI, LABEL, MARK, PALETTE, PANEL, RULES } from './config.js';
import { glow } from './props.js';
import { STATUS_LOST, STATUS_PLAY, STATUS_WON } from './rules.js';

/** Where a panel's top-left corner sits on the board. */
export function panelOrigin(panel) {
  return { x: PANEL.left + panel * (PANEL.width + PANEL.gap), y: PANEL.top };
}

/** The board point under a pointer position in canvas pixels (the canvas is scaled to the window). */
export function boardPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / BOARD.width, rect.height / BOARD.height);
  const offsetX = (rect.width - BOARD.width * scale) / 2;
  const offsetY = (rect.height - BOARD.height * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

/** Which panel a board point falls in, and where in that picture: null when it misses both. */
export function picturePoint(board) {
  for (const panel of [0, 1]) {
    const origin = panelOrigin(panel);
    const x = board.x - origin.x;
    const y = board.y - origin.y;
    if (x >= 0 && y >= 0 && x < PANEL.width && y < PANEL.height) return { panel, x, y };
  }
  return null;
}

function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** The header: the game's name, the scene on the table, and the clock with the shifts left. */
function drawHeader(ctx, run) {
  const state = run.state;
  const scene = run.scene();
  ctx.save();
  ctx.fillStyle = 'rgba(8, 13, 18, 0.78)';
  ctx.fillRect(0, 0, BOARD.width, 96);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, 94, BOARD.width, 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 34px ${FONT}`;
  ctx.fillText('Night Post', 24, 44);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT_UI}`;
  ctx.letterSpacing = '2.5px';
  ctx.fillText('SPOT THE DIFFERENCE', 26, 70);
  ctx.letterSpacing = '0px';

  // the scene card: number, name, subtitle
  const cardX = 368;
  const cardW = 486;
  ctx.fillStyle = 'rgba(227, 173, 70, 0.12)';
  ctx.fillRect(cardX, 16, cardW, 66);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cardX, 16, 3, 66);
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `600 11px ${FONT_UI}`;
  ctx.letterSpacing = '2px';
  ctx.fillText(`SCENE ${state.index + 1} OF ${state.scenes.length}`, cardX + 18, 38);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 24px ${FONT}`;
  const nameRoom = cardW - 36;
  let nameSize = 24;
  while (ctx.measureText(scene.name).width > nameRoom && nameSize > 15) {
    nameSize -= 1;
    ctx.font = `600 ${nameSize}px ${FONT}`;
  }
  ctx.fillText(scene.name, cardX + 18, 64);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT_UI}`;
  ctx.textAlign = 'right';
  ctx.fillText(scene.subtitle, cardX + cardW - 16, 38);

  // the clock and the number left: the counter is the widest thing in the header, because a player
  // reads "how many remain" before anything else
  const remaining = run.remaining();
  const urgent = state.clock <= 20;
  const clockX = 866;
  ctx.fillStyle = urgent ? 'rgba(232, 102, 74, 0.18)' : 'rgba(255, 255, 255, 0.06)';
  ctx.fillRect(clockX, 16, 122, 66);
  if (urgent) {
    ctx.strokeStyle = 'rgba(232, 102, 74, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(clockX + 0.75, 16.75, 120.5, 64.5);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = urgent ? 'rgba(232, 102, 74, 0.9)' : PALETTE.muted;
  ctx.font = `600 10px ${FONT_UI}`;
  ctx.letterSpacing = '1.6px';
  ctx.fillText('CLOCK', clockX + 61, 33);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = urgent ? PALETTE.bad : PALETTE.cream;
  ctx.font = `600 28px ${FONT_NUM}`;
  ctx.fillText(clockText(state.clock), clockX + 61, 68);

  const leftX = 1000;
  ctx.fillStyle = remaining === 0 ? 'rgba(143, 214, 162, 0.2)' : 'rgba(227, 173, 70, 0.22)';
  ctx.fillRect(leftX, 12, 256, 72);
  ctx.fillStyle = remaining === 0 ? PALETTE.good : PALETTE.brass;
  ctx.fillRect(leftX, 12, 4, 72);
  ctx.textAlign = 'left';
  ctx.fillStyle = remaining === 0 ? PALETTE.good : PALETTE.brass;
  ctx.font = `700 52px ${FONT_NUM}`;
  ctx.fillText(String(remaining), leftX + 18, 74);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 15px ${FONT_UI}`;
  ctx.letterSpacing = '1.6px';
  const digits = String(remaining).length;
  ctx.fillText(remaining === 1 ? 'SHIFT LEFT' : 'SHIFTS LEFT', leftX + 30 + digits * 31, 56);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT_UI}`;
  ctx.letterSpacing = '0px';
  ctx.fillText(`scene ${state.index + 1} of ${state.scenes.length}`, leftX + 30 + digits * 31, 74);
  ctx.restore();
}

/** The scene's picture, clipped into the frame, plus its grain and vignette. */
function drawPicture(ctx, scene, origin, variant) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(origin.x, origin.y, PANEL.width, PANEL.height);
  ctx.clip();
  ctx.translate(origin.x, origin.y);
  scene.draw(ctx, variant);
  // the print house's grade: a warm wash from the lamp corner and a soft vignette, the same on
  // both plates, so the pair still reads as one printing
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(120, 88, 44, 0.10)';
  ctx.fillRect(0, 0, PANEL.width, PANEL.height);
  ctx.fillStyle = glow(ctx, 300, 240, 430, 'rgba(255, 214, 150, 0.10)', 'rgba(255, 214, 150, 0)');
  ctx.fillRect(0, 0, PANEL.width, PANEL.height);
  ctx.restore();
  ctx.save();
  const vignette = glow(ctx, PANEL.width / 2, PANEL.height / 2, PANEL.width * 0.78, 'rgba(0, 0, 0, 0)', 'rgba(4, 8, 12, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, PANEL.width, PANEL.height);
  ctx.restore();
  ctx.restore();
}

/** The frame around a picture and the small caps label above it. */
function drawFrame(ctx, scene, panel, hovered) {
  const origin = panelOrigin(panel);
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 11, 0.55)';
  ctx.fillRect(origin.x + 6, origin.y + 8, PANEL.width, PANEL.height);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(origin.x - 8, origin.y - 8, PANEL.width + 16, PANEL.height + 16);
  ctx.fillStyle = '#d9c8a4';
  ctx.fillRect(origin.x - 8, origin.y + PANEL.height + 4, PANEL.width + 16, 4);
  ctx.restore();

  // the label: ORIGINAL above the left frame, the shifted one named above the right
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = `600 14px ${FONT_UI}`;
  ctx.letterSpacing = '2.5px';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(panel === 0 ? 'ORIGINAL' : 'WITH THE SHIFTS', origin.x, LABEL.top + 18);
  ctx.letterSpacing = '0px';
  const count = scene.differences.length;
  ctx.textAlign = 'right';
  ctx.font = `600 13px ${FONT_UI}`;
  ctx.fillStyle = hovered ? PALETTE.brass : PALETTE.muted;
  ctx.fillText(panel === 0 ? 'the plate as printed' : `${count} shifts made`, origin.x + PANEL.width, LABEL.top + 18);
  ctx.restore();
}

/** One found difference: a numbered wax seal hung on the ring's shoulder, so the spot stays visible. */
function drawSeal(ctx, origin, index, diff, age) {
  // keep the whole mark inside the picture, so a shift near an edge is not half cut off
  const margin = MARK.radius + MARK.badge + 6;
  const cx = origin.x + Math.max(margin, Math.min(PANEL.width - margin, diff.x));
  const cy = origin.y + Math.max(margin, Math.min(PANEL.height - margin, diff.y));
  const grow = Math.min(1, 1.35 - age * 0.35);
  ctx.save();
  ctx.translate(cx, cy);
  // the burst: a ring that expands just after the find
  if (age > 0) {
    ctx.strokeStyle = `rgba(255, 196, 107, ${Math.min(0.9, age * 1.6)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, MARK.radius + (0.6 - Math.min(0.6, age)) * 40, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.scale(grow, grow);
  // ring: a pale line and a red hairline, thin enough to leave the difference itself showing
  ctx.strokeStyle = 'rgba(255, 246, 214, 0.92)';
  ctx.lineWidth = MARK.ring;
  ctx.beginPath();
  ctx.arc(0, 0, MARK.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216, 80, 47, 0.8)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, MARK.radius + 3.5, 0, Math.PI * 2);
  ctx.stroke();
  // the seal rides the ring's upper-right shoulder, clear of the difference
  const bx = MARK.radius * 0.72;
  const by = -MARK.radius * 0.72;
  ctx.fillStyle = 'rgba(10, 16, 22, 0.55)';
  ctx.beginPath();
  ctx.arc(bx + 0.8, by + 1.2, MARK.badge, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.seal;
  ctx.beginPath();
  ctx.arc(bx, by, MARK.badge, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 214, 0.32)';
  ctx.beginPath();
  ctx.arc(bx - 2, by - 2.5, MARK.badge - 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf3dd';
  ctx.font = `700 13px ${FONT_NUM}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), bx, by + 0.5);
  ctx.restore();
}

/** The hint ring: a dashed brass circle that pulses while the hint lasts. */
function drawHint(ctx, origin, diff, timer) {
  const pulse = 1 + 0.08 * Math.sin(timer * 10);
  ctx.save();
  ctx.translate(origin.x + diff.x, origin.y + diff.y);
  ctx.scale(pulse, pulse);
  ctx.strokeStyle = 'rgba(255, 214, 130, 0.95)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, MARK.radius + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/** A miss: two short strokes and a red wash where the tap landed. */
function drawMiss(ctx, run) {
  const state = run.state;
  if (state.flash <= 0) return;
  const origin = panelOrigin(state.flashAt.panel);
  const cx = origin.x + state.flashAt.x;
  const cy = origin.y + state.flashAt.y;
  const alpha = Math.min(1, state.flash * 2.2);
  ctx.save();
  ctx.fillStyle = `rgba(232, 102, 74, ${alpha * 0.18})`;
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(232, 102, 74, ${alpha})`;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy - 11);
  ctx.lineTo(cx + 11, cy + 11);
  ctx.moveTo(cx + 11, cy - 11);
  ctx.lineTo(cx - 11, cy + 11);
  ctx.stroke();
  ctx.restore();
}

/** The lens: a second look at the spot under the keyboard's cursor, drawn over the right frame. */
function drawLens(ctx, run, lens) {
  if (!lens) return;
  const origin = panelOrigin(1);
  const cx = origin.x + lens.x;
  const cy = origin.y + lens.y;
  const zoom = 1.8;
  const radius = 56;
  if (cx < origin.x - radius || cx > origin.x + PANEL.width + radius) return;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-lens.x, -lens.y);
  run.scene().draw(ctx, 1);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(10, 16, 22, 0.5)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 246, 214, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy);
  ctx.lineTo(cx + 9, cy);
  ctx.moveTo(cx, cy - 9);
  ctx.lineTo(cx, cy + 9);
  ctx.stroke();
  ctx.restore();
}

/** The banner across the middle of the board: a scene cleared, or a scene dealt. */
function drawBanner(ctx, run) {
  const state = run.state;
  if (state.banner <= 0) return;
  const alpha = Math.min(1, state.banner * 2.4);
  const y = PANEL.top + PANEL.height / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(8, 13, 18, 0.82)';
  ctx.fillRect(0, y - 44, BOARD.width, 88);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, y - 44, BOARD.width, 2);
  ctx.fillRect(0, y + 42, BOARD.width, 2);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 30px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.bannerText, BOARD.width / 2, y);
  ctx.restore();
}

/** The footer: the controls, the hint buttons and the score, all in one quiet strip. */
function drawFooter(ctx, run) {
  const state = run.state;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 13, 18, 0.78)';
  ctx.fillRect(0, 742, BOARD.width, 78);
  ctx.fillStyle = 'rgba(227, 173, 70, 0.5)';
  ctx.fillRect(0, 742, BOARD.width, 1.5);

  // score, with the combo when one is running
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 10px ${FONT_UI}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('SCORE', 24, 766);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 26px ${FONT_NUM}`;
  ctx.fillText(String(state.score), 24, 798);
  const scoreWidth = ctx.measureText(String(state.score)).width;
  if (state.combo > 1) {
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `600 13px ${FONT_UI}`;
    ctx.fillText(`×${state.combo} streak`, 34 + scoreWidth, 796);
  }

  // hints as three pips
  const hintX = 232;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 10px ${FONT_UI}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('HINTS', hintX, 766);
  ctx.letterSpacing = '0px';
  for (let index = 0; index < RULES.hintsPerScene; index += 1) {
    const px = hintX + 7 + index * 26;
    ctx.beginPath();
    ctx.arc(px, 790, 8, 0, Math.PI * 2);
    ctx.fillStyle = index < state.hints ? PALETTE.brass : 'rgba(255, 255, 255, 0.12)';
    ctx.fill();
    if (index < state.hints) {
      ctx.strokeStyle = 'rgba(10, 16, 22, 0.6)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px - 3, 790);
      ctx.lineTo(px, 793);
      ctx.lineTo(px + 4, 786);
      ctx.stroke();
    }
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT_UI}`;
  ctx.fillText('H to spend one', hintX + 88, 794);

  // the controls line
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `14px ${FONT_UI}`;
  ctx.fillText('Click a shift on either picture  ·  Arrows move the lens, Enter marks  ·  H hint  ·  R restart', 760, 776);
  ctx.fillStyle = '#b6c5cf';
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillText('A wrong click costs 3 seconds. Two finds in a row build a streak.', 760, 800);

  // scenes cleared
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 10px ${FONT_UI}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('SCENES CLEARED', BOARD.width - 24, 766);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 22px ${FONT_NUM}`;
  ctx.fillText(`${state.clears} / ${state.scenes.length}`, BOARD.width - 24, 798);
  ctx.restore();
}

/** The end card: the run won, or the clock gone, with the score and how to go again. */
function drawEnd(ctx, run, best) {
  const state = run.state;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.93)';
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  const won = state.status === STATUS_WON;
  // the card itself: a warm panel with a brass hairline, so nothing of the pictures shows through
  const cardW = 660;
  const cardX = (BOARD.width - cardW) / 2;
  ctx.fillStyle = 'rgba(14, 21, 27, 0.98)';
  ctx.fillRect(cardX, 178, cardW, 452);
  ctx.strokeStyle = 'rgba(227, 173, 70, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cardX + 0.75, 178.75, cardW - 1.5, 451);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? PALETTE.good : PALETTE.bad;
  ctx.font = `600 13px ${FONT_UI}`;
  ctx.letterSpacing = '4px';
  ctx.fillText(won ? 'SHIFT COMPLETE' : 'THE CLOCK RAN OUT', BOARD.width / 2, 224);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 46px ${FONT}`;
  ctx.fillText(won ? 'All three scenes cleared' : `Cleared ${state.clears} of ${state.scenes.length} scenes`, BOARD.width / 2, 282);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT_UI}`;
  ctx.fillText(won ? 'The last boat went out with every shift caught.' : 'The morning sort is short one pair of eyes.', BOARD.width / 2, 316);
  ctx.fillStyle = 'rgba(227, 173, 70, 0.35)';
  ctx.fillRect(cardX + 60, 340, cardW - 120, 1);

  const caught = state.scenes.slice(0, state.clears).reduce((sum, scene) => sum + scene.differences.length, 0) + state.found.length;
  const lines = [
    ['Score', String(state.score)],
    ['Best', String(Math.max(best, state.score))],
    ['Shifts caught', `${caught} of ${state.scenes.reduce((sum, scene) => sum + scene.differences.length, 0)}`],
    ['Longest streak', String(state.streakBest)],
    ['Wrong clicks', String(state.misses)],
  ];
  ctx.font = `18px ${FONT_NUM}`;
  for (let index = 0; index < lines.length; index += 1) {
    const y = 382 + index * 34;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(lines[index][0], BOARD.width / 2 - 16, y);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(lines[index][1], BOARD.width / 2 + 16, y);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `600 19px ${FONT}`;
  ctx.fillText('Press R or click to start the next shift', BOARD.width / 2, 578);
  ctx.restore();
}

/** The title card over a staged run: how to play, and the three scenes on the round. */
function drawTitle(ctx, run) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 14, 0.8)';
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `600 12px ${FONT_UI}`;
  ctx.letterSpacing = '4px';
  ctx.fillText('THE NIGHT POST', BOARD.width / 2, 214);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `600 62px ${FONT}`;
  ctx.fillText('Night Post', BOARD.width / 2, 282);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `18px ${FONT_UI}`;
  ctx.fillText('Three night scenes, each printed twice. Find every shift before the clock runs out.', BOARD.width / 2, 322);
  const cards = run.state.scenes.map((scene, index) => `${index + 1}. ${scene.name} — ${scene.differences.length} shifts`);
  ctx.font = `16px ${FONT_UI}`;
  for (let index = 0; index < cards.length; index += 1) {
    ctx.fillStyle = index === 0 ? PALETTE.cream : PALETTE.muted;
    ctx.fillText(cards[index], BOARD.width / 2, 380 + index * 30);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText('Click a shift on either picture to seal it. Press Space to open the counter.', BOARD.width / 2, 520);
  ctx.restore();
}

/** Draw the whole board for `run`, with `lens` (keyboard cursor) or null. */
export function drawBoard(ctx, run, view) {
  const state = run.state;
  const scene = run.scene();
  ctx.save();
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.fillRect(0, 0, BOARD.width, BOARD.height);

  drawFrame(ctx, scene, 0, false);
  drawFrame(ctx, scene, 1, view.lens !== null);
  drawPicture(ctx, scene, panelOrigin(0), 0);
  drawPicture(ctx, scene, panelOrigin(1), 1);

  // the found seals go on both frames, the same six places
  for (const panel of [0, 1]) {
    const origin = panelOrigin(panel);
    for (let index = 0; index < state.found.length; index += 1) {
      const diff = scene.differences[state.found[index]];
      drawSeal(ctx, origin, state.found[index], diff, index === state.found.length - 1 ? state.foundAt : 0);
    }
    if (state.hintOn >= 0) drawHint(ctx, origin, scene.differences[state.hintOn], state.hintTimer);
  }
  drawMiss(ctx, run);
  drawLens(ctx, run, view.lens);
  drawHeader(ctx, run);
  drawFooter(ctx, run);
  drawBanner(ctx, run);
  if (view.screen === 'title') drawTitle(ctx, run);
  else if (state.status !== STATUS_PLAY) drawEnd(ctx, run, view.best);
  ctx.restore();
}
