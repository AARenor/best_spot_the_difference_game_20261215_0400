import { printProps } from '../board.js';
import { SUNLIT } from '../config.js';
import { bakeryShell, cabinet, ledge, runner, shadow } from '../furnish.js';
import { disc, poly, rect, strokeLine } from '../paint.js';
import { hang, rest } from '../props.js';

const shelf = 354;
const counter = 476;
const props = [
  hang('picture', 32, 24, 1),
  hang('bell', 123, 55, 1, 2),
  hang('sign', 48, 147, 1),
  hang('casement', 214, 47, 1, 2),
  hang('lamp', 426, 0, 1, 2),
  hang('clock', 532, 47, 1, 2),
  hang('slate', 463, 139, 1, 2),
  hang('tag', 112, 249, 1),
  rest('jar', 199, shelf, 1, 2),
  rest('cloche', 280, shelf, 1, 2),
  rest('cup', 395, shelf, 1, 2),
  rest('bag', 504, shelf, 1, 2),
  rest('loafboard', 203, counter, 1, 2),
  rest('till', 371, counter, 1),
  rest('herb', 515, counter, 1, 2),
  rest('peel', 25, 465, 1),
  rest('mat', 38, 521, 1),
  rest('cat', 454, 603, 1, 2),
];

function shopDoor(ctx, p) {
  rect(ctx, 22, 113, 165, 332, p.endgrain, 7);
  rect(ctx, 29, 122, 151, 313, p.forest, 4);
  rect(ctx, 40, 135, 128, 187, p.sky, 4);
  strokeLine(ctx, [[47, 201], [66, 185]], p.cream);
  strokeLine(ctx, [[47, 218], [80, 190]], p.cream);
  poly(ctx, [[41, 282], [70, 260], [98, 280], [127, 259], [167, 283], [167, 320], [41, 320]], p.roof);
  strokeLine(ctx, [[58, 287], [70, 287], [70, 303]], p.cream);
  rect(ctx, 39, 242, 130, 10, p.sage, 2);
  rect(ctx, 40, 351, 53, 71, p.sage, 4);
  rect(ctx, 106, 351, 62, 71, p.sage, 4);
  rect(ctx, 147, 326, 16, 16, p.endgrain, 3);
  disc(ctx, 155, 334, 5, p.gold);
  rect(ctx, 18, 437, 174, 13, p.honey, 3);
}

export default {
  id: 'window', name: 'Front Window', hour: '07:00', grade: 'tricky', count: 12,
  palette: SUNLIT, props, pool: props,
  draw(ctx, editions, palette = SUNLIT) {
    bakeryShell(ctx, palette, 437, 420);
    shopDoor(ctx, palette);
    ledge(ctx, palette, 191, shelf, 412);
    runner(ctx, palette, 202, 554, 388, 57);
    shadow(ctx, 396, 558, 210);
    cabinet(ctx, palette, 188, counter, 416, 556);
    shadow(ctx, 65, 464, 38);
    shadow(ctx, 522, 601, 70);
    printProps(ctx, palette, props, editions);
  },
};
