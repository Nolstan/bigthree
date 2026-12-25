import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { launch } from './local.mjs'
import { CONTACT, DURATION, sampleBeat } from '../src/timing.js'

const frame = {}
for (const t of [-1, DURATION]) {
  sampleBeat(frame, 4, t)
  assert.equal(frame.kick + frame.coil + frame.swing, 0)
}
sampleBeat(frame, 4, CONTACT)
assert.ok(frame.kick > 0.5)
const { browser, url, dispose } = await launch()
const errors = []
await mkdir('test-output', { recursive: true })
try {
  for (const [name, width, height] of [['wide', 1200, 750], ['phone', 390, 844]]) {
    if (process.env.SCREEN && process.env.SCREEN !== name) continue
    const page = await browser.newPage({ viewport: {width, height}, hasTouch: name === 'phone' })
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 1200))
    })
    await page.goto(url + '#one-piece')
    await page.waitForSelector('.film.ready')
    await page.waitForFunction(() => document.querySelector('canvas').width !== 300)
    for (const [i, id] of ['one-piece', 'gear-5', 'naruto', 'bleach', 'united'].entries()) {
      const progress = (CONTACT + 0.08) / DURATION
      const p = i + 1 + (i === 4 ? -0.38 + 0.36 * progress : 0.01 + 0.34 * progress)
      await page.evaluate((x) => window.scrollTo(0, x * innerHeight), p)
      await page.waitForSelector('.film[data-scene="' + id + '"]')
      await page.waitForFunction(() => Number(document.querySelector('main').style.getPropertyValue('--burst')) > 0)
      await page.waitForTimeout(700)
      await page.screenshot({path:'test-output/beat-' + name + i + '.jpg',quality:91})
      console.log(name, id, 'action captured')
      assert.equal(await page.locator('.sound,audio').count(), 0)
      assert.deepEqual(errors, [])
      await page.evaluate((n) => window.scrollTo(0, innerHeight * n), i + 1)
      await page.waitForFunction(() => Number(document.querySelector('main').style.getPropertyValue('--burst')) === 0)
    }
    await page.close()
  }
} finally {
  if (errors.length) console.error(errors)
  await dispose()
}
