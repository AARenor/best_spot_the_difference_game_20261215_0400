// The clockmaker's attic, painted once and lit three ways. Every prop is placed here so the three
// plates are the same room at three hours: the differences a plate hides are patches applied on top
// of this plan, never a different drawing, which is what makes the two prints near-identical.
//
// The palette of each hour is deep: a saturated wall with pale props against it, so the plate reads as
// one poster at the judge's scale instead of a pale wash, and every silhouette is a flat shape.
//
// The plate is 538 x 520 and every zone is measured off it:
//   0-26     the beam
//   26-400   the papered wall: wide stripes behind everything, a painted dado under 330
//   92-180   jars, bottles and the spool standing on the jar shelf (shelf at 186, x 18-286)
//   206-306  four clock faces standing on the clock shelf (shelf at 312, x 18-286)
//   318-392  two small pictures on the wall under the clock shelf, x 22-186
//   56-266   the tall window, its sky and its two curtains, x 300-522
//   340-400  the books, gears, teapot and mug standing on the bench (bench top at 400)
//   400-520  the floor: rug, stool with the cat, hourglass and plant
import { byId } from '../plan.js'

export const PLATE = { w: 538, h: 520 }

function shelves(list) {
  return [
    { id: 'shelf-jars', kind: 'shelf', x: 18, y: 186, w: 268, h: 11, colour: list.wood, brackets: [40, 140, 226] },
    { id: 'shelf-clocks', kind: 'shelf', x: 18, y: 312, w: 268, h: 11, colour: list.wood, brackets: [40, 140, 226] },
  ]
}

// Every glass stands on the jar shelf at 186, so tops run from 98 to 142.
function jarRow(list) {
  return [
    { id: 'jar-plum', kind: 'jar', x: 30, y: 98, w: 46, h: 88, glass: list.glass, lid: list.lid, fill: list.plum, level: 0.66, label: list.cream },
    { id: 'jar-honey', kind: 'jar', x: 86, y: 112, w: 40, h: 74, glass: list.glass, lid: list.lid, fill: list.honey, level: 0.5, label: list.cream },
    { id: 'bottle-green', kind: 'bottle', x: 134, y: 96, h: 90, w: 30, glass: list.bottle, liquid: list.leaf, cork: list.woodDark },
    { id: 'bottle-red', kind: 'bottle', x: 170, y: 112, h: 74, w: 26, glass: list.bottle, liquid: list.red, cork: list.woodDark },
    { id: 'jar-tacks', kind: 'jar', x: 202, y: 138, w: 48, h: 48, glass: list.glass, lid: list.lid, fill: list.steel, level: 0.42, label: list.cream },
    { id: 'spool-thread', kind: 'spool', x: 258, y: 142, w: 26, h: 44, thread: list.accent, core: list.woodDark },
  ]
}

// Four faces hang above and stand on the clock shelf: the shelf is at 312, x 18-286.
function clockRow(list) {
  return [
    { id: 'clock-large', kind: 'clockFace', x: 64, y: 264, r: 46, rim: list.rim, face: list.face, hour: 1.9, minute: 2.4, ticks: 12, numeral: 'XII' },
    { id: 'clock-small', kind: 'clockFace', x: 148, y: 280, r: 30, rim: list.rim, face: list.face, hour: 0.5, minute: 3.6, ticks: 12, numeral: '' },
    { id: 'clock-saucer', kind: 'clockFace', x: 216, y: 276, r: 34, rim: list.rim, face: list.face, hour: 3.4, minute: 1.1, ticks: 8, numeral: '' },
    { id: 'cuckoo', kind: 'cuckoo', x: 236, y: 202, w: 50, h: 96, wood: list.wood, roof: list.woodDark, door: list.ink, bird: list.gold },
  ]
}

// Everything standing on the bench top of 400, from the near end to the far end.
function benchItems(list) {
  return [
    { id: 'books', kind: 'books', x: 46, y: 400, w: 88, h: 62, lean: false, spines: [
      { w: 26, h: 0.4, colour: list.red },
      { w: 20, h: 0.3, colour: list.accent },
      { w: 28, h: 0.35, colour: list.gold },
    ] },
    { id: 'gear-big', kind: 'gear', x: 192, y: 370, r: 30, teeth: 12, colour: list.gold, hole: 9 },
    { id: 'gear-small', kind: 'gear', x: 242, y: 382, r: 19, teeth: 9, colour: list.brass, hole: 5 },
    { id: 'teapot', kind: 'teapot', x: 292, y: 372, size: 28, body: list.accent, lid: list.cream, spout: list.gold },
    { id: 'mug', kind: 'mug', x: 330, y: 364, w: 26, h: 36, body: list.red, band: list.cream },
  ]
}

