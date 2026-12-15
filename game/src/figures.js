// The flat poster shapes both prints are made of.
// Every figure paints inside the current transform and carries a 2.2 px ink outline.
// No gradients here except the two glows (a lit balloon and a lit lantern).

import { INK, CREAM, ink } from './palette.js'

const LINE = 2.2

// '#rrggbb' -> 'rgba(r, g, b, a)'; anything else passes through untouched.
function fade(colour, a) {
  if (typeof colour !== 'string') return colour
  let hex = colour.trim()
  if (hex[0] !== '#') return colour
  hex = hex.slice(1)
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
  if (hex.length !== 6) return colour
  const n = parseInt(hex, 16)
  if (Number.isNaN(n)) return colour
  return 'rgba(' + ((n >> 16) & 255) + ', ' + ((n >> 8) & 255) + ', ' + (n & 255) + ', ' + a + ')'
}

function outline(ctx, width = LINE) {
  ctx.lineWidth = width
  ctx.strokeStyle = INK
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke()
}

// A closed path through points, smoothed by quadratic curves across their midpoints.
function smoothClosed(ctx, pts) {
  const n = pts.length
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
  const start = mid(pts[n - 1], pts[0])
  ctx.beginPath()
  ctx.moveTo(start.x, start.y)
  for (let i = 0; i < n; i += 1) {
    const p = pts[i]
    const m = mid(p, pts[(i + 1) % n])
    ctx.quadraticCurveTo(p.x, p.y, m.x, m.y)
  }
  ctx.closePath()
}

export function balloon(ctx, { x, y, r, tilt = 0, skin, basket = '#8a5a34', gores = 4, glow = null }) {
  ctx.save()
  ctx.translate(x, y)
  if (glow) {
    const halo = ctx.createRadialGradient(0, 0, r * 0.18, 0, 0, r * 2.15)
    halo.addColorStop(0, fade(glow, 0.6))
    halo.addColorStop(0.55, fade(glow, 0.22))
    halo.addColorStop(1, fade(glow, 0))
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.rotate(tilt)

  const top = -r * 1.06
  const waistY = r * 0.94
  const waistX = r * 0.34

  const envelope = () => {
    ctx.beginPath()
    ctx.moveTo(0, top)
    ctx.bezierCurveTo(r * 0.62, top, r, -r * 0.5, r, r * 0.2)
    ctx.bezierCurveTo(r, r * 0.68, r * 0.66, waistY, waistX, waistY)
    ctx.quadraticCurveTo(0, r * 1.14, -waistX, waistY)
    ctx.bezierCurveTo(-r * 0.66, waistY, -r, r * 0.68, -r, r * 0.2)
    ctx.bezierCurveTo(-r, -r * 0.5, -r * 0.62, top, 0, top)
    ctx.closePath()
  }

  envelope()
  ctx.fillStyle = skin[0]
  ctx.fill()

  const bands = Math.max(1, Math.round(gores))
  const extra = skin.length - 1
  if (extra > 0 && bands > 1) {
    ctx.save()
    envelope()
    ctx.clip()
    for (let i = 1; i < bands; i += 2) {
      const x0 = -r + (2 * r * i) / bands
      const x1 = -r + (2 * r * (i + 1)) / bands
      ctx.fillStyle = skin[1 + (((i - 1) / 2) % extra)]
      ctx.beginPath()
      ctx.rect(x0, top - r * 0.2, x1 - x0, waistY - top + r * 0.4)
      ctx.fill()
    }
    ctx.restore()
  }

  envelope()
  outline(ctx)

  const basketW = r * 0.68
  const basketH = r * 0.3
  const basketTop = waistY + r * 0.26

  ctx.strokeStyle = INK
  ctx.lineWidth = LINE * 0.85
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-waistX * 0.72, waistY - r * 0.02)
  ctx.lineTo(-basketW * 0.44, basketTop)
  ctx.moveTo(waistX * 0.72, waistY - r * 0.02)
  ctx.lineTo(basketW * 0.44, basketTop)
  ctx.stroke()

  ctx.beginPath()
  ctx.rect(-basketW / 2, basketTop, basketW, basketH)
  ctx.fillStyle = basket
  ctx.fill()
  outline(ctx)

  ctx.restore()
}

export function cloud(ctx, { x, y, w, h, colour = CREAM, alpha = 0.9 }) {
  const hw = w * 0.5
  const hh = h * 0.5
  ctx.beginPath()
  ctx.moveTo(x - hw, y + hh)
  ctx.lineTo(x - hw, y + h * 0.06)
  ctx.bezierCurveTo(x - hw * 1.04, y - h * 0.44, x - w * 0.16, y - h * 0.48, x - w * 0.14, y - h * 0.1)
  ctx.bezierCurveTo(x - w * 0.1, y - h * 0.64, x + w * 0.22, y - h * 0.6, x + w * 0.18, y - h * 0.1)
  ctx.bezierCurveTo(x + w * 0.4, y - h * 0.34, x + w * 0.56, y - h * 0.04, x + hw, y + h * 0.18)
  ctx.lineTo(x + hw, y + hh)
  ctx.closePath()

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = colour
  ctx.fill()
  ctx.restore()
  outline(ctx)
}

