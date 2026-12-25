// Render transparent prop stills from this project's own Three.js scenes.
// Included only on devices which cannot get a WebGL2 context.
import { launch } from './local.mjs'
import { writeFile } from 'node:fs/promises'
const { browser, url, dispose } = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, opts) {
      if (name === 'webgl2') return original.call(this, name, { ...opts, preserveDrawingBuffer: true })
      return original.call(this, name, opts)
    }
  })
  await page.goto(url + '#prologue')
  await page.waitForSelector('.film.ready')
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas.world')
    return canvas && canvas.width !== 300
  })
  const posters = []
  for (const [index, id] of ['one-piece', 'gear-5', 'naruto', 'bleach'].entries()) {
    await page.evaluate((i) => scrollTo(0, i * innerHeight), index + 1)
    await page.waitForSelector('[data-scene="' + id + '"]')
    await page.waitForTimeout(1150)
    const poster = await page.evaluate(() =>
      document.querySelector('canvas.world').toDataURL('image/webp', 0.93),
    )
    if (errors.length) throw new Error(errors.join('\n'))
    posters.push([id, Buffer.from(poster.split(',')[1], 'base64')])
  }
  await page.close()
  for (const [id, bytes] of posters) {
    await writeFile('public/art/' + id + '-still.webp', bytes)
  }
} finally {
  await dispose()
}
