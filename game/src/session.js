// Job: the run state: room index, found changes, clock, misses, hints, score and coach line.
import { PLACES, RUN, LAYOUT } from './theme.js';

export function createSession(probe) {
  const run = {
    scene: 'play',
    rooms: probe.rooms,
    seed: probe.seed,
    room: 0,
    found: probe.rooms.map(() => new Set()),
    clock: RUN.clock,
    misses: 0,
    score: 0,
    hintsUsed: [0, 0, 0],
    hint: null,
    lastFindAt: -999,
    t: 0,
    over: false,
    aim: { x: 308, y: 308 },
  };

  const roomOf = () => run.rooms[run.room];
  const hiddenOf = (i = run.room) => run.rooms[i].shifts.length - run.found[i].size;
  const cleared = (i = run.room) => run.found[i].size === run.rooms[i].shifts.length;

  run.hud = () => ({
    scene: run.over ? 'over' : cleared(2) ? 'won' : run.scene,    room: run.room + 1,
    hidden: hiddenOf(),
    found: run.found[run.room].size,
    clock: run.clock,
    score: run.score,
    marks: run.found[run.room].size,
    misses: run.misses,
    hint: run.hint ? run.hint.id : null,
  });

  run.roomLine = () => {
    const m = PLACES[run.room];
    return `ROOM ${m.room} OF 3 · ${m.time} · ${m.name} · ${m.set}`;
  };

  run.plateAt = (x, y) => {
    for (let i = 0; i < 2; i += 1) {
      const px = LAYOUT.plateX[i] + LAYOUT.rim;
      const py = LAYOUT.plateY + LAYOUT.rim;
      if (x >= px && x < px + LAYOUT.scene && y >= py && y < py + LAYOUT.scene) {
        return { x: x - px, y: y - py };
      }
    }
    return null;
  };

  const hit = (pt) => roomOf().shifts.find((s) => (
    !run.found[run.room].has(s.id)
    && pt.x >= s.box.x && pt.x < s.box.x + s.box.w
    && pt.y >= s.box.y && pt.y < s.box.y + s.box.h
  ));

  run.mark = (x, y) => {
    const pt = run.plateAt(x, y);
    return pt ? run.markScene(pt) : 'none';
  };

  run.markScene = (pt) => {
    if (run.over || cleared(2)) return 'none';
    const s = hit(pt);
    if (s) {
      run.found[run.room].add(s.id);
      run.score += RUN.find + (run.t - run.lastFindAt <= RUN.comboWindow ? RUN.combo : 0);
      run.lastFindAt = run.t;
      run.hint = null;
      if (cleared()) {
        run.score += RUN.roomClear;
        run.clock += RUN.clearBonus;
      }
      return 'find';
    }
    run.misses += 1;
    run.clock = Math.max(0, run.clock - RUN.missPenalty);
    if (run.clock === 0) run.over = true;
    return 'miss';
  };

  run.useHint = () => {
    if (run.over || run.hintsUsed[run.room] >= RUN.hintsPerRoom) return null;
    const rest = roomOf().shifts.filter((s) => !run.found[run.room].has(s.id));
    if (!rest.length) return null;
    run.hintsUsed[run.room] += 1;
    run.clock = Math.max(0, run.clock - RUN.hintCost);
    run.hint = { ...rest[0], until: run.t + RUN.hintSeconds };
    if (run.clock === 0) run.over = true;
    return run.hint;
  };

  run.advance = (dt) => {
    // A won run stops the clock: the frames must never read "out of time" after the last room.
    if (run.over || cleared(2)) return;
    run.t += dt;
    run.clock = Math.max(0, run.clock - dt);
    if (run.hint && run.t > run.hint.until) run.hint = null;
    if (run.clock === 0) {
      run.over = true;
      return;
    }
    if (cleared()) {
      const next = run.room + 1;
      if (next < 3) {
        run.room = next;
        run.hint = null;
      }
    }
  };

  run.restart = () => {
    run.room = 0;
    run.found = run.rooms.map(() => new Set());
    run.clock = RUN.clock;
    run.misses = 0;
    run.score = 0;
    run.hintsUsed = [0, 0, 0];
    run.hint = null;
    run.lastFindAt = -999;
    run.t = 0;
    run.over = false;
    run.scene = 'play';
  };

  return run;
}
