import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { person, sender, themeQuotes } from '../data/siteData'
import { fireLanaCelebration } from '../utils/lanaConfetti'
import { tapHaptic } from '../utils/haptics'
import './TreasureHunt.css'

const STORAGE_KEY = 'happy-birthday-treasure-hunt-v1'
const HEARTS = {
  home: 'Butterfly 1 of 3 — You make even an ordinary afternoon feel like a celebration.',
  notes: 'Butterfly 2 of 3 — Having a best friend like you is one of life’s rarest gifts.',
  scrapbook: 'Butterfly 3 of 3 — Here is to more laughs, little adventures, and timeless memories.',
}
const TOTAL_HEARTS = Object.keys(HEARTS).length
const TreasureHuntContext = createContext(null)

const readFoundHearts = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]')
    return new Set(Array.isArray(saved) ? saved.filter((id) => Object.hasOwn(HEARTS, id)) : [])
  } catch {
    return new Set()
  }
}

const ButterflyIcon = ({ filled = true }) => (
  <svg className={filled ? 'is-filled' : ''} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d="M12 11.2C10.3 7.2 7.1 4.6 4.6 5.4c-2.3.7-2 4.6.1 7.1 1.3 1.5 3.6 2.1 5.4 1.3-1.4 1.5-2 3.8-.8 5.2 1.2 1.3 3.1.4 2.7-2.2-.4 2.6 1.5 3.5 2.7 2.2 1.2-1.4.6-3.7-.8-5.2 1.8.8 4.1.2 5.4-1.3 2.1-2.5 2.4-6.4.1-7.1-2.5-.8-5.7 1.8-7.4 5.8z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
)

export const TreasureHuntProvider = ({ children }) => {
  const [found, setFound] = useState(readFoundHearts)
  const [toast, setToast] = useState(null)
  const [showReward, setShowReward] = useState(false)
  const toastTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  const findHeart = (id) => {
    if (!(id in HEARTS) || found.has(id)) return
    tapHaptic(16)

    const next = new Set(found)
    next.add(id)
    setFound(next)

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
    } catch {
      // Hunt still works in memory if storage is blocked.
    }

    window.clearTimeout(toastTimer.current)
    if (next.size === TOTAL_HEARTS) {
      setToast(null)
      setShowReward(true)
      fireLanaCelebration({ particleCount: 90, spread: 84, origin: { y: 0.65 } })
    } else {
      setToast({ note: HEARTS[id], count: next.size })
      toastTimer.current = window.setTimeout(() => setToast(null), 3600)
    }
  }

  return (
    <TreasureHuntContext.Provider value={{ found, findHeart, toast, showReward, setShowReward }}>
      {children}
    </TreasureHuntContext.Provider>
  )
}

const useTreasureHunt = () => {
  const context = useContext(TreasureHuntContext)
  if (!context) throw new Error('Treasure hunt components must be inside TreasureHuntProvider')
  return context
}

export const TreasureHeart = ({ id, className = '' }) => {
  const { found, findHeart } = useTreasureHunt()
  const isFound = found.has(id)

  return (
    <button
      className={`treasure-heart ${className}${isFound ? ' is-found' : ''}`}
      type="button"
      onClick={() => findHeart(id)}
      aria-label={isFound ? 'White butterfly keepsake found' : 'Find a hidden white butterfly keepsake'}
      aria-pressed={isFound}
      title={isFound ? 'Keepsake found' : 'A white butterfly is hiding here'}
    >
      <ButterflyIcon />
      {isFound && <span className="treasure-heart__check" aria-hidden="true">✓</span>}
    </button>
  )
}

export const TreasureHuntHUD = () => {
  const { found, toast, showReward, setShowReward } = useTreasureHunt()
  const complete = found.size === TOTAL_HEARTS

  useEffect(() => {
    if (!showReward) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setShowReward(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [showReward, setShowReward])

  return (
    <>
      <button
        type="button"
        className={`treasure-hud${complete ? ' is-complete' : ''}`}
        onClick={() => complete && setShowReward(true)}
        aria-label={
          complete
            ? 'All 3 white butterfly keepsakes found. Open keepsake reward.'
            : `${found.size} of ${TOTAL_HEARTS} white butterfly keepsakes found`
        }
      >
        <span className="treasure-hud__icons" aria-hidden="true">
          {Object.keys(HEARTS).map((key) => (
            <ButterflyIcon key={key} filled={found.has(key)} />
          ))}
        </span>
        <span className="treasure-hud__count">
          {found.size}/{TOTAL_HEARTS}
        </span>
      </button>

      {toast && (
        <div className="treasure-toast" role="status" aria-live="polite">
          <span className="ldr-track-stamp treasure-toast__badge">
            KEEPSAKE {toast.count} OF {TOTAL_HEARTS}
          </span>
          <p>{toast.note}</p>
        </div>
      )}

      {showReward && (
        <div
          className="treasure-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="treasure-reward-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowReward(false)
          }}
        >
          <div className="treasure-modal">
            <button
              type="button"
              className="treasure-modal__close"
              onClick={() => setShowReward(false)}
              aria-label="Close keepsake reward"
            >
              ×
            </button>

            <span className="ldr-track-stamp treasure-modal__kicker">ALL 3 BUTTERFLIES FOUND</span>
            <h2 id="treasure-reward-title" className="treasure-modal__title">
              You Found Every Keepsake, {person.name}
            </h2>

            <blockquote className="treasure-modal__quote">
              <p className="ldr-epigraph">“{themeQuotes.treasureHunt.lyric}”</p>
              <cite className="ldr-track-stamp">— {themeQuotes.treasureHunt.song}</cite>
            </blockquote>

            <p className="treasure-modal__body">
              Thank you for exploring every corner of your birthday scrapbook. Wishing you a year filled with calm skies, big laughs, and every good thing ahead.
            </p>

            <p className="treasure-modal__sig">— {sender.signature}</p>

            <div className="treasure-modal__actions">
              <Link
                to="/scrapbook"
                className="treasure-modal__btn"
                onClick={() => setShowReward(false)}
              >
                Visit Scrapbook
              </Link>
              <button
                type="button"
                className="treasure-modal__btn treasure-modal__btn--ghost"
                onClick={() => setShowReward(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
