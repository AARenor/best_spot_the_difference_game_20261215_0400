import { byId } from '../plan.js';

export const title = 'Dawn Launch';
export const kicker = 'FIELD 1 · FIVE CHANGES';

export function build() {
  const plan = [
    { id: 'sky', kind: 'sky', x: 0, y: 0, w: 538, h: 520, stops: [
      { at: 0, colour: '#e77c79' },
      { at: 0.44, colour: '#ffac84' },
      { at: 0.69, colour: '#ffdb99' },
      { at: 1, colour: '#ffe5ae' },
    ] },
    { id: 'high-haze', kind: 'cloud', x: 153, y: 106, w: 171, h: 18, colour: '#ffe1a5', alpha: 0.48 },
    { id: 'west-haze', kind: 'cloud', x: 15, y: 230, w: 151, h: 25, colour: '#ffe9b8', alpha: 0.67 },
    { id: 'east-haze', kind: 'cloud', x: 493, y: 201, w: 107, h: 15, colour: '#ffe2a8', alpha: 0.68 },
    { id: 'rising-sun', kind: 'sun', x: 431, y: 255, r: 43, colour: '#fff2b0', rays: 14, rayColour: '#ffcc73' },
    { id: 'far-ridge', kind: 'band', x: -72, y: 298, w: 688, h: 100, rise: 35, colour: '#c87e7a' },
    { id: 'middle-ridge', kind: 'band', x: -84, y: 321, w: 512, h: 77, rise: 37, colour: '#926c79' },
    { id: 'eastern-hill', kind: 'hill', x: 254, y: 323, w: 326, h: 45, colour: '#527b77' },
    { id: 'western-hill', kind: 'hill', x: -116, y: 332, w: 435, h: 37, colour: '#39887a' },
    { id: 'launch-field', kind: 'field', x: 0, y: 330, w: 538, h: 190, colour: '#208573', stripe: '#3e9b7c', stripes: 6 },
    { id: 'track', kind: 'path', x: 272, y: 331, w: 133, h: 189, colour: '#dabc83' },

    { id: 'western-balloon', kind: 'balloon', x: 122, y: 199, r: 40, tilt: -0.13, skin: ['#286d7b', '#56aea0', '#ffe8a6', '#1d5769'], basket: '#703e42', gores: 7 },
    { id: 'eastern-balloon', kind: 'balloon', x: 467, y: 112, r: 26, tilt: 0.12, skin: ['#93465d', '#cb576a', '#ffbc80', '#6c425c'], basket: '#69414b', gores: 6 },
    { id: 'lead-balloon', kind: 'balloon', x: 297, y: 163, r: 80, tilt: -0.08, skin: ['#9d283e', '#e44742', '#ffbd59', '#f77548'], basket: '#61363c', gores: 8, glow: '#ffc467' },
    { id: 'bird-one', kind: 'bird', x: 430, y: 172, size: 15, colour: '#69485c' },
    { id: 'bird-two', kind: 'bird', x: 454, y: 163, size: 13, colour: '#69485c' },
    { id: 'bird-three', kind: 'bird', x: 474, y: 177, size: 18, colour: '#69485c' },
    { id: 'bird-four', kind: 'bird', x: 499, y: 165, size: 12, colour: '#69485c' },
    { id: 'bird-five', kind: 'bird', x: 517, y: 174, size: 9, colour: '#69485c' },

    { id: 'west-tree', kind: 'tree', x: 34, y: 339, h: 42, canopy: '#285e5d', trunk: '#4c4a4b' },
    { id: 'east-tree', kind: 'tree', x: 511, y: 335, h: 35, canopy: '#225b58', trunk: '#48494b' },
    { id: 'east-sapling', kind: 'tree', x: 483, y: 335, h: 22, canopy: '#2c6861', trunk: '#48494b' },
    { id: 'paddock-fence', kind: 'fence', x: 366, y: 358, w: 163, h: 31, posts: 7, colour: '#543e46' },
    { id: 'tent-shadow', kind: 'shadow', x: 133, y: 417, rx: 99, ry: 13, alpha: 0.22 },
    { id: 'marquee', kind: 'tent', x: 117, y: 414, w: 158, h: 95, skin: ['#f8db94', '#dc574b'], door: '#633e47', pennant: { dir: 1, colour: '#e94c4c' } },
    { id: 'field-sign', kind: 'sign', x: 18, y: 449, w: 70, h: 27, colour: '#f5cb83', ink: '#543e46', text: 'LAUNCH', size: 11 },
    { id: 'marshal', kind: 'person', x: 208, y: 432, h: 44, coat: '#eeb65b', hat: '#634151', skin: '#bd7354' },
    { id: 'walker', kind: 'person', x: 292, y: 373, h: 31, coat: '#a34453', hat: '#f7d795', skin: '#87524a' },
    { id: 'spectator', kind: 'person', x: 409, y: 480, h: 59, coat: '#f3bb59', hat: '#963849', skin: '#9e5d49' },

    { id: 'back-grass', kind: 'tuft', x: 335, y: 390, colour: '#1e685d', width: 2, blades: [{ x: -5, h: 8 }, { x: 1, h: 12 }, { x: 5, h: 7 }] },
    { id: 'track-grass', kind: 'tuft', x: 182, y: 479, colour: '#abd38b', width: 2, blades: [{ x: -5, h: 10 }, { x: 0, h: 14 }, { x: 5, h: 9 }] },
    { id: 'left-grass', kind: 'tuft', x: 10, y: 520, colour: '#175b55', width: 3, blades: [{ x: -7, h: 18 }, { x: -3, h: 31 }, { x: 2, h: 25 }, { x: 7, h: 16 }] },
    { id: 'brush-grass', kind: 'tuft', x: 103, y: 508, colour: '#a6cf83', width: 2, blades: [{ x: -5, h: 8 }, { x: 0, h: 16 }, { x: 5, h: 12 }] },
    { id: 'right-grass', kind: 'tuft', x: 497, y: 515, colour: '#15594f', width: 3, blades: [{ x: -8, h: 18 }, { x: -3, h: 28 }, { x: 2, h: 34 }, { x: 8, h: 21 }, { x: 12, h: 15 }] },
    { id: 'edge-grass', kind: 'tuft', x: 514, y: 440, colour: '#b0d38a', width: 2, blades: [{ x: -4, h: 7 }, { x: 0, h: 12 }, { x: 7, h: 9 }] },
    { id: 'launch-bunting', kind: 'bunting', x1: -19, y1: 12, x2: 554, y2: -4, sag: 49, flags: 13, colours: ['#9e3149', '#ffdc88', '#216d70', '#e9524d'], skip: [] },
    { id: 'print-grain', kind: 'grain', x: 0, y: 0, w: 538, h: 520, count: 2400, colour: '#542d40', alpha: 0.05 },
  ];

  const changes = [
    {
      id: 'lead-gore', label: 'A gold panel on the big balloon turned teal.',
      patch(plan) {
        const balloon = byId(plan, 'lead-balloon');
        balloon.skin = balloon.skin.with(2, '#247d80');
      },
    },
    {
      id: 'missing-bunting', label: 'A teal flag is missing from the bunting.',
      patch(plan) { byId(plan, 'launch-bunting').skip = [2]; },
    },
    {
      id: 'marquee-stripes', label: 'The marquee’s red stripes turned blue.',
      patch(plan) {
        const tent = byId(plan, 'marquee');
        tent.skin = tent.skin.with(1, '#256984');
      },
    },
    {
      id: 'fence-paint', label: 'The paddock fence was painted cream.',
      patch(plan) { byId(plan, 'paddock-fence').colour = '#ffdda2'; },
    },
    {
      id: 'spectator-moved', label: 'The spectator in yellow moved to the right.',
      patch(plan) { byId(plan, 'spectator').x += 38; },
    },
  ];

  return { plan, changes };
}
