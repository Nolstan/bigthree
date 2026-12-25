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
    if (r.status() >= 400 || /\/audio\/|\/art\/jet/.test(r.url())) errors.push(r.status() + ' ' + r.url())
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
  const eyeline = () => page.locator('.frames').evaluate(c => {
    const {width:w, height:h} = c
    const ctx = c.getContext('2d')
    const gap = Math.min(.55*w, Math.max(.427*w, .59*h))
    const rgb = (x,y) => Array.from(ctx.getImageData(Math.round(x),Math.round(y),1,1).data.slice(0,3))
    return [-1,1].map(side => {
      const x = w/2 + side*gap/2
      const y = h*.455
      return {center:rgb(x,y), lower:rgb(x,y+.061*gap), above:rgb(x,y-.28*gap)}
    })
  })
  const dialogue = () => page.locator('.bankaiSpeech').evaluate(node => {
    const opacity = el => Number(getComputedStyle(el).opacity)
    const {left,top,right,bottom} = node.getBoundingClientRect()
    return {
      visible: !node.hidden && left > 0 && right < innerWidth && top > 0 && bottom < innerHeight,
      dots: Array.from(node.querySelectorAll('.pauseDots circle'), opacity),
      kai: opacity(node.querySelector('.kaiInk')),
      replay: !document.querySelector('.bankai').hidden,
    }
  })
  for (const [size,width,height] of [['wide',1200,750],['phone',390,844]]) {
    await page.setViewportSize({width,height})
    await page.waitForTimeout(450)
    const snaps = new Map()
    for (const p of [5.53,5.655,5.78,5.905,6.03,6.13,6.42,7.05,7.24,7.34,7.46,7.62,7.77,7.91,8,8.12,8.32,8.56,8.68,8.8,8.895,9]) {
      await seek(p)
      snaps.set(p, await sample())
      if ([7.77,8.12].includes(p)) {
        for (const {center,lower,above} of await eyeline()) {
          if (p === 7.77) {
            assert.ok(Math.max(...center) < 35, 'expected Luffy’s pupil at the match point')
            assert.ok(Math.min(...lower) > 70 && Math.max(...lower) - Math.min(...lower) < 8,
              'Luffy’s eyes should remain visible in grayscale')
          } else {
            assert.ok(center[0] > 195 && center[0] > center[1] + 50,
              'expected Ichigo’s red iris at the same match point')
            assert.ok(Math.max(...above) < 15, 'the eyes should appear before the rest of the face')
          }
        }
      }
      if (p === 8.56) assert.equal((await dialogue()).visible, false)
      if (p >= 8.68) {
        const dots = p === 8.68 ? [0,0,0] : [1,1,1]
        assert.deepEqual(await dialogue(), {visible:true,dots,kai:p > 8.8 ? 1 : 0,replay:p === 9})
      }
      if ([5.53,5.78,6.03,6.13,7.05,7.34,7.46,7.62,7.77,7.91,8,8.12,8.32,8.56,8.68,8.8,8.895,9].includes(p))
        await page.screenshot({path:'test-output/closing-' + size + '-' + p + '.jpg',quality:86})
    }
    assert.equal(snaps.get(7.05),snaps.get(7.24),'pose changes during the hold')
    // The mouth is at rest during the pause and after the last syllable.
    assert.equal(snaps.get(8.8) === snaps.get(9), true)
    assert.equal(snaps.get(8.895) === snaps.get(9), false)
    assert.equal(new Set(snaps.values()).size,snaps.size - 2)
    for (const p of [8.895,8.8,8.68,8.56,8.32,8.12,8,7.91,7.77,7.62,7.46,7.05,5.655,6.13]) {
      await seek(p)
      assert.equal(await sample() === snaps.get(p),true,'Frame changed on reverse scroll at ' + p)
      if (p === 8.8) assert.deepEqual(await dialogue(), {visible:true,dots:[1,1,1],kai:0,replay:false})
    }
    await page.waitForTimeout(650)
    assert.equal(await sample() === snaps.get(6.13),true,'The frame advanced by itself')
    console.log(size, 'five seals, palm, hold, gaze, eye match, dialogue, reverse and idle verified')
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
  await page.waitForSelector('.bankai .brush:visible')
  assert.deepEqual(await dialogue(), {visible:true,dots:[1,1,1],kai:1,replay:true})
  await page.goto(url + '?legacy=1#impact')
  await page.waitForSelector('.film.ready[data-scene="pressure"]')
  await page.goto(url + '?chapter=1#pressure')
  await page.waitForSelector('.film.ready[data-scene="pressure"]')
  assert.equal(await page.locator('audio,video,.sound,.volume').count(),0)
  assert.deepEqual(errors, [])
  console.log('Menu, keyboard, silence and reduced motion passed')
} finally {
  if (errors.length) console.error(errors)
  await dispose()
}
