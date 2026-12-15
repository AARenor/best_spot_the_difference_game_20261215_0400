// Field 3 — Night Glow.
// A deep night sky with a bitten moon and stars, three balloons lit from
// inside with a glow, a dark ridge and field, a fence, a tent with a lit door,
// three people, lanterns on poles and one bird crossing the sky.

export const title = 'Night Glow'
export const kicker = 'FIELD 3 · NINE CHANGES'

function swap(plan, id, next) {
  const at = plan.findIndex((item) => item.id === id)
  if (at < 0) throw new Error('night plan has no item ' + id)
  plan[at] = { ...plan[at], ...next }
}

function drop(plan, id) {
  const at = plan.findIndex((item) => item.id === id)
  if (at < 0) throw new Error('night plan has no item ' + id)
  plan.splice(at, 1)
}

export function build() {
  const plan = [
    {
      id: 'night-sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      stops: [
        { at: 0, colour: '#0a1030' },
        { at: 0.42, colour: '#16204f' },
        { at: 0.72, colour: '#2a2f6b' },
        { at: 1, colour: '#4a3a6e' },
      ],
    },
    {
      id: 'night-moon-glow',
      kind: 'sun',
      x: 430,
      y: 96,
      r: 64,
      colour: '#2b3372',
      rays: 0,
      rayColour: '#2b3372',
    },
    {
      id: 'night-moon',
      kind: 'moon',
      x: 430,
      y: 96,
      r: 46,
      colour: '#ffe9a8',
      bite: '#16204f',
    },
    { id: 'night-star-a', kind: 'star', x: 62, y: 58, r: 11, colour: '#fdf6e6' },
    { id: 'night-star-b', kind: 'star', x: 152, y: 108, r: 8, colour: '#fdf6e6' },
    { id: 'night-star-c', kind: 'star', x: 246, y: 52, r: 10, colour: '#fdf6e6' },
    { id: 'night-star-d', kind: 'star', x: 322, y: 148, r: 7, colour: '#fdf6e6' },
    { id: 'night-star-e', kind: 'star', x: 500, y: 214, r: 9, colour: '#fdf6e6' },
    { id: 'night-star-f', kind: 'star', x: 26, y: 182, r: 7, colour: '#fdf6e6' },
    { id: 'night-star-g', kind: 'star', x: 386, y: 246, r: 8, colour: '#fdf6e6' },
    { id: 'night-bird', kind: 'bird', x: 176, y: 192, size: 26, colour: '#05081a' },
    {
      id: 'night-ridge',
      kind: 'band',
      x: -70,
      y: 300,
      w: 690,
      h: 140,
      rise: 28,
      colour: '#221b3e',
    },
    {
      id: 'night-balloon-main',
      kind: 'balloon',
      x: 236,
      y: 176,
      r: 60,
      tilt: -0.04,
      skin: ['#e0392b', '#ffc93c', '#fdf6e6'],
      basket: '#5a3a22',
      gores: 4,
      glow: '#ffb347',
    },
    {
      id: 'night-balloon-left',
      kind: 'balloon',
      x: 78,
      y: 262,
      r: 36,
      tilt: 0.06,
      skin: ['#2fb07a', '#ffc93c', '#fdf6e6'],
      basket: '#5a3a22',
      gores: 4,
      glow: '#ffd98a',
    },
    {
      id: 'night-balloon-right',
      kind: 'balloon',
      x: 462,
      y: 288,
      r: 30,
      tilt: -0.05,
      skin: ['#f2a63c', '#e0392b'],
      basket: '#5a3a22',
      gores: 4,
      glow: '#ffb347',
    },
    {
      id: 'night-field',
      kind: 'field',
      x: 0,
      y: 352,
      w: 538,
      h: 168,
      colour: '#1d4a3a',
      stripe: '#276048',
      stripes: 7,
    },
    {
      id: 'night-fence',
      kind: 'fence',
      x: -6,
      y: 372,
      w: 552,
      h: 38,
      posts: 13,
      colour: '#4a3222',
    },
    { id: 'night-shadow-tent', kind: 'shadow', x: 148, y: 486, rx: 92, ry: 12, alpha: 0.3 },
    {
      id: 'night-tent',
      kind: 'tent',
      x: 62,
      y: 482,
      w: 172,
      h: 108,
      skin: ['#7a3f6b', '#fdf6e6'],
      door: '#ffd166',
      pennant: { dir: 1, colour: '#ffc93c' },
    },
    { id: 'night-person-a', kind: 'person', x: 288, y: 500, h: 56, coat: '#2f5d8a', hat: '#ffc93c' },
    { id: 'night-person-b', kind: 'person', x: 326, y: 508, h: 48, coat: '#d9584a', hat: null },
    { id: 'night-person-c', kind: 'person', x: 360, y: 496, h: 52, coat: '#2fb07a', hat: '#fdf6e6' },
    { id: 'night-pole-a', kind: 'pole', x: 24, y: 352, h: 148, colour: '#4a3222', width: 6 },
    {
      id: 'night-lantern-a',
      kind: 'lantern',
      x: 27,
      y: 344,
      r: 15,
      colour: '#ffd166',
      glow: '#ffb347',
      lit: true,
    },
    { id: 'night-pole-b', kind: 'pole', x: 512, y: 348, h: 152, colour: '#4a3222', width: 6 },
    {
      id: 'night-lantern-b',
      kind: 'lantern',
      x: 511,
      y: 340,
      r: 17,
      colour: '#ffd166',
      glow: '#ffb347',
      lit: true,
    },
    { id: 'night-pole-c', kind: 'pole', x: 436, y: 396, h: 104, colour: '#4a3222', width: 6 },
    {
      id: 'night-lantern-c',
      kind: 'lantern',
      x: 436,
      y: 388,
      r: 14,
      colour: '#ff9a4a',
      glow: '#ff8a3c',
      lit: true,
    },
    {
      id: 'night-tuft-a',
      kind: 'tuft',
      x: 236,
      y: 512,
      colour: '#1f5537',
      width: 4,
      blades: [{ x: 0, h: 12 }, { x: 1, h: 18 }, { x: 2, h: 10 }, { x: 3, h: 16 }],
    },
    {
      id: 'night-tuft-b',
      kind: 'tuft',
      x: 396,
      y: 508,
      colour: '#1f5537',
      width: 4,
      blades: [{ x: 0, h: 14 }, { x: 1, h: 10 }, { x: 2, h: 17 }, { x: 3, h: 12 }],
    },
    {
      id: 'night-grain',
      kind: 'grain',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      count: 1000,
      colour: '#fdf6e6',
      alpha: 0.05,
    },
  ]

  const changes = [
    {
      id: 'night-lantern-out',
      label: 'A lantern went out',
      patch(target) {
        swap(target, 'night-lantern-b', { lit: false, glow: null })
      },
    },
    {
      id: 'night-moon-bite',
      label: 'The moon took a bigger bite',
      patch(target) {
        swap(target, 'night-moon', { r: 38, bite: '#16204f' })
      },
    },
    {
      id: 'night-door',
      label: 'The tent door went dark',
      patch(target) {
        swap(target, 'night-tent', { door: '#3a2340' })
      },
    },
    {
      id: 'night-glow',
      label: 'A balloon stopped glowing',
      patch(target) {
        swap(target, 'night-balloon-left', { glow: null })
      },
    },
    {
      id: 'night-fence-gone',
      label: 'The fence went missing',
      patch(target) {
        drop(target, 'night-fence')
      },
    },
    {
      id: 'night-coat',
      label: 'A coat turned gold',
      patch(target) {
        swap(target, 'night-person-c', { coat: '#ffc93c' })
      },
    },
    {
      id: 'night-balloon-swell',
      label: 'The right balloon swelled',
      patch(target) {
        swap(target, 'night-balloon-right', { r: 44 })
      },
    },
    {
      id: 'night-star-grew',
      label: 'A star grew bigger',
      patch(target) {
        swap(target, 'night-star-a', { r: 22 })
      },
    },
    {
      id: 'night-lantern-swell',
      label: 'The near lantern grew',
      patch(target) {
        swap(target, 'night-lantern-a', { r: 24 })
      },
    },
  ]

  return { plan, changes }
}
