import * as T from 'three'
import { CONTACT, ease } from './timing'

const { sin, cos, PI } = Math
const tau = 2 * PI
const noise = (n) => {
  const x = sin(n * 157.47) * 43758.54
  return x - Math.floor(x)
}

// Variable-width, world-space strokes. All the layers share one indexed
// buffer and shader. The pen lays down two vertices at every path sample.
function brushes(steps) {
  const geometry = new T.BufferGeometry()
  const capacity = 6 * (steps + 1) * 2
  const attribute = (name, size) => {
    const a = new T.BufferAttribute(new Float32Array(capacity * size), size)
    a.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name, a)
    return a
  }
  const position = attribute('position', 3)
  const ink = attribute('ink', 3)
  const pigment = attribute('pigment', 3)
  const brush = attribute('brush', 3)
  const indices = []
  for (let k = 0; k < 6; k++) {
    for (let j = 0; j < steps; j++) {
      const p = (k * (steps + 1) + j) * 2
      indices.push(p, p + 1, p + 2, p + 2, p + 1, p + 3)
    }
  }
  geometry.setIndex(indices)
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    forceSinglePass: true,
    transparent: true,
    depthWrite: false,
    uniforms: { age: { value: 0 } },
    vertexShader: `
      attribute vec3 ink, pigment, brush;
      varying vec3 dark, lit, stroke;
      void main(){
        dark=ink;
        lit=pigment;
        stroke=brush;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float age;
      varying vec3 dark, lit, stroke;
      void main(){
        // Long, broken flecks of pigment follow the sweep of each curve.
        float u=stroke.x, v=stroke.y;
        float drift=u*37.-age*8.;
        float grain=sin(drift+v*13.)*.5+sin(2.3*drift-v*31.)*.32+sin(3.7*drift+v*65.)*.18;
        float edge=v+grain*.035+.052*sin(drift*.74+v*3.);
        float border=smoothstep(.0,.075,edge)*(1.-smoothstep(.91,1.,edge));
        float tail=smoothstep(.0,.21,u)*(1.-smoothstep(.945,1.,u));
        float gaps=smoothstep(-.84,-.24,grain+.56*v+.41*u-.21);
        float crest=smoothstep(.65,.85,edge+grain*.19);
        float hair=1.-smoothstep(.006,.032,abs(edge-.29-grain*.039));
        vec3 rgb=mix(dark,lit,smoothstep(.12,.74,edge+grain*.25));
        rgb=mix(rgb,vec3(1.),crest*.97+hair*.62);
        gl_FragColor=vec4(rgb,border*tail*stroke.z*gaps);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new T.Mesh(geometry, mat)
  obj.frustumCulled = false
  obj.renderOrder = 2
  const a = new T.Color(), b = new T.Color()
  let count, cursor, u, strength
  function pen(x, y, z, dx, dy, dz) {
    for (let side = 0; side < 2; side++) {
      const s = side - 0.5
      position.setXYZ(cursor, x + s * dx, y + s * dy, z + s * dz)
      brush.setXYZ(cursor, u, side, strength)
      ink.setXYZ(cursor, a.r, a.g, a.b)
      pigment.setXYZ(cursor, b.r, b.g, b.b)
      cursor++
    }
  }
  function paint(base, rim, opacity, path) {
    if (opacity < 0.01) return
    a.set(base)
    b.set(rim)
    strength = opacity
    for (let j = 0; j <= steps; j++) {
      u = j / steps
      path(u, Math.sqrt(Math.max(0, sin(PI * u))), pen)
    }
    count++
  }
  return {
    obj,
    begin(age) {
      mat.uniforms.age.value = age
      count = cursor = 0
    },
    paint,
    finish() {
      geometry.setDrawRange(0, count * steps * 6)
      for (const attr of [position, brush, ink, pigment]) attr.needsUpdate = true
    },
  }
}

function vortex(paint, age) {
  const life = ease(-0.46, 0.03, age) * (1 - ease(0.87, 1.66, age))
  const spin = -2.1 * age - 1.86 * ease(-0.23, 0.35, age)
  const spread = 1.4 + ease(-0.15, 0.35, age) * 2.24
  for (let k = 0; k < 6; k++) {
    paint(0xb61100, k < 3 ? 0xff8010 : 0xffcb3b, life, (u, taper, pen) => {
      const a = k * tau / 3 + spin + 3.97 * u + (k < 3 ? 0 : 0.38)
      const r = 0.54 + (1 - u) * spread + 0.04 * sin(10 * a + age * 12)
      const w = taper * (k < 3 ? 0.37 + 0.12 * cos(a * 9 + age * 8) : 0.07)
      const x = cos(a), y = sin(a)
      pen(x * r, y * r, 1.33 * sin(a + age) - 0.35, x * w, y * w, 0)
    })
  }
}

function converge(paint, age) {
  const life = ease(-0.62, -0.3, age) * (1 - ease(0, 0.55, age))
  for (let k = 0; k < 3; k++) {
    const base = [0x0073ad, 0xba2005, 0x282076][k]
    const tip = [0x7ef4ff, 0xffb324, 0x9b9bff][k]
    paint(base, tip, life, (u, taper, pen) => {
      const d = 1 - u
      const r = d * 5.6 + 6 * (1 - ease(-0.62, 0, age - d * 0.2))
      const a = k * tau / 3 + 0.12 + age * 2.48 - d * 2.8
      const w = taper * (0.24 + 0.21 * u)
      pen(cos(a) * r, sin(a) * r * 0.76, 2.1 * d, -sin(a) * w, cos(a) * w, 0)
    })
  }
}

// Each spark points along the tangent of its trajectory.
// A shared seed keeps repeated playback stable under dropped frames.
const sparks = {
  3: [0xfff7ac, 0xff8c06, 0xfd4311],
  5: [0x87edff, 0xffcb57, 0xbebaff],
}
function shards(count) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(
    [-0.65, 0, 0, 0.14, -0.5, 0, 0.35, 0, 0, 0.14, 0.5, 0], 3,
  ))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const obj = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false }), count)
  obj.frustumCulled = false
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  obj.renderOrder = 3
  const pen = new T.Object3D(), color = new T.Color()
  const seeds = Array.from({ length: count }, (_, k) =>
    [tau * noise(k + 12), noise(k + 413), noise(k + 31), noise(k + 172)])
  let palette = -1
  function update(index, age) {
    if (index !== palette) {
      palette = index
      for (let j = 0; j < count; j++) obj.setColorAt(j, color.set(sparks[index][j % 3]))
      obj.instanceColor.needsUpdate = true
    }
    let used = 0
    for (const [angle, s, speed, depth] of seeds) {
      const t = age - 0.29 * s + 0.085
      const duration = 0.53 + speed * 1.02
      if (t < 0 || t > duration) continue
      const life = t / duration
      const size = (0.02 + s ** 2 * 0.069) * Math.sin(PI * life) ** 0.45
      const speedFactor = 1 - Math.exp(-3.2 * t)
      const a = angle - (index === 3 ? 2.5 * speedFactor : 0)
      const r = (index === 5 ? 0 : 0.76) + speedFactor * (1.22 + speed * 3.9)
      const depthOffset = (depth - 0.5) * 5 * speedFactor
      pen.position.set(cos(a) * r, sin(a) * r - t * t * 0.58, depthOffset)
      pen.rotation.z = a - (index === 3 ? 0.88 : 0)
      pen.scale.set(size * (2 + (1 - life) ** 4 * 16), size, 1)
      pen.updateMatrix()
      obj.setMatrixAt(used++, pen.matrix)
    }
    obj.count = used
    obj.instanceMatrix.needsUpdate = true
  }
  return { obj, update }
}

const draw = { 3: vortex, 5: converge }
export function accents(lightweight) {
  const obj = new T.Group()
  const strokes = brushes(lightweight ? 108 : 156)
  const debris = shards(lightweight ? 92 : 168)
  obj.add(strokes.obj, debris.obj)
  return {
    obj,
    update(index, prop, camera, beat) {
      obj.visible = !!draw[index] && beat.age > -CONTACT && beat.age < 1.75
      if (!obj.visible) return
      if (prop) obj.position.copy(prop.position)
      else obj.position.set(0, 0, 0)
      obj.quaternion.copy(camera.quaternion)
      strokes.begin(beat.age)
      draw[index](strokes.paint, beat.age)
      strokes.finish()
      debris.update(index, beat.age)
    },
  }
}

// Slender tapered dashes cross the camera's near field at the cut. Their
// vanishing point comes from the lens shift, including the portrait crop.
export function passage() {
  const geo = new T.BufferGeometry()
  const seeds = []
  for (let i = 0; i < 100; i++) {
    const angle = i * 2.39996
    for (const v of [-1, 0, 1]) seeds.push(angle, noise(i + 85), v)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const uniforms = { time: { value: 0 }, rush: { value: 0 }, tint: { value: new T.Color() } }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time, rush;
      varying float strength;
      void main(){
        float a=position.x, seed=position.y;
        vec2 dir=vec2(cos(a),sin(a));
        float p=fract(seed+time*(.58+seed*.72));
        float radius=.22+p*p*.97;
        float tip=1.-abs(position.z);
        vec2 side=vec2(-dir.y, dir.x)*(.00048+.0021*seed)*position.z;
        vec2 offset=dir*radius+side-dir*tip*rush*(.12+.16*seed);
        gl_Position=projectionMatrix*vec4(offset,-1.,1.);
        strength=(1.-tip)*sin(p*3.14159)*rush*(.28+seed*.46);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying float strength;
      void main(){
        gl_FragColor=vec4(tint,strength);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new T.Mesh(geo, material)
  obj.frustumCulled = false
  obj.renderOrder = 4
  return {
    obj,
    update(time, offset, kick, tint) {
      const power = Math.max(ease(0.29, 0.49, Math.abs(offset)), kick * 0.78)
      obj.visible = power > 0.01
      uniforms.time.value = time
      uniforms.rush.value = power
      uniforms.tint.value.set(tint)
    },
  }
}
