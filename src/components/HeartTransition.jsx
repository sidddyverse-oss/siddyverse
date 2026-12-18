import { useLocation } from 'react-router'
import { useEffect, useState } from 'react'
import { themeQuotes } from '../data/siteData'
import '../HeartTransition.css'

const HeartTransition = ({ children }) => {
  const location = useLocation()
  const [prevPath, setPrevPath] = useState(location.pathname)
  const [showTransition, setShowTransition] = useState(false)

  // Strictly pathname-scoped — ignore in-page #hash jumps on /scrapbook
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname)
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reducedMotion) {
      setShowTransition(true)
    }
  }

  useEffect(() => {
    if (!showTransition) return

    const timer = window.setTimeout(() => {
      setShowTransition(false)
    }, 1200)

    return () => window.clearTimeout(timer)
  }, [showTransition])

  return (
    <>
      {showTransition && (
        <div className="route-loader" aria-hidden="true">
          <div className="loader-stage">
            <svg
              className="ldr-transition-emblem"
              viewBox="0 0 64 64"
              width="58"
              height="58"
            >
              <circle cx="32" cy="32" r="29" fill="none" stroke="var(--color-gold-border)" strokeWidth="1.2" strokeDasharray="3 3" />
              <path
                d="M32 46s-13-8.4-17-16.2C11.9 23.8 15.6 18 21.8 18c3.6 0 6.8 1.9 10.2 5.4C35.4 19.9 38.6 18 42.2 18c6.2 0 9.9 5.8 6.8 11.8C45 37.6 32 46 32 46z"
                fill="var(--color-cherry-crimson)"
              />
            </svg>
            <p className="ldr-transition-quote">
              “{themeQuotes.transition.lyric}”
            </p>
            <span className="ldr-track-stamp ldr-transition-song">
              — {themeQuotes.transition.song}
            </span>
          </div>
        </div>
      )}

      {children}
    </>
  )
}

export default HeartTransition
