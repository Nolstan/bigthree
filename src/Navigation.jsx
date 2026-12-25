import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { scenes, pad } from './scenes'

function Sound({ audio }) {
  const [enabled, setEnabled] = useState(audio.enabled)
  const [volume, setVolume] = useState(audio.volume)
  const [visible, show] = useState(false)
  const [error, fail] = useState(false)
  const timer = useRef()
  const delayClose = (time = 1600) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => show(false), time)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  const change = (on) => {
    try {
      audio.toggle(on)
      setEnabled(on)
    } catch {
      fail(true)
    }
  }
  return (
    <div
      className={'sound ' + (enabled ? 'live' : '')}
      onMouseEnter={() => {
        show(true)
        clearTimeout(timer.current)
      }}
      onMouseLeave={() => delayClose(400)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          show(false)
          e.currentTarget.firstChild.focus()
        }
      }}
    >
      <button
        aria-label="Sound"
        aria-pressed={enabled}
        onClick={() => {
          if (volume === 0) {
            audio.setVolume(0.58)
            setVolume(0.58)
          }
          change(!enabled)
          show(true)
          delayClose(2400)
        }}
      >
        <span className="waveform" aria-hidden="true">
          {[7, 13, 20, 10, 16, 8, 12].map((h, i) => (
            <i key={i} style={{ height: h, animationDelay: -0.21 * i + 's' }} />
          ))}
        </span>
        <span>
          Sound <b>{enabled ? 'On' : 'Off'}</b>
        </span>
      </button>
      <div
        className={'volume ' + (visible ? 'open' : '')}
        onPointerEnter={() => clearTimeout(timer.current)}
      >
        {error ? (
          <span>Audio unavailable</span>
        ) : (
          <>
            <label htmlFor="volume">Volume</label>
            <input
              type="range"
              id="volume"
              min="0"
              max="100"
              value={Math.round(volume * 100)}
              onFocus={() => {
                clearTimeout(timer.current)
                show(true)
              }}
              onChange={(e) => {
                const n = Number(e.target.value) / 100
                setVolume(n)
                audio.setVolume(n)
                if (!!n !== enabled) change(!!n)
                delayClose(3000)
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}

export function ChapterMenu({ current, close, choose, entries = scenes }) {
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
      />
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

export function Header({ index, move, onExit, audio, trigger, menu, onMenu, deck, ink = false }) {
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
        <Sound audio={audio} />
        <span className="divider" />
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
