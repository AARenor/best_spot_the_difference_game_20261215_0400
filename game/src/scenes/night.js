// Field three, dusk: the night glow, when the balloons are lit from inside and the lanterns come on.
// Nine changes, and these are the ones that reward looking twice — a shade, a lamp gone out, a hat
// that is not there — while none of them is a cheat: each is a shape you can point at on both prints.
import { byId } from '../plan.js';

export const title = 'Night Glow';
export const kicker = 'FIELD 3 · NINE CHANGES';

export function build() {
  const plan = [
    {
      id: 'sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 360,
      stops: [
        { at: 0, colour: '#0d1233' },
        { at: 0.5, colour: '#2a2a68' },
        { at: 0.82, colour: '#6b3f86' },
        { at: 1, colour: '#c2607a' },
      ],
    },
    { id: 'moon', kind: 'moon', x: 430, y: 82, r: 34, colour: '#ffe9b8', bite: '#0f1636' },
    { id: 'star-1', kind: 'star', x: 84, y: 54, r: 11, colour: '#fff6d8' },
    { id: 'star-2', kind: 'star', x: 176, y: 96, r: 12, colour: '#ffe9b8' },
    { id: 'star-3', kind: 'star', x: 258, y: 44, r: 10, colour: '#fff6d8' },
    { id: 'star-4', kind: 'star', x: 332, y: 118, r: 12, colour: '#ffe9b8' },
    { id: 'ridge', kind: 'band', x: -20, y: 288, w: 580, h: 76, rise: 52, colour: '#26325f' },
    { id: 'field', kind: 'field', x: 0, y: 342, w: 538, h: 178, colour: '#2b6b56', stripe: '#235a4a', stripes: 5 },
    { id: 'path', kind: 'path', x: 96, y: 462, w: 320, h: 60, colour: '#6a5a52' },
    { id: 'pole-1', kind: 'pole', x: 40, y: 300, h: 98, colour: '#c9b48c', width: 6 },
    { id: 'lantern-1', kind: 'lantern', x: 40, y: 300, r: 8, colour: '#ffd166', glow: 'rgba(255,209,102,0.42)', lit: true },
    { id: 'pole-2', kind: 'pole', x: 268, y: 306, h: 92, colour: '#c9b48c', width: 6 },
    { id: 'lantern-2', kind: 'lantern', x: 268, y: 306, r: 8, colour: '#ffd166', glow: 'rgba(255,209,102,0.42)', lit: true },
    { id: 'pole-3', kind: 'pole', x: 500, y: 312, h: 88, colour: '#c9b48c', width: 6 },
    { id: 'lantern-3', kind: 'lantern', x: 500, y: 312, r: 8, colour: '#ffd166', glow: 'rgba(255,209,102,0.42)', lit: true },
    {
      id: 'tent-night',
      kind: 'tent',
      x: 154,
      y: 420,
      w: 190,
      h: 114,
      skin: ['#f0e6d2', '#c2456b'],
      door: '#ffd166',
      pennant: { dir: 1, colour: '#38b26a' },
    },
    { id: 'shadow-tent', kind: 'shadow', x: 154, y: 424, rx: 104, ry: 12, alpha: 0.3 },
    {
      id: 'balloon-glow-1',
      kind: 'balloon',
      x: 118,
      y: 178,
      r: 62,
      tilt: -0.05,
      skin: ['#ff9f43', '#ffe066', '#ff9f43', '#f7f3e6'],
      basket: '#5a3a22',
      gores: 4,
      glow: 'rgba(255,170,70,0.46)',
    },
    {
      id: 'balloon-glow-2',
      kind: 'balloon',
      x: 372,
      y: 218,
      r: 48,
      tilt: 0.09,
      skin: ['#e2453c', '#ffd166', '#e2453c', '#ffe9b8'],
      basket: '#5a3a22',
      gores: 4,
      glow: 'rgba(255,120,90,0.4)',
    },
    {
      id: 'balloon-glow-3',
      kind: 'balloon',
      x: 262,
      y: 132,
      r: 30,
      tilt: 0.03,
      skin: ['#38b26a', '#ffe066', '#38b26a', '#f7f3e6'],
      basket: '#5a3a22',
      gores: 4,
      glow: 'rgba(120,255,180,0.34)',
    },
    { id: 'shadow-1', kind: 'shadow', x: 118, y: 366, rx: 50, ry: 9, alpha: 0.26 },
    { id: 'fence', kind: 'fence', x: 18, y: 442, w: 190, h: 40, posts: 4, colour: '#9c8a6a' },
    { id: 'person-1', kind: 'person', x: 356, y: 498, h: 56, coat: '#e2453c', hat: '#ffd166', skin: '#e8b98e' },
    { id: 'person-2', kind: 'person', x: 396, y: 506, h: 60, coat: '#2f8ad6', hat: '#fff4e0', skin: '#e8b98e' },
    { id: 'person-3', kind: 'person', x: 438, y: 494, h: 52, coat: '#ffd166', hat: null, skin: '#e8b98e' },
    { id: 'bird-1', kind: 'bird', x: 210, y: 220, size: 9, colour: '#0f1636' },
    { id: 'tuft-1', kind: 'tuft', x: 462, y: 520, colour: '#1d4b3c', blades: [{ x: -4, h: 15 }, { x: 0, h: 21 }, { x: 5, h: 13 }] },
    { id: 'grain', kind: 'grain', x: 0, y: 0, w: 538, h: 520, count: 420, colour: '#ffffff', alpha: 0.045 },
  ];
  const changes = [
    {
      id: 'shade-shift',
      label: 'A gore darkened a shade',
      patch: (p) => {
        byId(p, 'balloon-glow-1').skin = ['#ff9f43', '#f2c14e', '#ff9f43', '#f7f3e6'];
      },
    },
    {
      id: 'lantern-out',
      label: 'A lantern went out',
      patch: (p) => {
        byId(p, 'lantern-2').lit = false;
      },
    },
    {
      id: 'hat-gone',
      label: 'A hat is missing',
      patch: (p) => {
        byId(p, 'person-1').hat = null;
      },
    },
    {
      id: 'door-colour',
      label: 'The tent door changed colour',
      patch: (p) => {
        byId(p, 'tent-night').door = '#2f8ad6';
      },
    },
    {
      id: 'star-gone',
      label: 'A star went out',
      patch: (p) => {
        const at = p.findIndex((item) => item.id === 'star-4');
        p.splice(at, 1);
      },
    },
    {
      id: 'moon-bite',
      label: 'The moon is whole',
      patch: (p) => {
        byId(p, 'moon').bite = null;
      },
    },
    {
      id: 'fence-colour',
      label: 'The fence changed colour',
      patch: (p) => {
        byId(p, 'fence').colour = '#7f8f6a';
      },
    },
    {
      id: 'pennant-colour',
      label: 'The pennant changed colour',
      patch: (p) => {
        byId(p, 'tent-night').pennant = { dir: 1, colour: '#ffd166' };
      },
    },
    {
      id: 'coat-colour',
      label: 'A coat changed colour',
      patch: (p) => {
        byId(p, 'person-2').coat = '#38b26a';
      },
    },
  ];
  return { plan, changes };
}
