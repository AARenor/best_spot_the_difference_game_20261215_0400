import {
  BURST_SECONDS, CHIP_SECONDS, CLEAR_POINTS, CLOCK_SECONDS, FIND_POINTS, HINT_RING_SECONDS,
  HINT_SECONDS, HINTS_PER_ROOM, HIT_REACH, MISS_SECONDS, PLATE_SIZE, PLATE_X, PLATE_Y,
  ROOM_BONUS_SECONDS, STREAK_STEP_POINTS, STREAK_WINDOW,
} from './config.js';
import { dealRoom, ROOMS } from './rooms/index.js';

export function platePoint(x, y) {
  const localY = y - PLATE_Y;
  if (localY < 0 || localY >= PLATE_SIZE) return null;
  for (let panel = 0; panel < PLATE_X.length; panel++) {
    const localX = x - PLATE_X[panel];
    if (localX >= 0 && localX < PLATE_SIZE) return { x: localX, y: localY, panel };
  }
  return null;
}

export function createRun(seed = 1) {
  let currentFound;
  let total;
  let streakLife;
  const run = {
    seed, rooms: deal(seed), restart, tap, useHint, tick,
    room: () => run.rooms[run.index],
    scene: () => run.status,
    key: () => run.room().id,
    here: () => run.room().shifts,
    foundHere: () => currentFound,
    remaining: () => run.here().length - currentFound.length,
    totalRemaining: () => total - run.found.length,
    totalFound: () => run.found.length,
    totalShifts: () => total,
    openTitle: () => { run.status = 'title'; },
  };
  restart();
  run.status = 'title';
  return run;

  function deal(value) {
    return ROOMS.map((room, index) => dealRoom(room, value, index));
  }

  function restart(nextSeed = run.seed) {
    if (nextSeed !== run.seed) {
      run.rooms = deal(nextSeed);
      run.seed = nextSeed;
    }
    total = run.rooms.reduce((sum, room) => sum + room.shifts.length, 0);
    currentFound = [];
    streakLife = 0;
    Object.assign(run, {
      status: 'play', index: 0, found: [], clock: CLOCK_SECONDS, hints: HINTS_PER_ROOM,
      hintRing: null, score: 0, streak: 0, misses: 0, burst: null, chips: [],
      shake: 0, flash: 0, missPoint: null,
    });
  }

  function spend(seconds) {
    run.clock = Math.max(0, run.clock - seconds);
    if (run.clock === 0) run.status = 'lost';
  }

  // With a panel, the coordinates are plate-local; without one they are board coordinates.
  function tap(x, y, panel) {
    if (run.status !== 'play') return null;
    if (panel === undefined) {
      const point = platePoint(x, y);
      if (!point) return null;
      ({ x, y, panel } = point);
    } else if (panel === 'left' || panel === 'right') {
      panel = panel === 'left' ? 0 : 1;
    }
    if ((panel !== 0 && panel !== 1) || !(x >= 0 && x < PLATE_SIZE && y >= 0 && y < PLATE_SIZE)) return null;

    let nearest = null;
    let distance = HIT_REACH ** 2;
    for (const shift of run.here()) {
      if (currentFound.includes(shift)) continue;
      const d = (shift.x - x) ** 2 + (shift.y - y) ** 2;
      if (d > distance || (nearest && d === distance)) continue;
      nearest = shift;
      distance = d;
    }
    if (!nearest) {
      run.misses++;
      run.streak = streakLife = 0;
      run.shake = 0.26;
      run.flash = 0.34;
      run.missPoint = { x, y, panel };
      spend(MISS_SECONDS);
      return 'miss';
    }

    currentFound.push(nearest);
    run.found.push(nearest);
    if (run.hintRing?.shift === nearest) run.hintRing = null;
    run.streak++;
    streakLife = STREAK_WINDOW;
    const points = FIND_POINTS + (run.streak - 1) * STREAK_STEP_POINTS;
    run.score += points;
    run.burst = { shift: nearest, roomIndex: run.index, life: BURST_SECONDS };
    const chip = { shift: nearest, panel, roomIndex: run.index, points, life: CHIP_SECONDS, clear: false };
    run.chips.push(chip);
    if (run.remaining()) return 'find';

    run.score += CLEAR_POINTS;
    run.clock += ROOM_BONUS_SECONDS;
    chip.clear = true;
    if (run.index === run.rooms.length - 1) {
      run.status = 'won';
      return 'win';
    }
    run.index++;
    currentFound = [];
    run.hints = HINTS_PER_ROOM;
    run.hintRing = null;
    run.shake = run.flash = 0;
    run.missPoint = null;
    return 'clear';
  }

  function useHint() {
    if (run.status !== 'play' || !run.hints) return null;
    const shifts = run.here();
    const start = run.hintRing ? shifts.indexOf(run.hintRing.shift) + 1 : 0;
    for (let i = 0; i < shifts.length; i++) {
      const shift = shifts[(start + i) % shifts.length];
      if (currentFound.includes(shift)) continue;
      run.hints--;
      spend(HINT_SECONDS);
      if (run.status === 'lost') return null;
      run.hintRing = { shift, life: HINT_RING_SECONDS };
      return shift;
    }
    return null;
  }

  function tick(dt) {
    if (run.status !== 'play' || !(dt > 0)) return;
    spend(dt);
    if (streakLife > 0 && (streakLife -= dt) <= 0) run.streak = 0;
    if (run.hintRing && (run.hintRing.life -= dt) <= 0) run.hintRing = null;
    if (run.burst && (run.burst.life -= dt) <= 0) run.burst = null;
    run.shake = Math.max(0, run.shake - dt);
    run.flash = Math.max(0, run.flash - dt);
    if (!run.flash) run.missPoint = null;
    for (let i = run.chips.length - 1; i >= 0; i--) {
      if ((run.chips[i].life -= dt) <= 0) run.chips.splice(i, 1);
    }
  }
}
