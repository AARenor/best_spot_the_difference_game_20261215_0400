// Field 1 — the launch field at first light: a low sun with rays, one big
// red-and-gold balloon up with two smaller ones, a striped marquee, bunting
// across the top, a fence, three people and a flock of birds.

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
      id: 'sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      stops: [
        { at: 0, colour: '#243a63' },
        { at: 0.44, colour: '#6b4a7a' },
        { at: 0.76, colour: '#c96a63' },
        { at: 1, colour: '#ffc07a' },
      ],
    },
    {
      id: 'ridge',
      kind: 'band',
      x: -60,
      y: 312,
      w: 660,
      h: 140,
      rise: 30,
      colour: '#5b4a63',
    },
    {
      id: 'hill-left',
      kind: 'hill',
      x: -70,
      y: 326,
      w: 290,
      h: 150,
      colour: '#4a3f56',
    },
    {
      id: 'hill-right',
      kind: 'hill',
      x: 296,
      y: 320,
      w: 290,
      h: 160,
      colour: '#4a3f56',
    },
    {
      id: 'sun',
      kind: 'sun',
      x: 392,
      y: 272,
      r: 32,
      colour: '#ffd68a',
      rays: 12,
      rayColour: '#ffc06a',
    },
    {
      id: 'cloud-c',
      kind: 'cloud',
      x: 140,
      y: 88,
      w: 116,
      h: 32,
      colour: '#f6d9c8',
      alpha: 0.9,
    },
    {
      id: 'cloud-b',
      kind: 'cloud',
      x: 302,
      y: 100,
      w: 172,
      h: 42,
      colour: '#f6d9c8',
      alpha: 0.9,
    },
    {
      id: 'cloud-a',
      kind: 'cloud',
      x: 30,
      y: 158,
      w: 160,
      h: 40,
      colour: '#ffd9c0',
      alpha: 0.85,
    },
    { id: 'bird-1', kind: 'bird', x: 318, y: 178, size: 12, colour: '#2a2030' },
    { id: 'bird-2', kind: 'bird', x: 342, y: 166, size: 10, colour: '#2a2030' },
    { id: 'bird-3', kind: 'bird', x: 366, y: 184, size: 11, colour: '#2a2030' },
    { id: 'bird-4', kind: 'bird', x: 390, y: 170, size: 9, colour: '#2a2030' },
    { id: 'bird-5', kind: 'bird', x: 414, y: 188, size: 12, colour: '#2a2030' },

    {
      id: 'ground',
      kind: 'field',
      x: 0,
      y: 352,
      w: 538,
      h: 168,
      colour: '#4a7a52',
      stripe: '#5d8f5f',
      stripes: 6,
    },
    {
      id: 'track',
      kind: 'path',
      x: 116,
      y: 402,
      w: 286,
      h: 118,
      colour: '#c39a68',
    },
    {
      id: 'fence',
      kind: 'fence',
      x: 18,
      y: 392,
      w: 502,
      h: 36,
      posts: 9,
      colour: '#8a5a34',
    },

    { id: 'shadow-tent', kind: 'shadow', x: 226, y: 456, rx: 78, ry: 11, alpha: 0.18 },

    { id: 'tree-left', kind: 'tree', x: 44, y: 412, h: 90, canopy: '#2f5a3a', trunk: '#6b4a2f' },
    { id: 'tree-right', kind: 'tree', x: 462, y: 414, h: 64, canopy: '#2f5a3a', trunk: '#6b4a2f' },

    {
      id: 'marquee',
      kind: 'tent',
      x: 150,
      y: 452,
      w: 150,
      h: 96,
      skin: ['#d9584a', '#f7ead3'],
      door: '#40283a',
      pennant: { dir: 1, colour: '#ffc93c' },
    },

    {
      id: 'balloon-main',
      kind: 'balloon',
      x: 250,
      y: 190,
      r: 56,
      tilt: -0.06,
      skin: ['#d9483c', '#ffc93c', '#f7ead3'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'balloon-left',
      kind: 'balloon',
      x: 98,
      y: 236,
      r: 26,
      tilt: 0.05,
      skin: ['#2f6fa8', '#ffc93c', '#f7ead3'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },
    {
      id: 'balloon-right',
      kind: 'balloon',
      x: 486,
      y: 170,
      r: 22,
      tilt: -0.04,
      skin: ['#f2b13c', '#d9483c'],
      basket: '#8a5a34',
      gores: 4,
      glow: null,
    },

    { id: 'pole', kind: 'pole', x: 508, y: 336, h: 128, colour: '#8a5a34', width: 5 },
    { id: 'pole-flag', kind: 'flag', x: 512, y: 340, w: 22, h: 18, colour: '#ff5a3c' },

    {
      id: 'bunting',
      kind: 'bunting',
      x1: 16,
      y1: 20,
      x2: 522,
      y2: 28,
      sag: 16,
      flags: 14,
      colours: ['#ff5a3c', '#ffc93c', '#2fb07a', '#fdf6e6'],
      skip: -1,
    },

    { id: 'person-a', kind: 'person', x: 330, y: 472, h: 52, coat: '#2f5d8a', hat: '#f2b13c' },
    { id: 'person-b', kind: 'person', x: 364, y: 476, h: 46, coat: '#d9584a', hat: null },
    { id: 'person-c', kind: 'person', x: 470, y: 464, h: 40, coat: '#2fb07a', hat: '#f7ead3' },

    {
      id: 'tuft-a',
      kind: 'tuft',
      x: 60,
      y: 498,
      colour: '#3a6b45',
      width: 3,
      blades: [{ x: 0, h: 10 }, { x: 1, h: 14 }, { x: 2, h: 8 }, { x: 3, h: 12 }, { x: 4, h: 9 }],
    },
    {
      id: 'tuft-b',
      kind: 'tuft',
      x: 388,
      y: 504,
      colour: '#3a6b45',
      width: 3,
      blades: [{ x: 0, h: 8 }, { x: 1, h: 13 }, { x: 2, h: 11 }, { x: 3, h: 7 }],
    },
    {
      id: 'tuft-c',
      kind: 'tuft',
      x: 498,
      y: 492,
      colour: '#3a6b45',
      width: 3,
      blades: [{ x: 0, h: 12 }, { x: 1, h: 9 }, { x: 2, h: 14 }, { x: 3, h: 10 }],
    },

    {
      id: 'grain',
      kind: 'grain',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      count: 900,
      colour: '#151b28',
      alpha: 0.05,
    },
  ]

  const changes = [
    {
      id: 'dawn-gore',
      label: 'A gore turned teal',
      patch(target) {
        swap(target, 'balloon-main', { skin: ['#d9483c', '#2fb07a', '#f7ead3'] })
      },
    },
    {
      id: 'dawn-sun',
      label: 'The sun turned coral',
      patch(target) {
        swap(target, 'sun', { colour: '#ff8a5c', rayColour: '#ff6a4a' })
      },
    },
    {
      id: 'dawn-cloud',
      label: 'A cloud drifted off',
      patch(target) {
        drop(target, 'cloud-b')
      },
    },
    {
      id: 'dawn-balloon',
      label: 'The right balloon swelled',
      patch(target) {
        swap(target, 'balloon-right', { r: 32 })
      },
    },
    {
      id: 'dawn-fence',
      label: 'The fence went missing',
      patch(target) {
        drop(target, 'fence')
      },
    },
  ]

  return { plan, changes }
}
