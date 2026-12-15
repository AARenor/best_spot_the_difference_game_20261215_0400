import { printProps } from '../board.js';
import { EMBER } from '../config.js';
import { bakeryShell, cabinet, ledge, runner, shadow } from '../furnish.js';
import { hang, rest } from '../props.js';

const high = 249;
const low = 358;
const side = 318;
const counter = 462;
const props = [
  hang('panrail', 38, 65, 1, 2),
  hang('clock', 222, 49, 1, 2),
  hang('lamp', 317, 0, 1, 2),
  hang('casement', 421, 44, 1, 2),
  rest('tin', 50, high, 1, 2),
  rest('bowls', 148, high, 1, 2),
  rest('jar', 278, high, 1, 2),
  rest('loafboard', 42, low, 1, 2),
  rest('bag', 216, low, 1, 2),
  hang('tag', 307, high + 11, 1),
  rest('cloche', 405, side, 1, 2),
  rest('cup', 514, side, 1, 2),
  rest('flour', 97, counter, 1),
  rest('till', 366, counter, 1),
  rest('herb', 518, counter, 1, 2),
  rest('stool', 30, 592, 1),
  rest('cat', 407, 599, 1, 2),
];

export default {
  id: 'racks', name: 'Cooling Racks', hour: '06:15', grade: 'busy', count: 9,
  palette: EMBER, props, pool: props,
  draw(ctx, editions, palette = EMBER) {
    bakeryShell(ctx, palette, 447, 429);
    runner(ctx, palette, 48, 549, 523, 61);
    ledge(ctx, palette, 27, high, 356);
    ledge(ctx, palette, 27, low, 356);
    ledge(ctx, palette, 397, side, 211);
    shadow(ctx, 335, 551, 270);
    cabinet(ctx, palette, 66, counter, 536, 550);
    shadow(ctx, 75, 591, 46);
    shadow(ctx, 478, 598, 70);
    printProps(ctx, palette, props, editions);
  },
};
