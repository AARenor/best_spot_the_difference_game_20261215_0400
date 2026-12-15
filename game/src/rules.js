// The run: rooms, found set, misses, clock, hints, score and the scene machine. Pure helpers the
// renderer and the input layer read; nothing here touches the DOM or draws.

import {
  PLATE, RUN, SCENE,
} from './config.js';
import { measureRoom } from './measure.js';
import { buildRooms } from './rooms.js';

export function platePoint(x, y) {
  const ly = y - PLATE.y - PLATE.rim;
  if (ly < 0 || ly >= SCENE) return null;
  for (let panel = 0; panel < PLATE.xs.length; panel++) {
    const lx = x - PLATE.xs[panel] - PLATE.rim;
    if (lx >= 0 && lx < SCENE) return { x: lx, y: ly, panel };
  }
  return null;
}

export function createRun(seed) {
  const rooms = buildRooms(String(seed)).map((room) => ({ ...room, ...measureRoom(room) }));
  const run = {
    seed: String(seed),
    rooms,
    room: () => rooms[run.index],
    scene: () => run.status,
    here: () => rooms[run.index].shifts,
    found: () => run.current,
    hidden: () => run.here().length - run.current.length,
    remainingAll: () => rooms.reduce((n, room) => n + room.shifts.length - room.found.length, 0),
    foundAll: () => rooms.reduce((n, room) => n + room.found.length, 0),
    mark: (x, y, panel) => mark(x, y, panel),
    useHint: () => useHint(),
    tick: (dt) => tick(dt),
    restart: () => restart(),
  };
  restart();
  return run;

  function restart() {
    for (const room of rooms) room.found = [];
    Object.assign(run, {
      status: 'play', index: 0, clock: RUN.clock, score: 0, misses: 0, hints: RUN.hintsPerRoom,
      hintRing: null, foundRun: 0, lastFind: -99, elapsed: 0, cleared: [],
    });
    run.current = [];
  }

  function spend(seconds) {
    run.clock = Math.max(0, run.clock - seconds);
    if (run.clock === 0 && run.status === 'play') run.status = 'lost';
  }

  // Board coordinates. Returns 'find' | 'miss' | 'clear' | 'win' | null.
  function mark(boardX, boardY, panel) {
    if (run.status !== 'play') return null;
    const point = panel === undefined || panel === null
      ? platePoint(boardX, boardY)
      : { x: boardX, y: boardY, panel };
    if (!point) return null;
    if (panel !== undefined && panel !== null && (panel !== 0 && panel !== 1)) return null;

    let best = null;
    let reach = RUN.reach ** 2;
    for (const shift of run.here()) {
      if (run.current.includes(shift)) continue;
      const d = (shift.x - point.x) ** 2 + (shift.y - point.y) ** 2;
      if (d < reach) {
        reach = d;
        best = shift;
      }
    }
    if (!best) {
      run.misses++;
      run.foundRun = 0;
      spend(RUN.missSeconds);
      return 'miss';
    }
    run.current.push(best);
    run.room().found.push(best);
    if (run.hintRing?.shift === best) run.hintRing = null;
    const fast = run.elapsed - run.lastFind <= RUN.fastWindow;
    run.foundRun = fast ? run.foundRun + 1 : 1;
    run.lastFind = run.elapsed;
    run.score += RUN.findPoints + (run.foundRun > 1 ? RUN.fastPoints : 0);
    if (run.hidden()) return 'find';

    run.score += RUN.clearPoints;
    run.clock += RUN.roomBonus;
    run.cleared.push(run.index);
    if (run.index === rooms.length - 1) {
      run.status = 'won';
      return 'win';
    }
    run.index++;
    run.current = [];
    run.hints = RUN.hintsPerRoom;
    run.hintRing = null;
    return 'clear';
  }

  function useHint() {
    if (run.status !== 'play' || !run.hints) return null;
    const open = run.here().filter((shift) => !run.current.includes(shift));
    if (!open.length) return null;
    const after = run.hintRing ? open.findIndex((s) => s.box.y > run.hintRing.shift.box.y) : 0;
    const shift = open[after >= 0 ? after : 0];
    run.hints--;
    spend(RUN.hintSeconds);
    if (run.status !== 'play') return null;
    run.hintRing = { shift, life: RUN.hintRing };
    return shift;
  }

  function tick(dt) {
    if (run.status !== 'play' || !(dt > 0)) return;
    run.elapsed += dt;
    spend(dt);
    if (run.hintRing && (run.hintRing.life -= dt) <= 0) run.hintRing = null;
  }
}

export function clockText(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
