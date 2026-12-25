import { bankaiBeat, ease } from './timing'
import { eyeCut } from './eyeCut'
import { reunion, scenes } from './scenes'

const { sin, cos, PI, min, max } = Math
const tau = PI * 2

function seed(n) {
  const x = sin(n * 86.237 + 12.59) * 19473.1
  return x - Math.floor(x)
}

// Use a single lens for each shot and return its projected coordinates so
// contact sparks and steam stay attached to the painted details.
function plate(ctx, image, focus = .5, zoom = 1, vertical = .5, maxHeight = Infinity, maxWidth = Infinity) {
  if (!image?.naturalWidth) return
  const {width: w, height: h} = ctx.canvas
  const scale = max(min(w, h * maxWidth) / image.width, min(h, w * maxHeight) / image.height) * zoom
  const dw = image.width * scale, dh = image.height * scale
  const x = (w - dw) * focus, y = (h - dh) * vertical
  ctx.drawImage(image, x, y, dw, dh)
  if (dw < w - 1) {
    const fade = ctx.createLinearGradient(x, 0, x + dw, 0)
    fade.addColorStop(0, '#080609')
    fade.addColorStop(.11, 'transparent')
    fade.addColorStop(.91, 'transparent')
    fade.addColorStop(1, '#080609')
    ctx.fillStyle = fade
    ctx.fillRect(0,0,w,h)
  }
  if (dh < h) {
    const fade = ctx.createLinearGradient(0, y, 0, y + dh)
    fade.addColorStop(0, '#080609')
    fade.addColorStop(.14, 'transparent')
    fade.addColorStop(.81, 'transparent')
    fade.addColorStop(1, '#080609')
    ctx.fillStyle = fade
    ctx.fillRect(0,0,w,h)
  }
  return {x, y, dw, dh}
}

// The first five squares of the sheet follow the supplied diagram in order.
// The wide composition opens each panel as the preceding one folds away.
function handSigns(ctx, img, p) {
  if (!img.naturalWidth) return
  const {width: w, height: h} = ctx.canvas
  const step = (p - 5.53) / .125
  const sw = img.width / 3, sh = img.height / 2
  const narrow = w / h < 1.19
  const tilt = min(w, h) * .045
  const panel = (i, x, y, side) => {
    const left = (i % 3) * sw + 3, top = Math.floor(i / 3) * sh + 3
    ctx.drawImage(img, left, top, sw - 6, sh - 6, x, y, side, side)
  }
  if (narrow) {
    const index = max(0, min(4, Math.round(step)))
    // The active sign is always uncropped. Dim diagonal panels above
    // and below it show the preceding and upcoming poses on tall screens.
    const size = min(w, h * .76), center = h * .429
    const top = center - size / 2
    const band = (i, y, alpha) => {
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.moveTo(0, y + tilt)
      ctx.lineTo(w, y - tilt)
      ctx.lineTo(w, y + size - tilt)
      ctx.lineTo(0, y + size + tilt)
      ctx.closePath()
      ctx.clip()
      const side = max(w, size + tilt * 2)
      panel(i, (w - side) / 2, y + (size - side) / 2, side)
      ctx.restore()
    }
    band((index + 4) % 5, top - size - 5, .32)
    band((index + 1) % 5, top + size + 5, .3)
    band(index, top, 1)
  } else {
    const wide = min(w * .61, h * 1.02)
    const slice = (w - wide) * .25
    let x = 0
    for (let i = 0; i < 5; i++) {
      const enter = i === 0 ? 1 : ease(i - .78, i - .22, step)
      const leave = i === 4 ? 0 : ease(i + .22, i + .78, step)
      const strength = enter - leave
      const width = slice + (wide - slice) * strength
      const size = max(h, width + 2 * tilt)
      const left = i === 0 ? -tilt : x
      const right = i === 4 ? w + tilt : x + width
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(left + tilt, 0)
      ctx.lineTo(right + tilt, 0)
      ctx.lineTo(right - tilt, h)
      ctx.lineTo(left - tilt, h)
      ctx.closePath()
      ctx.clip()
      ctx.globalAlpha = .29 + strength * .71
      panel(i, x + (width - size) / 2, (h - size) * .62, size)
      ctx.globalAlpha = 1
      ctx.strokeStyle = '#090508'
      ctx.lineWidth = max(4, w * .005)
      ctx.stroke()
      ctx.restore()
      x += width
    }
  }
  const floor = ctx.createLinearGradient(0, h * .55, 0, h * .94)
  floor.addColorStop(0, 'transparent')
  floor.addColorStop(1, '#090509ed')
  ctx.fillStyle = floor
  ctx.fillRect(0, 0, w, h)
}

