// The three prints in the order they are hunted, each paired with its own palette.

import { ROOMS } from '../palette.js';
import boxoffice from './boxoffice.js';
import booth from './booth.js';
import house from './house.js';

const raw = [boxoffice, booth, house];

export const PLATES = raw.map((plate, i) => ({
  key: plate.key,
  name: ROOMS[i].name,
  subtitle: ROOMS[i].subtitle,
  diffs: plate.diffs,
  paint: plate.paint,
  room: ROOMS[i],
}));
