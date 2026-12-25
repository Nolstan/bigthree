import * as T from 'three'
import { cards } from './collection'
import { makeFoils } from './foils'
import { makeThrow } from './throw'
import { flecks } from './effects'
import { strawHat, kunai, blade } from './models'

const { damp, clamp, lerp } = T.MathUtils
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
const pi = Math.PI
const count = cards.length
const around = (x) => ((x + count * 10 + 0.5 * count) % count) - 0.5 * count

function relics() {
  const hat = strawHat()
  const white = hat.clone()
  white.traverse((m) => {
    if (!m.material?.map) return
    m.material = m.material.clone()
    m.material.color.set('#fff6ff')
    m.material.emissive.set('#7f7194')
    m.material.map = null
  })
  const sword = blade()
  const three = new T.Group()
  for (const k of [-1, 0, 1]) {
    const b = sword.clone()
    b.rotation.z = k * 0.48
    b.scale.x = 0.63
    b.position.set(k * 0.63, 0, k * 0.14)
    three.add(b)
  }
  const frost = sword.clone()
  frost.traverse((m) => {
    if (!m.material) return
    m.material = m.material.clone()
    m.material.color.set('#c3efff')
    if (m.material.emissive) m.material.emissive.set('#4475ac')
  })
  const knife = kunai()
  const spark = new T.Group()
  for (let i = 0; i < 6; i++) {
    const path = []
    const a = (i * pi) / 3
    for (let j = 0; j <= 12; j++) {
      const r = (2 * j) / 12
      const b = a + 0.24 * Math.sin(13.1 * j + 3 * i) + 0.16 * r
      path.push(new T.Vector3(Math.cos(b) * r, Math.sin(b) * r, 0.19 * Math.sin(i * 42 + j * 2)))
    }
    const curve = new T.CatmullRomCurve3(path)
    const bolt = new T.Mesh(
      new T.TubeGeometry(curve, 50, 0.04, 5, false),
      new T.MeshBasicMaterial({ color: 0x7825cb }),
    )
    spark.add(bolt)
  }
  spark.add(
    new T.Mesh(
      new T.IcosahedronGeometry(0.68, 2),
      new T.MeshPhongMaterial({
        color: 0xbd87ff,
        specular: 0xffffff,
        emissive: 0x6e30b5,
        flatShading: true,
      }),
    ),
  )
  return [hat, white, three, knife, spark, sword, frost]
}

