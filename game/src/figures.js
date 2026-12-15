const INK = '#151b28'
const CREAM = '#fff4e0'
const TAU = Math.PI * 2

function outlined(ctx) {
  ctx.save()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
}

function fill(ctx, colour) {
  ctx.fillStyle = colour
  ctx.fill()
}

function seal(ctx, colour) {
  fill(ctx, colour)
  ctx.stroke()
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU)
}

function polygon(ctx, ...points) {
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  ctx.closePath()
}

function meridian(ctx, r, k, back) {
  if (back) {
    ctx.bezierCurveTo(k * r * 0.62, r * 0.65, k * r, r * 0.49, k * r, r * 0.2)
    ctx.bezierCurveTo(k * r, -r * 0.57, k * r * 0.60, -r * 1.06, 0, -r * 1.06)
  } else {
    ctx.bezierCurveTo(k * r * 0.60, -r * 1.06, k * r, -r * 0.57, k * r, r * 0.2)
    ctx.bezierCurveTo(k * r, r * 0.49, k * r * 0.62, r * 0.65, k * r * 0.34, r * 0.94)
  }
}

function gorePath(ctx, r, left, right) {
  ctx.beginPath()
  ctx.moveTo(0, -r * 1.06)
  meridian(ctx, r, left, false)
  ctx.lineTo(right * r * 0.34, r * 0.94)
  meridian(ctx, r, right, true)
  ctx.closePath()
}

export function balloon(ctx, {x, y, r, tilt = 0, skin, basket = '#8a5a34', gores = 4, glow = null}) {
  outlined(ctx)
  ctx.translate(x, y)
  ctx.rotate(tilt)

  if (glow) {
    const halo = ctx.createRadialGradient(0, 0, r * 0.52, 0, 0, r * 1.53)
    halo.addColorStop(0, glow)
    halo.addColorStop(1, 'transparent')
    ellipse(ctx, 0, 0, r * 1.53, r * 1.53)
    fill(ctx, halo)
  }

  const lip = r * 1.24
  ctx.beginPath()
  ctx.moveTo(-r * 0.28, r * 0.89)
  ctx.lineTo(-r * 0.25, lip)
  ctx.moveTo(r * 0.28, r * 0.89)
  ctx.lineTo(r * 0.25, lip)
  ctx.stroke()

  gorePath(ctx, r, -1, 1)
  fill(ctx, skin[0])
  for (let i = 1; i < gores; i++) {
    const left = 2 * i / gores - 1
    gorePath(ctx, r, left, 2 * (i + 1) / gores - 1)
    fill(ctx, skin[i % skin.length])
    ctx.beginPath()
    ctx.moveTo(0, -r * 1.06)
    meridian(ctx, r, left, false)
    ctx.stroke()
  }
  gorePath(ctx, r, -1, 1)
  ctx.stroke()

  ctx.fillStyle = basket
  ctx.fillRect(-r * 0.34, lip, r * 0.68, r * 0.30)
  ctx.strokeRect(-r * 0.34, lip, r * 0.68, r * 0.30)
  ctx.beginPath()
  ctx.moveTo(-r * 0.34, lip + r * 0.09)
  ctx.lineTo(r * 0.34, lip + r * 0.09)
  ctx.stroke()
  ctx.restore()
}

export function cloud(ctx, {x, y, w, h, colour = CREAM, alpha = 0.9}) {
  outlined(ctx)
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.moveTo(-w * 0.39, h * 0.47)
  ctx.bezierCurveTo(-w * 0.54, h * 0.47, -w * 0.55, -h * 0.05, -w * 0.40, -h * 0.08)
  ctx.bezierCurveTo(-w * 0.38, -h * 0.34, -w * 0.23, -h * 0.44, -w * 0.13, -h * 0.26)
  ctx.bezierCurveTo(-w * 0.01, -h * 0.62, w * 0.22, -h * 0.59, w * 0.29, -h * 0.18)
  ctx.bezierCurveTo(w * 0.49, -h * 0.24, w * 0.60, h * 0.47, w * 0.39, h * 0.47)
  ctx.closePath()
  seal(ctx, colour)
  ctx.restore()
}

export function sun(ctx, {x, y, r, colour, rays = 0, rayColour = colour}) {
  outlined(ctx)
  if (rays > 0) {
    ctx.strokeStyle = rayColour
    ctx.beginPath()
    for (let i = 0; i < rays; i++) {
      const a = i * TAU / rays - Math.PI / 2
      const dx = Math.cos(a) * r
      const dy = Math.sin(a) * r
      ctx.moveTo(x + dx * 1.28, y + dy * 1.28)
      ctx.lineTo(x + dx * 1.62, y + dy * 1.62)
    }
    ctx.stroke()
    ctx.strokeStyle = INK
  }
  ellipse(ctx, x, y, r, r)
  seal(ctx, colour)
  ctx.restore()
}

