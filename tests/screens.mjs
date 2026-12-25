import { launch } from './local.mjs'
const { browser, url, dispose } = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.log('pageerror', e))
  page.on('console', (m) => console.log(m.type(), m.text().slice(0, 1500)))
  page.on('response', (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url())
  })
  await page.goto(url + '#prologue', { timeout: 45000 })
  await page.waitForSelector('main', { timeout: 22000 })
  const wait = (n) => page.waitForTimeout(n)
  for (const [name, width, height] of [
    ['wide', 1440, 900],
    ['phone', 390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await wait(1100)
    for (const i of [0, 1, 2, 3, 4, 5]) {
      await page.evaluate(
        (i) => window.scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * i) / 5),
        i,
      )
      await wait(2450)
      console.log(
        name,
        i,
        await page.evaluate(() => [
          location.hash,
          document.querySelector('.film').className,
          document.querySelector('canvas').width,
        ]),
      )
      await page.screenshot({ path: 'test-output/' + name + i + '.jpg', quality: 88, timeout: 16000 })
    }
  }
} finally {
  await dispose()
}
