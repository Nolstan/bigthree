import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const tau = Math.PI * 2
const phong = (color, shininess = 18, extra = {}) =>
  new T.MeshPhongMaterial({ color, shininess, specular: 0x221d1c, ...extra })
const flat = (color) => new T.MeshBasicMaterial({ color })
function part(group, geo, mat, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  group.add(mesh)
  return mesh
}
function lathe(group, mat, profile) {
  return part(
    group,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      96,
    ),
    mat,
  )
}
function rod(group, r1, r2, h, y, mat) {
  return part(group, new T.CylinderGeometry(r1, r2, h, 20), mat, 0, y)
}
function ring(group, r, t, y, mat) {
  const m = part(group, new T.TorusGeometry(r, t, 6, 96), mat, 0, y)
  m.rotation.x = Math.PI / 2
  return m
}
// Collapse stationary details by material so the red trim and woven rows
// don't each require their own draw call.
function batch(group) {
  const map = new Map()
  for (const child of [...group.children]) {
    if (!child.isMesh) continue
    const key = child.material
    if (!map.has(key)) map.set(key, [])
    child.updateMatrix()
    const geo = child.geometry
    const g = geo.index ? geo.toNonIndexed() : geo
    g.applyMatrix4(child.matrix)
    map.get(key).push(g)
    if (g !== geo) geo.dispose()
    group.remove(child)
  }
  for (const [material, geos] of map) {
    const merged = mergeGeometries(geos)
    part(group, merged, material)
    geos.forEach((g) => g.dispose())
  }
  return group
}

function strawMap() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#bf7630'
  ctx.fillRect(0, 0, 1024, 512)
  for (let j = 0; j < 64; j++) {
    for (let i = -1; i < 65; i++) {
      const x = 16 * i + (j % 2) * 8,
        y = j * 8
      ctx.fillStyle = 'hsl(' + (34 + Math.random() * 8) + ' 84% ' + (56 + Math.random() * 18) + '%)'
      ctx.fillRect(x, y, 15, 7)
      ctx.strokeStyle = 'rgba(255,242,173,0.72)'
      ctx.beginPath()
      ctx.moveTo(x + 1, y + 4)
      ctx.lineTo(x + 15, y + 1)
      ctx.stroke()
    }
  }
  for (let j = 0; j < 400; j++) {
    const x = Math.random() * 1024,
      y = Math.random() * 512
    ctx.strokeStyle = 'rgba(71,32,12,.6)'
    ctx.lineWidth = 1 + Math.random() * 1.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - 2 - Math.random() * 6, y + Math.random() * 5)
    ctx.stroke()
  }
  const tex = new T.CanvasTexture(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function strawHat() {
  const hat = new T.Group()
  const map = strawMap()
  const weave = phong(0xecd8bc, 10, { map, bumpMap: map, bumpScale: 0.035, side: T.DoubleSide })
  const dark = phong(0x7c390d)
  const stitch = phong(0xe69434)
  const ribbon = phong(0xe20f11, 6, { specular: 0x241217, side: T.DoubleSide })
  const brim = []
  for (let i = 0; i <= 21; i++) {
    const t = i / 21
    brim.push([1.04 + t * 1.04, -0.22 - 0.19 * t + 0.069 * Math.pow(t, 6)])
  }
  const crown = []
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI * 0.5
    crown.push([1.092 * Math.cos(a), -0.16 + 1.19 * Math.sin(a)])
  }
  lathe(hat, weave, crown)
  lathe(hat, weave, brim.reverse())
  ring(hat, 2.08, 0.037, -0.34, stitch)
  ring(hat, 2.05, 0.012, -0.366, dark)
  for (let i = 3; i < 20; i += 3) {
    const t = i / 21
    ring(hat, 1.04 + t * 1.04, 0.007, -0.22 - 0.19 * t + 0.069 * Math.pow(t, 6), stitch)
  }
  // Curved grosgrain band with separate burnished edges.
  lathe(hat, ribbon, [
    [1.09, -0.245],
    [1.108, -0.224],
    [1.103, -0.16],
    [1.09, 0.012],
    [1.063, 0.15],
    [1.056, 0.18],
  ])
  ring(hat, 1.055, 0.014, 0.16, phong(0xff3526))
  ring(hat, 1.095, 0.018, -0.225, phong(0x741118))
  ring(hat, 1.11, 0.018, -0.248, dark)
  const thread = flat(0xa45a1d)
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72 + 0.05 * Math.random()
    const r = 1.3 + Math.random() * 0.62
    const dash = part(
      hat,
      new T.BoxGeometry(0.011, 0.009, 0.034 + Math.random() * 0.064),
      thread,
      r * Math.cos(a),
      -0.21 - (r - 1.04) * 0.18,
      r * Math.sin(a),
    )
    dash.rotation.y = -a + Math.random() * 0.7
  }
  return batch(hat)
}

