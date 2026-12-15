// Paints a plan: an ordered array of items, each { id, kind, ...options },
// drawn in array order into the current transform, in print-local coordinates.

import { INK } from './palette.js'
import { balloon, cloud, sun, hill, tent, fence, tree, bunting, person, bird, star, lantern, shadow } from './figures.js'

const LINE = 2.2

function sky(ctx, it) {
  const grad = ctx.createLinearGradient(0, it.y, 0, it.y + it.h)
  for (const stop of it.stops) {
    grad.addColorStop(Math.min(1, Math.max(0, stop.at)), stop.colour)
  }
  ctx.fillStyle = grad
  ctx.fillRect(it.x, it.y, it.w, it.h)
}

function band(ctx, it) {
  const ridgeY = it.y + it.h * 0.34
  ctx.beginPath()
  ctx.moveTo(it.x, it.y + it.h)
  ctx.lineTo(it.x, ridgeY + it.rise)
  ctx.quadraticCurveTo(it.x + it.w * 0.5, ridgeY - it.rise, it.x + it.w, ridgeY + it.rise)
  ctx.lineTo(it.x + it.w, it.y + it.h)
  ctx.closePath()
  ctx.fillStyle = it.colour
  ctx.fill()
}

function field(ctx, it) {
  ctx.fillStyle = it.colour
  ctx.fillRect(it.x, it.y, it.w, it.h)

  if (it.stripe && it.stripes > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x, it.y, it.w, it.h)
    ctx.clip()
    ctx.fillStyle = it.stripe
    const rows = Math.max(1, Math.round(it.stripes))
    for (let i = 0; i < rows; i += 1) {
      const t = (i + 0.5) / rows
      const sy = it.y + it.h * t * 0.98
      const th = Math.max(3, it.h * 0.055)
      const belly = it.h * 0.06 * (0.4 + t)
      ctx.beginPath()
      ctx.moveTo(it.x - 20, sy)
      ctx.quadraticCurveTo(it.x + it.w * 0.5, sy + belly, it.x + it.w + 20, sy)
      ctx.lineTo(it.x + it.w + 20, sy + th)
      ctx.quadraticCurveTo(it.x + it.w * 0.5, sy + belly + th, it.x - 20, sy + th)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
}

function path(ctx, it) {
  const bottom = it.y + it.h
  ctx.beginPath()
  ctx.moveTo(it.x + it.w * 0.06, bottom)
  ctx.quadraticCurveTo(it.x + it.w * 0.2, it.y + it.h * 0.52, it.x + it.w * 0.46, it.y + it.h * 0.16)
  ctx.quadraticCurveTo(it.x + it.w * 0.58, it.y + it.h * 0.02, it.x + it.w * 0.7, it.y)
  ctx.lineTo(it.x + it.w * 0.94, it.y)
  ctx.quadraticCurveTo(it.x + it.w * 0.8, it.y + it.h * 0.2, it.x + it.w * 0.74, it.y + it.h * 0.44)
  ctx.quadraticCurveTo(it.x + it.w * 0.68, it.y + it.h * 0.74, it.x + it.w, bottom)
  ctx.closePath()
  ctx.fillStyle = it.colour
  ctx.fill()
  ctx.lineWidth = LINE * 0.8
  ctx.strokeStyle = INK
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function moon(ctx, it) {
  ctx.beginPath()
  ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2)
  ctx.fillStyle = it.colour
  ctx.fill()
  if (it.bite) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2)
    ctx.clip()
    ctx.fillStyle = it.bite
    ctx.beginPath()
    ctx.arc(it.x + it.r * 0.52, it.y - it.r * 0.34, it.r * 0.86, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2)
  ctx.lineWidth = LINE
  ctx.strokeStyle = INK
  ctx.stroke()
}

function pole(ctx, it) {
  const w = it.width === undefined ? 5 : it.width
  ctx.beginPath()
  ctx.rect(it.x - w / 2, it.y, w, it.h)
  ctx.fillStyle = it.colour
  ctx.fill()
  ctx.lineWidth = LINE
  ctx.strokeStyle = INK
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(it.x, it.y, w * 0.62, 0, Math.PI * 2)
  ctx.fillStyle = it.colour
  ctx.fill()
  ctx.stroke()
}

