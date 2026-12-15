// Field 3 — night glow: a deep night sky with a bitten moon and stars, three
// balloons lit from inside, lanterns on poles, a tent with a lit door, a fence,
// three people and a lone bird.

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
      id: 'sky',
      kind: 'sky',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      stops: [
        { at: 0, colour: '#0a1030' },
        { at: 0.5, colour: '#191c46' },
        { at: 0.82, colour: '#2c2a5c' },
        { at: 1, colour: '#40376b' },
      ],
    },
    {
      id: 'ridge',
      kind: 'band',
      x: -50,
      y: 306,
      w: 640,
      h: 140,
      rise: 28,
      colour: '#20223f',
    },
    {
      id: 'hill-left',
      kind: 'hill',
      x: -60,
      y: 330,
      w: 280,
      h: 160,
      colour: '#1b2038',
    },
    {
      id: 'hill-right',
      kind: 'hill',
      x: 290,
      y: 324,
      w: 290,
      h: 170,
      colour: '#1b2038',
    },

    { id: 'moon', kind: 'moon', x: 430, y: 96, r: 38, colour: '#fdf3d2', bite: '#0f1636' },

    { id: 'star-1', kind: 'star', x: 62, y: 54, r: 11, colour: '#fff6d8' },
    { id: 'star-2', kind: 'star', x: 152, y: 104, r: 7, colour: '#ffe9a8' },
    { id: 'star-3', kind: 'star', x: 238, y: 78, r: 9, colour: '#fff6d8' },
    { id: 'star-4', kind: 'star', x: 346, y: 124, r: 6, colour: '#ffe9a8' },
    { id: 'star-5', kind: 'star', x: 112, y: 198, r: 5, colour: '#fff6d8' },
    { id: 'star-6', kind: 'star', x: 508, y: 166, r: 8, colour: '#ffe9a8' },
    { id: 'star-7', kind: 'star', x: 34, y: 250, r: 6, colour: '#fff6d8' },

    { id: 'bird', kind: 'bird', x: 176, y: 84, size: 13, colour: '#c9d4ff' },

    {
      id: 'bunting',
      kind: 'bunting',
      x1: 24,
      y1: 14,
      x2: 514,
      y2: 18,
      sag: 10,
      flags: 14,
      colours: ['#ffc93c', '#ff5a3c', '#5fd0c4', '#fdf6e6'],
      skip: -1,
    },

    {
      id: 'ground',
      kind: 'field',
      x: 0,
      y: 352,
      w: 538,
      h: 168,
      colour: '#1d3a34',
      stripe: '#26493f',
      stripes: 6,
    },
    {
      id: 'track',
      kind: 'path',
      x: 78,
      y: 402,
      w: 330,
      h: 118,
      colour: '#3e3a58',
    },
    {
      id: 'fence',
      kind: 'fence',
      x: 10,
      y: 388,
      w: 518,
      h: 34,
      posts: 9,
      colour: '#4a3b52',
    },

    { id: 'shadow-tent', kind: 'shadow', x: 228, y: 458, rx: 80, ry: 11, alpha: 0.3 },

    { id: 'tree-left', kind: 'tree', x: 30, y: 414, h: 90, canopy: '#183c33', trunk: '#3a2c2f' },
    { id: 'tree-right', kind: 'tree', x: 512, y: 418, h: 66, canopy: '#183c33', trunk: '#3a2c2f' },

    { id: 'pole-left', kind: 'pole', x: 96, y: 300, h: 84, colour: '#3d3348', width: 6 },
    { id: 'lantern-left', kind: 'lantern', x: 96, y: 292, r: 13, colour: '#ffc96a', glow: '#ffc96a', lit: true },
    { id: 'pole-right', kind: 'pole', x: 452, y: 300, h: 84, colour: '#3d3348', width: 6 },
    { id: 'lantern-right', kind: 'lantern', x: 452, y: 292, r: 13, colour: '#ffc96a', glow: '#ffc96a', lit: true },

    {
      id: 'balloon-main',
      kind: 'balloon',
      x: 300,
      y: 220,
      r: 44,
      tilt: 0.04,
      skin: ['#ffb347', '#ff7a4d', '#fff0c4'],
      basket: '#5a4032',
      gores: 4,
      glow: '#ffb347',
    },
    {
      id: 'balloon-left',
      kind: 'balloon',
      x: 150,
      y: 214,
      r: 28,
      tilt: -0.05,
      skin: ['#5fd0c4', '#2f8f9a', '#d6fff4'],
      basket: '#5a4032',
      gores: 4,
      glow: '#5fd0c4',
    },
    {
      id: 'balloon-right',
      kind: 'balloon',
      x: 442,
      y: 202,
      r: 24,
      tilt: 0.06,
      skin: ['#d38bff', '#7a4fc0', '#f2dcff'],
      basket: '#5a4032',
      gores: 4,
      glow: '#d38bff',
    },

    {
      id: 'tent',
      kind: 'tent',
      x: 154,
      y: 454,
      w: 148,
      h: 96,
      skin: ['#3c4470', '#8e97d8'],
      door: '#ffd98a',
      pennant: { dir: 1, colour: '#ff5a3c' },
    },

    { id: 'person-a', kind: 'person', x: 330, y: 476, h: 54, coat: '#3f5fa8', hat: '#ffc93c' },
    { id: 'person-b', kind: 'person', x: 366, y: 480, h: 48, coat: '#a84f6e', hat: null },
    { id: 'person-c', kind: 'person', x: 480, y: 472, h: 44, coat: '#2fb07a', hat: '#fdf6e6' },

    {
      id: 'tuft-a',
      kind: 'tuft',
      x: 128,
      y: 500,
      colour: '#2a5448',
      width: 3,
      blades: [{ x: 0, h: 10 }, { x: 1, h: 14 }, { x: 2, h: 8 }, { x: 3, h: 12 }],
    },
    {
      id: 'tuft-b',
      kind: 'tuft',
      x: 396,
      y: 508,
      colour: '#2a5448',
      width: 3,
      blades: [{ x: 0, h: 9 }, { x: 1, h: 12 }, { x: 2, h: 7 }],
    },

    {
      id: 'grain',
      kind: 'grain',
      x: 0,
      y: 0,
      w: 538,
      h: 520,
      count: 1000,
      colour: '#0a0d1c',
      alpha: 0.07,
    },
  ]

  const changes = [
    {
      id: 'night-moon',
      label: 'The moon lost its bite',
      patch(target) {
        swap(target, 'moon', { bite: null })
      },
    },
    {
      id: 'night-lantern',
      label: 'A lantern went out',
      patch(target) {
        swap(target, 'lantern-right', { lit: false, glow: null })
      },
    },
    {
      id: 'night-glow',
      label: 'The big balloon turned green',
      patch(target) {
        swap(target, 'balloon-main', { skin: ['#6dff9e', '#3fbf7a', '#fff0c4'] })
      },
    },
    {
      id: 'night-door',
      label: 'The tent door went dark',
      patch(target) {
        swap(target, 'tent', { door: '#231f36' })
      },
    },
    {
      id: 'night-fence',
      label: 'The fence went missing',
      patch(target) {
        drop(target, 'fence')
      },
    },
    {
      id: 'night-star',
      label: 'A star grew bigger',
      patch(target) {
        swap(target, 'star-3', { r: 24 })
      },
    },
    {
      id: 'night-balloon-gone',
      label: 'The purple balloon slipped away',
      patch(target) {
        drop(target, 'balloon-right')
      },
    },
    {
      id: 'night-balloon-size',
      label: 'The teal balloon swelled',
      patch(target) {
        swap(target, 'balloon-left', { r: 40 })
      },
    },
    {
      id: 'night-person',
      label: 'A visitor grew taller',
      patch(target) {
        swap(target, 'person-a', { h: 74 })
      },
    },
  ]

  return { plan, changes }
}
