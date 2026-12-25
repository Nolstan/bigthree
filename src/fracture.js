import { ease } from './timing'

const { PI, atan2, cos, sin, hypot, abs, min, max } = Math
const TAU = 2 * PI
export function seed(n) {
  const x = sin(n * 86.237 + 12.59) * 19473.1
  return x - Math.floor(x)
}

// Concentric, irregular rings of vertices reach exactly to the edge of
// the frame. Include the four corner rays to avoid missing edge triangles.
export function fracture(w, h, cx, cy) {
  const span = min(w, h)
  const corners = [[0, 0], [w, 0], [0, h], [w, h]]
  const angles = corners.map(([x, y]) => (atan2(y - cy, x - cx) + TAU) % TAU)
  for (let i = 0; i < 22; i++) {
    const a = TAU * (i + seed(i) * 0.58) / 22
    if (angles.every((b) => abs(a - b) > 0.073)) angles.push(a)
  }
  angles.sort((a,b) => a - b)
  const origin = { x: cx, y: cy }
  const rings = [0.055, 0.19, 0.44, 0.73, 1].map((f, level) =>
    angles.map((a, k) => {
      const end = f === 1
      const theta = end ? a : a + (seed(201 * level + k) - 0.5) * 0.061
      const x = cos(theta), y = sin(theta)
      const r = min((x > 0 ? w - cx : -cx) / x, (y > 0 ? h - cy : -cy) / y)
      const d = r * f * (end ? 1 : 0.83 + 0.34 * seed(36 * level + k + 91))
      return { x: cx + d * x, y: cy + d * y }
    }),
  )
  const pieces = []
  const cracks = []
  function triangle(a, b, c) {
    const i = pieces.length
    const x = (a.x + b.x + c.x) / 3
    const y = (a.y + b.y + c.y) / 3
    const d = hypot(x - cx, y - cy) / hypot(w, h)
    const angle = atan2(y - cy, x - cx) + (seed(i + 81) - 0.5) * 0.7
    const speed = 0.35 + seed(i) * 0.92
    const dx = b.x - a.x, dy = b.y - a.y, ex = c.x - a.x, ey = c.y - a.y
    const det = dx * ey - dy * ex
    if (abs(det) < 1e-6) return
    const left = max(0, Math.floor(min(a.x, b.x, c.x)))
    const top = max(0, Math.floor(min(a.y, b.y, c.y)))
    pieces.push({
      a, b, c, x, y, dx, dy, ex, ey, det, left, top,
      width: min(w, Math.ceil(max(a.x, b.x, c.x))) - left,
      height: min(h, Math.ceil(max(a.y, b.y, c.y))) - top,
      vx: cos(angle) * speed, vy: sin(angle) * speed - 0.19,
      vz: 0.44 + seed(i + 372) * 0.84,
      yaw: (seed(373 + i) - 0.5) * 13,
      roll: (seed(581 + i) - 0.5) * 8,
      delay: min(0.47, d * 0.72 + seed(45 + i) * 0.14),
      glint: seed(701 + i),
    })
  }
  for (let level = 0; level < rings.length; level++) {
    const ring = rings[level]
    for (let k = 0; k < angles.length; k++) {
      const next = (k + 1) % angles.length
      const a = rings[level - 1]?.[k] || origin
      const b = ring[k], c = ring[next]
      const d = rings[level - 1]?.[next] || origin
      triangle(a, b, c)
      if (level) triangle(a, c, d)
      const offset = level * 0.155 + seed(k * 12) * 0.073
      cracks.push({a, b, offset, width: 1.8 - level * 0.25})
      if (level < 4 && seed(k + level * 44) > 0.26)
        cracks.push({a: b, b: c, offset: offset + 0.135, width: 0.68})
    }
  }
  pieces.sort((a, b) => a.vz - b.vz)
  function split(ctx, progress) {
    ctx.save()
    ctx.lineJoin = 'round'
    const unit = span / 690
    for (const {a,b,offset,width} of cracks) {
      const t = ease(offset, offset + 0.2, progress)
      if (!t) continue
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)
      ctx.strokeStyle = '#060617cc'
      ctx.lineWidth = (width + 2.7) * unit
      ctx.stroke()
      ctx.strokeStyle = '#ecfbff'
      ctx.lineWidth = width * unit
      ctx.stroke()
    }
    ctx.restore()
  }
  // Rotate around a shard's centroid, then project from a fixed lens.
  // The same triangle from the impact frame remains attached to the glass.
  function fly(ctx, texture, progress) {
    for (const piece of pieces) {
      const t = max(0, (progress - piece.delay) / (1 - piece.delay))
      if (t >= 0.98) continue
      const yaw = piece.yaw * t, roll = piece.roll * t
      const sx = sin(yaw), rx = cos(yaw), sz = sin(roll), rz = cos(roll)
      function project(point) {
        const u = point.x - piece.x, v = point.y - piece.y
        const z = t * piece.vz - sx * u / span * 0.46
        const scale = 1 / max(0.23, 1 - z)
        const x = piece.x - cx + u * rx * rz - v * sz + span * t * piece.vx
        const y = piece.y - cy + u * rx * sz + v * rz + span * t * (piece.vy + t * 0.62)
        return { x: cx + x * scale, y: cy + y * scale }
      }
      const a = project(piece.a), b = project(piece.b), c = project(piece.c)
      if (max(a.x,b.x,c.x) < 0 || min(a.x,b.x,c.x) > w ||
          max(a.y,b.y,c.y) < 0 || min(a.y,b.y,c.y) > h) continue
      const { dx, dy, ex, ey, det } = piece
      const m11 = ((b.x - a.x) * ey - (c.x - a.x) * dy) / det
      const m21 = ((b.y - a.y) * ey - (c.y - a.y) * dy) / det
      const m12 = ((c.x - a.x) * dx - (b.x - a.x) * ex) / det
      const m22 = ((c.y - a.y) * dx - (b.y - a.y) * ex) / det
      if (abs(m11 * m22 - m12 * m21) < 0.001) continue
      ctx.save()
      ctx.globalAlpha = 1 - ease(0.62, 0.98, t)
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(b.x, b.y)
      ctx.lineTo(c.x, c.y)
      ctx.closePath()
      ctx.save()
      ctx.clip()
      ctx.transform(m11, m21, m12, m22, a.x - m11 * piece.a.x - m12 * piece.a.y, a.y - m21 * piece.a.x - m22 * piece.a.y)
      const { left, top, width, height } = piece
      ctx.drawImage(texture, left, top, width, height, left, top, width, height)
      ctx.restore()
      const light = abs(sx) ** 7
      ctx.fillStyle = 'rgba(155,214,255,' + (0.64 * light) + ')'
      ctx.fill()
      ctx.strokeStyle = 'rgba(225,245,255,' + (0.25 + 0.7 * piece.glint) + ')'
      ctx.lineWidth = span / 680 * (0.75 + 1.63 * light)
      ctx.stroke()
      ctx.restore()
    }
  }
  return { split, fly }
}
