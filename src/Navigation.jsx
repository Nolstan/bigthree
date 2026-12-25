import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { scenes, pad } from './scenes'

export function ChapterMenu({ current, close, choose, entries = scenes, firstPreview }) {
  const isCast = entries !== scenes
  const title = isCast ? 'Characters' : 'Chapters'
  const ref = useRef()
  const [preview, previewAt] = useState(current)
  useLayoutEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={isCast ? 'chapters castMenu' : 'chapters'}
      aria-label={title}
      ref={ref}
      onCancel={close}
    >
      <div
        className="preview"
        style={{
          backgroundImage: 'url(/' + (isCast ? 'posters/' : 'art/') + entries[preview].art + '.webp)',
          backgroundPosition:
            (entries[preview].focus || '60%') + (isCast && preview === 1 ? ' 19%' : ' 50%'),
        }}
      >
        {preview === 0 && firstPreview}
      </div>
      <div className="head">
        <img className="mark" alt="" src="/mark.svg" />
        <button className="iconBtn" aria-label="Close menu" onClick={close}>
          <Icon name="close" size={32} />
        </button>
      </div>
      <nav aria-label={title} className="all">
        <h2>{title}</h2>
        {entries.map(({ id, name }, i) => (
          <button
            key={id}
            aria-current={current === i ? 'step' : undefined}
            onPointerEnter={() => {
              if (!isCast) previewAt(i)
            }}
            onFocus={() => {
              if (!isCast) previewAt(i)
            }}
            onClick={() => choose(i)}
          >
            <small>{pad(i + 1)}</small>
            <span>{name}</span>
            <Icon name="arrow" size={34} />
          </button>
        ))}
      </nav>
    </dialog>
  )
}

export function Header({ index, move, onExit, trigger, menu, onMenu, deck, ink = false }) {
  return (
    <header className="head">
      <div className="branding">
        <button
          className="brand"
          aria-label={onExit ? 'The Big Three, return to prologue' : 'The Big Three, return to cover'}
          onClick={() => move(0)}
        >
          <img className="mark" alt="" src={ink ? '/ink-mark.svg' : '/mark.svg'} />
        </button>
        {deck && (
          <button className="toCast toDeck" onClick={deck}>
            Deck
          </button>
        )}
        {onExit && (
          <button className="toCast" onClick={onExit}>
            Characters
          </button>
        )}
      </div>
      <nav className="series" aria-label="Anime worlds">
        {[1, 3, 4].map((i) => (
          <button
            key={i}
            aria-current={i === (index === 2 ? 1 : index) ? 'step' : undefined}
            onClick={() => move(i)}
          >
            <Icon name={i} size={25} />
            {scenes[i].name}
          </button>
        ))}
      </nav>
      <div className="tools">
        <button
          className="iconBtn"
          ref={trigger}
          aria-label={onExit ? 'Open chapter menu' : 'Open character menu'}
          aria-haspopup="dialog"
          aria-expanded={menu}
          onClick={onMenu}
        >
          <Icon name="menu" size={31} />
        </button>
      </div>
    </header>
  )
}

export function Progress({ entries, index, onClick }) {
  const film = entries === scenes
  const name = !film && index === 0 ? 'Cover' : entries[index].name
  return (
    <button
      className="progress"
      aria-label={
        (film ? 'Open chapters, scene ' : 'Open characters, poster ') +
        (index + 1) +
        ' of ' +
        entries.length +
        ', ' +
        name
      }
      onClick={onClick}
    >
      <span className="number">{pad(index + 1)}</span>
      <span className="track">
        <i style={film ? undefined : { transform: 'scaleX(' + (index + 1) / entries.length + ')' }} />
      </span>
      <span className="total">{pad(entries.length)}</span>
      <span className="sceneName">{name}</span>
    </button>
  )
}

export function Controls({ step, label = 'scene' }) {
  const [full, fullscreen] = useState(false)
  useEffect(() => {
    const resize = () => fullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', resize)
    resize()
    return () => document.removeEventListener('fullscreenchange', resize)
  }, [])
  const fs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      fullscreen(false)
    }
  }
  return (
    <div className="filmControls">
      <button aria-label={'Previous ' + label} className="circ prev" onClick={() => step(-1)}>
        <Icon name="arrow" size={21} />
      </button>
      <button aria-label={'Next ' + label} className="circ" onClick={() => step(1)}>
        <Icon name="arrow" size={21} />
      </button>
      {document.fullscreenEnabled && (
        <button
          aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="iconBtn fullscreen"
          onClick={fs}
        >
          <Icon name={full ? 'shrink' : 'expand'} size={23} />
        </button>
      )}
    </div>
  )
}
