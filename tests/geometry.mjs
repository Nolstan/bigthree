import assert from 'node:assert/strict'
import * as T from 'three'
import { blade, bladeSection, katana, kunai, tip } from '../src/models.js'
import { swordCut } from '../src/sword.js'
import { ocean } from '../src/ocean.js'
import { haki } from '../src/haki.js'
import { DRUMS } from '../src/timing.js'

const sword = blade()
for (const prop of [sword, kunai(), katana(0), katana(1), katana(2), katana('frost')]) {
  prop.traverse((node) => {
    if (!node.geometry) return
    for (const attr of Object.values(node.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite))
  })
}
const [end, edge, back] = bladeSection(1)
assert.ok(Math.abs(edge - tip.x) < 1e-6 && Math.abs(back - tip.x) < 1e-6 && end === tip.y)

const action = swordCut()
const [trail, flare, first, second] = action.obj.children
const vertex = trail.geometry.attributes.position
const step = (age, time = 0) => action.update(sword, age, time, 0.15, 0.05)
for (const time of [0, 3, 6]) {
  for (const age of [-0.1, 0, 0.08, 0.16, 0.29, 0.08, 0, -0.1]) {
    step(age, time)
    const point = sword.localToWorld(new T.Vector3(tip.x, tip.y, 0))
    const outer = new T.Vector3().fromBufferAttribute(vertex, vertex.count / 2)
    const inner = new T.Vector3().fromBufferAttribute(vertex, 0)
    assert.ok(trail.visible && flare.visible)
    assert.ok(point.distanceTo(outer.lerp(inner, 0.14)) < 1e-6, 'trail must meet the steel')
    assert.ok(point.distanceTo(flare.position) < 1e-6)
  }
}
for (const [stone, hit, section] of [
  [first, 0.006, 0.66],
  [second, 0.062, 0.885],
]) {
  const [y, x] = bladeSection(section)
  step(hit)
  assert.ok(stone.position.distanceTo(sword.localToWorld(new T.Vector3(x, y, 0))) < 1e-6)
  step(hit + 0.1)
  assert.ok(stone.children[0].position.z < 0 && stone.children[1].position.z > 0)
  step(hit - 0.01)
  assert.ok(stone.children[0].position.z === 0 && stone.children[1].position.z === 0)
}
step(-1)
assert.ok(!trail.visible && !flare.visible && !first.visible && !second.visible)

const lightning = haki()
const camera = new T.PerspectiveCamera()
const hat = new T.Object3D()
const discharge = (age) => {
  lightning.update(2, hat, camera, age, 0)
  const { geometry, material } = lightning.obj
  assert.ok(material.uniforms.power.value > 0.95)
  return geometry.attributes.position.array.slice()
}
const hits = DRUMS.map((at) => discharge(at + 0.08))
assert.notDeepEqual(hits[0], hits[1])
assert.notDeepEqual(hits[1], hits[2])
assert.deepEqual(discharge(0.08), hits[0])
lightning.update(1, hat, camera, -1, 0)
assert.ok(!lightning.obj.visible)
const sea = ocean(true)
for (const age of [-1, 0.08, 1.5, 0.08, -1]) {
  sea.update(0, age, 750)
  const [water, crest, spray] = sea.obj.children
  assert.ok(water.visible)
  assert.equal(crest.visible, age === 0.08)
  assert.equal(spray.visible, crest.visible)
}
sea.dispose()
console.log('Steel meshes, tip tracking, impact, reversal, Haki pulses and spray passed')