// Follow the five points of contact in the overhead drawing. Dust travels
// on short ballistic arcs and the leading edge of the seal lights up.
function seal(ctx, frame, t) {
  if (!frame || t <= 0 || t >= 1) return
  const {x, y, dw, dh} = frame
  const fingers = [[.421,.537],[.47,.72],[.591,.798],[.753,.76],[.857,.532]]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dw, dh)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = (1 - t) * .88
  ctx.lineWidth = .002
  ctx.strokeStyle = '#ffad56'
  for (let i = 0; i < 17; i++) {
    const a = i * tau / 17
    ctx.beginPath()
    ctx.ellipse(.64,.49,.22 + .39*t,.32 + .4*t,0,a,a+.29*seed(i))
    ctx.stroke()
  }
  for (let i = 0; i < 95; i++) {
    const [u,v] = fingers[i % 5]
    const a = tau * seed(30+i), r = t * (.04 + .16 * seed(100+i))
    const dx = r * cos(a), dy = r * sin(a) - t * (1-t) * .8 * seed(201+i)
    ctx.lineWidth = .001 + .002 * seed(187+i)
    ctx.beginPath()
    ctx.moveTo(u + .82*dx, v + .82*dy)
    ctx.lineTo(u + dx, v + dy)
    ctx.stroke()
  }
  ctx.restore()
}

// Expanding clouds briefly cover the cut between the palm and the fighter.
function smoke(ctx, p, portrait) {
  const lift = ease(6.25, 6.49, p)
  const fade = 1 - ease(6.49, 6.84, p)
  if (lift * fade === 0) return
  const { width:w, height:h } = ctx.canvas
  ctx.save()
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39996
    const r = 0.16 + seed(i) * 0.73
    const x = w * ((portrait ? 0.5 : 0.64 - lift * 0.14) + cos(a) * r * lift)
    const y = h * (0.64 + sin(a) * r * lift - (p - 6.14) * 0.39)
    const radius = max(w,h) * (0.14 + seed(i + 64) * 0.23) * lift
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0,'#eddfd2')
    g.addColorStop(0.67,'#c3b1aa')
    g.addColorStop(0.87,'#776c75bb')
    g.addColorStop(1,'#5f505900')
    ctx.fillStyle = g
    ctx.globalAlpha = fade * 0.9
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
  }
  ctx.globalAlpha = ease(6.35, 6.48, p) * (1 - ease(6.5, 6.69, p))
  ctx.fillStyle = '#ebe0d9'
  ctx.fillRect(0,0,w,h)
  ctx.restore()
}

function steam(ctx, frame, t, portrait) {
  if (!frame) return
  const {x, y, dw, dh} = frame
  const span = min(dw,dh)
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  // Two plumes roll up from the shoulders. Feather both edges by
  // building density from overlapping wisps along curved paths.
  for (const side of [-1, 1]) {
    const root = x + dw * (portrait ? .485 : .59) + span * side * .22
    const rise = span * .79
    for (let i = 0; i < 28; i++) {
      const f = (i / 28 + t * .52) % 1
      const a = f * 8 - t * 3 + side
      const px = root + side * span * (f * .12 + sin(a) * .05)
      const py = y + dh * (portrait ? .5 : .65) - rise * f
      const r = span * (.03 + f * .107)
      const g = ctx.createRadialGradient(px, py, 0, px, py, r)
      g.addColorStop(0, '#fff8ec')
      g.addColorStop(.48, '#fff8ec65')
      g.addColorStop(1, '#ffffff00')
      ctx.fillStyle = g
      ctx.globalAlpha = sin(f * PI) * .17
      ctx.fillRect(px-r, py-r, 2*r, 2*r)
    }
  }
  ctx.restore()
}