export function sun(ctx, { x, y, r, colour, rays = 0, rayColour = colour }) {
  const count = Math.max(0, Math.round(rays))
  if (count > 0) {
    ctx.save()
    ctx.strokeStyle = rayColour
    ctx.lineWidth = Math.max(3, r * 0.15)
    ctx.lineCap = 'round'
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2
      ctx.beginPath()
      ctx.moveTo(x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28)
      ctx.lineTo(x + Math.cos(a) * r * 1.62, y + Math.sin(a) * r * 1.62)
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = colour
  ctx.fill()
  outline(ctx)
}

export function hill(ctx, { x, y, w, h, colour }) {
  const ridgeY = y + h * 0.4
  const peak = y - h * 0.34
  ctx.beginPath()
  ctx.moveTo(x, y + h)
  ctx.lineTo(x, ridgeY)
  ctx.quadraticCurveTo(x + w * 0.5, peak, x + w, ridgeY)
  ctx.lineTo(x + w, y + h)
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(x, ridgeY)
  ctx.quadraticCurveTo(x + w * 0.5, peak, x + w, ridgeY)
  outline(ctx)
}

export function tent(ctx, { x, y, w, h, skin, door = 0, pennant = null }) {
  const apexX = x + w * 0.5
  const apexY = y - h
  const stripes = Math.max(2, skin.length > 1 ? 5 : 0)

  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(apexX, apexY)
  ctx.lineTo(x + w, y)
  ctx.closePath()
  ctx.fillStyle = skin[0]
  ctx.fill()

  if (skin.length > 1) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(apexX, apexY)
    ctx.lineTo(x + w, y)
    ctx.closePath()
    ctx.clip()
    ctx.fillStyle = skin[1]
    const sw = w / stripes
    for (let i = 1; i < stripes; i += 2) {
      ctx.fillRect(x + sw * i, apexY - 4, sw, h + 10)
    }
    ctx.restore()
  }

  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(apexX, apexY)
  ctx.lineTo(x + w, y)
  ctx.closePath()
  outline(ctx)

  if (door) {
    const dw = w * 0.17
    const dh = h * 0.62
    ctx.beginPath()
    ctx.moveTo(apexX - dw, y)
    ctx.quadraticCurveTo(apexX, y - dh, apexX + dw, y)
    ctx.closePath()
    ctx.fillStyle = door
    ctx.fill()
    outline(ctx)
  }

  if (pennant) {
    const capY = apexY - h * 0.26
    ctx.beginPath()
    ctx.moveTo(apexX, apexY)
    ctx.lineTo(apexX, capY)
    ctx.strokeStyle = INK
    ctx.lineWidth = LINE
    ctx.lineCap = 'round'
    ctx.stroke()

    const dir = pennant.dir < 0 ? -1 : 1
    ctx.beginPath()
    ctx.moveTo(apexX, capY)
    ctx.lineTo(apexX + w * 0.17 * dir, capY + h * 0.08)
    ctx.lineTo(apexX, capY + h * 0.16)
    ctx.closePath()
    ctx.fillStyle = pennant.colour
    ctx.fill()
    outline(ctx)
  }
}

export function fence(ctx, { x, y, w, h, posts, colour }) {
  const count = Math.max(2, Math.round(posts))
  const railH = Math.max(2, h * 0.17)
  const postW = Math.max(3, h * 0.13)
  const step = w / (count - 1)
  const postTop = y + h * 0.02
  const postBottom = y + h * 0.88

  ctx.fillStyle = colour
  ctx.save()
  ctx.lineJoin = 'round'
  for (let i = 0; i < count; i += 1) {
    const px = x + step * i - postW / 2
    ctx.beginPath()
    ctx.rect(px, postTop, postW, postBottom - postTop)
    ctx.fill()
    outline(ctx)
  }
  for (const railY of [y + h * 0.12, y + h * 0.58]) {
    ctx.beginPath()
    ctx.rect(x, railY, w, railH)
    ctx.fill()
    outline(ctx)
  }
  ctx.restore()
}

export function tree(ctx, { x, y, h, canopy, trunk = '#6b4a2f' }) {
  const trunkW = Math.max(4, h * 0.13)
  const trunkTop = y - h * 0.46
  ctx.beginPath()
  ctx.rect(x - trunkW * 0.5, trunkTop, trunkW, y - trunkTop)
  ctx.fillStyle = trunk
  ctx.fill()
  outline(ctx)

  const cx = x
  const cy = y - h * 0.66
  const rx = h * 0.36
  const ry = h * 0.33
  const lobes = 7
  const pts = []
  for (let i = 0; i < lobes; i += 1) {
    const a = -Math.PI / 2 + (i / lobes) * Math.PI * 2
    const scale = i % 2 === 0 ? 1 : 0.88
    pts.push({ x: cx + Math.cos(a) * rx * scale, y: cy + Math.sin(a) * ry * scale })
  }
  smoothClosed(ctx, pts)
  ctx.fillStyle = canopy
  ctx.fill()
  outline(ctx)
}

