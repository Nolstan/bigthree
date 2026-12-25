import { ease } from './timing'
import { fracture, seed } from './fracture'
import { reunion, scenes } from './scenes'

const { sin, cos, PI, min, max } = Math
const tau = PI * 2

// Use a single lens for each shot and return its projected coordinates so
// contacts, eye light and glass cracks stay attached to the painted details.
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
  const fingers = [[.429,.524],[.474,.722],[.59,.792],[.754,.757],[.85,.53]]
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

function steam(ctx, t) {
  const { width:w, height:h } = ctx.canvas
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < 9; i++) {
    ctx.beginPath()
    for (let j = 0; j <= 30; j++) {
      const f = j / 30
      const a = f * 9 + 6 * t + i
      const r = 0.1 + 0.18 * seed(i) + f * 0.15 + sin(a) * 0.06
      const x = w * (0.5 + (i % 2 ? 1 : -1) * r)
      const y = h * (0.91 - 0.85 * f - t * 0.14)
      ctx.lineTo(x, y)
    }
    const g = ctx.createLinearGradient(0, h * 0.8, 0, 0)
    g.addColorStop(0,'#ef8f8200')
    g.addColorStop(0.32,'#ffd9cf6b')
    g.addColorStop(1,'#ffd9cf00')
    ctx.strokeStyle = g
    ctx.lineWidth = w * (0.002 + seed(16+i) * 0.008)
    ctx.stroke()
  }
  ctx.restore()
}

function velocity(ctx, progress, cx, cy) {
  const { width:w, height:h } = ctx.canvas
  ctx.save()
  ctx.translate(cx, cy)
  ctx.globalAlpha = .67 * (1 - progress)
  ctx.scale(w,h)
  for (let i = 0; i < 120; i++) {
    ctx.rotate(2.39996)
    const r = 0.08 + seed(i) * 0.34 + progress * 0.18
    ctx.fillStyle = i % 3 ? '#fff4e399' : '#0f0405aa'
    ctx.beginPath()
    ctx.moveTo(r,0)
    ctx.lineTo(1, 0.006 + 0.014 * seed(i + 8))
    ctx.lineTo(1, -0.006)
    ctx.fill()
  }
  ctx.restore()
}

function bankai(ctx, frame, t, portrait) {
  if (!frame) return
  const {x,y,dw,dh} = frame
  const {width:w,height:h} = ctx.canvas
  const ignition = ease(.24, .7, t)
  const surge = sin(PI * ignition)
  ctx.save()
  ctx.fillStyle = 'rgba(7,0,1,' + (.77 * (1-ignition)) + ')'
  ctx.fillRect(0,0,w,h)
  ctx.globalCompositeOperation = 'lighter'
  const eyeY = y + dh * (portrait ? .282 : .438)
  const span = min(dw,dh)
  for (const u of portrait ? [.375,.642] : [.429,.579]) {
    const eyeX = x + dw * u
    const radius = span * (.075 + .11 * surge)
    const glow = ctx.createRadialGradient(eyeX,eyeY,0,eyeX,eyeY,radius)
    glow.addColorStop(0, '#ff5022')
    glow.addColorStop(.23, '#ed160c99')
    glow.addColorStop(1, '#99000000')
    ctx.globalAlpha = .33 + .54 * surge
    ctx.fillStyle = glow
    ctx.fillRect(eyeX-radius,eyeY-radius,2*radius,2*radius)
  }
  // Sparks only appear outside the central strip containing Ichigo's eyes.
  ctx.strokeStyle = '#ff5727'
  for (let i = 0; i < 68; i++) {
    const a = seed(i + 210)
    const px = w * (.5 + (i % 2 ? 1 : -1) * (.17 + .37 * a))
    const py = h * (1 - ((seed(i) + t * (.45 + .65 * a)) % 1))
    ctx.globalAlpha = (.32 + .6 * surge) * seed(i + 41)
    ctx.lineWidth = 1 + span * .002 * a
    ctx.beginPath()
    ctx.moveTo(px,py)
    ctx.lineTo(px - span * .005 * a, py + span * (.001 + .009 * a))
    ctx.stroke()
  }
  ctx.restore()
}

