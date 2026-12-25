// Render transparent prop stills from this project's own Three.js scenes.
// Included only on devices which cannot get a WebGL2 context.
import { launch } from './local.mjs'
import { writeFile } from 'node:fs/promises'
const { browser, url, dispose } = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, opts) {
      if (name === 'webgl2') return original.call(this, name, { ...opts, preserveDrawingBuffer: true })
      return original.call(this, name, opts)
    }
  })
  await page.goto(url + '#prologue')
  await page.waitForFunction(() => document.querySelector('canvas').width !== 300)
  for (const [index, id] of ['one-piece', 'gear-5', 'naruto', 'bleach'].entries()) {
    await page.evaluate((i) => scrollTo(0, i * innerHeight), index + 1)
    await page.waitForSelector('[data-scene="' + id + '"]')
    await page.waitForTimeout(1150)
    const poster = await page.evaluate(() =>
      document.querySelector('canvas').toDataURL('image/webp', 0.93),
    )
    await writeFile('public/art/' + id + '-still.webp', Buffer.from(poster.split(',')[1], 'base64'))
  }
} finally {
  await dispose()
}
