import * as T from 'three'
import { bladeSection, tip } from './models.js'
import { CONTACT, ease } from './timing.js'

// Hold the hand near the left of the frame through the downswing. The angle
// and hand travel are evaluated at arbitrary scroll times, including in reverse.
function pose(object, age, yaw, hover) {
  const wind = ease(-CONTACT, -0.155, age)
  const cut = ease(-0.155, 0.179, age)
  const active = wind * (1 - ease(0.36, 1.54, age))
  const angle = 2.29 + active * (0.66 - 2.19 * cut)
  object.rotation.set(0.08 - 0.19 * active, yaw - 0.24 * active, angle)
  const grip = 1.58
  object.position.set(0, -grip, 0).applyQuaternion(object.quaternion)
  object.position.x += T.MathUtils.lerp(-grip * Math.sin(2.29) * Math.cos(yaw), -1.4, active)
  object.position.y += T.MathUtils.lerp(grip * Math.cos(2.29), -0.89 + 1.76 * cut, active) + hover
  object.position.z += 0.38 * active
}

// Split along the plane of the passing edge. Both halves use the same
// irregular perimeter so the stone stays closed until the instant of contact.
function stone(hit, section, size) {
  const [y, x] = bladeSection(section)
  const obj = new T.Group()
  const shell = new T.MeshPhongMaterial({
    color: 0x30394c,
    flatShading: true,
    specular: 0x6a739c,
    shininess: 16,
  })
  const face = new T.MeshBasicMaterial({ color: 0xffc789 })
  const halves = [-1, 1].map((sign) => {
    // Close each half with flat facets, sharing a seam across the cut.
    const seam = [],
      top = []
    for (let j = 0; j < 7; j++) {
      const a = (j * 2 * Math.PI) / 7
      const r = 0.92 + 0.17 * Math.cos(3 * a)
      seam.push([r * Math.cos(a), r * Math.sin(a), 0])
      top.push([Math.cos(a) * 0.49 + sign * 0.14, Math.sin(a) * 0.52, 0.64 + 0.18 * Math.sin(2 * a + sign)])
    }
    const vertices = []
    for (let j = 0; j < 7; j++) {
      const k = (j + 1) % 7
      vertices.push(
        ...seam[j],
        ...seam[k],
        ...top[j],
        ...top[j],
        ...seam[k],
        ...top[k],
        ...top[j],
        ...top[k],
        0,
        0,
        0.84,
      )
    }
    for (let j = 0; j < 7; j++) vertices.push(...seam[(j + 1) % 7], ...seam[j], 0, 0, 0)
    const shape = new T.BufferGeometry()
    shape.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    shape.computeVertexNormals()
    shape.addGroup(0, 63, 0)
    shape.addGroup(63, 21, 1)
    const half = new T.Mesh(shape, [shell, face])
    half.scale.z = sign
    obj.add(half)
    return half
  })
  const flecks = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
    24,
  )
  flecks.frustumCulled = false
  flecks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const chip = new T.Object3D()
  const hot = new T.Color(0xffdb97),
    cold = new T.Color(0x636a7b)
  for (let i = 0; i < flecks.count; i++) flecks.setColorAt(i, i % 4 ? hot : new T.Color(0xff4c14))
  obj.add(flecks)
  return {
    obj,
    update(sample, age, yaw, hover) {
      const t = Math.max(0, age - hit)
      obj.visible = age > -0.48 && t < 0.88
      if (!obj.visible) return
      pose(sample, hit, yaw, hover)
      obj.quaternion.copy(sample.quaternion)
      obj.position.set(x, y, 0).applyQuaternion(sample.quaternion).add(sample.position)
      obj.position.y -= 2.7 * t * t
      obj.scale.setScalar(size * ease(-0.48, -0.18, age) * (1 - ease(0.52, 0.88, t)))
      face.color.copy(hot).lerp(cold, ease(0.045, 0.27, t))
      const separation = 1 - Math.exp(-6 * t)
      for (const half of halves) {
        const s = half.scale.z
        half.position.set(-t * (3 + s), s * separation * 1.85, s * separation * 2.5)
        half.rotation.set(s * t * 6, t * 3, -s * t * 5)
      }
      flecks.visible = t > 0 && t < 0.35
      if (!flecks.visible) return
      for (let i = 0; i < flecks.count; i++) {
        const a = Math.PI + Math.sin(i * 7.2) * 1.13
        const v = separation * (2.4 + 9.5 * ((i * 0.618) % 1))
        chip.position.set(v * Math.cos(a), v * Math.sin(a), v * 0.57 * Math.sin(i * 1.75))
        chip.rotation.z = a
        chip.scale.set(1.42 * (1 - separation) + 0.1, 0.066, 1)
        chip.updateMatrix()
        flecks.setMatrixAt(i, chip.matrix)
      }
      flecks.material.opacity = 1 - ease(0.08, 0.35, t)
      flecks.instanceMatrix.needsUpdate = true
    },
  }
}

