import { launch } from './local.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const { browser, url, dispose } = await launch()
await mkdir('test-output', { recursive: true })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(-480))
      errors.push(m.text().slice(-480))
    }
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.setDefaultTimeout(35000)
  const click = (sel) => page.locator(sel).click()
  const wait = (ms) => page.waitForTimeout(ms)
  const shot = async (name) => page.screenshot({ path: 'test-output/' + name + '.jpg', quality: 90 })
  async function locate(i) {
    await page.evaluate((pos) => scrollTo(0, pos * document.querySelector('.frontPage').offsetHeight), i)
    await wait(450)
  }
  await page.goto(url)
  await page.waitForSelector('.frontPage')
  await page.evaluate(async () => {
    await document.fonts.ready
    await document.querySelector('.coverArt img').decode()
  })
  for (const [name, width, height] of [
    ['mag', 1440, 900],
    ['cel', 390, 844],
    ['tiny', 320, 568],
    ['tab', 820, 1024],
    ['letter', 1366, 768],
    ['scope', 844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await locate(0)
    await shot(name + 0)
    if (['letter', 'scope', 'tab', 'tiny'].includes(name)) continue
    await click('.launch .brush')
    await page.waitForSelector('.stage[data-rendered]')
    await wait(1700)
    await page.waitForSelector('[data-chapter=deck]')
    await shot(name + 1)
    console.log('deck', name, page.url())
    if (name === 'mag') {
      await click('.flip')
      await wait(970)
      await shot(name + 'Back')
      await click('.flip')
      await wait(630)
    }
    await click('.advance')
    await wait(1350)
    await page.waitForSelector('[data-chapter=inspect]')
    await shot(name + 2)
    await click('.advance')
    await wait(2000)
    await page.waitForSelector('[data-chapter=toss]')
    await shot(name + 3)
    await click('.advance')
    await wait(310)
    await page.waitForSelector('[data-chapter=characters]')
    await shot(name + 4)
    console.log('index', name, page.url())
  }
  assert.deepEqual(errors, [])
} finally {
  await dispose()
}
