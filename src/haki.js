import * as T from 'three'
import { DRUMS, ease } from './timing.js'

const random = (n) => {
  const r = Math.sin(n * 37.479) * 43758.5453
  return r - Math.floor(r)
}

// Each fork grows out of a sampled joint on its parent. Hold the silhouette
// between discharges, so scrubbing back to a hit restores its branching.
export function haki() {
  const geo = new T.BufferGeometry()
  const steps = 32
  const capacity = 7 * 3 * (steps + 1) * 2
  const positions = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage)
  const stroke = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', positions)
  geo.setAttribute('stroke', stroke)
  const indices = []
  for (let i = 0; i < capacity; i += 2) {
    if ((i / 2) % (steps + 1) < steps) indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
  }
  geo.setIndex(indices)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { power: { value: 0 }, reach: { value: 0 } },
    vertexShader: `
      attribute vec3 stroke;
      varying vec3 ink;
      void main(){
        ink=stroke;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 ink;
      uniform float power, reach;
      void main(){
        float x=abs(ink.x);
        float edge=ink.z;
        float aa=min(.19,fwidth(ink.x)*.68);
        float core=1.-smoothstep(edge-aa,edge+aa,x);
        float red=1.-smoothstep(edge+.021,edge+.122+aa,x);
        float aura=pow(max(0.,1.-x),3.);
        vec3 glow=mix(vec3(.78,.0,.006),vec3(1.,.02,.037),red);
        vec3 color=mix(glow,vec3(.005,.0002,.003),core);
        float alpha=max(red,aura*.98)*power*(1.-smoothstep(reach-.21,reach,ink.y));
        gl_FragColor=vec4(color,alpha);
        #include <colorspace_fragment>
      }`,
  })
  const obj = new T.Mesh(geo, mat)
  obj.frustumCulled = false
  obj.renderOrder = 2
  const line = new Float32Array(steps + 1)
  let cursor, lastKey
  function bolt(x, y, z, angle, length, seed, radius, start, fork) {
    const dx = Math.cos(angle),
      dy = Math.sin(angle)
    line[0] = line[steps] = 0
    for (let span = steps; span > 1; span /= 2) {
      for (let i = 0; i < steps; i += span) {
        line[i + span / 2] =
          (line[i] + line[i + span]) * 0.5 +
          (random(seed + i + span * 17) - 0.5) *
            length *
            (fork ? 0.37 : 0.45) *
            (span / steps) ** (fork ? 1 : 0.81)
      }
    }
    const first = cursor
    for (let i = 0; i <= steps; i++) {
      const u = i / steps
      const r = length * u
      const thickness = radius * (0.5 + 0.88 * random(seed + i * 5)) * (1 - u) ** 0.64
      const w = thickness * (fork ? 1 : 0.45 + 0.55 * ease(0, 0.16, u))
      for (const side of [-1, 1]) {
        const offset = line[i] + side * w
        positions.setXYZ(cursor, x + r * dx - offset * dy, y + r * dy + offset * dx, z + u * 0.38)
        stroke.setXYZ(cursor++, side, start + u * (1 - start), fork ? 0.084 : 0.21)
      }
    }
    if (fork) return
    for (const sign of [-1, 1]) {
      const i = 6 + Math.floor(random(seed + sign) * 15)
      const n = first + 2 * i
      const sx = (positions.getX(n) + positions.getX(n + 1)) * 0.5
      const sy = (positions.getY(n) + positions.getY(n + 1)) * 0.5
      bolt(
        sx,
        sy,
        positions.getZ(n),
        angle + sign * (0.38 + random(seed + 22) * 0.68),
        length * (0.17 + 0.39 * random(seed + sign * 2)),
        seed + sign * 137,
        radius * 0.34,
        i / steps,
        true,
      )
    }
  }
  return {
    obj,
    update(index, hat, camera, age, time) {
      obj.visible = index === 1 || index === 2
      if (!obj.visible) return
      const gear = index === 2
      const hit = gear
        ? Math.max(
            0,
            DRUMS.findLastIndex((delay) => age > delay - 0.04),
          )
        : 0
      const t = age - DRUMS[hit]
      const power = ease(-0.12, 0.034, t) * (1 - ease(0.16, gear ? 0.56 : 0.38, t))
      const idle = gear ? 0.54 + 0.14 * Math.sin(time * 4) : 0
      obj.visible = power + idle > 0.005
      if (!obj.visible) return
      obj.position.copy(hat.position)
      obj.quaternion.copy(camera.quaternion)
      mat.uniforms.power.value = Math.max(idle, power * (gear ? 1 : 0.91))
      mat.uniforms.reach.value = power > 0.05 ? 0.45 + 0.83 * ease(-0.09, 0.07, t) : 1
      const key = (gear ? 1000 : 0) + (power > 0.05 ? 100 * hit + Math.floor(t * 9) : 50)
      if (lastKey === key) return
      lastKey = key
      cursor = 0
      const count = gear ? (power > 0.05 ? 7 : 4) : 3
      for (let i = 0; i < count; i++) {
        const seed = key * 17 + i * 759
        const a = gear ? ((i + 0.26 + random(seed) * 0.44) * 2 * Math.PI) / count : [0.37, 1.79, 2.97][i]
        const r = 1.02 + 0.49 * random(seed + 2)
        bolt(
          Math.cos(a) * r,
          Math.sin(a) * r * 0.46,
          -0.55 - random(seed + 3),
          a,
          2.27 + 1.18 * random(seed + 6),
          seed,
          gear && power > 0.05 ? 0.411 : 0.186,
          0,
          false,
        )
      }
      geo.setDrawRange(0, count * 3 * steps * 6)
      positions.needsUpdate = stroke.needsUpdate = true
    },
  }
}
