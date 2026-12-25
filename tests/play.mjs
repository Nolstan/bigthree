import assert from 'node:assert/strict'
import { launch } from './local.mjs'
const { browser, url, dispose } = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 640 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 270))
  })
  page.on('framenavigated', (frame) => console.log('Scene', frame.url(), Date.now()))
  await page.goto(url + '#prologue')
  await page.waitForSelector('.ready')
  await page.evaluate(() => {
    const el = document.querySelector('.film')
    window.sequence = [el.dataset.scene]
    window.beats = []
    const stage = el.querySelector('main')
    let active = false
    new MutationObserver(() => {
      const pulse = Number(stage.style.getPropertyValue('--burst')) > 0
      if (pulse && !active) window.beats.push(el.dataset.scene)
      active = pulse
    }).observe(stage, { attributeFilter: ['style'] })
    new MutationObserver(() => sequence.push(el.dataset.scene)).observe(el, {
      attributeFilter: ['data-scene'],
    })
  })
  await page.locator('.sound>button').click()
  const startTime = Date.now()
  await page.locator('.intro .brush').click()
  await page.waitForFunction(
    () =>
      document.querySelector('.film').dataset.scene === 'finale' &&
      document.querySelector('.playMode').textContent === 'Return',
    null,
    { timeout: 75000 },
  )
  const chapters = await page.evaluate(() => window.sequence)
  console.log(chapters, (Date.now() - startTime) / 1000 + 's')
  assert.deepEqual(chapters, ['prologue', 'one-piece', 'gear-5', 'naruto', 'bleach', 'finale'])
  const beats = await page.evaluate(() => window.beats)
  assert.deepEqual(beats, chapters.slice(1))
  console.log('One action per shot', beats)
  assert.deepEqual(errors, [])
  console.log('Full play-through finished without errors.')
} finally {
  await dispose()
}
