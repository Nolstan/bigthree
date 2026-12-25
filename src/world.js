import * as T from 'three'
import { strawHat, kunai, blade, fleet } from './models'
import { clouds, flecks, fragments, stream, water } from './effects'
import { accents, passage } from './cinematics'
import { sampleBeat } from './timing'

const pi = Math.PI
const rail = (positions) => new T.CatmullRomCurve3(positions.map((p) => new T.Vector3(...p)))
// Azimuth, elevation and subject distance in local spherical coordinates.
// The adjoining shots are allowed to travel in opposite directions.
const rails = [
  [
    [-0.1, 0, 10],
    [0, 0, 9],
    [0.38, 0.2, 7],
    [0.83, 0.62, 5],
    [1.3, 0.73, 2],
  ],
  [
    [-3, 0.07, 3.6],
    [-1.4, 0.69, 7],
    [0, 0.28, 8.3],
    [0.62, 0.16, 7.5],
    [1.3, 0.4, 2.6],
  ],
  [
    [2.4, -0.75, 3],
    [1.25, -0.18, 7.9],
    [0, 0.29, 9.8],
    [-1.8, 0.68, 7.8],
    [-3.64, 1.27, 1.9],
  ],
  [
    [-2.2, 0.7, 4],
    [-0.9, 0.14, 6.9],
    [0, 0, 7.2],
    [0.38, -0.32, 6.4],
    [1.55, -0.15, 2.35],
  ],
  [
    [1.72, -1.14, 2.42],
    [0.58, -0.52, 6.7],
    [0, 0.05, 8.7],
    [-0.52, 0.14, 7.6],
    [-1.35, 0.72, 2],
  ],
  [
    [-1.95, -0.26, 2],
    [-0.45, 0.27, 6.2],
    [0, 0, 10],
    [0, 0, 10],
    [0, 0, 10],
  ],
].map(rail)
const clamp = T.MathUtils.clamp
const color = ['#ff7538', '#ffad68', '#ffe7ff', '#ffd48c', '#77b9ff', '#ffd5ac']