export function bunting(ctx, { x1, y1, x2, y2, sag, flags, colours, skip = -1 }) {
  const cx = (x1 + x2) * 0.5
  const cy = (y1 + y2) * 0.5 + sag * 2
  const skipSet = new Set(Array.isArray(skip) ? skip : skip >= 0 ? [skip] : [])
  const at = (t) => {
    const u = 1 - t
    return {
      x: u * u * x1 + 2 * u * t * cx + t * t * x2,
      y: u * u * y1 + 2 * u * t * cy + t * t * y2,
    }
  }

  ctx.save()
  ctx.strokeStyle = INK
  ctx.lineWidth = LINE
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo(cx, cy, x2, y2)
  ctx.stroke()

  const count = Math.max(0, Math.round(flags))
  const palette = colours && colours.length ? colours : [CREAM]
  for (let i = 0; i < count; i += 1) {
    if (skipSet.has(i)) continue
    const p = at((i + 0.5) / count)
    ctx.beginPath()
    ctx.moveTo(p.x - 10, p.y)
    ctx.lineTo(p.x + 10, p.y)
    ctx.lineTo(p.x, p.y + 21)
    ctx.closePath()
    ctx.fillStyle = palette[i % palette.length]
    ctx.fill()
    outline(ctx, LINE * 0.9)
  }
  ctx.restore()
}

export function person(ctx, { x, y, h, coat, hat = null, skin = '#f0c9a0' }) {
  const headR = h * 0.15
  const headY = y - h * 0.84
  const shoulderY = y - h * 0.68

  ctx.beginPath()
  ctx.moveTo(x - h * 0.13, shoulderY)
  ctx.quadraticCurveTo(x - h * 0.32, y - h * 0.3, x - h * 0.23, y)
  ctx.lineTo(x + h * 0.23, y)
  ctx.quadraticCurveTo(x + h * 0.32, y - h * 0.3, x + h * 0.13, shoulderY)
  ctx.quadraticCurveTo(x, shoulderY - h * 0.1, x - h * 0.13, shoulderY)
  ctx.closePath()
  ctx.fillStyle = coat
  ctx.fill()
  outline(ctx)

  ctx.beginPath()
  ctx.arc(x, headY, headR, 0, Math.PI * 2)
  ctx.fillStyle = skin
  ctx.fill()
  outline(ctx)

  if (hat) {
    ctx.fillStyle = hat
    ctx.beginPath()
    ctx.rect(x - headR * 1.55, headY - headR * 0.92, headR * 3.1, headR * 0.46)
    ctx.fill()
    outline(ctx)
    ctx.beginPath()
    ctx.moveTo(x - headR * 0.86, headY - headR * 0.86)
    ctx.quadraticCurveTo(x, headY - headR * 2.1, x + headR * 0.86, headY - headR * 0.86)
    ctx.closePath()
    ctx.fill()
    outline(ctx)
  }
}

export function bird(ctx, { x, y, size = 12, colour = INK }) {
  ctx.save()
  ctx.strokeStyle = colour
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(x - size, y)
  ctx.quadraticCurveTo(x - size * 0.5, y - size * 0.72, x, y)
  ctx.quadraticCurveTo(x + size * 0.5, y - size * 0.72, x + size, y)
  ctx.stroke()
  ctx.restore()
}

export function star(ctx, { x, y, r, colour }) {
  const inner = r * 0.26
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.quadraticCurveTo(x + inner * 0.4, y - inner * 0.4, x + r, y)
  ctx.quadraticCurveTo(x + inner * 0.4, y + inner * 0.4, x, y + r)
  ctx.quadraticCurveTo(x - inner * 0.4, y + inner * 0.4, x - r, y)
  ctx.quadraticCurveTo(x - inner * 0.4, y - inner * 0.4, x, y - r)
  ctx.closePath()
  ctx.fillStyle = colour
  ctx.fill()
  outline(ctx, LINE * 0.85)
}

export function lantern(ctx, { x, y, r, colour, glow = null, lit = true }) {
  const body = lit ? colour : '#2a2f3d'
  if (glow) {
    const halo = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2)
    halo.addColorStop(0, fade(glow, 0.5))
    halo.addColorStop(0.6, fade(glow, 0.18))
    halo.addColorStop(1, fade(glow, 0))
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(x, y, r * 3.2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.beginPath()
  ctx.rect(x - r * 0.58, y - r * 1.42, r * 1.16, r * 0.4)
  ctx.fillStyle = '#2a2f3d'
  ctx.fill()
  outline(ctx)

  ctx.beginPath()
  ctx.rect(x - r * 0.82, y - r, r * 1.64, r * 2)
  ctx.fillStyle = body
  ctx.fill()
  outline(ctx)

  if (lit) {
    ctx.save()
    ctx.globalAlpha = 0.35
    ctx.fillStyle = CREAM
    ctx.fillRect(x - r * 0.26, y - r * 0.62, r * 0.52, r * 1.24)
    ctx.restore()
  }
}

export function shadow(ctx, { x, y, rx, ry, alpha = 0.18 }) {
  ctx.save()
  ctx.fillStyle = ink(alpha)
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
