import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { inFilm } from './scenes'
import { Soundtrack } from './audio'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/anton/latin-400.css'
import './font.css'
import { Gallery } from './Gallery'
import { Journey } from './Journey'
import { currentPoster, posterURL } from './portraits'
import './styles.css'
import './gallery.css'
import './journey.css'

const Film = React.lazy(() => import('./Film'))
const route = () => (inFilm() ? 'film' : currentPoster() ? 'portrait' : 'journey')
const here = () => location.hash || location.pathname + location.search
history.scrollRestoration = 'manual'
function App() {
  const [audio] = useState(() => new Soundtrack())
  const [view, setView] = useState(route)
  const [autoplay, setAutoplay] = useState(false)
  const resume = useRef('#characters')
  useEffect(() => {
    const onHash = () => {
      setAutoplay(false)
      setView(route())
    }
    window.addEventListener('hashchange', onHash)
    return () => {
      window.removeEventListener('hashchange', onHash)
      audio.dispose()
    }
  }, [audio])
  function navigate(url, play = false) {
    history.pushState(null, '', url)
    setAutoplay(play)
    setView(route())
  }
  function watch() {
    resume.current = here()
    navigate('#prologue', true)
  }
  if (view === 'journey')
    return <Journey audio={audio} watch={watch} showPortrait={(i) => navigate(posterURL(i))} />
  if (view === 'portrait')
    return (
      <Gallery
        audio={audio}
        watch={watch}
        home={() => navigate(posterURL(0))}
        deck={(i) => navigate('#deck/' + i)}
      />
    )
  return (
    <React.Suspense
      fallback={
        <div className="filmLoader" role="status">
          <img src="/mark.svg" alt="Loading the film" width="64" />
        </div>
      }
    >
      <Film onExit={() => navigate(resume.current)} autoplay={autoplay} audio={audio} />
    </React.Suspense>
  )
}

createRoot(document.getElementById('root')).render(<App />)
