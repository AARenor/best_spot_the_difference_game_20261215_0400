// Field 1 — Dawn Launch.
// A launch field at first light: a low sun with rays, distance ridges, a green
// field with wide mown stripes, one big red-and-gold balloon up with two
// smaller ones, a striped marquee with a pennant, bunting across the top, a
// rope fence, three people and a flock of birds.

export const title = 'Dawn Launch'
export const kicker = 'FIELD 1 · FIVE CHANGES'

function swap(plan, id, next) {
  const at = plan.findIndex((item) => item.id === id)
  if (at < 0) throw new Error('dawn plan has no item ' + id)
  plan[at] = { ...plan[at], ...next }
}

function drop(plan, id) {
  const at = plan.findIndex((item) => item.id === id)
  if (at < 0) throw new Error('dawn plan has no item ' + id)
  plan.splice(at, 1)
}

export function build() {
  const plan = [
    {
      id: 'dawn-sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      stops: [
        { at: 0, colour: '#1d2a5c' },
        { at: 0.34, colour: '#5a3d7c' },
        { at: 0.6, colour: '#b9546e' },
        { at: 0.84, colour: '#ef8355' },
        { at: 1, colour: '#ffcd8a' },
      ],
    },
    {
      id: 'dawn-ridge-far',
      kind: 'band',
      x: -70,
      y: 288,
      w: 690,
      h: 160,
      rise: 36,
      colour: '#4d3b63',
    },
    {
      id: 'dawn-ridge-near',
      kind: 'band',
      x: -90,
      y: 314,
      w: 730,
      h: 150,
      rise: 22,
      colour: '#3d2f52',
    },
    {
      id: 'dawn-sun',
      kind: 'sun',
      x: 90,
      y: 250,
      r: 32,
      colour: '#ffe6a6',
      rays: 14,
      rayColour: '#ffbe5e',
    },
    {
      id: 'dawn-cloud-a',
      kind: 'cloud',
      x: 132,
      y: 96,
      w: 196,
      h: 52,
      colour: '#ffd9c4',
      alpha: 0.9,
    },
    {
      id: 'dawn-cloud-b',
      kind: 'cloud',
      x: 344,
      y: 108,
      w: 186,
      h: 48,
      colour: '#ffcfc0',
      alpha: 0.94,
    },
    {
      id: 'dawn-cloud-c',
      kind: 'cloud',
      x: 466,
      y: 82,
      w: 132,
      h: 40,
      colour: '#ffdcc6',
      alpha: 0.82,
    },
    { id: 'dawn-bird-a', kind: 'bird', x: 138, y: 176, size: 16, colour: '#2a1c34' },
    { id: 'dawn-bird-b', kind: 'bird', x: 166, y: 190, size: 14, colour: '#2a1c34' },
    { id: 'dawn-bird-c', kind: 'bird', x: 192, y: 172, size: 15, colour: '#2a1c34' },
    { id: 'dawn-bird-d', kind: 'bird', x: 218, y: 188, size: 13, colour: '#2a1c34' },
    {
      id: 'dawn-hill-left',
      kind: 'hill',
      x: -80,
      y: 330,
      w: 300,
      h: 150,
      colour: '#2f4a3c',
    },
    {
      id: 'dawn-hill-right',
      kind: 'hill',
      x: 308,
      y: 336,
      w: 300,
      h: 150,
      colour: '#2f4a3c',
    },
    {
      id: 'dawn-field',
      kind: 'field',
      x: 0,
      y: 358,
      w: 538,
      h: 162,
      colour: '#4f8f52',
      stripe: '#67a85f',
      stripes: 7,
    },
    { id: 'dawn-tree-left', kind: 'tree', x: 28, y: 418, h: 96, canopy: '#2b6b44', trunk: '#6b4a2f' },
    { id: 'dawn-shadow-tent', kind: 'shadow', x: 156, y: 462, rx: 88, ry: 12, alpha: 0.2 },
    {
      id: 'dawn-marquee',
      kind: 'tent',
      x: 70,
      y: 452,
      w: 172,
      h: 106,
      skin: ['#e0442f', '#fdf6e6'],
      door: '#43284a',
      pennant: { dir: 1, colour: '#ffc93c' },
    },
    {
      id: 'dawn-fence',
      kind: 'fence',
      x: 262,
      y: 386,
      w: 208,
      h: 38,
      posts: 7,
      colour: '#8a5a34',
    },
    {
      id: 'dawn-balloon-main',
      kind: 'balloon',
      x: 300,
      y: 182,
      r: 58,
      tilt: -0.05,
      skin: ['#e63a2c', '#ffc93c', '#fdf6e6'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'dawn-balloon-left',
      kind: 'balloon',
      x: 196,
      y: 268,
      r: 30,
      tilt: 0.06,
      skin: ['#2f6fa8', '#ffc93c', '#fdf6e6'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'dawn-balloon-right',
      kind: 'balloon',
      x: 476,
      y: 152,
      r: 24,
      tilt: -0.04,
      skin: ['#f2a63c', '#e63a2c'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    { id: 'dawn-pole', kind: 'pole', x: 504, y: 320, h: 176, colour: '#8a5a34', width: 6 },
    { id: 'dawn-pole-flag', kind: 'flag', x: 504, y: 324, w: 26, h: 22, colour: '#ff5a3c' },
    {
      id: 'dawn-bunting',
      kind: 'bunting',
      x1: 8,
      y1: 18,
      x2: 530,
      y2: 24,
      sag: 14,
      flags: 15,
      colours: ['#ff5a3c', '#ffc93c', '#2fb07a', '#fdf6e6'],
      skip: -1,
    },
    { id: 'dawn-person-a', kind: 'person', x: 330, y: 494, h: 56, coat: '#2f5d8a', hat: '#f2a63c' },
    { id: 'dawn-person-b', kind: 'person', x: 362, y: 500, h: 48, coat: '#d9584a', hat: null },
    { id: 'dawn-person-c', kind: 'person', x: 392, y: 488, h: 44, coat: '#2fb07a', hat: '#fdf6e6' },
    {
      id: 'dawn-tuft-a',
      kind: 'tuft',
      x: 18,
      y: 504,
      colour: '#35703f',
      width: 4,
      blades: [{ x: 0, h: 12 }, { x: 1, h: 18 }, { x: 2, h: 10 }, { x: 3, h: 16 }, { x: 4, h: 11 }],
    },
    {
      id: 'dawn-tuft-b',
      kind: 'tuft',
      x: 246,
      y: 512,
      colour: '#35703f',
      width: 4,
      blades: [{ x: 0, h: 10 }, { x: 1, h: 17 }, { x: 2, h: 13 }, { x: 3, h: 9 }],
    },
    {
      id: 'dawn-tuft-c',
      kind: 'tuft',
      x: 464,
      y: 510,
      colour: '#35703f',
      width: 4,
      blades: [{ x: 0, h: 14 }, { x: 1, h: 11 }, { x: 2, h: 18 }, { x: 3, h: 12 }],
    },
    {
      id: 'dawn-grain',
      kind: 'grain',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      count: 1000,
      colour: '#151b28',
      alpha: 0.05,
    },
  ]

  const changes = [
    {
      id: 'dawn-gore',
      label: 'A gore turned teal',
      patch(target) {
        swap(target, 'dawn-balloon-main', { skin: ['#e63a2c', '#2fb07a', '#fdf6e6'] })
      },
    },
    {
      id: 'dawn-sun-colour',
      label: 'The sun turned coral',
      patch(target) {
        swap(target, 'dawn-sun', { colour: '#ff5a3c' })
      },
    },
    {
      id: 'dawn-cloud-gone',
      label: 'A cloud drifted off',
      patch(target) {
        drop(target, 'dawn-cloud-b')
      },
    },
    {
      id: 'dawn-flags',
      label: 'Two flags went missing',
      patch(target) {
        swap(target, 'dawn-bunting', { skip: [12, 13] })
      },
    },
    {
      id: 'dawn-fence-gone',
      label: 'The fence went missing',
      patch(target) {
        drop(target, 'dawn-fence')
      },
    },
  ]

  return { plan, changes }
}
