import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { Header, Progress, Controls, ChapterMenu } from './Navigation'
import { portraits, currentPoster, posterURL } from './portraits'

const total = portraits.length
const artwork = (p) => '/posters/' + p.art + '.webp'

function Inscription({ p }) {
  return (
    <section className="inscription">
      <div className="heading" lang="ja">
        <i />
        {p.jp}
      </div>
      <h1 aria-label={p.name}>
        <span>{p.lead}</span> <span>{p.title}</span>
      </h1>
      <blockquote cite={p.url}>“{p.quote}”</blockquote>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={'Quote source, ' + p.source + ' (opens in a new tab)'}
      >
        {p.source}
        <Icon name="arrow" size={16} />
      </a>
    </section>
  )
}

export function Gallery({ audio, watch, home, deck }) {
  const [index, select] = useState(currentPoster)
  const [menu, openMenu] = useState(false)
  const trigger = useRef()
  const p = portraits[index]
  const go = (i) => {
    if (i === 0) return home()
    if (index === i) return
    history.replaceState(null, '', posterURL(i))
    select(i)
  }
  const step = (d) => go((index + d + total) % total)
  const close = () => {
    openMenu(false)
    trigger.current?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('loading')?.remove()
    const onHash = () => {
      if (currentPoster()) select(currentPoster())
    }
    const hide = () => audio.hide(document.hidden)
    window.addEventListener('hashchange', onHash)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('hashchange', onHash)
      document.removeEventListener('visibilitychange', hide)
      document.title = 'The Big Three — An Anime Experience'
    }
  }, [audio])
  useEffect(() => {
    document.title = index ? p.name + ' — The Big Three' : 'The Big Three — An Anime Experience'
    audio.reveal(p.scene, p.blade)
    if (navigator.connection?.saveData) return
    const next = new Image()
    next.fetchPriority = 'low'
    next.src = artwork(portraits[(index + 1) % total])
  }, [index, p, audio])
  const wheel = useRef({ time: 0, delta: 0, locked: false })
  useEffect(() => {
    if (menu) return
    const key = (e) => {
      if (e.repeat || e.metaKey || e.altKey || e.ctrlKey || e.target.matches('input')) return
      if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(total - 1)
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) step(-1)
      else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) step(1)
      else return
      e.preventDefault()
    }
    const scroll = (e) => {
      if (e.ctrlKey || e.target.closest('.sound')) return
      const w = wheel.current
      const amount =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 36 : 1)
      if (e.timeStamp - w.time > 170 || w.delta * amount < 0) {
        w.delta = 0
        w.locked = false
      }
      w.time = e.timeStamp
      if (!w.locked) {
        w.delta += amount
        if (Math.abs(w.delta) >= 46) {
          w.locked = true
          step(Math.sign(w.delta))
        }
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('wheel', scroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('wheel', scroll)
    }
  }, [menu, index])
  const start = useRef()
  const begin = (e) => {
    start.current = e.touches.length === 1 && !e.target.closest('button,input,a') ? e.touches[0] : null
  }
  const swipe = (e) => {
    if (!start.current || e.touches.length) return
    const dx = start.current.clientX - e.changedTouches[0].clientX
    const dy = start.current.clientY - e.changedTouches[0].clientY
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy
    start.current = null
    if (Math.abs(d) > 46) step(Math.sign(d))
  }
  return (
    <div className="gallery" data-page={p.id} style={{ '--color': p.color, '--focus': p.focus }}>
      <main
        onTouchStart={begin}
        onTouchEnd={swipe}
        onTouchCancel={() => {
          start.current = null
        }}
      >
        <div className="poster" key={p.id} aria-live="polite" aria-atomic="true">
          <picture>
            <img
              className="illustration"
              src={artwork(p)}
              alt={p.alt}
              draggable="false"
              fetchPriority="high"
            />
          </picture>
          <Inscription p={p} />
        </div>
        <Header
          audio={audio}
          onMenu={() => openMenu(true)}
          trigger={trigger}
          menu={menu}
          deck={() => deck(p.id)}
          index={p.scene}
          move={(i) => go(i ? portraits.findIndex((item) => item.scene === i) : 0)}
        />
        <footer>
          <Progress index={index} entries={portraits} onClick={() => openMenu(true)} />
          <button className="playMode watch" onClick={() => watch()}>
            <Icon name="play" size={17} />
            Play 3D film
          </button>
          <Controls step={step} label="poster" />
        </footer>
      </main>
      {menu && (
        <ChapterMenu
          entries={portraits}
          current={index}
          close={close}
          choose={(i) => {
            close()
            go(i)
          }}
        />
      )}
    </div>
  )
}
