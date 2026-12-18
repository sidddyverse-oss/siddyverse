import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { person } from '../data/siteData'
import { tapHaptic } from '../utils/haptics'
import './MobileAppChrome.css'

const GatefoldIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const PostcardsIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <path d="M4.5 7l7.5 5.5L19.5 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ScrapbookIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="2.4" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <path d="M4 15.5l4.5-4 3.5 3 3.5-2.8 4.5 3.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="9" cy="8.5" r="1.4" fill="currentColor" />
  </svg>
)

const DOCK_TABS = [
  { to: '/', label: 'Gatefold', icon: GatefoldIcon },
  { to: '/love-letter', label: 'Postcards', icon: PostcardsIcon },
  { to: '/scrapbook', label: 'Scrapbook', icon: ScrapbookIcon },
]

export const MobileAppChrome = () => {
  const location = useLocation()
  const [scrollPct, setScrollPct] = useState(0)

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement
      const maxScroll = doc.scrollHeight - doc.clientHeight
      if (maxScroll <= 8) {
        setScrollPct(0)
        return
      }
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)))
    }

    updateScroll()
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', updateScroll)
    return () => {
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', updateScroll)
    }
  }, [location.pathname])

  return (
    <>
      {/* Phone-Only Frosted Parchment Collector Top Glass Strip */}
      <div className="mobile-top-glass" aria-hidden="false">
        <Link
          to="/"
          className="mobile-top-glass__brand"
          onClick={() => tapHaptic(8)}
          aria-label={`${person.name}'s Birthday Home`}
        >
          <span className="mobile-top-glass__seal" aria-hidden="true">K</span>
          <span className="mobile-top-glass__date">18 DEC</span>
        </Link>

        {/* Gold Hairline Reading Progress Bar */}
        {scrollPct > 1 && (
          <span
            className="mobile-top-glass__progress"
            style={{ transform: `scaleX(${scrollPct / 100})` }}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Phone-Only One-Handed Floating Bottom Thumb Dock */}
      <nav className="mobile-thumb-dock" aria-label="Primary mobile navigation">
        {DOCK_TABS.map((tab) => {
          const isActive = location.pathname === tab.to
          const Icon = tab.icon
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={isActive ? 'page' : undefined}
              className={`mobile-thumb-dock__tab ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                if (!isActive) tapHaptic(10)
              }}
            >
              <Icon />
              <span>{tab.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
