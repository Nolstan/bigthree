import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { launch } from './local.mjs'
import { scenes, reunion } from '../src/scenes.js'
const { browser, url, dispose } = await launch()
await mkdir('test-output',{recursive:true})
const errors = []
try {
  const page = await browser.newPage({viewport:{width:1200,height:750}, hasTouch:true})
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 || r.url().includes('/audio/')) errors.push(r.status() + ' ' + r.url())
  })
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0,500)) })
  await page.addInitScript(() => {
    window.AudioContext = class { constructor(){ throw Error('Unexpected audio') } }
  })
  await page.goto(url + '#summoning')
  await page.waitForSelector('.film.ready')
  await page.evaluate(() => document.fonts.ready)
  const seek = async p => {
    await page.evaluate(([p, start]) => {
      window.scrollTo(0, innerHeight * (start + (p - start) * 1.75))
    }, [p, reunion])
    await page.waitForSelector('.film[data-scene="' + scenes[Math.round(p)].id + '"]')
    await page.evaluate(() => new Promise(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    }))
  }
  const sample = () => page.locator('.frames').evaluate(c => {
    const copy = document.createElement('canvas')
    copy.width = 100
    copy.height = 70
    copy.getContext('2d').drawImage(c,0,0,100,70)
    return copy.toDataURL()
  })
  for (const [size,width,height] of [['wide',1200,750],['phone',390,844]]) {
    await page.setViewportSize({width,height})
    await page.waitForTimeout(450)
    const snaps = new Map()
    for (const p of [5.53,5.655,5.78,5.905,6.03,6.13,6.42,7.05,7.24,7.46,7.62,8,8.32,8.56,9]) {
      await seek(p)
      snaps.set(p, await sample())
      if ([5.53,5.78,6.03,6.13,7.05,7.46,8,8.32,9].includes(p))
        await page.screenshot({path:'test-output/closing-' + size + '-' + p + '.jpg',quality:86})
    }
    assert.equal(snaps.get(7.05),snaps.get(7.24),'pose changes during the hold')
    assert.equal(new Set(snaps.values()).size,snaps.size - 1)
    for (const p of [8.32,8,7.62,7.46,7.05,5.655,6.13]) {
      await seek(p)
      assert.equal(await sample() === snaps.get(p),true,'Frame changed on reverse scroll at ' + p)
    }
    await page.waitForTimeout(650)
    assert.equal(await sample() === snaps.get(6.13),true,'The frame advanced by itself')
    console.log(size, 'five seals, palm, hold, glance, impact, reverse, final scene and idle verified')
  }
  await page.keyboard.press('End')
  await page.waitForSelector('.bankai .brush:visible')
  await page.locator('.tools .iconBtn').click()
  await page.locator('.all button:nth-of-type(8)').click()
  await page.waitForSelector('[data-scene="gear-second"]')
  await page.emulateMedia({reducedMotion:'reduce'})
  await seek(8.3)
  const first = await sample()
  await seek(8.42)
  assert.equal(await sample() === first,true)
  await page.keyboard.press('End')
  await page.waitForSelector('.film[data-scene="finale"]')
  assert.equal(await page.locator('audio,video,.sound,.volume').count(),0)
  assert.deepEqual(errors, [])
  console.log('Menu, keyboard, silence and reduced motion passed')
} finally {
  if (errors.length) console.error(errors)
  await dispose()
}
