import React, { useState, useLayoutEffect, useRef, useEffect } from 'react'
import { BrushButton, Icon } from './Icons'
import { ChapterMenu, Header } from './Navigation'
import { portraits, posterURL } from './portraits'
import { scenes, pad } from './scenes'
import { cards, wrap, pageFromLocation, sections } from './collection'

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const pageUrl = (chapter, index) =>
  chapter === 0 ? posterURL(0) : '#' + sections[chapter] + '/' + cards[index].id

function FrontPage({ jump, watch }) {
  return (
    <section className="frontPage" aria-label="Cover">
      <div className="coverArt">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet="/posters/castphone.webp" />
          <img fetchPriority="high" src="/posters/trio.webp" draggable="false" alt={portraits[0].alt} />
        </picture>
      </div>
      <div className="coverType intro">
        <div className="heading" lang="ja">
          <i />
          三大アニメ
        </div>
        <h1>
          <img src="/art/title.webp" alt="The Big Three" draggable="false" />
        </h1>
        <div className="launch">
          <BrushButton icon="down" onClick={() => jump(1)}>
            Explore deck
          </BrushButton>
          <button className="watch" onClick={watch}>
            <span>
              <Icon name="play" size={15} />
            </span>{' '}
            Play film
          </button>
        </div>
      </div>
      <div className="bottomLine">
        <button className="scrollHint" onClick={() => jump(1)}>
          <span className="mouse" />
          Scroll to deal
        </button>
        <button className="castLink" onClick={() => jump(4)}>
          Character index <Icon name="arrow" size={20} />
        </button>
      </div>
    </section>
  )
}

function Index({ showPortrait, watch, jump }) {
  return (
    <section className="castIndex" aria-label="Character index">
      <div className="rosterTop">
        <h2>Character index</h2>
        <button className="watch" onClick={watch}>
          <Icon name="play" size={16} /> Play 3D film
        </button>
      </div>
      <div className="roster">
        {cards.map((card, i) => (
          <button key={card.id} onClick={() => showPortrait(i + 1)}>
            <span className="rosterNum">{pad(i + 1)}</span>
            <span className="rosterName">{card.name}</span>
            <span className="eyeStrip">
              <img
                loading="lazy"
                src={'/posters/' + card.art + '.webp'}
                alt=""
                style={{
                  objectPosition: [
                    '50% 24%',
                    '72% 26%',
                    '71% 18%',
                    '75% 36%',
                    '70% 25%',
                    '73% 25%',
                    '73% 28%',
                  ][i],
                }}
              />
            </span>
            <span className="rosterSeries">{card.series}</span>
            <Icon name="arrow" size={29} />
          </button>
        ))}
      </div>
      <div className="rosterBase">
        <button onClick={() => jump(0)}>
          <Icon name="down" size={18} />
          Back to cover
        </button>
        <button onClick={() => jump(1)}>
          Return to deck
          <Icon name="arrow" size={18} />
        </button>
      </div>
    </section>
  )
}

