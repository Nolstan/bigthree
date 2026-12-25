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
    await page.clock.install()
    await page.goto(url + '#one-piece')
    await page.waitForSelector('.film.ready')
    await page.waitForFunction(() => document.querySelector('canvas').width > 300)
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(new Date(now + 1500))
    // Seek in increments shorter than GSAP's lag-smoothing threshold.
    // This keeps screenshot timing independent of browser readback speed.
    const step = async (ms) => {
      while (ms > 0) {
        const dt = Math.min(230, ms)
        await page.clock.fastForward(dt)
        ms -= dt
      }
    }
    for (const [i, id] of ['one-piece', 'gear-5', 'naruto', 'bleach', 'finale'].entries()) {
      if (i > 0) {
        await page.evaluate((n) => new Promise(resolve => {
          window.addEventListener('scroll', () => resolve(), {once: true})
          window.scrollTo(0, innerHeight * n)
        }), i + 1)
      }
      for (let tick = 0; tick < 12; tick++) {
        await step(45)
        if (await page.locator('.film').getAttribute('data-scene') === id) break
      }
      assert.equal(await page.locator('.film').getAttribute('data-scene'), id)
      if (i < 4) {
        await step(1460)
        const { x, y, width, height } = await page.locator('.energy').boundingBox()
        const point = [x + width / 2, y + height / 2]
        if (name === 'phone') await page.touchscreen.tap(...point)
        else await page.mouse.click(...point)
      }
      await step(i === 4 ? 570 : 675)
      const glow = () => page.locator('main').evaluate(el => Number(el.style.getPropertyValue('--burst')))
      assert.ok(await glow() > 0, id + ' did not fire')
      await step([360, 380, 260, 220, 65][i])
      await page.screenshot({path:'test-output/beat-' + name + i + '.jpg', quality:91})
      console.log(name, id, 'action captured')
      assert.equal(await page.locator('.sound>button').getAttribute('aria-pressed'), 'false')
      assert.deepEqual(errors, [])
      await step(1990)
      assert.equal(await glow(), 0)
    }
    await page.close()
  }
} finally {
  if (errors.length) console.error(errors)
  await dispose()
}
