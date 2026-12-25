import React, { useLayoutEffect, useRef, useState } from 'react'
import './ending.css'
import { BrushButton, Icon } from './Icons'
import { Bankai } from './Bankai'
import { Prologue } from './Prologue'
import { scenes, last, chapter, reunion } from './scenes'
import { direct, filmHeight } from './director'
import { ChapterMenu, Header, Progress, Controls } from './Navigation'

const actions = ['', 'Ride the storm', 'Drums of liberation', 'Release chakra', 'Bankai']
function TitleCard({ index, director }) {
  const s = scenes[index]
  if (index > reunion) return null
  if (index === 0)
    return (
      <section className="card intro">
        <div className="subtitle heading" lang="ja">
          <i />
          三大アニメ
        </div>
        <h1 className="type">
          <img src="/art/title.webp" alt="The Big Three" draggable="false" />
        </h1>
        <div className="action">
          <BrushButton icon="down" onClick={() => director.current.go(1)}>
            Enter the film
          </BrushButton>
        </div>
      </section>
    )
  if (index === reunion)
    return (
      <section className="card finale">
        <h2 className="type">Three worlds. One legend.</h2>
        <p className="subtitle">
          One Piece <b>×</b> Naruto <b>×</b> Bleach
        </p>
        <div className="action">
          <BrushButton icon="down" onClick={() => director.current.go(reunion + 1)}>
            Enter finale
          </BrushButton>
        </div>
      </section>
    )
  return (
    <section className="card story">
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

export default function Film({ onExit }) {
  const root = useRef(),
    director = useRef()
  const [index, scene] = useState(chapter)
  const [menu, setMenu] = useState(false)
  const trigger = useRef()
  useLayoutEffect(() => {
    director.current = direct(root.current, scene)
    return () => {
      director.current.dispose()
    }
  }, [])
  const move = (i) => director.current.go(i)
  const toggleMenu = (open) => {
    director.current.pause(open)
    setMenu(open)
    if (!open) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  const s = scenes[index]
  return (
    <div className="film" ref={root} data-scene={s.id} style={{ '--color': s.color, '--count': filmHeight }}>
      <main>
        <div className="background" role="img" aria-label={s.alt}>
          {scenes.slice(0, reunion + 1).map(({ art, focus }, i) => (
            <img
              key={art}
              className={'landscape ' + art}
              alt=""
              draggable="false"
              style={{ '--focus': focus }}
            />
          ))}
          <Prologue />
          <div className="shade" />
        </div>
        <div className="print" style={index > 0 && index < reunion ? { '--poster': 'url(/art/' + s.id + '-still.webp)' } : undefined} />
        <canvas className="world" aria-hidden="true" />
        <div className="vignette" />
        <div className="content" aria-live="polite" aria-atomic="true">
          <TitleCard key={index} index={index} director={director} />
        </div>
        <div className="cut" />
        <section className="ending" hidden aria-label="Final sequence">
          <canvas className="frames" aria-hidden="true" />
          <div className="closingTitle summon">
            <div className="heading"><i /><span>Naruto Uzumaki</span><b lang="ja">口寄せの術</b></div>
            <h2>Summoning</h2>
          </div>
          <div className="closingTitle second">
            <div className="heading"><i /><span>Monkey D. Luffy</span><b lang="ja">ギア 2</b></div>
            <h2>Gear Second</h2>
          </div>
          <Bankai />
          <div className="closingTitle bankai">
            <div className="heading"><i /><span>Ichigo Kurosaki</span><b lang="ja">卍解</b></div>
            <BrushButton icon="replay" onClick={() => move(0)}>Start again</BrushButton>
          </div>
        </section>
        <Header
          onMenu={() => toggleMenu(true)}
          trigger={trigger}
          menu={menu}
          index={index}
          move={move}
          onExit={onExit}
        />
        <footer>
          <Progress index={index} entries={scenes} onClick={() => toggleMenu(true)} />
          {index < last ? (
            <button className="explore" onClick={() => director.current.advance(1)} aria-label="Scroll to the next scene">
              <span className="mouse" />
              <span>{index === 7 ? 'Scroll to continue' : index === 8 ? 'Scroll to reveal' : 'Scroll to explore'}</span>
            </button>
          ) : (
            <button className="playMode" onClick={onExit}>
              Exit film
            </button>
          )}
          <Controls step={(dir) => director.current.advance(dir)} />
        </footer>
      </main>
      {menu && (
        <ChapterMenu
          current={index}
          firstPreview={<Prologue preview />}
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
