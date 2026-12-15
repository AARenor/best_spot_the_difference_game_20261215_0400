import { byId } from '../plan.js';

export const title = 'Noon Regatta';
export const kicker = 'FIELD 2 · SEVEN CHANGES';

export function build() {
  const plan = [
    { id: 'noon-sky', kind: 'sky', x: 0, y: 0, w: 538, h: 520, stops: [{ at: 0, colour: '#0961ca' }, { at: 0.31, colour: '#24a5ef' }, { at: 0.66, colour: '#8ce9ef' }, { at: 1, colour: '#cbf4da' }] },
    { id: 'high-cloud-base', kind: 'cloud', x: 219, y: 79, w: 167, h: 37, colour: '#a3e4ff', alpha: 0.86 },
    { id: 'high-cloud', kind: 'cloud', x: 215, y: 70, w: 164, h: 43, colour: '#fffaf0', alpha: 1 },
    { id: 'east-cloud-base', kind: 'cloud', x: 472, y: 163, w: 150, h: 46, colour: '#b5ebfb', alpha: 0.93 },
    { id: 'east-cloud', kind: 'cloud', x: 468, y: 151, w: 153, h: 52, colour: '#fffaf0', alpha: 1 },
    { id: 'west-cloud-base', kind: 'cloud', x: 69, y: 201, w: 152, h: 33, colour: '#bbecf7', alpha: 0.9 },
    { id: 'west-cloud', kind: 'cloud', x: 66, y: 192, w: 148, h: 39, colour: '#fffaf0', alpha: 1 },
    { id: 'far-cloud', kind: 'cloud', x: 363, y: 231, w: 82, h: 19, colour: '#eafbf4', alpha: 0.73 },
    { id: 'gull-one', kind: 'bird', x: 171, y: 148, size: 12, colour: '#16588f' },
    { id: 'gull-two', kind: 'bird', x: 191, y: 140, size: 9, colour: '#16588f' },
    { id: 'gull-three', kind: 'bird', x: 206, y: 151, size: 7, colour: '#16588f' },
    { id: 'far-balloon', kind: 'balloon', x: 425, y: 72, r: 34, tilt: 0.12, skin: ['#382c83', '#694bca', '#a28af2', '#f7d8ff'], basket: '#633e31', gores: 7, glow: '#fff1c8' },
    { id: 'middle-balloon', kind: 'balloon', x: 281, y: 181, r: 44, tilt: 0.08, skin: ['#007f87', '#19beae', '#9de299', '#fff0aa'], basket: '#724531', gores: 7, glow: '#fff6cf' },
    { id: 'lead-balloon', kind: 'balloon', x: 90, y: 107, r: 48, tilt: -0.12, skin: ['#e64135', '#f76c3d', '#ffab46', '#ffe6a4'], basket: '#69412c', gores: 8, glow: '#fff8d5' },
    { id: 'distant-west', kind: 'band', x: -40, y: 290, w: 355, h: 230, rise: 63, colour: '#3e95a8' },
    { id: 'distant-east', kind: 'band', x: 207, y: 277, w: 385, h: 243, rise: 38, colour: '#488e9b' },
    { id: 'sunlit-ridge', kind: 'band', x: 176, y: 303, w: 408, h: 217, rise: 42, colour: '#7fa94e' },
    { id: 'near-ridge', kind: 'band', x: -58, y: 317, w: 432, h: 203, rise: 54, colour: '#9ab847' },
    { id: 'rally-field', kind: 'field', x: 0, y: 313, w: 538, h: 207, colour: '#d9ca50', stripe: '#ebd56f', stripes: 6 },
    { id: 'right-meadow', kind: 'hill', x: 426, y: 451, w: 194, h: 69, colour: '#b6ba48' },
    { id: 'left-meadow', kind: 'hill', x: -67, y: 479, w: 239, h: 41, colour: '#b5ba4a' },
    { id: 'parade-lane', kind: 'path', x: 364, y: 313, w: 253, h: 207, colour: '#f5dc8c' },
    { id: 'left-fence', kind: 'fence', x: -14, y: 347, w: 91, h: 21, posts: 6, colour: '#fff0bc' },
    { id: 'right-fence', kind: 'fence', x: 476, y: 369, w: 77, h: 22, posts: 5, colour: '#fff0bc' },
    { id: 'mast', kind: 'pole', x: 399, y: 209, h: 87, colour: '#334d56', width: 4 },
    { id: 'course-flag', kind: 'flag', x: 401, y: 209, w: 61, h: 31, colour: '#fa573d' },
    { id: 'marquee-shadow', kind: 'shadow', x: 143, y: 374, rx: 120, ry: 16, alpha: 0.21 },
    { id: 'marquee', kind: 'tent', x: 136, y: 372, w: 216, h: 110, skin: ['#fbefc2', '#ed5946'], door: '#6e3738', pennant: { dir: 1, colour: '#fcd34b' } },
    { id: 'tree-shadow', kind: 'shadow', x: 488, y: 434, rx: 42, ry: 10, alpha: 0.19 },
    { id: 'orchard-tree', kind: 'tree', x: 494, y: 430, h: 88, canopy: '#417e50', trunk: '#754b39' },
    { id: 'west-bunting-post', kind: 'pole', x: 260, y: 297, h: 74, colour: '#80563d', width: 5 },
    { id: 'east-bunting-post', kind: 'pole', x: 472, y: 294, h: 77, colour: '#80563d', width: 5 },
    { id: 'rally-bunting', kind: 'bunting', x1: 260, y1: 299, x2: 472, y2: 296, sag: 26, flags: 9, colours: ['#ed5a42', '#286ab9', '#fff1ba', '#e89a2e'], skip: [] },
    { id: 'back-left-shadow', kind: 'shadow', x: 283, y: 415, rx: 12, ry: 4, alpha: 0.18 },
    { id: 'back-left-spectator', kind: 'person', x: 281, y: 413, h: 41, coat: '#e65f4b', hat: '#f8df99', skin: '#9a523a' },
    { id: 'back-right-shadow', kind: 'shadow', x: 392, y: 426, rx: 14, ry: 4, alpha: 0.18 },
    { id: 'back-right-spectator', kind: 'person', x: 387, y: 423, h: 45, coat: '#349486', hat: '#613e64', skin: '#f4b37f' },
    { id: 'west-spectator-shadow', kind: 'shadow', x: 230, y: 442, rx: 14, ry: 4, alpha: 0.21 },
    { id: 'west-spectator', kind: 'person', x: 225, y: 439, h: 47, coat: '#8c4866', hat: '#f1a339', skin: '#d88c5d' },
    { id: 'east-spectator-shadow', kind: 'shadow', x: 448, y: 467, rx: 15, ry: 5, alpha: 0.21 },
    { id: 'east-spectator', kind: 'person', x: 443, y: 464, h: 53, coat: '#db7450', hat: '#fff0b3', skin: '#754330' },
    { id: 'front-spectator-shadow', kind: 'shadow', x: 332, y: 475, rx: 19, ry: 5, alpha: 0.23 },
    { id: 'front-spectator', kind: 'person', x: 326, y: 471, h: 66, coat: '#254c9d', hat: '#263971', skin: '#ab6647' },
    { id: 'sign-shadow', kind: 'shadow', x: 106, y: 485, rx: 70, ry: 9, alpha: 0.17 },
    { id: 'sign-leg-left', kind: 'pole', x: 46, y: 443, h: 41, colour: '#774e38', width: 7 },
    { id: 'sign-leg-right', kind: 'pole', x: 149, y: 443, h: 41, colour: '#774e38', width: 7 },
    { id: 'rally-sign', kind: 'sign', x: 28, y: 420, w: 139, h: 49, colour: '#28486d', ink: '#fff1b7', text: 'RALLY', size: 26 },
    { id: 'left-grass', kind: 'tuft', x: 14, y: 501, colour: '#778b42', width: 2, blades: [{ x: -4, h: 14 }, { x: 0, h: 21 }, { x: 5, h: 10 }] },
    { id: 'warm-grass', kind: 'tuft', x: 177, y: 504, colour: '#ad8d37', width: 2, blades: [{ x: -3, h: 9 }, { x: 3, h: 16 }, { x: 7, h: 12 }] },
    { id: 'east-grass', kind: 'tuft', x: 492, y: 491, colour: '#778b42', width: 2, blades: [{ x: -5, h: 13 }, { x: 1, h: 19 }, { x: 6, h: 11 }] },
    { id: 'corner-grass', kind: 'tuft', x: 520, y: 514, colour: '#839043', width: 2, blades: [{ x: -4, h: 12 }, { x: 3, h: 20 }, { x: 6, h: 17 }] },
    { id: 'poster-grain', kind: 'grain', x: 0, y: 0, w: 538, h: 520, count: 2400, colour: '#452d38', alpha: 0.05 },
  ];

  const changes = [
    { id: 'balloon-blue', label: 'The left balloon turns blue.', patch(plan) { byId(plan, 'lead-balloon').skin = ['#1555a5', '#257ec9', '#49c5db', '#b8f1f0']; } },
    { id: 'flag-purple', label: 'The flag on the tall mast turns purple.', patch(plan) { byId(plan, 'course-flag').colour = '#67398d'; } },
    { id: 'marquee-stripes', label: 'The marquee’s red stripes turn blue.', patch(plan) { byId(plan, 'marquee').skin = ['#fbefc2', '#285db0']; } },
    { id: 'missing-pennants', label: 'Two pennants are missing from the bunting.', patch(plan) { byId(plan, 'rally-bunting').skip = [3, 4]; } },
    { id: 'tree-orange', label: 'The tree’s leaves turn orange.', patch(plan) { byId(plan, 'orchard-tree').canopy = '#db6938'; } },
    { id: 'sign-missing-y', label: 'The Y is missing from the RALLY sign.', patch(plan) { byId(plan, 'rally-sign').text = 'RALL'; } },
    { id: 'spectator-gold', label: 'The front spectator’s blue coat and hat turn gold.', patch(plan) { Object.assign(byId(plan, 'front-spectator'), { coat: '#e99a19', hat: '#ffdc51' }); } },
  ];

  return { plan, changes };
}
