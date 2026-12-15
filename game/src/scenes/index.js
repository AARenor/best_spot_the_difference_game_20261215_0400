// The three scenes on the night shift, in the order they are dealt. Each is a separate module with
// its own picture and its own list of shifts, so the run only needs the list.
import { scene as sortingRoom } from './sorting-room.js';
import { scene as stampCounter } from './stamp-counter.js';
import { scene as harbourWindowScene } from './harbour-window.js';

/** The run's scenes, easiest first: six, then eight, then ten shifts to catch. */
export const scenes = [sortingRoom, stampCounter, harbourWindowScene];

export const harbourWindow = { scenes };
