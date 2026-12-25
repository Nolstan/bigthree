import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chapter, last, scenes, reunion, inFilm } from './scenes'
import { CONTACT, DURATION, ease } from './timing'
import { createEnding } from './ending'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: false })

// Allow more travel for the hand signs, stillness, eye match and final reveal.
// The inverse is also used for chapter links, resize and keyboard navigation.
const stretch = 1.75
const distance = (p) => p <= reunion ? p : reunion + (p - reunion) * stretch
const position = (d) => d <= reunion ? d : reunion + (d - reunion) / stretch
// Land on the first hand sign, before the second sign and the palm strike.
const anchor = (chapter) => chapter === reunion + 1 ? reunion + 0.53 : chapter
export const filmHeight = distance(last) + 1

export function direct(root, setChapter) {
  const start = chapter()
  const state = {
    index: start, progress: start, x: 0, y: 0, beat: -1, paused: false, reduced: false,
  }
  const stage = root.querySelector('main')
  const content = stage.querySelector('.content')
  const curtain = root.querySelector('.cut')
  const backgrounds = [...root.querySelectorAll('.landscape')]
  const prologue = stage.querySelector('.prologue')
  const cels = [...prologue.querySelectorAll('img')]
  const meter = root.querySelector('.track i')
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const portrait = matchMedia('(max-aspect-ratio: 9/10)')
  const ending = createEnding(stage.querySelector('.ending'))
  const unit = () => (root.offsetHeight - innerHeight) / distance(last)
  let travel, studio, story, requested, loading, destroyed = false
  let previous = -1
  const setScroll = (p) => {
    window.scrollTo(0, unit() * distance(p))
    ScrollTrigger.update()
  }
  function warm(i) {
    const img = backgrounds[i]
    if (!img) return
    const art = i === reunion && portrait.matches ? 'finale-mobile' : scenes[i].art
    if (img.dataset.loaded !== art) {
      img.dataset.loaded = art
      img.src = '/art/' + art + '.webp'
      if (i === 0) cels.forEach(cel => { cel.src = cel.dataset.src })
    }
  }
  function loadStudio() {
    if (loading) return
    loading = true
    import('./world.js').then(({ createWorld }) => {
      if (!destroyed) studio = createWorld(root.querySelector('.world'), state, burst)
    }).catch((error) => {
      console.warn(error)
      root.classList.add('no-webgl')
    })
  }
  function update(p) {
    if (destroyed || !inFilm()) return
    const index = Math.min(last, Math.max(0, Math.round(p)))
    const d = p - index
    state.progress = p
    state.index = index
    state.reduced = preference.matches
    if (index !== previous) {
      if (previous === 0) content.style.visibility = ''
      if (previous !== -1) history.replaceState(null, '', '#' + scenes[index].id)
      setChapter(index)
      previous = index
      const backdrop = Math.min(reunion, index)
      warm(backdrop)
      warm(backdrop + 1)
      warm(backdrop - 1)
      backgrounds.forEach((el, i) => { el.style.visibility = i === backdrop ? 'visible' : 'hidden' })
    }
    if (index <= reunion) loadStudio()
    const still = state.reduced
    const q = still || p > reunion ? 0 : d * 2
    const zoom = q * q
    if (index === 0) {
      // A glint passes from the blade to the headband before Luffy dips his hat.
      const lens = prologue.style
      lens.setProperty('--steel', ease(0, .37, q))
      lens.setProperty('--leaf', ease(.12, .56, q))
      lens.setProperty('--tip', ease(.28, .8, q))
      lens.setProperty('--push', (q * .33 + zoom * .67) * 488 + 'px')
      lens.setProperty('--aim', ease(.4, .96, q))
      stage.style.setProperty('--leave', ease(.23, .77, q))
      content.style.visibility = q >= .77 ? 'hidden' : ''
    }
    const plate = backgrounds[Math.min(index, reunion)]
    plate.style.transform = 'scale(' + (1.003 + 0.22 * zoom) + ') rotate(' + -q * zoom * 2.5 + 'deg)'
    stage.style.setProperty('--drift', -q * zoom * 7 + 'vw')
    stage.style.setProperty('--edge', zoom * zoom)
    // The old ink transition now closes and opens at the same scroll positions
    // in both directions. It never covers the eyeline match cut.
    const cover = ease(0.77, 1, Math.abs(q))
    curtain.style.opacity = cover
    curtain.style.transform = 'translateX(' + Math.sign(-q) * (1 - cover) * 88 + '%)'
    const u = index === reunion ? (d + 0.38) / 0.36 : (d - 0.01) / 0.34
    state.beat = !still && index > 0 && index <= reunion && u >= 0 && u <= 1 ? DURATION * u : -1
    const age = state.beat - CONTACT
    const light = ease(-0.13, 0, age) * (1 - ease(0, 0.5, age))
    stage.style.setProperty('--burst', light * 0.45)
    meter.style.transform = 'scaleX(' + (p + 1) / (last + 1) + ')'
    ending.seek(p, still)
  }

  function stop() {
    travel?.kill()
    travel = null
    requested = null
  }
  function go(target) {
    stop()
    const to = anchor(gsap.utils.clamp(0, last, target))
    const from = state.progress
    const gap = Math.abs(to - from)
    warm(Math.round(to))
    if (state.reduced || Math.abs(state.index - Math.round(to)) > 1 || gap < 0.01) {
      setScroll(to)
      return
    }
    // Only explicit navigation moves the scrollbar. Any scroll input
    // immediately takes it back, including during an action replay.
    requested = Math.round(to)
    const cursor = { p: from }
    const finish = to === last && gap > .42
    travel = gsap.to(cursor, {
      p: to,
      duration: finish ? 2.8 : to > reunion ? 1.4 : gap < 0.42 ? 1.12 : 0.94,
      ease: finish ? 'power1.out' : gap < 0.42 ? 'none' : 'power2.inOut',
      onUpdate: () => setScroll(cursor.p),
      onComplete: () => { requested = null },
    })
  }
  function burst() {
    const i = state.index
    if (state.paused || i < 1 || i >= reunion) return
    if (state.reduced) return go(i + 1)
    stop()
    setScroll(i)
    go(i + 0.35)
  }
  function advance(dir) {
    const pivot = requested ?? state.index
    go((pivot + dir + scenes.length) % scenes.length)
  }
  function key(e) {
    if (state.paused || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,textarea,select')) return
    if (!['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','PageUp','PageDown','Home','End',' '].includes(e.key)) return
    if (e.key === ' ' && e.target.closest('button,a')) return
    e.preventDefault()
    if (e.repeat) return
    if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(last)
    else advance(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key) ? 1 : -1)
  }
  function pointer(e) {
    if (state.reduced || state.paused || e.pointerType === 'touch') return
    state.x = (e.clientX / innerWidth) * 2 - 1
    state.y = (e.clientY / innerHeight) * 2 - 1
    if (state.index === 0) look()
  }
  function look() {
    prologue.style.setProperty('--pan', state.x * 1.55 + 'vw')
    prologue.style.setProperty('--tilt', state.y * 1.05 + 'vh')
  }
  function resetPointer() {
    state.x = state.y = 0
    look()
  }
  function hash() { if (inFilm()) go(chapter()) }
  function reframe() {
    if (backgrounds[reunion].src) warm(reunion)
    resetPointer()
    update(state.progress)
  }
  history.scrollRestoration = 'manual'
  window.scrollTo(0, distance(anchor(start)) * unit())
  update(anchor(start))
  let lastUnit = unit()
  story = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      if (!ScrollTrigger.isRefreshing && Math.abs(unit() - lastUnit) < 1)
        update(position(self.progress * distance(last)))
    },
    onRefresh: (self) => {
      lastUnit = unit()
      const desired = distance(state.progress) * lastUnit
      if (Math.abs(scrollY - desired) > 1) self.scroll(desired)
      update(state.progress)
    },
  })
  const listeners = [
    [portrait,'change',reframe], [preference,'change',reframe],
    [window,'pointermove',pointer], [document,'pointerleave',resetPointer],
    [window,'keydown',key], [window,'wheel',stop], [window,'touchstart',stop],
    [window,'hashchange',hash], [document,'visibilitychange',stop],
  ]
  listeners.forEach(([el, name, fn]) => el.addEventListener(name, fn, { passive: name !== 'keydown' }))
  const opening = start > reunion ? ending.ready() : backgrounds[start].decode()
  const drawings = start === 0 ? cels.map(cel => cel.decode()) : []
  Promise.allSettled([opening, ...drawings, document.fonts.ready]).then(() => {
    if (!destroyed) {
      document.getElementById('loading')?.remove()
      root.classList.add('ready')
    }
  })
  return {
    go, advance, burst,
    pause(value) {
      state.paused = value
      if (value) stop()
    },
    dispose() {
      destroyed = true
      stop()
      listeners.forEach(([el, name, fn]) => el.removeEventListener(name, fn))
      story.kill()
      ending.dispose()
      studio?.dispose()
    },
  }
}
