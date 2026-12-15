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
      x: 402,
      y: 262,
      r: 38,
      colour: '#ffe6a6',
      rays: 14,
      rayColour: '#ffbe5e',
    },
    {
      id: 'dawn-cloud-a',
      kind: 'cloud',
      x: 34,
      y: 152,
      w: 184,
      h: 48,
      colour: '#ffd9c4',
      alpha: 0.88,
    },
    {
      id: 'dawn-cloud-b',
      kind: 'cloud',
      x: 262,
      y: 96,
      w: 198,
      h: 54,
      colour: '#ffcfc0',
      alpha: 0.92,
    },
    {
      id: 'dawn-cloud-c',
      kind: 'cloud',
      x: 392,
      y: 140,
      w: 150,
      h: 44,
      colour: '#ffdcc6',
      alpha: 0.8,
    },
    { id: 'dawn-bird-a', kind: 'bird', x: 58, y: 214, size: 16, colour: '#2a1c34' },
    { id: 'dawn-bird-b', kind: 'bird', x: 96, y: 198, size: 14, colour: '#2a1c34' },
    { id: 'dawn-bird-c', kind: 'bird', x: 130, y: 220, size: 15, colour: '#2a1c34' },
    { id: 'dawn-bird-d', kind: 'bird', x: 166, y: 202, size: 13, colour: '#2a1c34' },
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
    {
      id: 'dawn-fence',
      kind: 'fence',
      x: -8,
      y: 376,
      w: 554,
      h: 38,
      posts: 13,
      colour: '#8a5a34',
    },
    { id: 'dawn-tree-left', kind: 'tree', x: 34, y: 412, h: 108, canopy: '#2b6b44', trunk: '#6b4a2f' },
    { id: 'dawn-tree-right', kind: 'tree', x: 462, y: 414, h: 78, canopy: '#2b6b44', trunk: '#6b4a2f' },
    { id: 'dawn-shadow-tent', kind: 'shadow', x: 232, y: 458, rx: 88, ry: 12, alpha: 0.2 },
    {
      id: 'dawn-marquee',
      kind: 'tent',
      x: 148,
      y: 452,
      w: 172,
      h: 106,
      skin: ['#e0442f', '#fdf6e6'],
      door: '#43284a',
      pennant: { dir: 1, colour: '#ffc93c' },
    },
    {
      id: 'dawn-balloon-main',
      kind: 'balloon',
      x: 252,
      y: 176,
      r: 62,
      tilt: -0.05,
      skin: ['#e63a2c', '#ffc93c', '#fdf6e6'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'dawn-balloon-left',
      kind: 'balloon',
      x: 90,
      y: 244,
      r: 32,
      tilt: 0.06,
      skin: ['#2f6fa8', '#ffc93c', '#fdf6e6'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'dawn-balloon-right',
      kind: 'balloon',
      x: 470,
      y: 196,
      r: 26,
      tilt: -0.04,
      skin: ['#f2a63c', '#e63a2c'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    { id: 'dawn-pole', kind: 'pole', x: 508, y: 348, h: 136, colour: '#8a5a34', width: 6 },
    { id: 'dawn-pole-flag', kind: 'flag', x: 508, y: 350, w: 26, h: 22, colour: '#ff5a3c' },
    {
      id: 'dawn-bunting',
      kind: 'bunting',
      x1: 8,
      y1: 26,
      x2: 530,
      y2: 36,
      sag: 24,
      flags: 15,
      colours: ['#ff5a3c', '#ffc93c', '#2fb07a', '#fdf6e6'],
      skip: -1,
    },
    { id: 'dawn-person-a', kind: 'person', x: 336, y: 480, h: 58, coat: '#2f5d8a', hat: '#f2a63c' },
    { id: 'dawn-person-b', kind: 'person', x: 374, y: 486, h: 50, coat: '#d9584a', hat: null },
    { id: 'dawn-person-c', kind: 'person', x: 410, y: 474, h: 44, coat: '#2fb07a', hat: '#fdf6e6' },
    {
      id: 'dawn-tuft-a',
      kind: 'tuft',
      x: 24,
      y: 502,
      colour: '#35703f',
      width: 4,
      blades: [{ x: 0, h: 12 }, { x: 1, h: 18 }, { x: 2, h: 10 }, { x: 3, h: 16 }, { x: 4, h: 11 }],
    },
    {
      id: 'dawn-tuft-b',
      kind: 'tuft',
      x: 366,
      y: 510,
      colour: '#35703f',
      width: 4,
      blades: [{ x: 0, h: 10 }, { x: 1, h: 17 }, { x: 2, h: 13 }, { x: 3, h: 9 }],
    },
    {
      id: 'dawn-tuft-c',
      kind: 'tuft',
      x: 486,
      y: 496,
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
        swap(target, 'dawn-sun', { colour: '#ff7a52', rayColour: '#ff5533' })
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
      id: 'dawn-balloon-shrank',
      label: 'The small balloon shrank',
      patch(target) {
        swap(target, 'dawn-balloon-left', { r: 17 })
      },
    },
  ]

  return { plan, changes }
}
