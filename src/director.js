import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { chapter, last, scenes, inFilm } from './scenes'
import { CONTACT, DURATION } from './timing'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: false })

// Each integer is a composed shot. The half integers are the cuts.
// Manual scroll and playback both move the document, sharing one playhead.
export function direct(root, sound, setChapter, setPlaying) {
  const state = {
    index: chapter(),
    progress: chapter(),
    x: 0,
    y: 0,
    burst: 0,
    beat: -1,
    reduced: false,
    paused: false,
  }
  const container = root.querySelector('main')
  const curtain = root.querySelector('.cut')
  const backgrounds = [...root.querySelectorAll('.landscape')]
  const meter = root.querySelector('.track i')
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  let studio,
    travel,
    story,
    playing = false,
    destroyed = false,
    ready = false,
    charging = false
  let requested = null,
    acted = false,
    impact,
    wipe,
    settle
  const portrait = matchMedia('(max-aspect-ratio: 9/10)')
  const unit = () => (document.documentElement.scrollHeight - innerHeight) / last
  const setScroll = (value) => window.scrollTo(0, value * unit())
  const warm = (i) => {
    const img = backgrounds[i]
    if (!img) return
    const art = i === last && portrait.matches ? 'finale-mobile' : scenes[i].art
    if (img.dataset.loaded !== art) {
      img.dataset.loaded = art
      img.src = '/art/' + art + '.webp'
    }
  }
  const setMotion = () => {
    state.reduced = preference.matches
    if (state.reduced) {
      state.x = state.y = 0
      clearBeat()
      wipe?.kill()
      curtain.style.opacity = 0
    }
  }
  function clearBeat() {
    impact?.kill()
    impact = null
    state.burst = 0
    state.beat = -1
    container.style.setProperty('--burst', 0)
  }
  setMotion()
  preference.addEventListener('change', setMotion)
  const update = (p) => {
    // History can change the URL a frame before React unmounts this scroller.
    // A restored scroll position must never overwrite the incoming poster link.
    if (destroyed || !inFilm()) return
    const next = Math.min(last, Math.max(0, Math.round(p)))
    const prev = state.index
    const d = p - next
    const dir = Math.sign(p - state.progress)
    state.progress = p
    state.index = next
    clearTimeout(settle)
    // Settle the camera if a swipe ends halfway through a cut.
    if (!playing && requested === null && Math.abs(d) > 0.265) {
      settle = setTimeout(() => {
        if (!state.paused && !playing && requested === null) go(next)
      }, 430)
    }
    warm(next)
    warm(next + 1)
    warm(next - 1)
    if (next !== prev || !ready) {
      if (next !== prev && ready) {
        clearBeat()
        acted = false
        if (!state.reduced) {
          wipe?.kill()
          wipe = gsap
            .timeline()
            .fromTo(
              curtain,
              { xPercent: 0, opacity: 1 },
              { xPercent: dir * 115, opacity: 0.3, duration: 0.61, ease: 'power3.out' },
            )
            .set(curtain, { opacity: 0 })
        }
        sound.reveal(next)
        history.replaceState(null, '', '#' + scenes[next].id)
      }
      sound.index = next
      if (!ready) sound.mix()
      setChapter(next)
      backgrounds.forEach((el, i) => {
        el.style.visibility = i === next ? 'visible' : 'hidden'
      })
      ready = true
    }
    if (!playing && !acted && !state.reduced && next === last && dir > 0 && d >= -0.28)
      burst()
    const nearCut = Math.abs(d) > 0.325
    if (!charging && nearCut && dir * d > 0) sound.transition()
    charging = nearCut
    meter.style.transform = 'scaleX(' + (p + 1) / (last + 1) + ')'
    const q = state.reduced ? 0 : d * 2
    const zoom = q * q
    backgrounds[next].style.transform =
      'scale(' + (1.003 + 0.22 * zoom) + ') rotate(' + -q * zoom * 2.5 + 'deg)'
    container.style.setProperty('--drift', -q * zoom * 7 + 'vw')
    container.style.setProperty('--edge', zoom * zoom)
  }
  let playbackFrame
  const stop = () => {
    clearTimeout(settle)
    cancelAnimationFrame(playbackFrame)
    travel?.kill()
    travel = null
    requested = null
    if (playing) {
      if (impact && !state.paused && !document.hidden) impact.play()
      playing = false
      setPlaying(false)
    }
  }
  const go = (target) => {
    stop()
    const i = Math.max(0, Math.min(last, target))
    warm(i)
    const from = state.progress
    const value = { p: from }
    requested = i
    const finish = () => {
      setScroll(i)
      ScrollTrigger.update()
      requested = null
    }
    if (state.reduced) return finish()
    if (Math.abs(from - i) > 1.15) {
      // A direct jump bypasses the intervening shots entirely.
      const sign = Math.sign(i - from)
      travel = gsap
        .timeline({ onComplete: finish })
        .to(value, {
          p: state.index + sign * 0.44,
          duration: 0.37,
          ease: 'power2.in',
          onUpdate: () => setScroll(value.p),
        })
        .set(value, { p: i - sign * 0.44 })
        .to(value, { p: i, duration: 0.78, ease: 'power3.out', onUpdate: () => setScroll(value.p) })
    } else {
      travel = gsap.to(value, {
        p: i,
        duration: 1.24,
        ease: 'power2.inOut',
        onUpdate: () => setScroll(value.p),
        onComplete: finish,
      })
    }
  }
  const advance = (dir) => {
    const pivot = requested ?? state.index
    go((pivot + dir + scenes.length) % scenes.length)
  }
  const play = () => {
    if (playing) {
      stop()
      // Keep the exact scroll frame. Starting a new travel tween here
      // lets the page keep moving even though the control reads Play.
      ScrollTrigger.update()
      clearTimeout(settle)
      return
    }
    stop()
    if (state.progress > last - 0.02) {
      setScroll(0)
      ScrollTrigger.update()
    }
    playing = true
    setPlaying(true)
    const value = { p: state.progress }
    const start = Math.floor(value.p)
    const lengths = [4.4, 10, 9.4, 9, 9.4]
    // Use wall time across normal dropped frames. Treat a long browser
    // stall as a hold so a cold GPU can't swallow an entire action.
    travel = gsap.timeline({ paused: true })
    const cues = new Map()
    for (let i = start; i < last; i++) {
      const from = Math.max(i, value.p)
      const duration = (i === 0 && from === 0 ? 2.65 : lengths[i]) * (i + 1 - from)
      // A short lead lets the closing trails cross before the final hold.
      const lead = i + 1 === last ? 3.2 : i === 0 ? -0.48 : 0.65
      cues.set(i + 1, travel.duration() + duration - Math.min(lead, duration * 0.4))
      travel.to(value, {
        p: i + 1,
        duration,
        ease: i === 0 ? 'power2.inOut' : 'sine.inOut',
      })
    }
    if (start > 0 && value.p - start < 0.18) cues.set(start, 0.32)
    let automatic = null
    let previous = performance.now()
    let elapsed = 0
    const duration = travel.duration()
    function tick() {
      if (!playing) return
      const now = performance.now()
      const gap = (now - previous) / 1000
      elapsed += gap > 0.72 ? 0.24 : gap
      previous = now
      travel.time(Math.min(duration, elapsed))
      setScroll(elapsed >= duration ? last : value.p)
      ScrollTrigger.update()
      // Seek from the film clock instead of depending on a particular
      // scroll sample or on GSAP's frame-rate-dependent lag smoothing.
      const cue = cues.get(state.index)
      if (!state.reduced && cue !== undefined && elapsed >= cue && !acted) {
        burst()
        automatic = impact?.pause()
      }
      if (automatic && automatic === impact) automatic.time(Math.min(elapsed - cue, DURATION), false)
      if (elapsed >= duration) stop()
      else playbackFrame = requestAnimationFrame(tick)
    }
    tick()
  }
  function burst() {
    const shot = state.index
    if (state.paused || !shot || (impact && impact.time() < 0.99)) return
    acted = true
    clearBeat()
    if (!state.reduced) sound.gather(shot)
    impact = gsap
      .timeline({
        onUpdate: () => container.style.setProperty('--burst', state.burst),
        onComplete: clearBeat,
      })
      .addLabel('contact', CONTACT)
      .fromTo(state, { beat: 0 }, { beat: DURATION, duration: DURATION, ease: 'none' }, 0)
      .to(state, { burst: 0.52, duration: 0.13, ease: 'power2.in' }, 'contact-=0.13')
      .call(() => sound.strike(shot), [], 'contact')
      .to(state, { burst: 0, duration: 1.25, ease: 'power3.out' }, 'contact')
  }

  const key = (e) => {
    if (state.paused || e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,textarea,select'))
      return
    if (
      [
        'ArrowDown',
        'ArrowRight',
        'ArrowUp',
        'ArrowLeft',
        'PageUp',
        'PageDown',
        'Home',
        'End',
        ' ',
      ].includes(e.key)
    ) {
      if (e.key === ' ' && e.target.closest('button,a')) return
      e.preventDefault()
      if (e.repeat) return
      if (e.key === ' ') play()
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(last)
      else advance(['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) ? 1 : -1)
    }
  }
  const pointer = (e) => {
    if (state.reduced || e.pointerType === 'touch') return
    state.x = (e.clientX / innerWidth) * 2 - 1
    state.y = (e.clientY / innerHeight) * 2 - 1
  }
  const resetPointer = () => {
    state.x = state.y = 0
  }
  const onHide = () => {
    if (document.hidden) stop()
    impact?.paused(document.hidden || state.paused)
    sound.hide(document.hidden)
  }
  const cancel = (e) => {
    if (e.type === 'wheel' || !e.target.closest('button, input, dialog')) stop()
  }
  const hash = () => {
    if (inFilm()) go(chapter())
  }
  history.scrollRestoration = 'manual'
  setScroll(state.index)
  update(state.index)
  // Refreshing a fromTo tween briefly rewinds it to zero. Drive the
  // reversible playhead from the trigger itself, including deep links.
  let lastUnit = unit()
  story = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      if (!ScrollTrigger.isRefreshing && Math.abs(unit() - lastUnit) < 1) update(self.progress * last)
    },
    onRefresh: (self) => {
      lastUnit = unit()
      const desired = state.progress * lastUnit
      if (Math.abs(scrollY - desired) > 1) self.scroll(desired)
      update(state.progress)
    },
  })
  const reframe = () => {
    if (backgrounds[last].src) warm(last)
  }
  const listeners = [
    [portrait, 'change', reframe],
    [window, 'pointermove', pointer],
    [document, 'pointerleave', resetPointer],
    [window, 'keydown', key],
    [window, 'wheel', cancel],
    [window, 'touchstart', cancel],
    [window, 'hashchange', hash],
    [document, 'visibilitychange', onHide],
  ]
  listeners.forEach(([el, name, fn]) => el.addEventListener(name, fn, { passive: name !== 'keydown' }))
  const opening = Promise.allSettled([backgrounds[state.index].decode(), document.fonts.ready])
  Promise.race([opening, new Promise((resolve) => setTimeout(resolve, 1900))]).then(() => {
    document.getElementById('loading')?.remove()
    if (!destroyed) root.classList.add('ready')
  })
  import('./world.js')
    .then(({ createWorld }) => {
      if (destroyed) return
      studio = createWorld(root.querySelector('canvas'), state, burst)
    })
    .catch((error) => {
      console.warn(error)
      root.classList.add('no-webgl')
    })
  return {
    play,
    go,
    stop,
    advance,
    burst,
    pause(value) {
      state.paused = value
      impact?.paused(value || document.hidden)
      if (value) stop()
    },
    dispose() {
      destroyed = true
      stop()
      listeners.forEach(([el, name, fn]) => el.removeEventListener(name, fn))
      preference.removeEventListener('change', setMotion)
      story.kill()
      wipe?.kill()
      impact?.kill()
      studio?.dispose()
    },
  }
}
