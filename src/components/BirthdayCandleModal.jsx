import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { candleRitual, person, sender } from '../data/siteData'
import { fireLanaCelebration } from '../utils/lanaConfetti'
import { tapHaptic } from '../utils/haptics'
import { useVinylPlayer } from '../utils/vinylPlayerContext'
import './BirthdayCandleModal.css'

const CAPSULE_STORAGE_KEY = 'ldr-khushi-wish-capsule-v1'
const HOLD_DURATION_MS = 1300

const readSavedCapsule = () => {
  try {
    const raw = window.localStorage.getItem(CAPSULE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.text === 'string' && parsed.text.trim()) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

const BirthdayCandleModal = ({ open, onClose }) => {
  const { playChime } = useVinylPlayer()
  const [savedCapsule, setSavedCapsule] = useState(readSavedCapsule)
  const [blownOut, setBlownOut] = useState(() => Boolean(readSavedCapsule()))
  const [holdProgress, setHoldProgress] = useState(0)
  const [isHolding, setIsHolding] = useState(false)
  const [draftWish, setDraftWish] = useState(() => readSavedCapsule()?.text || '')
  const [capsulePeekOpen, setCapsulePeekOpen] = useState(false)

  const rafRef = useRef(0)
  const holdStartRef = useRef(0)

  const completeBlowOut = useCallback(() => {
    window.cancelAnimationFrame(rafRef.current)
    setIsHolding(false)
    setHoldProgress(100)
    setBlownOut(true)
    tapHaptic(22)
    playChime()
    fireLanaCelebration({ particleCount: 75, spread: 78, origin: { y: 0.62 } })
  }, [playChime])

  const startHold = (e) => {
    if (blownOut) return
    if (e.type === 'pointerdown' && e.pointerType === 'mouse' && e.button !== 0) return
    setIsHolding(true)
    const initialOffset = (holdProgress / 100) * HOLD_DURATION_MS
    holdStartRef.current = performance.now() - initialOffset

    const tick = (now) => {
      const elapsed = now - holdStartRef.current
      const pct = Math.min(100, Math.max(0, (elapsed / HOLD_DURATION_MS) * 100))
      setHoldProgress(pct)
      if (pct >= 100) {
        completeBlowOut()
        return
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }

    window.cancelAnimationFrame(rafRef.current)
    rafRef.current = window.requestAnimationFrame(tick)
  }

  const stopHold = () => {
    if (blownOut) return
    setIsHolding(false)
    window.cancelAnimationFrame(rafRef.current)

    const decay = () => {
      setHoldProgress((prev) => {
        if (prev <= 2) return 0
        rafRef.current = window.requestAnimationFrame(decay)
        return prev * 0.84
      })
    }
    rafRef.current = window.requestAnimationFrame(decay)
  }

  useEffect(() => () => window.cancelAnimationFrame(rafRef.current), [])

  useEffect(() => {
    if (!open) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  const handleSealWish = (e) => {
    e.preventDefault()
    const trimmed = draftWish.trim()
    if (!trimmed) return
    const payload = {
      text: trimmed,
      sealedAt: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    }
    setSavedCapsule(payload)
    setCapsulePeekOpen(false)
    try {
      window.localStorage.setItem(CAPSULE_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Works in-session if storage is restricted
    }
    playChime()
  }

  const handleClearCapsule = () => {
    setSavedCapsule(null)
    setCapsulePeekOpen(false)
    try {
      window.localStorage.removeItem(CAPSULE_STORAGE_KEY)
    } catch {
      // Ignore storage error
    }
  }

  const handleRelight = () => {
    window.cancelAnimationFrame(rafRef.current)
    setBlownOut(false)
    setHoldProgress(0)
    setIsHolding(false)
  }

  const flameScale = Math.max(0.16, 1 - (holdProgress / 100) * 0.82)
  const flameTilt = isHolding ? (holdProgress / 100) * 18 : 0
  const ringCircumference = 2 * Math.PI * 24
  const ringOffset = ringCircumference * (1 - holdProgress / 100)

  return createPortal(
    <div
      className="candle-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candle-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="candle-modal">
        <button
          type="button"
          className="candle-modal__close"
          onClick={onClose}
          aria-label="Close birthday wish ritual"
        >
          ×
        </button>

        <span className="ldr-track-stamp candle-modal__eyebrow">{candleRitual.eyebrow}</span>
        <h2 id="candle-modal-title" className="candle-modal__title">
          {candleRitual.title}
        </h2>
        <p className="candle-modal__sub">
          {blownOut ? candleRitual.instructionOut : candleRitual.instructionLit}
        </p>

        {/* Illustrated Vintage Porcelain Cake & Interactive Flame */}
        <div className="candle-art-stage">
          <svg className="candle-art-svg" viewBox="0 0 240 200" aria-hidden="true">
            <defs>
              <radialGradient id="ldrFlameGlow" cx="50%" cy="55%" r="50%">
                <stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.85" />
                <stop offset="55%" stopColor="#D9B87A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#D9B87A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Ambient Candlelight Halo when Lit */}
            {!blownOut && (
              <circle
                cx="120"
                cy="46"
                r={44 * flameScale}
                fill="url(#ldrFlameGlow)"
                className="candle-halo"
              />
            )}

            {/* Rising Smoke Wisps when Extinguished */}
            {blownOut && (
              <g className="candle-smoke-group">
                <path
                  className="candle-smoke candle-smoke--1"
                  d="M120 58 C112 44, 129 30, 118 14"
                  fill="none"
                  stroke="#8C7A70"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  className="candle-smoke candle-smoke--2"
                  d="M122 54 C130 40, 114 26, 125 10"
                  fill="none"
                  stroke="#B5A499"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Live Flickering Flame */}
            {!blownOut && (
              <g
                className={`candle-flame-wrap ${isHolding ? 'is-trembling' : ''}`}
                style={{
                  transformOrigin: '120px 60px',
                  transform: `rotate(${flameTilt}deg) scale(${flameScale})`,
                }}
              >
                <path
                  d="M120 24 C129 38, 131 53, 120 60 C109 53, 111 38, 120 24 Z"
                  fill="#F3B855"
                />
                <path
                  d="M120 33 C125 42, 126 53, 120 58 C114 53, 115 42, 120 33 Z"
                  fill="#FFF7DF"
                />
              </g>
            )}

            {/* Wick & Striped Birthday Candle */}
            <line x1="120" y1="58" x2="120" y2="65" stroke="#2B1E1A" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="114" y="64" width="12" height="44" rx="3" fill="#FFFDF9" stroke="#946B2D" strokeWidth="1.2" />
            <line x1="114" y1="76" x2="126" y2="72" stroke="#8B1E2D" strokeWidth="2.2" />
            <line x1="114" y1="88" x2="126" y2="84" stroke="#8B1E2D" strokeWidth="2.2" />
            <line x1="114" y1="100" x2="126" y2="96" stroke="#8B1E2D" strokeWidth="2.2" />

            {/* Two-Tier Vintage Cake & Gilded Stand */}
            <rect x="64" y="108" width="112" height="48" rx="8" fill="#9C7365" stroke="#7A5247" strokeWidth="1.5" />
            <line x1="65" y1="132" x2="175" y2="132" stroke="#8B1E2D" strokeWidth="4" />
            <path
              d="M62 114 C62 107, 72 106, 120 106 C168 106, 178 107, 178 114 C178 122, 168 124, 162 117 C155 110, 148 124, 140 118 C132 111, 126 125, 118 118 C110 111, 102 124, 94 117 C86 110, 80 123, 72 117 C66 113, 62 119, 62 114 Z"
              fill="#FFFDF9"
              stroke="#D9B87A"
              strokeWidth="1.2"
            />
            {/* Porcelain Cake Stand */}
            <rect x="44" y="156" width="152" height="7" rx="3.5" fill="#D9B87A" stroke="#946B2D" strokeWidth="1.2" />
            <path d="M104 163 L136 163 L146 184 L94 184 Z" fill="#E9DBC6" stroke="#946B2D" strokeWidth="1.2" />
            <rect x="84" y="184" width="72" height="5" rx="2.5" fill="#D9B87A" stroke="#946B2D" strokeWidth="1" />
          </svg>
        </div>

        {/* Controls When Candle is Lit */}
        {!blownOut ? (
          <div className="candle-controls">
            <button
              type="button"
              className={`candle-hold-btn ${isHolding ? 'is-holding' : ''}`}
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={(e) => {
                if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                  e.preventDefault()
                  startHold(e)
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault()
                  stopHold()
                }
              }}
            >
              <svg className="candle-hold-ring" viewBox="0 0 54 54" aria-hidden="true">
                <circle cx="27" cy="27" r="24" fill="none" stroke="rgba(255,253,249,0.25)" strokeWidth="3" />
                <circle
                  cx="27"
                  cy="27"
                  r="24"
                  fill="none"
                  stroke="#F7E7C8"
                  strokeWidth="3"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                />
              </svg>
              <span>{isHolding ? 'Keep Holding to Blow...' : 'Press & Hold to Blow Out'}</span>
            </button>

            <button
              type="button"
              className="candle-quick-btn"
              onClick={completeBlowOut}
            >
              Or tap once to blow out instantly
            </button>
          </div>
        ) : (
          /* Time-Capsule Stage Once Candle is Blown Out */
          <div className="candle-capsule-wrap">
            <blockquote className="candle-quote">
              <p className="ldr-epigraph">“{candleRitual.quote.lyric}”</p>
              <cite className="ldr-track-stamp">— {candleRitual.quote.song}</cite>
            </blockquote>

            {savedCapsule ? (
              <div className="capsule-sealed-card">
                <div className="capsule-sealed-badge">
                  <span className="capsule-wax-monogram" aria-hidden="true">K</span>
                  <div>
                    <span className="ldr-track-stamp">WISH CAPSULE SEALED · {savedCapsule.sealedAt.toUpperCase()}</span>
                    <p className="capsule-sealed-note">
                      Saved privately on your device for {person.birthday}.
                    </p>
                  </div>
                </div>

                {capsulePeekOpen && (
                  <p className="capsule-peek-text">“{savedCapsule.text}”</p>
                )}

                <div className="capsule-sealed-actions">
                  <button
                    type="button"
                    className="capsule-btn capsule-btn--secondary"
                    onClick={() => setCapsulePeekOpen((v) => !v)}
                  >
                    {capsulePeekOpen ? 'Hide Wish' : 'Peek Inside Seal'}
                  </button>
                  <button
                    type="button"
                    className="capsule-btn capsule-btn--ghost"
                    onClick={() => {
                      setDraftWish(savedCapsule.text)
                      handleClearCapsule()
                    }}
                  >
                    Edit Wish
                  </button>
                  <button
                    type="button"
                    className="capsule-btn capsule-btn--ghost"
                    onClick={handleRelight}
                  >
                    Relight Candle
                  </button>
                </div>
              </div>
            ) : (
              <form className="capsule-form" onSubmit={handleSealWish}>
                <label htmlFor="khushi-wish-input" className="ldr-track-stamp capsule-label">
                  PRIVATE BIRTHDAY TIME-CAPSULE (OPTIONAL)
                </label>
                <textarea
                  id="khushi-wish-input"
                  rows={3}
                  className="capsule-textarea"
                  placeholder={candleRitual.placeholder}
                  value={draftWish}
                  onChange={(e) => setDraftWish(e.target.value)}
                  maxLength={360}
                />
                <div className="capsule-form-actions">
                  <button
                    type="submit"
                    className="capsule-btn capsule-btn--primary"
                    disabled={!draftWish.trim()}
                  >
                    Seal Wish With Wax
                  </button>
                  <button
                    type="button"
                    className="capsule-btn capsule-btn--ghost"
                    onClick={handleRelight}
                  >
                    Relight Candle
                  </button>
                </div>
              </form>
            )}

            <p className="candle-footer-note">
              Cheering for every wish you make — {sender.name}
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export default BirthdayCandleModal
