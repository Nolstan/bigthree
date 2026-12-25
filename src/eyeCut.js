import { ease } from './timing'

const { min, max, sin, PI } = Math
const mix = (a, b, t) => a + (b - a) * t

// Source pixels. Holding both the midpoint and distance between the pupils
// keeps the two eyelines registered without deforming either illustration.
const luffy = { x: 839, y: 447, gap: 476 }
const wide = {
  x: 842, y: 411, gap: 250,
  eyes: 'M646 394 Q695 394 775 429 Q697 443 646 394Z M913 431 Q973 398 1036 398 Q992 444 913 431Z',
}
const tall = {
  x: 478, y: 471, gap: 248,
  eyes: 'M283 453 Q350 456 404 487 Q329 502 283 453Z M554 490 Q612 459 680 456 Q637 500 554 490Z',
}

function darken(ctx, alpha) {
  const { width, height } = ctx.canvas
  ctx.fillStyle = 'rgba(0,0,0,' + alpha + ')'
  ctx.fillRect(0, 0, width, height)
}

function stare(ctx, image, p, gap, eyeY) {
  if (!image?.naturalWidth) return
  const { width: w, height: h } = ctx.canvas
  const approach = ease(7.34, 7.76, p)
  const shade = 1 - ease(7.3, 7.51, p)
  const start = max(w / image.width, min(h, w * .95) / image.height)
  const scale = mix(start, gap / luffy.gap, approach)
  const gaze = eyeY + shade * min(h * .12, w * .14)
  const top = gaze - scale * luffy.y
  const height = image.height * scale
  ctx.drawImage(image, w / 2 - scale * luffy.x, top, image.width * scale, height)

  // The shadow under the brim lifts as the camera catches his gaze.
  if (shade > 0) {
    const brim = gaze + height * (.3 * shade - .2)
    const shadow = ctx.createLinearGradient(0, brim - .08 * height, 0, brim + .11 * height)
    shadow.addColorStop(0, 'rgba(6,2,8,' + .92 * shade + ')')
    shadow.addColorStop(1, 'transparent')
    ctx.fillStyle = shadow
    ctx.fillRect(0,0,w,h)
  }

  // Drain the color from the steam and skin before the light closes in.
  ctx.save()
  ctx.globalCompositeOperation = 'saturation'
  darken(ctx, ease(7.53, 7.77, p))
  ctx.restore()
  const close = ease(7.62, 7.86, p)
  const aperture = min(.68 * h, height * .47) * (1 - close)
  const fade = ctx.createLinearGradient(0, gaze - aperture, 0, gaze + aperture)
  fade.addColorStop(0, 'black')
  fade.addColorStop(.17, 'transparent')
  fade.addColorStop(.83, 'transparent')
  fade.addColorStop(1, 'black')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, w, h)
  darken(ctx, ease(7.69, 7.86, p))
}

// A single cutting edge crosses the old eyeline. Its trailing glow dies
// away as the new eyes appear. No time-dependent noise or animation loop.
function redLine(ctx, p, eyeY) {
  const { width: w, height: h } = ctx.canvas
  const head = ease(7.82, 7.97, p)
  const strength = (1 - ease(7.97, 8.16, p)) * ease(7.82, 7.875, p)
  if (!strength) return
  const unit = max(1, min(w, h) / 640)
  const x = w * head
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = strength
  ctx.translate(0, eyeY)
  const halo = ctx.createLinearGradient(0, -30 * unit, 0, 30 * unit)
  halo.addColorStop(0, '#da060000')
  halo.addColorStop(.42, '#ff000036')
  halo.addColorStop(.5, '#ff1800d4')
  halo.addColorStop(.58, '#ff000036')
  halo.addColorStop(1, '#da060000')
  ctx.fillStyle = halo
  ctx.fillRect(0, -30 * unit, x, 60 * unit)
  const edge = ctx.createLinearGradient(0, 0, x, 0)
  edge.addColorStop(0, '#a60000')
  edge.addColorStop(.46, '#ff6644')
  edge.addColorStop(.88, '#ff1a04')
  edge.addColorStop(1, '#fff8e4')
  ctx.fillStyle = edge
  ctx.fillRect(0, -unit * .72, x, unit * 1.44)
  if (head < 1) {
    const radius = unit * 24
    const point = ctx.createRadialGradient(x, 0, 0, x, 0, radius)
    point.addColorStop(0, '#fffedd')
    point.addColorStop(.16, '#ff6e2caa')
    point.addColorStop(1, '#ff000000')
    ctx.fillStyle = point
    ctx.fillRect(x - radius, -radius, 2 * radius, 2 * radius)
  }
  ctx.restore()
}