export function createWorld(canvas, state, onTap) {
  const lightweight = matchMedia('(max-width: 760px)').matches || navigator.hardwareConcurrency <= 4
  const options = { alpha: true, antialias: !lightweight, powerPreference: 'low-power' }
  const context = canvas.getContext('webgl2', options)
  if (!context) {
    canvas.closest('.film').classList.add('no-webgl')
    return
  }
  const renderer = new T.WebGLRenderer({ canvas, context, ...options })
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera(41, 1, 0.06, 90)
  const key = new T.DirectionalLight(0xfff2e0, 1.72)
  const sky = new T.HemisphereLight(0xffefd8, 0x502532, 1.39)
  const rim = new T.DirectionalLight(0xff8b5a, 3.7)
  const charge = new T.PointLight(0xffffff, 0, 14)
  rim.position.set(2, 4, -4)
  charge.position.set(0, 1, 2.5)
  world.add(sky, key, rim, charge)
  const dust = flecks(lightweight ? 520 : 1160)
  world.add(dust.obj)
  const groups = Array.from({ length: 6 }, () => new T.Group())
  groups.forEach((g) => world.add(g))
  const hat = strawHat(),
    whiteHat = hat.clone()
  const knife = kunai(),
    sword = blade(),
    ship = fleet()
  const props = [null, hat, whiteHat, knife, sword, null]
  props.forEach((model, i) => {
    if (model) groups[i].add(model)
  })
  groups[1].add(ship)
  ship.scale.setScalar(0.44)
  whiteHat.traverse((m) => {
    if (m.material?.map) {
      m.material = m.material.clone()
      m.material.emissive.set(0x51496f)
      m.material.color.set(0xbdb3df)
      m.material.map = null
    }
  })
  const finale = [hat, knife, sword].map((m) => m.clone())
  finale.forEach((m) => groups[5].add(m))

  const layers = groups.map(() => [])
  function add(i, fx, parent = groups[i]) {
    layers[i].push(fx)
    parent.add(fx.obj)
    return fx.obj
  }
  add(1, water())
  add(2, clouds()).rotation.z = 0.64
  add(3, fragments(true))
  add(4, fragments())
  add(3, stream(6, 0, 0xd62a18), knife)
  for (let k = 0; k < 3; k++) {
    const mist = add(2, stream(2, k * 2, 0xffffff))
    mist.rotation.z = 0.3 + k * 0.35
    const bolt = add(2, stream(5, 2.1 * k, 0x9a61ff))
    bolt.rotation.z = (k * pi * 2) / 3
    bolt.position.z = -0.65
    const chakra = add(3, stream(3, 2 * k, 0xff5a00))
    chakra.rotation.z = 0.32 + k * 0.32
    const cut = add(4, stream(4, 3.2 * k, k === 0 ? 0x247fff : 0xff0728), sword)
    cut.rotation.y = (pi * k) / 3
  }
  const arc = add(1, stream(1, 1.2, 0x7cc5ff))
  arc.rotation.z = -0.33
  arc.scale.setScalar(1.34)

  let height = 0,
    width = 0,
    portrait = false,
    quality = 1,
    lastFrame = 0,
    lastShot = -1,
    arrived = 0
  const debug = context.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug && /swiftshader|llvmpipe|software/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const action = accents(lightweight || software)
  const rush = passage()
  world.add(action.obj, rush.obj)
  const beat = {}
  let wasStill = false
  let px = 0,
    py = 0,
    local = 0,
    t = 0,
    dirty = true,
    slow = 0
  let drag = null,
    spin = 0,
    desiredSpin = 0
  const pointer = new T.Vector2(),
    picker = new T.Raycaster()
  const surface = canvas.parentElement
  function pick(e) {
    const prop = props[state.index]
    if (!prop || state.paused || e.target !== surface) return false
    pointer.set((2 * e.clientX) / width - 1, 1 - (2 * e.clientY) / height)
    picker.setFromCamera(pointer, camera)
    return picker.intersectObject(prop, true).length > 0
  }
  function press(e) {
    if (e.button !== 0 || !pick(e)) return
    drag = { id: e.pointerId, x: e.clientX, angle: desiredSpin, moved: false }
    surface.setPointerCapture(e.pointerId)
    surface.style.cursor = 'grabbing'
  }
  function move(e) {
    if (!drag) {
      if (e.pointerType === 'mouse') surface.style.cursor = pick(e) ? 'grab' : ''
      return
    }
    const distance = e.clientX - drag.x
    if (e.pointerId !== drag.id || state.reduced) return
    if (Math.abs(distance) > 6) drag.moved = true
    desiredSpin = drag.angle - (distance * 5.4) / width
  }
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return
    if (!drag.moved && e.type === 'pointerup') onTap()
    drag = null
    surface.style.cursor = ''
    desiredSpin = 0
  }
  const controls = {
    pointerdown: press,
    pointermove: move,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
  }
  Object.entries(controls).forEach(([name, fn]) => surface.addEventListener(name, fn))
  const pose = new T.Vector3(),
    eye = new T.Vector3(),
    target = new T.Vector3()
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    portrait = width / height <= 0.9
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        lightweight ? 1.25 : 1.6,
        Math.sqrt((software ? 480000 : 2100000) / (width * height)),
      ) * quality,
    )
    renderer.setSize(width, height, false)
    dirty = true
  }
  resize()
  function draw(now) {
    const i = state.index
    const still = state.reduced
    if (state.paused || document.hidden) {
      lastFrame = now
      return
    }
    if (still && wasStill && i === lastShot && !dirty) return
    wasStill = still
    const elapsed = (now - lastFrame) * 0.001
    if (!still && elapsed < 1 / (software ? 32 : lightweight ? 40 : 65) && i === lastShot) return
    if (!still && elapsed > 0.05 && elapsed < 0.5 && !dirty) slow++
    else slow = Math.max(0, slow - 1)
    if (slow > 17 && quality > 0.72) {
      quality *= 0.78
      slow = 0
      resize()
    }
    const dt = clamp(elapsed, 0, 0.065)
    dirty = false
    lastFrame = now
    sampleBeat(beat, i, still ? -1 : state.beat)
    const { coil, swing, kick } = beat
    // Ease the environment nearly to a stop on contact, while the action
    // and audio continue on the director's real-time clock.
    t += still ? 0 : dt * (1 - 0.93 * kick)
    const d = clamp(state.progress - i, -0.5, 0.5)
    if (lastShot !== i) {
      spin = desiredSpin = 0
      drag = null
      surface.style.cursor = ''
      lastShot = i
      arrived = t
      local = still ? 0 : i === 0 ? d : Math.abs(d) < 0.19 ? -0.29 : d
      groups.forEach((g, n) => (g.visible = n === i))
      key.color.set(i === 4 ? '#b5d4ff' : '#fff1da')
      rim.color.set(color[i])
      charge.color.set(color[i])
    }
    local = still ? 0 : T.MathUtils.damp(local, d, 6.4, dt)
    px = still ? 0 : T.MathUtils.damp(px, state.x, 4.2, dt)
    py = still ? 0 : T.MathUtils.damp(py, state.y, 4.2, dt)
    const attack = still ? 0 : Math.exp(-2.6 * (t - arrived))
    const power = kick + Math.max(0, beat.beat) * 0.46
    const pulse = power + 0.64 * attack
    rails[i].getPoint(local + 0.5, pose)
    const wander = still ? 0 : Math.sin(t * 0.54) * 0.075
    spin = T.MathUtils.damp(spin, desiredSpin, drag ? 15 : 3.8, dt)
    const direction = i % 2 ? 1 : -1
    const arc = i === 3 ? 0.83 : i === 4 ? 0.18 : 0.39
    const az = pose.x + px * 0.22 + wander + direction * arc * (swing - coil * 0.51) + spin
    const el = pose.y + py * 0.13 + wander * 0.48 + (i === 1 ? 0.24 : -0.12) * (swing - coil)
    const dolly = 1 - 0.12 * power + 0.085 * coil + (i === 4 ? 0.09 : 0.02) * swing
    const dist = pose.z * dolly * (portrait ? Math.max(1.99, (1.01 * height) / width) : 1)
    eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist)
    camera.position.copy(eye)
    target.set(px * 0.11, -py * 0.1 + (i === 4 ? local : 0), 0)
    camera.lookAt(target)
    camera.rotateZ(direction * (local * local * 0.95 + 0.104 * kick - 0.057 * coil) + px * 0.014)
    camera.fov = 41 + Math.abs(local) * 14 + attack * 4 - 2.4 * power + 3.5 * swing
    const anchorX = i === 0 || i === 5 || portrait ? 0.5 : width / height < 1.25 ? 0.74 : 0.705
    const anchorY = portrait ? (height < 660 ? 0.273 : 0.297) : 0.49
    camera.setViewOffset(width, height, width * (0.5 - anchorX), height * (0.5 - anchorY), width, height)
    key.position.set(-2 + Math.cos(t * 0.55) * 1.6, 4, 3)
    rim.position.x = 3 * Math.sin(t * 0.65)
    charge.intensity = 14 * pulse + 3 * swing
    const prop = props[i]
    if (prop) {
      prop.position.y = still ? 0 : Math.sin(t * 1.18) * 0.095
      if (i < 3) {
        prop.rotation.set(
          0.16 + 0.1 * Math.sin(t * 0.83),
          t * 0.17,
          -0.28 + Math.sin(t * 0.69) * 0.11 + local * 0.5,
        )
        ship.position.set(3.45, -2.68 + Math.cos(t * 2.2) * 0.16, -1.1)
        ship.rotation.set(0, 0.43, Math.cos(t * 2.2) * 0.12)
        if (i === 1) {
          prop.position.y += 0.32 * swing - 0.28 * coil
          prop.rotation.z += 0.79 * swing - 0.26 * coil
          ship.position.y += 0.49 * kick
          ship.rotation.z += 0.37 * swing
        } else {
          const spring = Math.sin((t - arrived) * 12) * attack - beat.beat + 0.32 * coil
          prop.scale.set(1 + spring * 0.36, 1 - spring * 0.41, 1)
          prop.rotation.z += local * 3.6 + beat.beat * 0.62 - coil * 0.17
          prop.position.y += beat.beat * 0.53
        }
      } else if (i === 3) {
        prop.rotation.set(
          -0.09,
          0.28 * Math.sin(t * 0.83) + local * 2.1,
          -0.71 + Math.sin(t * 0.75) * 0.16 + 0.48 * coil - 2.6 * swing,
        )
      } else {
        prop.rotation.set(0.04, 0.21 + Math.sin(t * 0.72) * 0.31, 0.51 + coil * 0.82 - swing * 2.12 + local * 0.4)
      }
    } else if (i === 5) {
      const fly = clamp(-local * 2.44, 0, 1)
      finale.forEach((m, k) => {
        m.visible = fly > 0.05
        const a = (k * 2 * pi) / 3 + fly * 1.1
        m.position.set(Math.sin(a) * 3, Math.cos(a) * 3, 0)
        m.scale.setScalar(0.6 * fly)
        m.rotation.set(0.32, fly * 2, a)
      })
    }
    for (const layer of layers[i]) layer.update(t, pulse)
    action.update(i, prop, camera, beat)
    rush.update(t, local, kick, color[i])
    dust.update(i, t, pulse + local * local * 2, renderer.domElement.height)
    renderer.render(world, camera)
  }
  const lose = (e) => {
    e.preventDefault()
    renderer.setAnimationLoop(null)
    canvas.closest('.film')?.classList.add('no-webgl')
  }
  const restore = () => {
    dirty = true
    canvas.closest('.film')?.classList.remove('no-webgl')
    renderer.setAnimationLoop(draw)
  }
  canvas.addEventListener('webglcontextlost', lose)
  canvas.addEventListener('webglcontextrestored', restore)
  window.addEventListener('resize', resize)
  // Start preparing the ocean and stroke shaders while the prologue is
  // on screen. The first impact is otherwise also their first compile.
  if (!state.reduced && state.index === 0) {
    renderer.compileAsync(groups[1], camera, world)
    renderer.compileAsync(action.obj, camera, world)
  }
  renderer.setAnimationLoop(draw)
  return {
    dispose() {
      Object.entries(controls).forEach(([name, fn]) => surface.removeEventListener(name, fn))
      canvas.removeEventListener('webglcontextlost', lose)
      canvas.removeEventListener('webglcontextrestored', restore)
      window.removeEventListener('resize', resize)
      renderer.setAnimationLoop(null)
      const resources = new Set()
      world.traverse((node) => {
        if (!node.material) return
        resources.add(node.geometry)
        resources.add(node.material)
        if (node.material.map) resources.add(node.material.map)
        if (node.isInstancedMesh) resources.add(node)
      })
      resources.forEach((r) => r.dispose())
      renderer.dispose()
    },
  }
}
