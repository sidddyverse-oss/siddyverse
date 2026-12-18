import { useCallback, useEffect, useState } from 'react'
import './App.css'
import './LoveLetter.css'
import './BookCanvas.css'
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router'
import Layout from './layout/Layout'
import Home from './pages/Home'
import LoveLetter from './pages/LoveLetter'
import Scrapbook from './pages/Scrapbook'
import NotFound from './pages/NotFound'
import OpeningAnimation from './components/OpeningAnimation'

const INTRO_STORAGE_KEY = 'ldr-bday-intro-seen-v1'

const OPENING_TIMINGS = {
  animateOutAtMs: 8200,
  showContentAtMs: 8400,
  hideLoaderAtMs: 8900,
}

const shouldSkipIntro = () => {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const markIntroSeen = () => {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
  } catch {
    // Ignore storage restriction errors.
  }
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Layout />} errorElement={<NotFound />}>
      <Route index element={<Home />} />
      <Route path="love-letter" element={<LoveLetter />} />
      <Route path="scrapbook" element={<Scrapbook />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  )
)

const App = () => {
  const skipInitially = shouldSkipIntro()
  const [loading, setLoading] = useState(!skipInitially)
  const [showContent, setShowContent] = useState(skipInitially)
  const [animateOut, setAnimateOut] = useState(false)

  const handleFinishIntro = useCallback(() => {
    markIntroSeen()
    setAnimateOut(true)
    setShowContent(true)
    window.setTimeout(() => setLoading(false), 320)
  }, [])

  useEffect(() => {
    if (skipInitially) return undefined

    let timers = []

    const startLoader = () => {
      timers = [
        window.setTimeout(() => setAnimateOut(true), OPENING_TIMINGS.animateOutAtMs),
        window.setTimeout(() => {
          markIntroSeen()
          setShowContent(true)
        }, OPENING_TIMINGS.showContentAtMs),
        window.setTimeout(() => setLoading(false), OPENING_TIMINGS.hideLoaderAtMs),
      ]
    }

    if (document.readyState === 'complete') {
      startLoader()
    } else {
      window.addEventListener('load', startLoader, { once: true })
    }

    return () => {
      window.removeEventListener('load', startLoader)
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [skipInitially])

  return (
    <>
      {loading && <OpeningAnimation animateOut={animateOut} onFinish={handleFinishIntro} />}
      {showContent && <RouterProvider router={router} />}
    </>
  )
}

export default App
