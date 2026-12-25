import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const tau = Math.PI * 2
const phong = (color, shininess = 18, extra = {}) =>
  new T.MeshPhongMaterial({ color, shininess, specular: 0x221d1c, ...extra })
const flat = (color) => new T.MeshBasicMaterial({ color })
// Faceted ink-blue steel, with bands of reflected light that travel across
// the bevel as the camera moves and a thin rim along grazing angles.
function metal(color, edge) {
  const mat = phong(color, 63, { specular: 0x91bce2, flatShading: true })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.shine = { value: edge }
    shader.fragmentShader =
      'uniform float shine;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 n=normalize(normal);
      vec3 eye=normalize(vViewPosition);
      float rim=pow(1.-abs(dot(n,eye)),3.);
      float band=dot(reflect(-eye,n),normalize(vec3(.4,1.,.07)));
      float light=pow(max(0.,1.-abs(band-.3)),18.);
      float fine=smoothstep(.971,1.,cos(25.*band));
      outgoingLight*=.55+.35*smoothstep(-.6,.6,band);
      outgoingLight+=vec3(.42,.70,1.)*(light+.055*fine+.55*rim)*shine;
      #include <opaque_fragment>
    `,
      )
  }
  return mat
}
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
  const thread = flat(0x542005)
  for (let i = 0; i < 72; i++) {
    const a = (i * tau) / 72 + 0.05 * Math.random()
    const r = 1.3 + Math.random() * 0.62
    const dash = part(
      hat,
      new T.BoxGeometry(0.016, 0.013, 0.08 + Math.random() * 0.1),
      thread,
      r * Math.cos(a),
      -0.21 - (r - 1.04) * 0.18,
      r * Math.sin(a),
    )
    dash.rotation.y = -a + Math.random() * 0.7
  }
  return batch(hat)
}

function handle(group, top, bottom, r, light) {
  const inner = phong(light ? 0x3b1115 : 0x807660)
  const cloth = phong(light ? 0xffe5c5 : 0x1f1823, 8)
  const trim = phong(0xcf9056, 50)
  rod(group, r * 0.91, r * 0.91, top - bottom, (top + bottom) * 0.5, inner)
  for (const sign of [-1, 1]) {
    for (let y = bottom + r * 0.56; y < top; y += r * 1.32) {
      const wrap = rod(group, r, r, r * 0.62, y, cloth)
      wrap.rotation.z = sign * 0.42
    }
  }
  for (const y of [top, bottom]) rod(group, r * 1.05, r * 1.05, r * 0.5, y, trim)
}
export function kunai() {
  const g = new T.Group()
  const steel = metal(0x343746, 0.82)
  const edge = metal(0xb7b9c9, 1.35)
  const verts = [
    [0, -1.98, 0],
    [0, 0.32, 0],
    [0, -0.13, 0.18],
    [0, -0.13, -0.18],
    [-0.48, -0.13, 0],
    [0.48, -0.13, 0],
  ]
  for (const [a, b, c] of [
    [0, 2, 4],
    [0, 5, 2],
    [0, 4, 3],
    [0, 3, 5],
    [1, 4, 2],
    [1, 2, 5],
    [1, 3, 4],
    [1, 5, 3],
  ]) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute([verts[a], verts[b], verts[c]].flat(), 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1], 2))
    geo.computeVertexNormals()
    part(g, geo, b === 5 || c === 5 ? edge : steel)
  }
  handle(g, 1.44, 0.27, 0.134, false)
  part(g, new T.TorusGeometry(0.2, 0.064, 10, 44), steel, 0, 1.68)
  for (let j = 0; j < 3; j++) rod(g, 0.15, 0.15, 0.063, 1.25 + j * 0.06, phong(0xbe2015))
  return batch(g)
}
export function blade() {
  const sword = new T.Group()
  const black = metal(0x151623, 0.34)
  const silver = metal(0xe0f3ff, 1.43)
  const line = flat(0xf44238)
  // Broad dark steel with a separate convex cutting edge and red fuller.
  function face(points, depth, material, z) {
    const shape = new T.Shape(points.map((v) => new T.Vector2(...v)))
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.009,
      bevelSize: 0.009,
      bevelSegments: 1,
    })
    return part(sword, geo, material, 0, 0, z)
  }
  face(
    [
      [-0.09, 0.94],
      [-0.31, 0.4],
      [-0.25, -1.85],
      [-0.17, -2.67],
      [0.18, 0.46],
      [0.1, 0.94],
    ],
    0.088,
    black,
    -0.044,
  )
  face(
    [
      [0.04, 0.94],
      [0.15, 0.42],
      [-0.17, -2.67],
      [0.06, -2.22],
      [0.35, 0.29],
      [0.18, 0.95],
    ],
    0.065,
    silver,
    -0.0325,
  )
  for (const z of [-0.052, 0.052])
    face(
      [
        [-0.185, 0.49],
        [-0.14, 0.49],
        [-0.178, -1.6],
      ],
      0.002,
      line,
      z,
    )
  rod(sword, 0.18, 0.145, 0.23, 0.95, black)
  handle(sword, 2.4, 1.04, 0.118, true)
  rod(sword, 0.119, 0.14, 0.19, 2.49, black)
  return batch(sword)
}

export function fleet() {
  const g = new T.Group()
  const hull = phong(0x411912)
  const sail = phong(0x7d4635, 5, { side: T.DoubleSide })
  const keel = rod(g, 0.65, 0.42, 0.28, 0, hull)
  keel.scale.x = 2.7
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.89
    const h = i === 1 ? 2.9 : 2.2
    rod(g, 0.024, 0.04, h, h * 0.5, hull).position.x = x
    for (const k of [0.37, 0.68]) {
      const plane = new T.PlaneGeometry(0.87, h * 0.29, 12, 10)
      const p = plane.attributes.position
      for (let j = 0; j < p.count; j++) p.setZ(j, Math.cos(p.getY(j) * 3.5) * 0.21)
      plane.computeVertexNormals()
      part(g, plane, sail, x, h * k, 0.02)
    }
    part(g, new T.BoxGeometry(0.49, 0.2, 0.01), hull, x - 0.24, h - 0.12)
  }
  return batch(g)
}
