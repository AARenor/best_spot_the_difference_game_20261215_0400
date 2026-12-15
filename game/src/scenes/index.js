import { scene as sortingRoom } from './sorting-room.js';
import { scene as stampCounter } from './stamp-counter.js';
import { scene as harbourWindow } from './harbour-window.js';

// The night route, in the order the post office closes down. Each scene raises the count of
// shifts on the plate, so the set is a ladder the player climbs: the room where the night starts
// is the easy plate, the window before dawn is the hard one.
const ladder = [
  { scene: sortingRoom, grade: 'QUIET' },
  { scene: stampCounter, grade: 'BUSY' },
  { scene: harbourWindow, grade: 'HARD' },
];

export const scenes = ladder.map(({ scene, grade }, i) => ({
  ...scene,
  grade,
  stop: i + 1,
}));