// The painted corners of the mouth stay fixed. Add a tapered opening,
// a shaded upper edge and reflected red light in the image's own coordinates.
function speak(ctx, portrait, jaw) {
  if (!jaw) return
  ctx.save()
  ctx.translate(portrait ? 483 : 843, portrait ? 735 : 682)
  const open = 24 * jaw
  ctx.beginPath()
  ctx.moveTo(-88, 5)
  ctx.bezierCurveTo(-52, -1, -18, -3, 0, -1)
  ctx.bezierCurveTo(24, -3, 50, -2, 89, 5)
  ctx.bezierCurveTo(39, 2 + open, -36, 2 + open, -88, 5)
  ctx.closePath()
  ctx.fillStyle = '#150206'
  ctx.fill()
  ctx.clip()
  ctx.fillStyle = '#68101b'
  ctx.beginPath()
  ctx.ellipse(0, 7 + open * .82, 44, 10 * jaw, 0, 0, PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-59, .3)
  ctx.quadraticCurveTo(0, -2.5, 56, .4)
  ctx.quadraticCurveTo(-7, open * .46, -59, .3)
  ctx.fillStyle = 'rgba(240,123,103,' + jaw * .8 + ')'
  ctx.fill()
  ctx.restore()
}

function reveal(ctx, image, p, gap, eyeY, portrait, beat) {
  if (!image?.naturalWidth) return
  const { width: w, height: h } = ctx.canvas
  const mark = portrait ? tall : wide
  const eyes = ease(7.93, 8.065, p)
  const face = ease(8.14, 8.62, p)
  const pullback = ease(8.13, 8.69, p)
  const finalScale = max(min(w, h * 2.1) / image.width, h / image.height)
  const scale = mix(gap / mark.gap, finalScale, pullback)
  const x = mix(w / 2 - mark.x * scale, (w - image.width * scale) / 2, pullback)
  const y = mix(eyeY - mark.y * scale, (h - image.height * scale) * (portrait ? .22 : .45), pullback)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  if (face > 0) {
    ctx.globalAlpha = face
    ctx.drawImage(image, 0, 0)
    speak(ctx, portrait, beat.jaw)
  }

  // Reveal only the painted eyes against black, then expose the rest of
  // the same drawing behind them as the lens pulls back past the blades.
  if (face < 1) {
    ctx.save()
    ctx.clip(new Path2D(mark.eyes))
    const opening = 46 * ease(7.93, 8.045, p)
    ctx.beginPath()
    ctx.rect(0, mark.y - opening, image.width, 2 * opening)
    ctx.clip()
    ctx.globalAlpha = eyes
    ctx.drawImage(image, 0, 0)
    ctx.restore()
  }

  const surge = sin(PI * ease(8.29, 8.77, p))
  ctx.globalCompositeOperation = 'lighter'
  for (const side of [-1, 1]) {
    const u = mark.x + side * mark.gap / 2
    const v = mark.y
    const r = 58 + 60 * face + 56 * surge
    const glow = ctx.createRadialGradient(u,v,0,u,v,r)
    glow.addColorStop(0, '#ff4d16')
    glow.addColorStop(.26, '#ec100592')
    glow.addColorStop(1, '#bd000000')
    ctx.globalAlpha = eyes * (.72 - .42 * face + .26 * surge)
    ctx.fillStyle = glow
    ctx.fillRect(u-r, v-r, r*2, r*2)
  }
  ctx.restore()

  // Let the reflected lightning crawl up from below the chin.
  if (surge > 0) {
    const light = ctx.createLinearGradient(0, h, 0, h * .39)
    light.addColorStop(0, '#ff3c00a6')
    light.addColorStop(1, '#d8000000')
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = .42 * surge
    ctx.fillStyle = light
    ctx.fillRect(0,0,w,h)
    ctx.restore()
  }
  const edge = (w - image.width * scale) / 2
  if (edge > 0) {
    const fade = ctx.createLinearGradient(edge,0,w-edge,0)
    fade.addColorStop(0, 'black')
    fade.addColorStop(.1, 'transparent')
    fade.addColorStop(.9, 'transparent')
    fade.addColorStop(1, 'black')
    ctx.fillStyle = fade
    ctx.fillRect(0,0,w,h)
  }
}

export function eyeCut(ctx, frames, p, portrait, beat) {
  const {width:w, height:h} = ctx.canvas
  const gap = min(.55 * w, max(.427 * w, .59 * h))
  const eyeY = .455 * h
  darken(ctx, 1)
  if (p < 7.86) stare(ctx, frames.launch, p, gap, eyeY)
  if (p > 7.93) reveal(ctx, portrait ? frames['bankai-vertical'] : frames.ichigo, p, gap, eyeY, portrait, beat)
  if (p > 7.82 && p < 8.16) redLine(ctx, p, eyeY)
}
