// The rules: one loft of three rooms, a clock that starts at two minutes and gains time for each room
// cleared, two hints a room, and the bookkeeping of which shift on which printing has been rung.
// Everything here is plain data, so the renderer only ever reads state and never writes it.
import {
  CLOCK_SECONDS, HINT_COST_SECONDS, HINTS_PER_ROOM, MISS_COST_SECONDS, ROOM_BONUS_SECONDS,
} from './config.js';
import { buildLoft } from './puzzle.js';

export const SCREEN = { TITLE: 'title', PLAY: 'play', ROOM_CLEAR: 'room-clear', WON: 'won', FAILED: 'failed' };

/** Start a run: the three puzzles of this seed, the clock, and an empty ring on every spot. */
export function createRun(seedRandom) {
  const rooms = buildLoft(seedRandom);
  return {
    rooms,
    room: 0,
    screen: SCREEN.TITLE,
    seconds: CLOCK_SECONDS,
    found: rooms.map(() => []),
    hints: HINTS_PER_ROOM,
    hintSpot: null,
    hintLeft: 0,
    burst: null,
    marks: 0,
    misses: 0,
    usedHints: 0,
    cleared: 0,
  };
}

/** How many changes are still unmarked in the room being played. */
export function remaining(run) {
  const room = run.rooms[run.room];
  return room.spots.length - run.found[run.room].length;
}

/** How many of the room's changes are already marked. */
export function foundIn(run, index = run.room) {
  return run.found[index].length;
}

/** Begin play: the title card gives way to the first room. */
export function begin(run) {
  run.screen = SCREEN.PLAY;
  run.clock = CLOCK_SECONDS;
  return run;
}

/**
 * A click or a keyed mark at a point of plate space: the nearest unmarked change inside the ring's
 * reach is rung on both printings; otherwise the clock pays for the miss.
 */
export function mark(run, x, y) {
  if (run.screen !== SCREEN.PLAY) return { hit: false, reason: 'not-playing' };
  const room = run.rooms[run.room];
  const held = run.found[run.room];
  let best = -1;
  let bestDistance = Infinity;
  for (let index = 0; index < room.spots.length; index += 1) {
    if (held.includes(index)) continue;
    const spot = room.spots[index];
    const dx = x - spot.cx;
    const dy = y - spot.cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const reach = Math.max(30, spot.reach);
    if (distance <= reach && distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  }
  if (best === -1) {
    run.misses += 1;
    run.seconds = Math.max(0, run.seconds - MISS_COST_SECONDS);
    if (run.seconds === 0) run.screen = SCREEN.FAILED;
    return { hit: false, reason: 'miss' };
  }
  held.push(best);
  run.marks += 1;
  run.burst = { room: run.room, index: best, left: 0.55, x: room.spots[best].cx, y: room.spots[best].cy };
  if (run.hintSpot === best) run.hintSpot = null;
  if (held.length === room.spots.length) {
    run.cleared += 1;
    if (run.room === run.rooms.length - 1) {
      run.screen = SCREEN.WON;
    } else {
      run.screen = SCREEN.ROOM_CLEAR;
      run.seconds += ROOM_BONUS_SECONDS;
    }
  }
  return { hit: true, index: best, spot: room.spots[best], cleared: run.screen !== SCREEN.PLAY };
}

/** Leave the cleared room for the next one, with fresh hints. */
export function nextRoom(run) {
  if (run.room < run.rooms.length - 1) {
    run.room += 1;
    run.hints = HINTS_PER_ROOM;
    run.hintSpot = null;
    run.screen = SCREEN.PLAY;
  }
  return run;
}

/** Ask for a hint: the next unmarked change is pulsed on both plates, for a few seconds of the clock. */
export function hint(run) {
  if (run.screen !== SCREEN.PLAY || run.hints === 0) return { shown: false };
  const room = run.rooms[run.room];
  const held = run.found[run.room];
  let next = -1;
  for (let index = 0; index < room.spots.length; index += 1) {
    if (!held.includes(index)) {
      next = index;
      break;
    }
  }
  if (next === -1) return { shown: false };
  run.hints -= 1;
  run.usedHints += 1;
  run.hintSpot = next;
  run.hintLeft = 4.5;
  run.seconds = Math.max(0, run.seconds - HINT_COST_SECONDS);
  if (run.seconds === 0) run.screen = SCREEN.FAILED;
  return { shown: true, index: next, spot: room.spots[next] };
}

/** Advance the clock and the short-lived effects. Returns the events that happened meanwhile. */
export function tick(run, dt) {
  const events = {};
  if (run.screen === SCREEN.PLAY) {
    run.seconds = Math.max(0, run.seconds - dt);
    if (run.seconds === 0) {
      run.screen = SCREEN.FAILED;
      events.failed = true;
    }
  }
  if (run.hintLeft > 0) {
    run.hintLeft -= dt;
    if (run.hintLeft <= 0) {
      run.hintLeft = 0;
      run.hintSpot = null;
    }
  }
  if (run.burst) {
    run.burst.left -= dt;
    if (run.burst.left <= 0) run.burst = null;
  }
  return events;
}

/** The score shown at the end: a find is worth ten, a hint costs four, a miss one. */
export function score(run) {
  return Math.max(0, run.marks * 10 - run.usedHints * 4 - run.misses);
}