function Deck({ stage, card, chapter, step, showPortrait, jump }) {
  const canvas = useRef()
  const [fallback, fail] = useState(false)
  const [turned, turn] = useState(false)
  const engine = useRef()
  const inDeck = chapter >= 1 && chapter <= 3
  const flip = () => {
    const state = stage.current
    if (state.position > 2.5 && !fallback) {
      if (reduce()) {
        step(1)
        return
      }
      engine.current?.toss()
      return
    }
    state.back = !state.back
    turn(state.back)
    state.audio.transition()
  }
  stage.current.flip = flip
  useLayoutEffect(() => {
    stage.current.back = false
    turn(false)
  }, [card, chapter])
  useEffect(() => {
    const el = canvas.current
    let disposed = false,
      loading = false
    const init = () => {
      if (loading) return
      loading = true
      import('./deck.js')
        .then(async ({ makeDeck }) => {
          if (disposed) return
          const studio = await makeDeck(el, stage.current, () => fail(true))
          if (disposed) studio?.dispose()
          else engine.current = studio
        })
        .catch((e) => {
          console.warn('Falling back to the printed deck', e)
          if (!disposed) fail(true)
        })
    }
    const proximity = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) init()
      },
      { rootMargin: '65% 0px' },
    )
    proximity.observe(el)
    return () => {
      disposed = true
      proximity.disconnect()
      engine.current?.dispose()
    }
  }, [stage])
  const mode = chapter === 3 ? 'toss' : chapter === 2 ? 'inspect' : 'fan'
  const next = Math.min(chapter + 1, 4)
  return (
    <section className="deckRun" aria-label="Character deck">
      <div
        className="stage"
        ref={(el) => {
          stage.current.el = el
        }}
        data-mode={mode}
        style={{ '--accent': card.color }}
      >
        <div
          className="deckSky"
          data-land={card.land}
          style={{
            backgroundImage: 'url(/art/' + card.land + '.webp)',
            backgroundPosition:
              (card.land === 'places' ? (card.focus * 3 - 0.5) * 50 : card.focus * 100) + '% 45%',
          }}
        />
        <div className="deckShade" />
        <div className="tossPaper">
          <div className="bigWord" style={{ '--letters': card.word.length }}>
            {card.word}
          </div>
          <i />
          <i />
          <i />
        </div>
        <div className="fanTitle">Character deck</div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="throwPad" aria-hidden="true" />
        {!fallback && (
          <div className="deckLoader" aria-hidden="true">
            <img alt="" src="/art/lacquer.webp" />
          </div>
        )}
        {fallback && (
          <button className="flatCard" onClick={flip} aria-label="Turn card">
            {turned ? (
              <img src="/art/lacquer.webp" alt="" />
            ) : (
              <>
                <img
                  src={'/art/' + card.land + '.webp'}
                  alt=""
                  style={{
                    objectPosition:
                      (card.land === 'places' ? (card.focus * 3 - 0.5) * 50 : card.focus * 100) +
                      '% 50%',
                  }}
                />
                <span>{card.hero}</span>
              </>
            )}
          </button>
        )}
        <div className="focusCopy" inert={chapter !== 2}>
          <div className="heading" lang="ja">
            <i />
            {card.jp}
          </div>
          <h2>{card.name}</h2>
          <p>{card.story}</p>
          <button onClick={() => showPortrait(card.index)}>
            View portrait <Icon name="arrow" size={20} />
          </button>
        </div>
        <div className="fanControls" inert={!inDeck}>
          <button className="circ prev" onClick={() => step(-1)} aria-label="Previous card">
            <Icon name="arrow" />
          </button>
          <div className="cardCaption" aria-live="polite">
            <span>
              {pad(card.index)} / 07 &nbsp; · &nbsp; {card.series}
            </span>
            <h2>{chapter === 3 && !fallback ? card.relic : card.name}</h2>
            <button onClick={() => showPortrait(card.index)}>
              View portrait <Icon name="arrow" size={16} />
            </button>
          </div>
          <button className="circ" onClick={() => step(1)} aria-label="Next card">
            <Icon name="arrow" />
          </button>
        </div>
        <div className="stageActions" inert={!inDeck}>
          <button className="flip" onClick={flip}>
            <Icon name="flip" size={21} />
            {chapter === 3 && !fallback
              ? reduce()
                ? 'Next relic'
                : 'Throw again'
              : turned
                ? 'Show front'
                : 'Flip card'}
          </button>
          <span>
            {fallback
              ? 'Use the arrows to choose'
              : chapter === 3
                ? reduce()
                  ? 'Relic collection'
                  : 'Drag and throw'
                : chapter === 2
                  ? 'Tap the card to flip'
                  : 'Drag to browse'}
          </span>
          <button className="advance" onClick={() => jump(next)}>
            {chapter === 3
              ? 'Character index'
              : chapter === 2
                ? fallback
                  ? 'Card detail'
                  : reduce()
                    ? 'View relic'
                    : 'Release relic'
                : 'Inspect card'}{' '}
            <Icon name="down" size={17} />
          </button>
        </div>
      </div>
    </section>
  )
}