function sign(ctx, it) {
  const boardInk = it.ink === undefined ? INK : it.ink
  const size = it.size === undefined ? 18 : it.size
  ctx.beginPath()
  ctx.rect(it.x, it.y, it.w, it.h)
  ctx.fillStyle = it.colour
  ctx.fill()
  ctx.lineWidth = LINE
  ctx.strokeStyle = boardInk
  ctx.stroke()

  const lines = Array.isArray(it.text) ? it.text : [String(it.text === undefined ? '' : it.text)]
  ctx.save()
  ctx.fillStyle = boardInk
  ctx.font = '700 ' + size + 'px "Trebuchet MS", "DejaVu Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const gap = size * 1.18
  const startY = it.y + it.h * 0.5 - ((lines.length - 1) * gap) / 2
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], it.x + it.w * 0.5, startY + i * gap)
  }
  ctx.restore()
}

function tuft(ctx, it) {
  const w = it.width === undefined ? 3 : it.width
  ctx.save()
  ctx.lineCap = 'round'
  ctx.strokeStyle = it.colour
  for (const blade of it.blades) {
    const bx = it.x + blade.x * 6
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(bx, it.y)
    ctx.quadraticCurveTo(bx + w * 1.1, it.y - blade.h * 0.6, bx + w * 1.9, it.y - blade.h)
    ctx.stroke()
  }
  ctx.restore()
}

function flag(ctx, it) {
  ctx.beginPath()
  ctx.moveTo(it.x, it.y)
  ctx.lineTo(it.x + it.w, it.y + it.h * 0.5)
  ctx.lineTo(it.x, it.y + it.h)
  ctx.closePath()
  ctx.fillStyle = it.colour
  ctx.fill()
  ctx.lineWidth = LINE
  ctx.strokeStyle = INK
  ctx.lineJoin = 'round'
  ctx.stroke()
}

// A cheap deterministic hash, so grain lands in the same place on every run.
function wobble(seed) {
  let t = (seed * 2654435761) % 4294967296
  t = (t ^ (t >>> 15)) * (2246822519 % 4294967296) % 4294967296
  t = (t ^ (t >>> 13)) * (3266489917 % 4294967296) % 4294967296
  t = (t ^ (t >>> 16)) >>> 0
  return t / 4294967296
}

function grain(ctx, it) {
  const count = Math.max(0, Math.round(it.count))
  const alpha = it.alpha === undefined ? 0.05 : it.alpha
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = it.colour
  for (let i = 0; i < count; i += 1) {
    const gx = it.x + wobble(i * 2 + it.y * 7 + it.x * 13) * it.w
    const gy = it.y + wobble(i * 2 + 1 + it.x * 5 + it.w * 3) * it.h
    ctx.fillRect(gx, gy, 2, 2)
  }
  ctx.restore()
}

const PAINTERS = {
  sky,
  band,
  field,
  path,
  hill: (ctx, it) => hill(ctx, it),
  cloud: (ctx, it) => cloud(ctx, it),
  sun: (ctx, it) => sun(ctx, it),
  moon,
  balloon: (ctx, it) => balloon(ctx, it),
  tent: (ctx, it) => tent(ctx, it),
  fence: (ctx, it) => fence(ctx, it),
  tree: (ctx, it) => tree(ctx, it),
  bunting: (ctx, it) => bunting(ctx, it),
  person: (ctx, it) => person(ctx, it),
  bird: (ctx, it) => bird(ctx, it),
  star: (ctx, it) => star(ctx, it),
  lantern: (ctx, it) => lantern(ctx, it),
  shadow: (ctx, it) => shadow(ctx, it),
  pole,
  sign,
  tuft,
  flag,
  grain,
}

export function byId(plan, id) {
  const item = plan.find((candidate) => candidate.id === id)
  if (!item) throw new Error('plan has no item ' + id)
  return item
}

export function paintPlan(ctx, plan) {
  for (const item of plan) {
    const paint = PAINTERS[item.kind]
    if (!paint) throw new Error('unknown plan kind ' + item.kind)
    paint(ctx, item)
  }
}
