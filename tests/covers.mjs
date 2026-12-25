import { launch } from './local.mjs'
const { browser, url, dispose } = await launch()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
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
    ['square', 1120, 1050],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(210)
    await page.screenshot({ path: 'test-output/' + name + '0.jpg', quality: 90 })
  }
} finally {
  await dispose()
}