export function Journey({ audio, watch, showPortrait }) {
  const [index, select] = useState(() => pageFromLocation().index)
  const [chapter, setChapter] = useState(() => pageFromLocation().chapter)
  const [menu, setMenu] = useState(false)
  const trigger = useRef(),
    root = useRef()
  const stage = useRef({ audio, position: chapter, index, back: false, paused: false, el: null })
  const s = stage.current
  const card = cards[index]
  s.paused = menu
  const choose = (i) => {
    s.index = wrap(i)
    select(s.index)
    const p = cards[s.index]
    if (s.position > 0.55 && s.position < 3.6) {
      audio.transition()
      audio.reveal(p.scene, p.blade)
    }
    s.sync?.()
  }
  const step = (d) => choose(s.index + d)
  s.step = step
  function jump(n, instant = false) {
    const end = n * root.current.querySelector('.frontPage').offsetHeight
    const smooth = !instant && !reduce() && n > 0 && n < 4 && s.position > 0.8 && s.position < 3.25
    window.scrollTo({ top: end, behavior: smooth ? 'smooth' : 'instant' })
    s.sync?.()
  }
  useLayoutEffect(() => {
    document.getElementById('loading')?.remove()
    const cover = root.current.querySelector('.frontPage')
    const header = root.current
    let h = cover.offsetHeight
    let previous = -1,
      settle
    const sync = () => {
      if (
        !root.current ||
        location.hash.startsWith('#cast/') ||
        scenes.some((scene) => location.hash === '#' + scene.id)
      )
        return
      const x = Math.max(0, Math.min(4, scrollY / h))
      const section = Math.round(x)
      const cut = x < 0.9 || x > 2.58
      header.dataset.ink = cut ? 'yes' : 'no'
      header.style.setProperty('--read', x / 4)
      const t = reduce() ? section : x
      const percent = (v) => Math.min(1, Math.max(v, 0))
      s.el?.style.setProperty('--detail', percent((t - 1.28) * 2.5) * percent((2.49 - t) * 3))
      s.el?.style.setProperty('--fan', percent((1.45 - t) * 2.4))
      s.el?.style.setProperty('--paperMix', percent((t - 2.32) * 4.5))
      s.position = x
      if (section !== previous) {
        setChapter(section)
        if (section > 0 && section < 4) {
          const focus = cards[s.index]
          audio.reveal(focus.scene, focus.blade)
        } else {
          audio.index = 0
          audio.mix()
        }
        previous = section
      }
      const hash = pageUrl(section, s.index)
      if (hash !== here()) history.replaceState(null, '', hash)
    }
    function here() {
      return location.hash || location.pathname + location.search
    }
    s.sync = sync
    const restore = () => {
      if (location.hash.startsWith('#cast/') || scenes.some((scene) => location.hash === '#' + scene.id))
        return
      const { chapter: c, index: i } = pageFromLocation()
      select(i)
      s.index = i
      jump(c, true)
    }
    restore()
    const onScroll = () => {
      sync()
      clearTimeout(settle)
      // Keep a native scroll path, only finishing an interrupted camera move.
      const p = s.position
      if (p > 1.16 && p < 2.84 && Math.abs(p - Math.round(p)) > 0.16) {
        settle = setTimeout(() => {
          if (!s.paused) jump(Math.round(s.position))
        }, 480)
      }
    }
    const resize = () => {
      const x = s.position
      h = cover.offsetHeight
      window.scrollTo(0, h * x)
      sync()
    }
    const hide = () => audio.hide(document.hidden)
    window.addEventListener('hashchange', restore)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('hashchange', restore)
      clearTimeout(settle)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [s, audio])
  useEffect(() => {
    const key = (e) => {
      if (menu || e.target.matches('input') || e.metaKey || e.altKey || e.ctrlKey) return
      if (['ArrowRight', 'ArrowLeft'].includes(e.key) && chapter > 0 && chapter < 4)
        step(e.key === 'ArrowRight' ? 1 : -1)
      else if (['PageDown', 'ArrowDown'].includes(e.key)) jump(Math.min(4, chapter + 1))
      else if (['PageUp', 'ArrowUp'].includes(e.key)) jump(Math.max(0, chapter - 1))
      else if (e.key === 'Home') jump(0)
      else if (e.key === 'End') jump(4)
      else if (e.key.toLowerCase() === 'f' && chapter > 0 && chapter < 4) s.flip()
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [chapter, menu])
  const ink = chapter === 0 || chapter >= 3
  return (
    <div
      ref={root}
      className="journey"
      data-chapter={sections[chapter]}
      style={{ '--color': ink ? '#de321f' : card.color }}
    >
      <Header
        audio={audio}
        onMenu={() => setMenu(true)}
        trigger={trigger}
        menu={menu}
        ink={ink}
        index={chapter === 0 || chapter === 4 ? 0 : card.scene}
        move={(i) => (i ? showPortrait(portraits.findIndex((p) => p.scene === i)) : jump(0))}
      />
      <main className="landing">
        <FrontPage jump={jump} watch={watch} />
        <Deck
          stage={stage}
          card={card}
          chapter={chapter}
          step={step}
          showPortrait={showPortrait}
          jump={jump}
        />
        <Index showPortrait={showPortrait} watch={watch} jump={jump} />
      </main>
      {menu && (
        <ChapterMenu
          current={chapter === 0 ? 0 : index + 1}
          entries={portraits}
          close={() => setMenu(false)}
          choose={(i) => {
            setMenu(false)
            if (i) showPortrait(i)
            else jump(0)
          }}
        />
      )}
    </div>
  )
}
