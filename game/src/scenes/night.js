import { byId } from '../plan.js';

export const title = 'Night Glow';
export const kicker = 'FIELD 3 · NINE CHANGES';

export function build() {
  const plan = [
    { id: 'sky', kind: 'sky', x: 0, y: 0, w: 538, h: 520, stops: [
      { at: 0, colour: '#10133f' },
      { at: 0.39, colour: '#242159' },
      { at: 0.65, colour: '#512964' },
      { at: 1, colour: '#9a476e' },
    ] },
    { id: 'moon', kind: 'moon', x: 82, y: 98, r: 36, colour: '#fff2bb', bite: '#18194a' },
    { id: 'big-star', kind: 'star', x: 475, y: 58, r: 13, colour: '#fff1be' },
    { id: 'star-a', kind: 'star', x: 31, y: 43, r: 4, colour: '#afa1dd' },
    { id: 'star-b', kind: 'star', x: 137, y: 47, r: 5, colour: '#ffcba5' },
    { id: 'star-c', kind: 'star', x: 203, y: 31, r: 3, colour: '#b5c7f1' },
    { id: 'star-d', kind: 'star', x: 254, y: 68, r: 6, colour: '#dbcbf4' },
    { id: 'star-e', kind: 'star', x: 327, y: 33, r: 4, colour: '#f5cbba' },
    { id: 'star-f', kind: 'star', x: 395, y: 69, r: 8, colour: '#b5def1' },
    { id: 'star-g', kind: 'star', x: 520, y: 94, r: 4, colour: '#d8b8ec' },
    { id: 'star-h', kind: 'star', x: 131, y: 173, r: 5, colour: '#e9b5df' },
    { id: 'star-i', kind: 'star', x: 292, y: 125, r: 4, colour: '#f6c3a9' },
    { id: 'star-j', kind: 'star', x: 380, y: 120, r: 3, colour: '#beabd9' },
    { id: 'star-k', kind: 'star', x: 511, y: 199, r: 6, colour: '#e5c4db' },
    { id: 'star-l', kind: 'star', x: 54, y: 200, r: 5, colour: '#c4b8db' },
    { id: 'star-m', kind: 'star', x: 292, y: 258, r: 4, colour: '#e7bdc8' },
    { id: 'night-bird', kind: 'bird', x: 328, y: 99, size: 33, colour: '#d5a5cb' },
    { id: 'west-cloud', kind: 'cloud', x: 76, y: 238, w: 139, h: 24, colour: '#9c568c', alpha: 0.38 },
    { id: 'east-cloud', kind: 'cloud', x: 501, y: 239, w: 125, h: 18, colour: '#c16d9a', alpha: 0.38 },
    { id: 'ridge-cloud', kind: 'cloud', x: 263, y: 284, w: 169, h: 14, colour: '#bd729f', alpha: 0.26 },

    { id: 'far-ridge', kind: 'band', x: -67, y: 325, w: 472, h: 195, rise: 69, colour: '#55406f' },
    { id: 'far-east-ridge', kind: 'band', x: 242, y: 328, w: 358, h: 192, rise: 64, colour: '#493b6a' },
    { id: 'purple-ridge', kind: 'hill', x: -73, y: 338, w: 384, h: 70, colour: '#34315d' },
    { id: 'indigo-ridge', kind: 'hill', x: 302, y: 350, w: 284, h: 66, colour: '#2c3059' },
    { id: 'field', kind: 'field', x: 0, y: 348, w: 538, h: 172, colour: '#242b4d', stripe: '#31375a', stripes: 6 },
    { id: 'walkway', kind: 'path', x: 320, y: 352, w: 179, h: 174, colour: '#54415d' },
    { id: 'left-bank', kind: 'hill', x: -49, y: 502, w: 284, h: 38, colour: '#1c2845' },
    { id: 'right-bank', kind: 'hill', x: 407, y: 509, w: 165, h: 31, colour: '#1b2944' },

    { id: 'gold-balloon', kind: 'balloon', x: 219, y: 153, r: 55, tilt: -0.12, skin: ['#77235f', '#ca396b', '#ffbc55', '#ef7351'], basket: '#b06f53', gores: 8, glow: '#ffac63' },
    { id: 'plum-balloon', kind: 'balloon', x: 350, y: 207, r: 38, tilt: 0.10, skin: ['#3d2868', '#8955b1', '#dd79ae', '#a463b1'], basket: '#a66b68', gores: 7, glow: '#ec8ea6' },
    { id: 'jade-balloon', kind: 'balloon', x: 455, y: 146, r: 33, tilt: 0.15, skin: ['#145268', '#228582', '#add891', '#4ab098'], basket: '#a97054', gores: 6, glow: '#f8bf79' },

    { id: 'windbreak', kind: 'fence', x: -17, y: 373, w: 277, h: 32, posts: 9, colour: '#56517a' },
    { id: 'left-cypress', kind: 'tree', x: 18, y: 363, h: 74, canopy: '#242e50', trunk: '#574567' },
    { id: 'east-cypress', kind: 'tree', x: 524, y: 392, h: 109, canopy: '#222f4c', trunk: '#4c3b55' },
    { id: 'east-sapling', kind: 'tree', x: 502, y: 386, h: 61, canopy: '#2e3b58', trunk: '#624866' },
    { id: 'string-post', kind: 'pole', x: 171, y: 302, h: 72, colour: '#5d4a75', width: 4 },
    { id: 'opening-flags', kind: 'bunting', x1: 23, y1: 292, x2: 171, y2: 302, sag: 14, flags: 6, colours: ['#cc6a86', '#d39a67', '#5a9c9b', '#a779ae'], skip: [] },

    { id: 'west-pool', kind: 'cloud', x: 83, y: 422, w: 133, h: 20, colour: '#df8957', alpha: 0.31 },
    { id: 'west-pool-core', kind: 'cloud', x: 84, y: 422, w: 78, h: 10, colour: '#ffbd70', alpha: 0.29 },
    { id: 'path-pool', kind: 'cloud', x: 282, y: 408, w: 123, h: 20, colour: '#e38761', alpha: 0.31 },
    { id: 'path-pool-core', kind: 'cloud', x: 284, y: 409, w: 71, h: 11, colour: '#ffc47a', alpha: 0.29 },
    { id: 'tent-pool', kind: 'cloud', x: 396, y: 431, w: 174, h: 27, colour: '#ed8e63', alpha: 0.42 },
    { id: 'tent-pool-core', kind: 'cloud', x: 396, y: 426, w: 103, h: 14, colour: '#ffd280', alpha: 0.5 },
    { id: 'tent-shadow', kind: 'shadow', x: 399, y: 418, rx: 91, ry: 13, alpha: 0.26 },
    { id: 'tent', kind: 'tent', x: 397, y: 418, w: 164, h: 104, skin: ['#6c2b64', '#b34572', '#d96978', '#85335f'], door: '#ffdc89', pennant: { dir: 1, colour: '#f4ac63' } },

    { id: 'west-post', kind: 'pole', x: 82, y: 346, h: 78, colour: '#825b66', width: 5 },
    { id: 'west-lantern', kind: 'lantern', x: 82, y: 340, r: 18, colour: '#ffb154', glow: '#ffaa55', lit: true },
    { id: 'path-post', kind: 'pole', x: 282, y: 346, h: 64, colour: '#98707c', width: 4 },
    { id: 'path-lantern', kind: 'lantern', x: 282, y: 340, r: 13, colour: '#ffd38a', glow: '#ffbd65', lit: true },
    { id: 'east-post', kind: 'pole', x: 497, y: 384, h: 46, colour: '#916175', width: 4 },
    { id: 'east-lantern', kind: 'lantern', x: 497, y: 378, r: 12, colour: '#ffc978', glow: '#ff9b69', lit: true },

    { id: 'west-guest-shadow', kind: 'shadow', x: 146, y: 434, rx: 18, ry: 5, alpha: 0.32 },
    { id: 'west-guest', kind: 'person', x: 141, y: 432, h: 44, coat: '#e59869', hat: '#8b557d', skin: '#bd785b' },
    { id: 'centre-guest-shadow', kind: 'shadow', x: 228, y: 420, rx: 15, ry: 4, alpha: 0.31 },
    { id: 'centre-guest', kind: 'person', x: 228, y: 419, h: 38, coat: '#6cb4ae', hat: '#4a3c6b', skin: '#f0b281' },
    { id: 'east-guest-shadow', kind: 'shadow', x: 477, y: 495, rx: 23, ry: 6, alpha: 0.34 },
    { id: 'east-guest', kind: 'person', x: 470, y: 493, h: 65, coat: '#f3a652', hat: '#665186', skin: '#c8876e' },

    { id: 'sign-leg-left', kind: 'pole', x: 33, y: 464, h: 42, colour: '#685470', width: 5 },
    { id: 'sign-leg-right', kind: 'pole', x: 106, y: 464, h: 39, colour: '#685470', width: 5 },
    { id: 'field-sign', kind: 'sign', x: 18, y: 452, w: 104, h: 32, colour: '#28747c', ink: '#ffe5ae', text: 'GLOW FIELD', size: 11 },
    { id: 'marker-post', kind: 'pole', x: 306, y: 453, h: 55, colour: '#8b6a83', width: 4 },
    { id: 'marker-flag', kind: 'flag', x: 307, y: 455, w: 56, h: 27, colour: '#db698e' },

    { id: 'left-reeds', kind: 'tuft', x: 1, y: 511, colour: '#4b536b', width: 2, blades: [{ x: -5, h: 11 }, { x: 2, h: 20 }, { x: 8, h: 13 }, { x: 6, h: 7 }] },
    { id: 'sign-reeds', kind: 'tuft', x: 115, y: 514, colour: '#475772', width: 2, blades: [{ x: -7, h: 10 }, { x: -3, h: 17 }, { x: 5, h: 12 }, { x: 9, h: 15 }] },
    { id: 'violet-reeds', kind: 'tuft', x: 164, y: 465, colour: '#624c72', width: 2, blades: [{ x: -4, h: 7 }, { x: 1, h: 14 }, { x: 6, h: 9 }] },
    { id: 'mid-reeds', kind: 'tuft', x: 215, y: 514, colour: '#665477', width: 2, blades: [{ x: -9, h: 13 }, { x: 0, h: 24 }, { x: 6, h: 16 }, { x: 7, h: 10 }] },
    { id: 'flag-reeds', kind: 'tuft', x: 302, y: 513, colour: '#9c6c7f', width: 2, blades: [{ x: -7, h: 7 }, { x: 1, h: 14 }, { x: 8, h: 9 }] },
    { id: 'amber-reeds', kind: 'tuft', x: 414, y: 469, colour: '#99657d', width: 2, blades: [{ x: -5, h: 7 }, { x: 2, h: 12 }, { x: 7, h: 9 }] },
    { id: 'east-reeds', kind: 'tuft', x: 500, y: 513, colour: '#4f6176', width: 2, blades: [{ x: -8, h: 14 }, { x: 1, h: 22 }, { x: 6, h: 15 }, { x: 11, h: 20 }, { x: 7, h: 10 }] },
    { id: 'grain', kind: 'grain', x: 0, y: 0, w: 538, h: 520, count: 2400, colour: '#f8d3df', alpha: 0.05 },
  ];

  const changes = [
    { id: 'copper-moon', label: 'The crescent moon turns orange.', patch(plan) { byId(plan, 'moon').colour = '#ff924e'; } },
    { id: 'growing-star', label: 'The bright star on the upper right grows bigger.', patch(plan) { byId(plan, 'big-star').r = 25; } },
    { id: 'turquoise-panels', label: 'The largest balloon’s gold panels turn turquoise.', patch(plan) { byId(plan, 'gold-balloon').skin = ['#77235f', '#ca396b', '#62e4de', '#ef7351']; } },
    { id: 'magenta-balloon', label: 'The rightmost balloon turns magenta.', patch(plan) { byId(plan, 'jade-balloon').skin = ['#742656', '#b64282', '#f4a8cc', '#ce639f']; } },
    { id: 'pink-lantern', label: 'The left lantern turns pink.', patch(plan) { const lantern = byId(plan, 'west-lantern'); lantern.colour = '#ff72c6'; lantern.glow = '#ff72c6'; } },
    { id: 'teal-door', label: 'The tent doorway glows turquoise.', patch(plan) { byId(plan, 'tent').door = '#60e8d5'; } },
    { id: 'purple-coat', label: 'The guest on the right wears a purple coat.', patch(plan) { byId(plan, 'east-guest').coat = '#ab76dc'; } },
    { id: 'burgundy-sign', label: 'The GLOW FIELD sign turns burgundy.', patch(plan) { byId(plan, 'field-sign').colour = '#993c63'; } },
    { id: 'lime-flag', label: 'The foreground flag turns lime green.', patch(plan) { byId(plan, 'marker-flag').colour = '#bcda75'; } },
  ];

  return { plan, changes };
}
