import { MathUtils } from 'three'

// Coordinates are in viewport heights, so a fling feels the same on mobile.
export function makeThrow(audio) {
  const body = { x: 0, y: 0, angle: 0, spin: 0, vx: 0, vy: 0 }
  let hand,
    active = false,
    limit = 0.2
  const clip = (v, r) => MathUtils.clamp(v, -r, r)
  function reset() {
    Object.assign(body, { x: 0, y: 0, angle: 0, spin: 0, vx: 0, vy: 0 })
    active = false
    hand = null
  }
  function hold(x, y, t) {
    hand = { x, y, t }
    active = true
    body.vx = body.vy = body.spin = 0
  }
  function drag(x, y, t) {
    if (!hand) return
    const dt = Math.max(0.008, (t - hand.t) / 1000)
    const dx = x - hand.x,
      dy = y - hand.y
    body.x = clip(body.x + dx, limit)
    body.y = clip(body.y + dy, 0.235)
    body.vx = clip(body.vx * 0.33 + (dx * 0.67) / dt, 3.1)
    body.vy = clip(body.vy * 0.33 + (dy * 0.67) / dt, 2.4)
    body.spin = clip(-body.vx * 7 + body.vy * 3, 23)
    body.angle += body.spin * dt
    hand = { x, y, t }
  }
  function fling() {
    active = true
    body.vx = body.x > 0 ? -1.5 : 1.5
    body.vy = 1.2
    body.spin = -body.vx * 12
    audio.transition()
  }
  function release(click) {
    hand = null
    if (click) fling()
    else audio.transition()
  }
  function update(dt, aspect) {
    limit = Math.max(aspect * 0.5 - Math.min(0.2, aspect * 0.26), 0.075)
    if (hand || !active) return body
    let bounced = false
    for (let i = 0; i < 3; i++) {
      const t = dt / 3
      // Soft return to the center, with restitution at the page edges.
      body.vx += (-22 * body.x - 2.85 * body.vx) * t
      body.vy += (-26 * body.y - 3.15 * body.vy) * t
      body.x += body.vx * t
      body.y += body.vy * t
      body.angle += body.spin * t
      body.spin *= Math.exp(-1.68 * t)
      if (Math.abs(body.x) > limit) {
        body.x = clip(body.x, limit)
        body.vx *= -0.73
        body.spin *= -0.85
        bounced = true
      }
      if (Math.abs(body.y) > 0.23) {
        body.y = clip(body.y, 0.23)
        body.vy *= -0.69
        body.spin += body.vx * 1.5
        bounced = true
      }
    }
    if (bounced && audio.enabled) audio.sweep(170, 45, 0.24, 0.22)
    if (Math.abs(body.spin) < 2)
      body.angle = MathUtils.damp(
        body.angle,
        Math.round(body.angle / (2 * Math.PI)) * 2 * Math.PI,
        5,
        dt,
      )
    if (Math.abs(body.vx) + Math.abs(body.vy) + Math.abs(body.spin) < 0.008) reset()
    return body
  }
  return { hold, drag, release, fling, update, reset }
}