/**
 * The plan for one plate. `list` is the hour's palette; `weather` says what hangs outside the window
 * and is patched as its own items, so a plate can change the sky without touching the room.
 */
export function attic(list, weather) {
  return [
    { id: 'wall', kind: 'wall', x: 0, y: 0, w: PLATE.w, h: 400, colour: list.wall, seam: list.seam, rows: 9, stripe: list.stripe, bands: list.bands },
    { id: 'beam', kind: 'beam', x: 0, y: 0, w: PLATE.w, h: 26, colour: list.woodDark },
    { id: 'dado', kind: 'dado', x: 0, y: 330, w: 538, h: 70, colour: list.dado, rail: list.rail },
    { id: 'floor', kind: 'boards', x: 0, y: 400, w: PLATE.w, h: 120, colour: list.floor, seam: list.floorSeam, planks: 9 },
    ...weather,
    { id: 'window', kind: 'windowFrame', x: 316, y: 56, w: 186, h: 210, frame: list.wood, bars: true, sill: 16 },
    { id: 'curtain-left', kind: 'curtain', x: 288, y: 56, w: 46, h: 210, colour: list.curtain, folds: list.curtainFold },
    { id: 'curtain-right', kind: 'curtain', x: 484, y: 56, w: 46, h: 210, colour: list.curtain, folds: list.curtainFold },
    ...clockRow(list),
    ...shelves(list),
    ...jarRow(list),
    { id: 'lamp', kind: 'lamp', x: 150, y: 26, length: 18, w: 58, h: 30, shade: list.lampShade, glow: list.glow, light: true },
    { id: 'frame-one', kind: 'frame', x: 24, y: 326, w: 70, h: 58, wood: list.wood, art: list.cream, hill: list.accent },
    { id: 'frame-two', kind: 'frame', x: 106, y: 322, w: 78, h: 62, wood: list.wood, art: list.cream, hill: list.red },
    { id: 'keyring', kind: 'keyring', x: 252, y: 44, r: 14, metal: list.brass, tag: list.accent },
    { id: 'bench', kind: 'table', x: 16, y: 400, w: 352, h: 120, top: list.bench, leg: list.woodDark },
    ...benchItems(list),
    { id: 'rug', kind: 'rug', x: 428, y: 490, w: 78, h: 26, base: list.rug, stripes: list.rugStripe },
    { id: 'stool', kind: 'stool', x: 296, y: 456, w: 62, h: 64, top: list.wood, leg: list.woodDark },
    { id: 'cat', kind: 'cat', x: 326, y: 440, size: 28, fur: list.cat, belly: list.cream, stripe: list.catStripe },
    { id: 'hourglass', kind: 'hourglass', x: 380, y: 410, h: 66, w: 34, glass: list.glass, sand: list.honey, post: list.woodDark },
    { id: 'plant', kind: 'plant', x: 488, y: 424, w: 46, h: 50, pot: list.pot, leaf: list.leaf, leaves: [
      { a: -0.5, w: 11, h: 32 },
      { a: -0.14, w: 12, h: 44 },
      { a: 0.24, w: 11, h: 36 },
      { a: 0.6, w: 10, h: 26 },
    ] },
    { id: 'dust', kind: 'dust', x: 300, y: 56, w: 200, h: 200, motes: list.motes, colour: list.moteColour },
  ]
}

/** The window's sky and what stands in it: painted first, under the frame boards. */
export function skyPane(list, stops, hanging) {
  return [
    { id: 'sky', kind: 'sky', x: 316, y: 56, w: 186, h: 210, stops },
    ...hanging,
  ]
}

/** One patch that recolours a prop, for the plates that hide a change in a colour. */
export function recolour(id, field, colour) {
  return (plan) => {
    byId(plan, id)[field] = colour
  }
}