export function createEnding(section) {
  const film = section.closest('.film')
  const canvas = section.querySelector('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })
  const titles = section.querySelectorAll('.closingTitle')
  const frames = {}
  let loaded, frozen, glass, raf, disposed = false
  let page = 0, reduced = false
  function load() {
    const assets = ['hand-seals', ...scenes.slice(reunion + 1).map(s => s.art),
      'launch', 'gear-two-vertical', 'bankai-vertical', 'jet-vertical']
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
      glass = frozen = null
    }
    const portrait = w < 0.9 * h
    // All layers, including steam and sparks, share this exact scroll hold.
    const p = reduced ? Math.round(page) : page >= 7 && page < 7.29 ? 7 : page
    const impact = portrait ? frames['jet-vertical'] : frames.jet
    const strike = (surface, hit) => {
      const frame = plate(surface, impact, portrait ? .5 : .61, 1 + hit * .15, .48)
      if (!frame) return
      const {x,y,dw,dh} = frame
      const cx = max(.16 * w, x + dw * (portrait ? .48 : .357))
      const cy = min(.75 * h, y + dh * (portrait ? .617 : .415))
      if (hit < 1) velocity(surface, hit, cx, cy)
      else glass ??= fracture(w, h, cx, cy)
    }
    ctx.fillStyle = '#080609'
    ctx.fillRect(0,0,w,h)
    const title = (index, progress) => {
      const node = titles[index]
      node.hidden = progress === 0
      node.style.opacity = progress
      node.style.clipPath = 'inset(0 ' + 100 * (1 - progress) + '% 0 0)'
      node.inert = progress < 0.96
    }
    title(0, ease(5.33, 5.56, p) * (1 - ease(6.2, 6.4, p)))
    title(1, ease(6.61, 6.91, p) * (1 - ease(7.29, 7.36, p)))
    title(2, ease(8.59, 8.88, p))
    if (p < 6.09 && !reduced) {
      handSigns(ctx, frames['hand-seals'], p)
    } else if (p < 6.48) {
      const t = ease(6.09, 6.38, p)
      const palm = plate(ctx, frames.palm, portrait ? .704 : .65,
        reduced ? 1 : 1 + .055 * (1 - t), .37, 1.12)
      if (!reduced) seal(ctx, palm, t)
    } else if (p < 7.36) {
      const coil = portrait ? frames['gear-two-vertical'] : frames['gear-two']
      plate(ctx, coil, portrait ? .485 : .683, 1, portrait ? .42 : .54, Infinity, 1.93)
      if (!reduced) steam(ctx, ease(6.46, 7, p) + ease(7.29, 7.36, p))
    } else if (p < 7.56) {
      // A close cut lets the viewer see Luffy look up before the strike.
      plate(ctx, frames.launch, .5, 1 + .08 * ease(7.36,7.56,p), .46, 1.06)
    } else if (p < 8.04) {
      const hit = ease(7.56, 7.75, p)
      strike(ctx, hit)
      if (!reduced && p > 7.72 && p < 7.87) {
        ctx.fillStyle = 'rgba(255,240,223,' + 0.57 * sin(PI * (p - 7.72) / 0.15) + ')'
        ctx.fillRect(0, 0, w, h)
      }
      if (p >= 7.77) glass?.split(ctx, ease(7.77, 8.015, p))
    } else {
      const ichigo = portrait ? frames['bankai-vertical'] : frames.ichigo
      const close = plate(ctx, ichigo, .5, 1, portrait ? .22 : .45, Infinity, 2.1)
      if (!reduced) bankai(ctx, close, ease(8.04, 9, p), portrait)
      if (!reduced && p < 8.72 && impact.naturalWidth) {
        if (!frozen) {
          frozen = document.createElement('canvas')
          frozen.width = w
          frozen.height = h
          const still = frozen.getContext('2d')
          strike(still, 1)
          glass.split(still, 1)
        }
        glass.fly(ctx, frozen, (p - 8.04) / 0.68)
      }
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
      else if (value < 4.8) frozen = glass = null
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      observer.disconnect()
      frozen = glass = null
    },
  }
}
