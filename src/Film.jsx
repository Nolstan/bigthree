import React, { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { BrushButton, Icon } from './Icons'
import { scenes, last, chapter } from './scenes'
import { direct } from './director'
import { ChapterMenu, Header, Progress, Controls } from './Navigation'

const actions = ['', 'Ride the storm', 'Drums of liberation', 'Release chakra', 'Bankai']
function TitleCard({ index, playing, director }) {
  const card = useRef()
  const s = scenes[index]
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from(
        '.type',
        { duration: 0.82, scale: 1.14, xPercent: -5, rotation: -3, clipPath: 'inset(0% 100% 0% 0%)' },
        0,
      )
        .from('.subtitle', { duration: 0.63, x: -32, autoAlpha: 0 }, 0.23)
        .from('.action', { duration: 0.6, y: 16, autoAlpha: 0 }, 0.33)
    }, card)
    return () => context.revert()
  }, [index])
  if (index === 0)
    return (
      <section className="card intro" ref={card}>
        <div className="subtitle heading" lang="ja">
          <i />
          三大アニメ
        </div>
        <h1 className="type">
          <img src="/art/title.webp" alt="The Big Three" draggable="false" />
        </h1>
        <div className="action">
          <BrushButton icon={playing ? 'pause' : 'play'} onClick={() => director.current.play()}>
            {playing ? 'Pause' : 'Play experience'}
          </BrushButton>
        </div>
      </section>
    )
  if (index === last)
    return (
      <section className="card finale" ref={card}>
        <h2 className="type">Three worlds. One legend.</h2>
        <p className="subtitle">
          One Piece <b>×</b> Naruto <b>×</b> Bleach
        </p>
        <div className="action">
          <BrushButton icon="replay" onClick={() => director.current.go(0)}>
            Replay intro
          </BrushButton>
        </div>
      </section>
    )
  return (
    <section className="card story" ref={card}>
      <div className="heading subtitle" lang="ja">
        <i />
        {s.jp}
      </div>
      <h2 className="type lettering">
        <span>{s.name}</span>
      </h2>
      <div className="subtitle">
        <h3>{s.hero}</h3>
        <p>{s.caption}</p>
      </div>
      <div className="action">
        <button className="energy" onClick={() => director.current.burst()}>
          <span className="glyph">
            <Icon name={index === 2 ? 1 : index} />
          </span>
          {actions[index]}
        </button>
      </div>
    </section>
  )
}

export default function Film({ audio, autoplay, onExit }) {
  const root = useRef(),
    director = useRef()
  const [index, scene] = useState(chapter)
  const [menu, setMenu] = useState(false)
  const [playing, setPlaying] = useState(false)
  const trigger = useRef()
  useLayoutEffect(() => {
    director.current = direct(root.current, audio, scene, setPlaying)
    if (autoplay) director.current.play()
    return () => {
      director.current.dispose()
    }
  }, [audio, autoplay])
  const move = (i) => director.current.go(i)
  const toggleMenu = (open) => {
    director.current.pause(open)
    setMenu(open)
    if (!open) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  const s = scenes[index]
  return (
    <div className="film" ref={root} data-scene={s.id} style={{ '--color': s.color }} data-drawn="">
      <main>
        <div className="background" role="img" aria-label={s.alt}>
          {scenes.map(({ art, focus }, i) => (
            <img
              key={art}
              className={'landscape ' + art}
              alt=""
              draggable="false"
              style={{ '--focus': focus }}
            />
          ))}
          <div className="shade" />
        </div>
        <div className="print" style={{ '--poster': 'url(/art/' + s.id + '-still.webp)' }} />
        <canvas aria-hidden="true" />
        <div className="vignette" />
        <div className="content" aria-live="polite" aria-atomic="true">
          <TitleCard key={index} index={index} director={director} playing={playing} />
        </div>
        <div className="cut" />
        <Header
          audio={audio}
          onMenu={() => toggleMenu(true)}
          trigger={trigger}
          menu={menu}
          index={index}
          move={move}
          onExit={onExit}
        />
        <footer>
          <Progress index={index} entries={scenes} onClick={() => toggleMenu(true)} />
          {index === 0 && !playing ? (
            <button className="explore" onClick={() => move(1)}>
              <span className="mouse" />
              <span>Scroll to explore</span>
            </button>
          ) : (
            <button
              className="playMode"
              onClick={() => (index === last && !playing ? move(0) : director.current.play())}
            >
              <Icon name={playing ? 'pause' : index === last ? 'replay' : 'play'} size={18} />
              {playing ? 'Pause' : index === last ? 'Return' : 'Play'}
            </button>
          )}
          <Controls step={(dir) => director.current.advance(dir)} />
        </footer>
      </main>
      {menu && (
        <ChapterMenu
          current={index}
          choose={(i) => {
            toggleMenu(false)
            move(i)
          }}
          close={() => toggleMenu(false)}
        />
      )}
    </div>
  )
}