export async function makeDeck(canvas, state, fallback) {
  const opts = { alpha: true, antialias: false, powerPreference: 'low-power' }
  const context = canvas.getContext('webgl2', opts)
  if (!context) {
    fallback()
    return
  }
  const foils = await makeFoils(cards)
  if (!canvas.isConnected) {
    foils.dispose()
    return
  }
  const surface = canvas.parentElement
  const renderer = new T.WebGLRenderer({ canvas, context, ...opts })
  const debug = context.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug && /swiftshader|llvmpipe|software/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 90)
  camera.position.z = 8
  const dust = flecks(software ? 180 : 525)
  const body = makeThrow(state.audio)
  const props = relics()
  const key = new T.DirectionalLight(0xfff9f4, 2)
  key.position.set(-3, 5, 5)
  const rim = new T.DirectionalLight(0xffb281, 3.9)
  rim.position.set(4, 4, -5)
  scene.add(
    ...props,
    ...foils.prints,
    dust.obj,
    key,
    rim,
    new T.HemisphereLight(0xcbe4ff, 0x70492e, 1.65),
  )
  const pointer = new T.Vector2()
  const mount = new T.Vector3(),
    flying = new T.Vector3(),
    poseAngle = new T.Quaternion(),
    turn = new T.Euler()
  const ray = new T.Raycaster()
  const flags = { visible: false, dirty: true, destroyed: false }
  let w = 0,
    h = 0,
    aspect = 1,
    phone = false,
    lastTime = 0,
    time = 0,
    deal = 0,
    lastIndex = state.index
  let cursor = state.index,
    target = cursor,
    roll = 0,
    px = 0,
    py = 0,
    drag = null,
    swipe = 0,
    flip = 0,
    lastBack = false
  function resize() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    aspect = w / h
    phone = aspect <= 1
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.7, Math.sqrt((software ? 495000 : 2000000) / (w * h))),
    )
    renderer.setSize(w, h, false)
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    flags.dirty = true
  }
  resize()
  const change = () => {
    flags.dirty = true
  }
  const updatePointer = (e) => {
    const rect = canvas.getBoundingClientRect()
    pointer.set((2 * (e.clientX - rect.left)) / w - 1, 1 - (2 * (e.clientY - rect.top)) / h)
  }
  function press(e) {
    if (e.button !== 0 || drag || state.paused) return
    updatePointer(e)
    ray.setFromCamera(pointer, camera)
    const tossing = state.position > 2.55
    const hit = tossing
      ? null
      : ray.intersectObjects(
          foils.prints.filter((obj) => obj.visible),
          false,
        )[0]
    const picked = hit ? foils.prints.indexOf(hit.object) : -1
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, picked, tossing, time: e.timeStamp }
    if (tossing) body.hold(e.clientX / h, -e.clientY / h, e.timeStamp)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    updatePointer(e)
    if (!drag || e.pointerId !== drag.id) return
    if (drag.tossing) body.drag(e.clientX / h, -e.clientY / h, e.timeStamp)
    else if (!media.matches)
      swipe = clamp((drag.x - e.clientX) / Math.min(0.35 * h, w * 0.55), -2.25, 2.25)
  }
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return
    const { x, y, tossing, picked, time: down } = drag
    const dx = x - e.clientX,
      dy = y - e.clientY
    const click = Math.hypot(dx, dy) < 9
    drag = null
    swipe = 0
    if (e.type !== 'pointerup') {
      body.reset()
      return
    }
    if (tossing) {
      body.release(click)
      return
    }
    if (click && picked === state.index) state.flip()
    else if (click && picked >= 0) state.step(around(picked - state.index))
    else if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
      const speed = Math.abs(dx) / Math.max(e.timeStamp - down, 1)
      const d = Math.max(
        1,
        Math.round(Math.abs(dx) / Math.min(h * 0.35, w * 0.55) + Math.min(0.45, speed * 0.15)),
      )
      state.step(Math.sign(dx) * Math.min(d, 3))
    }
  }
  const pause = () => pointer.set(0, 0)
  const lose = (e) => {
    e.preventDefault()
    renderer.setAnimationLoop(null)
    fallback()
  }
  const events = {
    pointerdown: press,
    pointermove: move,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
    pointerleave: pause,
    webglcontextlost: lose,
  }
  const inputs = [canvas, surface.querySelector('.throwPad')]
  for (const el of inputs)
    for (const [event, fn] of Object.entries(events)) el.addEventListener(event, fn)
  window.addEventListener('resize', resize)
  media.addEventListener('change', change)
  const observer = new IntersectionObserver(([entry]) => {
    flags.visible = entry.isIntersecting
    if (!flags.visible) deal = 0
    else flags.dirty = true
  })
  observer.observe(surface)
  let prevPos = -1
  function draw(now) {
    if (!flags.visible || document.hidden || state.paused || flags.destroyed) {
      lastTime = now
      return
    }
    const reduce = media.matches
    const page = reduce ? Math.round(state.position) : state.position
    const elapsed = (now - lastTime) * 0.001
    const dirty = state.index !== lastIndex || state.back !== lastBack || page !== prevPos || flags.dirty
    if (!dirty && (reduce || elapsed < 1 / (software ? 24 : 65))) return
    const dt = clamp(elapsed, 0, 0.1)
    lastTime = now
    flags.dirty = false
    time += reduce ? 0 : dt
    if (!reduce) deal = Math.min(1, deal + clamp(elapsed, 0, 0.28) * 1.08)
    else deal = 1
    const focus = smooth(1, 2, page)
    const release = smooth(2, 2.9, page)
    const reveal = smooth(2.06, 2.51, page)
    if (state.index !== lastIndex) {
      target += around(state.index - lastIndex)
      lastIndex = state.index
      body.reset()
      if (page > 2.5 && !reduce) body.fling()
    }
    if (prevPos < 2.74 && page >= 2.74 && !reduce) body.fling()
    prevPos = page
    lastBack = state.back
    cursor = reduce ? target : damp(cursor, target + swipe, drag ? 21 : 9.2, dt)
    px = reduce ? 0 : damp(px, pointer.x, 5, dt)
    py = reduce ? 0 : damp(py, pointer.y, 5, dt)
    flip = reduce ? Number(state.back) : damp(flip, Number(state.back), 8.5, dt)
    roll = reduce ? 0 : damp(roll, clamp(cursor - target, -1, 1) * 0.06, 6, dt)
    camera.rotation.z = roll - 0.082 * Math.sin(focus * pi) + 0.13 * Math.sin(release * pi)
    camera.fov = 40 - 6 * Math.sin(focus * pi) - 9 * Math.sin(release * pi)
    camera.updateProjectionMatrix()
    const units = 2 * camera.position.z * Math.tan((camera.fov * pi) / 360)
    const height = phone ? Math.min(aspect * 0.81, 0.44) : 0.48
    const gap = phone ? Math.min(0.34, aspect * 0.715) : Math.min(0.335, aspect * 0.226)
    const centerY = phone ? 0.061 : 0.046
    const centerX = phone ? 0 : 0.177 * aspect * focus * (1 - reveal)
    for (const [i, mesh] of foils.prints.entries()) {
      const offset = around(i - cursor)
      const side = Math.abs(offset)
      const arrived = smooth(0.05 * side, 0.79 + 0.05 * side, deal)
      const center = 1 - smooth(0, 1, side)
      const pull = focus * (1 - center)
      const z = -0.79 * side - 0.25 * side * side + focus * 0.62 * center + reveal * 6.25
      const visible = page < 2.53 && pull < 0.99
      mesh.visible = visible
      if (!visible) continue
      const x = centerX + offset * gap * (0.09 + 0.91 * arrived) * (1 + pull * 3.2) + px * 0.017
      const y =
        lerp(centerY, phone ? 0.153 : 0.022, focus) * (1 - reveal) +
        0.009 * Math.sin(1.36 * time + i) -
        0.041 * side * (1 - focus) -
        0.45 * (1 - arrived)
      mesh.position.set(x * units, y * units, z)
      mesh.rotation.set(
        -py * 0.1 - 0.065 * (1 - center),
        -0.26 * offset + px * 0.14 + center * (pi * flip - 0.27 * focus) + pi * (1 - arrived),
        -0.094 * offset - 0.04 * px - 0.03 * center + 0.207 * focus + 0.023 * Math.cos(time + i),
      )
      const size = (lerp(height, phone ? 0.355 : 0.605, focus) * units) / 3
      mesh.scale.setScalar(size * (1 - 0.1 * pull))
      mesh.material.uniforms.light.value = reduce
        ? -0.8
        : ((time * 0.23 + i * 0.13) % 1) * 2.6 - 0.58 + px * 0.5
      mesh.material.uniforms.intensity.value =
        (0.94 + 0.06 * center) * (1 - 0.57 * smooth(0.15, 1.55, side))
    }
    const pose = body.update(dt, aspect)
    for (const [i, mesh] of props.entries()) {
      // The relief follows its print through the fan and close-up. Scroll then
      // lifts it off the face, into the free space in front of the camera.
      const card = foils.prints[i]
      const face = clamp((Math.cos(card.rotation.y) - 0.1) * 2.9, 0, 1)
      const active = smooth(0.34, 0.96, 1 - Math.abs(around(i - cursor)))
      const detached = smooth(0, 0.66, release)
      const relief = active * face * smooth(0.59, 0.84, deal)
      mesh.visible = i === state.index && (relief > 0.003 || detached > 0.003)
      if (!mesh.visible) continue
      const isHat = i <= 1,
        knife = i === 3
      const size = isHat ? 4.2 : knife ? 4 : 5.1
      const cardWidth = (isHat ? 1.71 : i === 2 ? 1.26 : 1.45) * card.scale.x * relief
      const fullWidth = units * (phone ? Math.min(0.55, aspect * 0.74) : 0.51)
      mesh.scale.setScalar(
        (lerp(cardWidth, fullWidth, detached) * (1 + 0.36 * Math.sin(pi * release))) / size,
      )
      mount
        .set(0, 0.269 + 0.035 * Math.cos(time * 1.52), isHat ? 0.43 : 0.16)
        .multiplyScalar(card.scale.x)
        .applyQuaternion(card.quaternion)
        .add(card.position)
      flying
        .set(reduce ? 0 : pose.x, 0.062 + (reduce ? 0 : pose.y + 0.013 * Math.sin(time * 1.36)), 0)
        .multiplyScalar(units)
      mesh.position.lerpVectors(mount, flying, detached)
      mesh.position.z += 0.74 * Math.sin(detached * pi)
      turn.set(
        (isHat ? 0.32 : 0.02) - py * 0.21,
        px * 0.58 + Math.sin(time * 0.87) * 0.22 + pi * 2 * detached,
        (isHat ? -0.22 : i === 2 ? 0.12 : knife ? -0.73 : 0.61) + (reduce ? 0 : pose.angle * detached),
      )
      poseAngle.setFromEuler(turn)
      mesh.quaternion
        .identity()
        .slerp(card.quaternion, 1 - detached)
        .multiply(poseAngle)
    }
    dust.obj.visible = page < 2.56 && !reduce
    dust.update(cards[state.index].scene, time, (1 - deal) * 0.4, canvas.height)
    renderer.render(scene, camera)
    surface.dataset.rendered = 'yes'
  }
  renderer.setAnimationLoop(draw)
  return {
    toss() {
      if (!media.matches) body.fling()
    },
    dispose() {
      flags.destroyed = true
      observer.disconnect()
      window.removeEventListener('resize', resize)
      media.removeEventListener('change', change)
      for (const el of inputs)
        for (const [event, fn] of Object.entries(events)) el.removeEventListener(event, fn)
      renderer.setAnimationLoop(null)
      foils.dispose()
      const resources = new Set()
      for (const obj of [...props, dust.obj])
        obj.traverse((m) => {
          if (m.geometry) resources.add(m.geometry)
          if (m.material) resources.add(m.material)
          if (m.material?.map) resources.add(m.material.map)
          if (m.material?.bumpMap) resources.add(m.material.bumpMap)
        })
      resources.forEach((r) => r.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