export function swordCut() {
  const obj = new T.Group()
  const steps = 96
  const geo = new T.PlaneGeometry(1, 1, steps, 1)
  const vertices = geo.attributes.position.setUsage(T.DynamicDrawUsage)
  const power = { value: 0 }
  const trail = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { power },
      side: T.DoubleSide,
      transparent: true,
      forceSinglePass: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 st;
      uniform float power;
      void main(){
        float t=st.x;
        float x=st.y-.14;
        float fade=power*pow(1.-t,.76);
        float width=.022+.104*sin(3.14159*t);
        float filament=1.-smoothstep(.001,.006+fwidth(x),abs(x));
        float trace=exp(-abs(x)*23.);
        float d=x/width;
        float ink=smoothstep(.0,.22,d)*(1.-smoothstep(.34,1.36,d));
        float blood=exp(-abs(d-.09)*3.3);
        float rays=pow(.5+.5*sin(x*168.+sin(x*56.)*2.),8.);
        float air=exp(-abs(x)*5.)*(.39+.32*rays);
        float echo=exp(-abs(x+.063+.014*t)*207.)*sin(3.14159*t);
        vec3 cool=vec3(.48,.86,1.);
        vec3 color=mix(cool,vec3(1.,.009,.026),smoothstep(-.059,-.002,x));
        color=mix(color,vec3(.008,.002,.012),ink);
        color+=vec3(.58,.001,.008)*blood;
        color=mix(color,vec3(.96,1.,1.),filament);
        float opacity=max(filament,max(ink+trace,air+echo));
        gl_FragColor=vec4(color,clamp(opacity,0.,1.)*fade);
        #include <colorspace_fragment>
      }`,
    }),
  )
  trail.frustumCulled = false
  trail.renderOrder = 1
  const flare = new T.Mesh(
    new T.PlaneGeometry(2.2, 2.2),
    new T.ShaderMaterial({
      uniforms: { power },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv-.5;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=position.xy;
        p.z+=.12;
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      varying vec2 st;
      uniform float power;
      void main(){
        float halo=exp(-length(st)*16.);
        float rays=exp(-abs(st.x)*172.-abs(st.y)*16.)+exp(-abs(st.y)*206.-abs(st.x)*6.);
        gl_FragColor=vec4(vec3(.52,.82,1.)+halo, (halo+rays)*power);
        #include <colorspace_fragment>
      }`,
    }),
  )
  flare.renderOrder = 2
  const rocks = [stone(0.006, 0.66, 0.22), stone(0.062, 0.885, 0.135)]
  obj.add(trail, flare, ...rocks.map((rock) => rock.obj))
  const sample = new T.Object3D()
  const point = new T.Vector3()
  const project = (dist) =>
    point
      .set(tip.x, tip.y + dist, 0)
      .applyQuaternion(sample.quaternion)
      .add(sample.position)
  return {
    obj,
    update(sword, age, time, local, hover) {
      const yaw = 0.09 + Math.sin(time * 0.72) * 0.24 + 0.35 * local
      pose(sword, age, yaw, hover)
      const strength = ease(-0.146, -0.015, age) * (1 - ease(0.15, 0.36, age))
      for (const rock of rocks) rock.update(sample, age, yaw, hover)
      trail.visible = flare.visible = strength > 0.001
      if (!trail.visible) return
      power.value = strength
      flare.position.set(tip.x, tip.y, 0).applyQuaternion(sword.quaternion).add(sword.position)
      // Sweep from the actual tip back through its recent poses. Both sides
      // of the strip lie along the shaft, leaving a narrow margin for bloom.
      for (let i = 0; i <= steps; i++) {
        const at = age - (i / steps) * Math.min(0.34, age + 0.155)
        pose(sample, at, yaw, hover)
        project(1.72)
        vertices.setXYZ(i, point.x, point.y, point.z)
        project(-0.28)
        vertices.setXYZ(i + steps + 1, point.x, point.y, point.z)
      }
      vertices.needsUpdate = true
    },
  }
}