// Keep the same weave in Gear 5, including its fine self-shadowing.
export function whiteStraw(hat) {
  const white = hat.clone()
  white.traverse((mesh) => {
    if (!mesh.material?.map) return
    const mat = mesh.material.clone()
    mat.color.set(0xc6c2fa)
    mat.emissive.set(0x49446b)
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec3 fiber = texture2D(map, vMapUv).rgb;
        diffuseColor.rgb *= .37 + .77 * dot(fiber, vec3(.64,.28,.08));
      `,
      )
    }
    mesh.material = mat
  })
  return white
}

// Build each face of a blade from longitudinal lands. Neighboring lands have
// their own normals so the polish breaks cleanly at the ridge and bevel.
function forge(group, section, profile, color, doubleEdge = false) {
  const vertices = [],
    uv = [],
    indices = []
  const rows = 80
  for (const side of [1, -1]) {
    for (let j = 0; j < profile.length - 1; j++) {
      for (let i = 0; i <= rows; i++) {
        const v = i / rows
        const [y, edge, back, thick] = section(v)
        const n = vertices.length / 3
        for (let k = j; k <= j + 1; k++) {
          const [u, h] = profile[k]
          vertices.push(edge + u * (back - edge), y, side * h * thick)
          uv.push(u, v)
        }
        if (i === rows) continue
        if (side === 1) indices.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
        else indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mat = new T.ShaderMaterial({
    uniforms: { steel: { value: new T.Color(color) }, twin: { value: doubleEdge } },
    vertexShader: `
      varying vec3 N, V;
      varying vec2 st;
      void main(){
        st=uv;
        N=normalMatrix*normal;
        V=-(modelViewMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*vec4(-V,1.);
      }`,
    fragmentShader: `
      uniform vec3 steel;
      uniform bool twin;
      varying vec3 N, V;
      varying vec2 st;
      float strip(float d,float w){return exp(-abs(d)/w);}
      void main(){
        vec3 n=normalize(N), eye=normalize(V);
        vec3 r=reflect(-eye,n);
        float x=twin?2.*min(st.x,1.-st.x):st.x;
        float y=st.y;
        float fresnel=pow(1.-abs(dot(n,eye)),3.);
        // Long skylight reflections, with narrower highlights on the ground edge.
        float light=r.y+.41*r.x-.25*r.z+1.32*(y-.42)+x*.06;
        float sky=.08+.36*smoothstep(-.3,.32,r.y);
        float window=strip(light-.17,.12)+.47*strip(light+.36,.085)+.62*strip(light-.74,.15);
        float flash=strip(light-.17,.014)+strip(light-.701,.012);
        float ripple=.011*sin(41.*y+2.*sin(17.*y))+.005*sin(127.*y);
        float bevel=1.-smoothstep(.211,.23,x+ripple);
        float wire=1.-smoothstep(.008,.018+fwidth(x),x);
        float ridge=strip(x-.234,.008)+.58*strip(x-.915,.009);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5;
        float brushed=.5*sin(x*287.+3.*y)+.32*sin(x*479.-y*7.);
        vec3 silver=vec3(.64,.81,1.);
        vec3 base=steel*(.45+sky*2.6+window*1.6);
        base+=silver*(window*.147+flash*.132+.3*fresnel+.12*ridge+.008*brushed);
        base=mix(base,silver*(sky+.24+window*.86+flash*.7+.046*brushed),bevel);
        base+=vec3(.83,.95,1.)*wire*(.68+window)+grain*(.009+.046*bevel);
        gl_FragColor=vec4(max(base,vec3(.001)),1.);
        #include <colorspace_fragment>
      }`,
  })
  part(group, geo, mat)
}

// Opposing cloth helices cross over the grip, exposing diamonds of the core.
function handle(group, top, bottom, r, color, under, trim) {
  const cloth = phong(color, 6, { side: T.DoubleSide, specular: 0x111115 })
  const turns = Math.round((top - bottom) / (r * 2.1))
  const steps = turns * 32
  const pitch = (top - bottom) / turns
  rod(group, r, r, top - bottom, (top + bottom) * 0.5, phong(under)).scale.z = 0.79
  for (const sign of [-1, 1]) {
    const geo = new T.PlaneGeometry(1, 1, steps, 4)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = geo.attributes.uv.getX(i),
        v = geo.attributes.uv.getY(i) - 0.5
      const a = sign * u * tau * turns
      const radius = r * (1.08 + 0.04 * sign * Math.cos(2 * a) - 0.18 * v * v)
      const y = T.MathUtils.clamp(bottom + pitch * (turns * u + 0.62 * v), bottom, top)
      p.setXYZ(i, radius * Math.sin(a), y, radius * 0.79 * Math.cos(a))
    }
    geo.computeVertexNormals()
    part(group, geo, cloth)
  }
  for (const y of [top, bottom]) {
    rod(group, r * 1.14, r * 1.14, r * 0.58, y, trim).scale.z = 0.87
    for (const s of [-1, 1]) ring(group, r * 1.13, r * 0.045, y + s * 0.25 * r, trim).scale.y = 0.87
  }
}

export function kunai() {
  const g = new T.Group()
  const iron = phong(0x303345, 58, { specular: 0xb7c8ea })
  forge(
    g,
    (v) => {
      const w = v < 0.2 ? 0.12 + v * 1.86 : 0.492 * (1 - (v - 0.2) / 0.8) ** 0.9
      return [0.32 - v * 2.33, -w, w, w * 0.37]
    },
    [
      [0, 0],
      [0.112, 0.29],
      [0.5, 1],
      [0.888, 0.29],
      [1, 0],
    ],
    0x202937,
    true,
  )
  handle(g, 1.44, 0.27, 0.126, 0xe5dbca, 0x251823, iron)
  part(g, new T.TorusGeometry(0.211, 0.056, 12, 48), iron, 0, 1.68)
  const cord = phong(0xb31814)
  for (let j = 0; j < 4; j++) ring(g, 0.133, 0.024, 1.265 + j * 0.043, cord)
  return batch(g)
}

// Shared by the steel mesh and the swept edge used for the Bankai cut.
export const tip = { x: 0.31, y: -2.72 }
const grind = [
  [0, 0],
  [0.022, 0.08],
  [0.23, 0.68],
  [0.28, 0.76],
  [0.915, 1],
  [0.972, 0.91],
  [1, 0.64],
  [1, 0],
]
export function bladeSection(v) {
  const heel = T.MathUtils.smoothstep(v, 0, 0.152)
  const back = 0.112 + (tip.x - 0.112) * (0.62 * heel + 0.38 * v * v)
  const width = (0.21 + 0.59 * heel) * (1 - 0.25 * v - 0.32 * v * v - 0.43 * v ** 8)
  return [1 + (tip.y - 1) * v, back - width, back, 0.087 * (1 - 0.41 * v - 0.59 * v ** 8)]
}
export function blade() {
  const sword = new T.Group()
  const iron = phong(0x242433, 72, { specular: 0xb5c7ed })
  const brass = phong(0xba8750, 62, { specular: 0xf2d5ab })
  forge(sword, bladeSection, grind, 0x101927)
  rod(sword, 0.138, 0.164, 0.164, 1, iron)
  ring(sword, 0.16, 0.012, 0.94, brass)
  handle(sword, 2.44, 1.1, 0.111, 0xf1eada, 0x28181e, iron)
  rod(sword, 0.102, 0.123, 0.105, 2.51, iron)
  ring(sword, 0.11, 0.012, 2.516, brass)
  part(sword, new T.TorusGeometry(0.071, 0.019, 8, 32), iron, 0, 2.6)
  return batch(sword)
}

export function katana(style) {
  const sword = new T.Group()
  const frost = style === 'frost'
  const trim = phong(frost ? 0xcde9ff : 0xc69248, 66, { specular: 0xf3e3cd })
  const cloth = frost ? 0xffffff : [0x422646, 0xfff2d2, 0x201724][style]
  forge(
    sword,
    (v) => {
      const back = 0.084 + 0.31 * v * v
      const width = 0.19 * (1 - 0.25 * v) * (1 - v ** 27)
      return [1.28 - 4 * v, back - width, back, 0.043 * (1 - v ** 21)]
    },
    grind,
    frost ? 0x8ac7eb : 0x374056,
  )
  rod(sword, 0.104, 0.092, 0.165, 1.18, trim)
  const radius = style === 0 ? 0.265 : 0.226
  rod(sword, radius, radius, 0.052, 1.29, phong(frost ? 0xf6fcff : 0x302534))
  ring(sword, radius, 0.019, 1.29, trim)
  handle(sword, 2.54, 1.36, 0.085, cloth, frost ? 0x719cc4 : 0x812720, trim)
  return batch(sword)
}
