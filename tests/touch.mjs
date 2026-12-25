import assert from 'node:assert/strict'
import { launch } from './local.mjs'
const { browser, url, dispose } = await launch()
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
})
const cdp = await page.context().newCDPSession(page)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
async function swipe(x, y, endX, endY) {
  for (const [type, tx, ty] of [
    ['touchStart', x, y],
    ['touchMove', endX, endY],
    ['touchEnd', 0, 0],
  ]) {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: tx ? [{ x: tx, y: ty }] : [] })
  }
}
try {
  await page.goto(url + '#deck/luffy')
  await page.waitForSelector('.stage[data-rendered]')
  await swipe(255, 310, 126, 304)
  await page.waitForFunction(() => location.hash === '#deck/gear-five')
  await page.locator('.advance').tap()
  await page.waitForSelector('[data-chapter=inspect]')
  await page.waitForTimeout(1050)
  await page.locator('.advance').tap()
  await page.waitForSelector('[data-chapter=toss]')
  await page.waitForTimeout(1050)
  await page.locator('.throwPad').waitFor({ state: 'visible' })
  await page.evaluate(() => {
    window.moves = []
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) {
      document.querySelector('.throwPad').addEventListener(t, () => window.moves.push(t))
    }
  })
  await swipe(180, 384, 278, 232)
  const moves = await page.evaluate(() => window.moves)
  assert.equal(moves[0], 'pointerdown')
  assert.ok(moves.includes('pointermove'))
  assert.equal(moves.at(-1), 'pointerup')
  assert.equal(await page.evaluate(() => location.hash), '#toss/gear-five')
  await page.locator('.cardCaption button').tap()
  await page.waitForSelector('[data-page=gear-five]')
  assert.deepEqual(errors, [])
  console.log('Touch swipe, inspect, fling without page movement and Gear 5 portrait passed')
} finally {
  await dispose()
}
