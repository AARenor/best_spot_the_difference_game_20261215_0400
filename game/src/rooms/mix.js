import { printProps } from '../board.js';
import { DOUGH } from '../config.js';
import { bakeryShell, cabinet, ledge, runner, shadow } from '../furnish.js';
import { hang, rest } from '../props.js';

const shelf = 282;
const counter = 412;
const props = [
  hang('casement', 34, 30, 1, 2),
  hang('clock', 253, 48, 1, 2),
  hang('lamp', 367, 0, 1, 2),
  hang('apron', 491, 111, 1),
  hang('picture', 388, 178, 1),
  rest('jar', 48, shelf, 1, 2),
  rest('tin', 145, shelf, 1, 2),
  rest('bowls', 253, shelf, 1, 2),
  rest('flour', 85, counter, 1),
  rest('mixer', 205, counter, 1),
  rest('loafboard', 363, counter, 1, 2),
  rest('stool', 27, 590, 1),
  rest('cat', 438, 583, 1, 2),
];

export default {
  id: 'mix', name: 'Mix Counter', hour: '05:40', grade: 'quiet', count: 6,
  palette: DOUGH, props, pool: props,
  draw(ctx, editions, palette = DOUGH) {
    bakeryShell(ctx, palette, 452, 434);
    runner(ctx, palette, 43, 537, 538, 65);
    ledge(ctx, palette, 35, shelf, 329);
    shadow(ctx, 311, 528, 272);
    cabinet(ctx, palette, 48, counter, 530, 527);
    shadow(ctx, 71, 588, 46);
    shadow(ctx, 507, 582, 69);
    printProps(ctx, palette, props, editions);
  },
};