export function hill(ctx, {x, y, w, h, colour}) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.bezierCurveTo(x + w * 0.17, y - h * 0.13, x + w * 0.32, y - h * 0.86, x + w * 0.56, y - h * 0.72)
  ctx.bezierCurveTo(x + w * 0.73, y - h * 0.64, x + w * 0.87, y - h * 0.08, x + w, y)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  fill(ctx, colour)
}

export function tent(ctx, {x, y, w, h, skin, door = 0, pennant = null}) {
  outlined(ctx)
  ctx.translate(x, y)
  const left = -w / 2
  const right = w / 2
  const valance = -h * 0.28
  const eave = w * 0.46
  if (pennant) {
    const flag = pennant.dir * Math.max(25, w * 0.19)
    ctx.beginPath()
    ctx.moveTo(0, -h)
    ctx.lineTo(0, -h - 25)
    ctx.stroke()
    polygon(ctx, 0, -h - 25, flag, -h - 21, flag * 0.76, -h - 11, 0, -h - 9)
    seal(ctx, pennant.colour)
  }

  polygon(ctx, 0, -h, -eave, valance, left, 0, right, 0, eave, valance)
  fill(ctx, skin[0])
  for (let i = -2; i <= 2; i += 2) {
    polygon(ctx, 0, -h, eave * (i - 0.5) / 2.5, valance, right * (i - 0.5) / 2.5, 0,
      right * (i + 0.5) / 2.5, 0, eave * (i + 0.5) / 2.5, valance)
    fill(ctx, skin[1])
  }
  polygon(ctx, 0, -h, -eave, valance, left, 0, right, 0, eave, valance)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-eave, valance)
  ctx.lineTo(eave, valance)
  ctx.stroke()

  if (door) {
    const opening = w * 0.17
    ctx.beginPath()
    ctx.moveTo(-opening, 0)
    ctx.lineTo(-opening, -h * 0.15)
    ctx.bezierCurveTo(-opening, -h * 0.47, opening, -h * 0.47, opening, -h * 0.15)
    ctx.lineTo(opening, 0)
    ctx.closePath()
    seal(ctx, door)
  }
  ctx.restore()
}

export function fence(ctx, {x, y, w, h, posts, colour}) {
  outlined(ctx)
  const rail = Math.max(4, h * 0.16)
  const post = Math.max(4, h * 0.19)
  ctx.fillStyle = colour
  for (const at of [0.28, 0.63]) {
    const top = y - h * at
    ctx.fillRect(x, top, w, rail)
    ctx.strokeRect(x, top, w, rail)
  }
  for (let i = 0; i < posts; i++) {
    const cx = x + w * (posts === 1 ? 0.5 : i / (posts - 1))
    polygon(ctx, cx - post / 2, y, cx - post / 2, y - h + post * 0.4, cx, y - h,
      cx + post / 2, y - h + post * 0.4, cx + post / 2, y)
    seal(ctx, colour)
  }
  ctx.restore()
}

export function tree(ctx, {x, y, h, canopy, trunk = '#6b4a2f'}) {
  outlined(ctx)
  ctx.translate(x, y)
  polygon(ctx, -h * 0.075, 0, -h * 0.045, -h * 0.60, h * 0.062, -h * 0.60, h * 0.09, 0)
  seal(ctx, trunk)
  ctx.beginPath()
  ctx.moveTo(0, -h * 0.29)
  ctx.bezierCurveTo(-h * 0.22, -h * 0.26, -h * 0.36, -h * 0.39, -h * 0.26, -h * 0.56)
  ctx.bezierCurveTo(-h * 0.39, -h * 0.76, -h * 0.19, -h * 0.83, -h * 0.15, -h * 0.83)
  ctx.bezierCurveTo(-h * 0.09, -h * 1.08, h * 0.18, -h * 1.04, h * 0.21, -h * 0.82)
  ctx.bezierCurveTo(h * 0.36, -h * 0.78, h * 0.36, -h * 0.61, h * 0.28, -h * 0.57)
  ctx.bezierCurveTo(h * 0.37, -h * 0.36, h * 0.17, -h * 0.26, 0, -h * 0.29)
  ctx.closePath()
  seal(ctx, canopy)
  ctx.beginPath()
  ctx.moveTo(0, -h * 0.23)
  ctx.quadraticCurveTo(h * 0.030, -h * 0.45, h * 0.18, -h * 0.59)
  ctx.moveTo(h * 0.023, -h * 0.43)
  ctx.quadraticCurveTo(-h * 0.06, -h * 0.50, -h * 0.13, -h * 0.51)
  ctx.stroke()
  ctx.restore()
}

export function bunting(ctx, {x1, y1, x2, y2, sag, flags, colours, skip = -1}) {
  outlined(ctx)
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag * 2, x2, y2)
  ctx.stroke()
  for (let i = 0; i < flags; i++) {
    if (i === skip || (Array.isArray(skip) && skip.includes(i))) continue
    const t = (i + 0.5) / flags
    const x = x1 + (x2 - x1) * t
    const y = y1 + (y2 - y1) * t + 4 * sag * t * (1 - t)
    const slope = ((y2 - y1) + 4 * sag * (1 - 2 * t)) / (x2 - x1)
    polygon(ctx, x - 10, y - 10 * slope, x + 10, y + 10 * slope, x + 2, y + 21)
    seal(ctx, colours[i % colours.length])
  }
  ctx.restore()
}