export function createEnding(section) {
  const film = section.closest('.film')
  const canvas = section.querySelector('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })
  const titles = section.querySelectorAll('.closingTitle')
  const speech = section.querySelector('.bankaiSpeech')
  const frames = {}
  let loaded, raf, disposed = false
  let page = 0, reduced = false
  function load() {
    const assets = ['hand-seals', ...scenes.slice(reunion + 1).map(s => s.art),
      'gear-two-vertical', 'bankai-vertical']
    if (!loaded) loaded = Promise.all(assets.map(async art => {
      const img = frames[art] = new Image()
      img.src = '/art/' + art + '.webp'
      try {
        await img.decode()
      } catch {
        console.warn('Could not decode ' + art)
      }
      schedule()
    }))
    return loaded
  }

  function draw() {
    raf = 0
    if (disposed || section.hidden) return
    const scale = min(devicePixelRatio, 1.75, Math.sqrt(2200000 / (canvas.clientWidth * canvas.clientHeight)))
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale)
    if (!w || !h) return
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const portrait = w < 0.9 * h
    // All layers, including steam and sparks, share this exact scroll hold.
    const p = reduced ? Math.round(page) : page >= 7 && page < 7.3 ? 7 : page
    const shade = reduced ? 0 : ease(7.67, 7.86, p) * (1 - ease(8.27, 8.54, p))
    film.style.setProperty('--controls-light', 1 - .44 * shade)
    ctx.fillStyle = '#080609'
    ctx.fillRect(0,0,w,h)
    const title = (index, progress) => {
      const node = titles[index]
      node.hidden = progress === 0
      node.style.opacity = progress
      node.style.clipPath = progress === 1 ? 'none' : 'inset(0 ' + 100 * (1 - progress) + '% 0 0)'
      node.inert = progress < 0.96
    }
    title(0, ease(5.33, 5.56, p) * (1 - ease(6.2, 6.4, p)))
    title(1, ease(6.61, 6.91, p) * (1 - ease(7.3, 7.37, p)))
    const beat = bankaiBeat(p)
    speech.hidden = beat.ban === 0
    speech.style.opacity = beat.ban
    speech.style.setProperty('--pause', beat.pause)
    speech.style.setProperty('--kai', beat.kai)
    title(2, beat.replay)
    if (p < 6.09 && !reduced) {
      handSigns(ctx, frames['hand-seals'], p)
    } else if (p < 6.48) {
      const t = ease(6.09, 6.38, p)
      const palm = plate(ctx, frames.palm, portrait ? .76 : .65,
        reduced ? 1 : 1 + .055 * (1 - t), .37, 1.06)
      if (!reduced) seal(ctx, palm, t)
    } else if (p < 7.3) {
      const coil = portrait ? frames['gear-two-vertical'] : frames['gear-two']
      const stance = plate(ctx, coil, portrait ? .485 : .683, 1, portrait ? .42 : .54, Infinity, 1.93)
      if (!reduced) steam(ctx, stance, ease(6.46, 7, p), portrait)
    } else {
      eyeCut(ctx, frames, reduced && p === 8 ? 8.13 : p, portrait, beat)
    }
    if (!reduced && p > 6.14 && p < 6.84) smoke(ctx,p,portrait)
  }
  function schedule() {
    if (!disposed && !section.hidden && !raf) raf = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(canvas)
  return {
    ready: load,
    seek(value, still) {
      page = value
      reduced = still
      if (value >= 4.1) load()
      const reveal = still ? Number(value >= 5.5) : ease(5.04, 5.31, value)
      section.hidden = !reveal
      film.toggleAttribute('data-closing', reveal === 1)
      section.style.opacity = reveal
      if (reveal) schedule()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
    },
  }
}
