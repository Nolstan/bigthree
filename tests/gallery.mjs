import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { launch } from './local.mjs'
import { portraits } from '../src/portraits.js'

const { browser, url, dispose } = await launch()
await mkdir('test-output', { recursive: true })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  let audio = 0
  page.on('request', (r) => {
    if (r.url().includes('/audio/')) audio++
  })
  const at = (id) => page.waitForSelector('.gallery[data-page="' + id + '"]')
  const click = (selector) => page.locator(selector).click()
  async function snap(name) {
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode()))
    })
    await page.screenshot({ path: 'test-output/' + name + '.jpg', quality: 92 })
  }
  await page.goto(url)
  await page.waitForSelector('.frontPage')
  assert.equal(await page.locator('.sound>button').getAttribute('aria-pressed'), 'false')
  for (const [size, width, height] of [
    ['desktop', 1440, 900],
    ['mobile', 390, 844],
    ['tablet', 820, 1024],
    ['compact', 320, 568],
    ['long', 844, 390],
    ['square', 1030, 960],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto(url + '#cast/luffy')
    for (const [index, p] of portraits.entries()) {
      if (index === 0) continue
      if (index > 1) await page.keyboard.press('ArrowRight')
      await at(p.id)
      assert.equal(await page.locator('canvas').count(), 0)
      assert.equal(await page.locator('.illustration').evaluate((el) => el.getAnimations().length), 0)
      if (index) assert.equal(await page.locator('blockquote').getAttribute('cite'), p.url)
      if (width === 1440 || width === 390 || [0, 1, 2, 4, 6].includes(index)) await snap(size + index)
      const clipped = await page.evaluate(() => {
        const list = [...document.querySelectorAll('main h1, main button, main blockquote, main a')]
        return list
          .filter((el) => {
            const b = el.getBoundingClientRect()
            return b.width && (b.left < 0 || b.right > innerWidth || b.top < 0 || b.bottom > innerHeight)
          })
          .map((x) => x.className + ' ' + x.textContent)
      })
      if (clipped.length) errors.push([size, index, clipped])
    }
    console.log(size, 'OK')
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.keyboard.press('Home')
  await page.waitForSelector('.frontPage')
  await click('.series button:first-child')
  await at('luffy')
  await page.mouse.wheel(0, 150)
  await at('gear-five')
  await click('.tools .iconBtn')
  await snap('cast-index')
  await click('.all button:nth-of-type(6)')
  await at('sasuke')
  await click('.series button:nth-of-type(3)')
  await at('ichigo')
  await click('.circ.prev')
  await at('sasuke')
  await click('.progress')
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog', { state: 'detached' })
  await page.reload()
  await at('sasuke')
  assert.equal(audio, 0)
  await page.setViewportSize({ width: 390, height: 844 })
  const cdp = await page.context().newCDPSession(page)
  for (const [type, x] of [
    ['touchStart', 310],
    ['touchMove', 140],
    ['touchEnd', 0],
  ]) {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 260 }] : [] })
  }
  await at('ichigo')
  await click('.tools .iconBtn')
  await snap('cast-menu-phone')
  await click('.all button:nth-of-type(3)')
  await at('gear-five')
  await click('.sound>button')
  await page.waitForTimeout(400)
  assert.equal(audio, 4)
  await click('.watch')
  await page.waitForSelector('.film.ready')
  await page.waitForSelector('.film[data-scene="one-piece"]')
  assert.equal(await page.locator('.gallery').count(), 0)
  assert.equal(await page.locator('.sound>button').getAttribute('aria-pressed'), 'true')
  await click('.toCast')
  await at('gear-five')
  assert.equal(await page.locator('canvas').count(), 0)
  assert.equal(await page.locator('.sound>button').getAttribute('aria-pressed'), 'true')
  await click('.sound>button')
  await page.goBack()
  await page.waitForSelector('.film')
  await page.goBack()
  await at('gear-five')
  assert.deepEqual(errors, [])
  console.log('Poster art, links, controls, swipe, keyboard, history, sound and film navigation passed')
} finally {
  if (errors.length) console.log(errors)
  await dispose()
}