export function person(ctx, {x, y, h, coat, hat = null, skin = '#f0c9a0'}) {
  outlined(ctx)
  ctx.translate(x, y)
  polygon(ctx, -h * 0.14, -h * 0.29, h * 0.14, -h * 0.29, h * 0.16, 0, h * 0.04, 0,
    0, -h * 0.17, -h * 0.05, 0, -h * 0.17, 0)
  seal(ctx, INK)
  ctx.beginPath()
  ctx.moveTo(-h * 0.21, -h * 0.25)
  ctx.lineTo(-h * 0.18, -h * 0.51)
  ctx.quadraticCurveTo(-h * 0.16, -h * 0.65, 0, -h * 0.65)
  ctx.quadraticCurveTo(h * 0.16, -h * 0.65, h * 0.18, -h * 0.51)
  ctx.lineTo(h * 0.21, -h * 0.25)
  ctx.closePath()
  seal(ctx, coat)
  ctx.beginPath()
  ctx.moveTo(0, -h * 0.59)
  ctx.lineTo(0, -h * 0.31)
  ctx.stroke()

  ellipse(ctx, 0, -h * 0.74, h * 0.13, h * 0.15)
  seal(ctx, skin)
  if (hat) {
    ctx.beginPath()
    ctx.moveTo(-h * 0.24, -h * 0.80)
    ctx.lineTo(-h * 0.15, -h * 0.82)
    ctx.quadraticCurveTo(-h * 0.16, -h, 0, -h)
    ctx.quadraticCurveTo(h * 0.14, -h, h * 0.14, -h * 0.81)
    ctx.lineTo(h * 0.24, -h * 0.79)
    ctx.quadraticCurveTo(h * 0.04, -h * 0.72, -h * 0.24, -h * 0.80)
    ctx.closePath()
    seal(ctx, hat)
  }
  ctx.restore()
}

export function bird(ctx, {x, y, size = 12, colour = INK}) {
  outlined(ctx)
  ctx.lineWidth = 3
  ctx.strokeStyle = colour
  ctx.beginPath()
  ctx.moveTo(x - size / 2, y - size * 0.17)
  ctx.quadraticCurveTo(x - size * 0.23, y - size * 0.21, x, y + size * 0.10)
  ctx.quadraticCurveTo(x + size * 0.23, y - size * 0.25, x + size / 2, y - size * 0.19)
  ctx.stroke()
  ctx.restore()
}

export function star(ctx, {x, y, r, colour}) {
  outlined(ctx)
  const notch = r * 0.24
  polygon(ctx, x, y - r, x + notch, y - notch, x + r, y, x + notch, y + notch,
    x, y + r, x - notch, y + notch, x - r, y, x - notch, y - notch)
  seal(ctx, colour)
  ctx.restore()
}

export function lantern(ctx, {x, y, r, colour, glow = null, lit = true}) {
  outlined(ctx)
  if (lit && glow) {
    ctx.save()
    ctx.globalAlpha *= 0.34
    ellipse(ctx, x, y, r * 1.7, r * 1.8)
    fill(ctx, glow)
    ellipse(ctx, x, y, r * 1.36, r * 1.47)
    fill(ctx, glow)
    ctx.restore()
  }
  ctx.beginPath()
  ctx.moveTo(x - r * 0.23, y - r * 0.83)
  ctx.bezierCurveTo(x - r * 0.26, y - r * 1.48, x + r * 0.26, y - r * 1.48, x + r * 0.23, y - r * 0.83)
  ctx.stroke()
  polygon(ctx, x - r, y - r * 0.78, x + r, y - r * 0.78, x + r * 0.73, y + r * 0.83, x - r * 0.73, y + r * 0.83)
  seal(ctx, lit ? colour : '#2a2f3d')
  if (lit) {
    ctx.beginPath()
    ctx.moveTo(x, y - r * 0.53)
    ctx.quadraticCurveTo(x + r * 0.58, y + r * 0.49, x, y + r * 0.55)
    ctx.quadraticCurveTo(x - r * 0.48, y + r * 0.47, x, y - r * 0.53)
    fill(ctx, CREAM)
  }
  ctx.beginPath()
  ctx.moveTo(x - r * 0.86, y - r * 0.51)
  ctx.lineTo(x - r * 0.67, y + r * 0.56)
  ctx.moveTo(x + r * 0.86, y - r * 0.51)
  ctx.lineTo(x + r * 0.67, y + r * 0.56)
  ctx.stroke()
  ctx.restore()
}

export function shadow(ctx, {x, y, rx, ry, alpha = 0.18}) {
  ctx.save()
  ctx.globalAlpha *= alpha
  ellipse(ctx, x, y, rx, ry)
  fill(ctx, INK)
  ctx.restore()
}
