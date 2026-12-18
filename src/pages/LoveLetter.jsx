import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { TreasureHeart } from '../components/TreasureHunt'
import { loveNotes, person, sender } from '../data/siteData'

// Subtle natural desk-stack resting offsets & angles for each postcard
const STACK_PRESETS = [
  { x: 0, y: 0, rot: -0.6 },
  { x: 8, y: 6, rot: 2.1 },
  { x: -9, y: 10, rot: -2.4 },
  { x: 12, y: -5, rot: 3.0 },
  { x: -11, y: -6, rot: -1.8 },
]

const createInitialLetters = () =>
  loveNotes.map((item, index) => {
    const preset = STACK_PRESETS[index % STACK_PRESETS.length]
    const base =
      typeof item === 'string'
        ? {
            track: `NOTE 0${index + 1}`,
            lyric: '',
            song: '',
            text: item,
          }
        : {
            track: item.track || `NOTE 0${index + 1}`,
            lyric: item.lyric || '',
            song: item.song || '',
            text: item.text || '',
          }

    return {
      id: index + 1,
      ...base,
      name: sender.name,
      x: preset.x,
      y: preset.y,
      rot: preset.rot,
      // Note 01 starts on top of the stack (highest z)
      z: 30 + (loveNotes.length - index),
    }
  })

const PostageStampSvg = () => (
  <svg className="postcard-stamp-svg" viewBox="0 0 68 44" aria-hidden="true">
    <rect x="2" y="2" width="64" height="40" rx="2" fill="#FBF6EE" stroke="#946B2D" strokeWidth="1.2" strokeDasharray="3 2" />
    <rect x="6" y="6" width="26" height="32" rx="1.5" fill="#8B1E2D" />
    <text x="19" y="21" textAnchor="middle" fill="#F7E7C8" fontSize="6.5" fontFamily="Antonio, sans-serif" letterSpacing="0.8">
      19 DEC
    </text>
    <text x="19" y="31" textAnchor="middle" fill="#FFFDF9" fontSize="5.5" fontFamily="Cormorant Garamond, serif" fontStyle="italic">
      airmail
    </text>
    <path d="M36 14 Q43 10 50 14 T62 14" fill="none" stroke="#5C463E" strokeWidth="1" opacity="0.6" />
    <path d="M36 22 Q43 18 50 22 T62 22" fill="none" stroke="#5C463E" strokeWidth="1" opacity="0.6" />
    <path d="M36 30 Q43 26 50 30 T62 30" fill="none" stroke="#5C463E" strokeWidth="1" opacity="0.6" />
  </svg>
)

const LoveLetter = () => {
  const [openEnvelope, setOpenEnvelope] = useState(false)
  const [letters, setLetters] = useState(createInitialLetters)
  const [activeId, setActiveId] = useState(() => (loveNotes[0] ? 1 : null))
  const [draggingId, setDraggingId] = useState(null)
  const dragSessionRef = useRef(null)

  // Keep card z-indices strictly bounded (31..35) so cards never rise above nav/HUD/modals
  const promoteCardZ = (cards, targetId, extraProps = {}) => {
    const sorted = [...cards].sort((a, b) => a.z - b.z)
    const others = sorted.filter((c) => c.id !== targetId)
    const rankMap = new Map()
    others.forEach((c, idx) => rankMap.set(c.id, 30 + idx))
    rankMap.set(targetId, 30 + sorted.length)

    return cards.map((card) =>
      card.id === targetId
        ? { ...card, z: rankMap.get(card.id), ...extraProps }
        : { ...card, z: rankMap.get(card.id) }
    )
  }

  const bringToFront = (id, recenter = false) => {
    setActiveId(id)
    setLetters((prev) => {
      const idx = prev.findIndex((c) => c.id === id)
      const preset = STACK_PRESETS[Math.max(0, idx) % STACK_PRESETS.length]
      return promoteCardZ(prev, id, recenter ? { x: preset.x, y: preset.y } : {})
    })
  }

  const handlePointerDown = (event, card) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target.closest('button, a, input, textarea')) return

    // Prevent native browser text/image drag from stealing cursor events
    event.preventDefault()

    const cardEl = event.currentTarget
    const rect = cardEl.getBoundingClientRect()
    try {
      cardEl.setPointerCapture(event.pointerId)
    } catch {
      // Ignore if synthetic event doesn't support pointer capture
    }

    setActiveId(card.id)
    setDraggingId(card.id)
    setLetters((prev) => promoteCardZ(prev, card.id))

    // Allow generous dragging across the entire desk while keeping at least ~90px of the card reachable on screen
    const maxShiftX = Math.max(80, Math.floor(window.innerWidth / 2 - 70))
    const minShiftY = -Math.max(60, Math.floor(window.innerHeight * 0.49 - rect.height / 2 - 62))
    const maxShiftY = Math.max(60, Math.floor(window.innerHeight * 0.51 - rect.height / 2 - 76))

    dragSessionRef.current = {
      id: card.id,
      pointerId: event.pointerId,
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      startX: card.x,
      startY: card.y,
      maxShiftX,
      minShiftY,
      maxShiftY,
    }
  }

  const handlePointerMove = (event, cardId) => {
    const session = dragSessionRef.current
    if (!session || session.id !== cardId || session.pointerId !== event.pointerId) return

    const dx = event.clientX - session.startPointerX
    const dy = event.clientY - session.startPointerY
    const nextX = Math.min(session.maxShiftX, Math.max(-session.maxShiftX, session.startX + dx))
    const nextY = Math.min(session.maxShiftY, Math.max(session.minShiftY, session.startY + dy))

    setLetters((prev) =>
      prev.map((item) =>
        item.id === cardId ? { ...item, x: nextX, y: nextY } : item
      )
    )
  }

  const handlePointerEnd = (event, cardId) => {
    const session = dragSessionRef.current
    if (!session || session.id !== cardId) return
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore release errors
    }
    dragSessionRef.current = null
    setDraggingId(null)
  }

  const handleCloseLetter = (id) => {
    setLetters((previous) => {
      const next = previous.filter((letter) => letter.id !== id)
      if (next.length === 0) {
        setActiveId(null)
      } else if (id === activeId) {
        // Activate whichever remaining card currently has the highest z-index
        const topRemaining = next.reduce((best, cur) => (cur.z > best.z ? cur : best), next[0])
        setActiveId(topRemaining.id)
      }
      return next
    })
  }

  const activeIndex = Math.max(
    0,
    letters.findIndex((item) => item.id === activeId)
  )

  const showPrev = () => {
    if (letters.length === 0) return
    const prevIdx = (activeIndex - 1 + letters.length) % letters.length
    const isPhone = window.innerWidth <= 540
    bringToFront(letters[prevIdx].id, isPhone)
  }

  const showNext = () => {
    if (letters.length === 0) return
    const nextIdx = (activeIndex + 1) % letters.length
    const isPhone = window.innerWidth <= 540
    bringToFront(letters[nextIdx].id, isPhone)
  }

  const tidyStack = () => {
    setLetters((prev) =>
      prev.map((card, idx) => {
        const preset = STACK_PRESETS[idx % STACK_PRESETS.length]
        return {
          ...card,
          x: preset.x,
          y: preset.y,
          rot: preset.rot,
          z: 30 + (prev.length - idx),
        }
      })
    )
    if (letters[0]) setActiveId(letters[0].id)
  }

  const resetNotes = () => {
    const fresh = createInitialLetters()
    setLetters(fresh)
    setActiveId(fresh[0]?.id ?? null)
  }

  const hasScatteredCards = letters.some((card, idx) => {
    const preset = STACK_PRESETS[idx % STACK_PRESETS.length]
    return Math.abs(card.x - preset.x) > 14 || Math.abs(card.y - preset.y) > 14
  })

  return (
    <main className="munna ldr-notes-page">
      <nav className="love-top-bar" aria-label="Postcard notes navigation">
        <Link to="/" className="love-nav-pill">
          <span aria-hidden="true">←</span>
          <span>Side A</span>
          <span className="love-nav-pill__extra">· Home</span>
        </Link>
        <Link to="/scrapbook" className="love-nav-pill">
          <span>Side B</span>
          <span className="love-nav-pill__extra">· Scrapbook</span>
          <span aria-hidden="true">→</span>
        </Link>
      </nav>

      <section className="cssletter">
        {/* Vintage 1960s California Airmail Envelope */}
        <div className={`envelope ${openEnvelope ? 'active' : ''}`}>
          <div className="envelope-airmail-trim envelope-airmail-trim--top" aria-hidden="true" />
          <div className="envelope-airmail-trim envelope-airmail-trim--bottom" aria-hidden="true" />

          <div className="envelope-folds" aria-hidden="true">
            <div className="envelope-left"></div>
            <div className="envelope-right"></div>
            <div className="envelope-bottom"></div>
          </div>

          <div className="envelope-flap">
            <div className="envelope-flap-label">
              <span className="ldr-track-stamp">AIRMAIL · 19 DECEMBER</span>
              <span className="envelope-flap-title">Five Birthday Postcards</span>
              <span className="envelope-flap-to">For {person.name}</span>
            </div>
          </div>

          <button
            type="button"
            className="ldr-envelope-seal"
            id="openEnvelope"
            aria-label={`Open ${sender.name}'s postcards for ${person.name}`}
            onClick={() => setOpenEnvelope(true)}
          >
            <span className="ldr-seal-medallion">
              <svg className="ldr-seal-svg" viewBox="0 0 64 64" aria-hidden="true">
                <defs>
                  <radialGradient id="ldrWaxGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#AD2A3C" />
                    <stop offset="55%" stopColor="#8B1E2D" />
                    <stop offset="100%" stopColor="#5D101C" />
                  </radialGradient>
                </defs>
                <circle cx="32" cy="32" r="30" fill="url(#ldrWaxGrad)" stroke="var(--color-gilded-champagne)" strokeWidth="1.8" />
                <circle cx="32" cy="32" r="23.5" fill="none" stroke="rgba(247, 231, 200, 0.55)" strokeWidth="1" strokeDasharray="3 2" />
              </svg>
              <span className="ldr-seal-monogram" aria-hidden="true">K</span>
            </span>
            <span className="ldr-seal-cue">Tap Seal to Open</span>
          </button>
        </div>

        {/* All 5 Annotated Vintage Postcards — Every Card Independently Draggable */}
        <div className="letters">
          {letters.map((letter) => {
            const isActive = letter.id === activeId
            const isBeingDragged = letter.id === draggingId

            return (
              <blockquote
                key={letter.id}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                style={{
                  '--card-x': `${letter.x}px`,
                  '--card-y': `${letter.y}px`,
                  '--card-rot': `${isBeingDragged ? 0 : letter.rot}deg`,
                  zIndex: letter.z,
                }}
                className={`letter${isActive ? ' is-active-note' : ' is-stacked-note'}${
                  isBeingDragged ? ' is-dragging' : ''
                }`}
                tabIndex={0}
                aria-label={`${letter.track} from ${letter.name}`}
                onPointerDown={(e) => handlePointerDown(e, letter)}
                onPointerMove={(e) => handlePointerMove(e, letter.id)}
                onPointerUp={(e) => handlePointerEnd(e, letter.id)}
                onPointerCancel={(e) => handlePointerEnd(e, letter.id)}
                onLostPointerCapture={(e) => handlePointerEnd(e, letter.id)}
                onFocus={() => {
                  if (!isActive) bringToFront(letter.id, false)
                }}
              >
                <div className="postcard-header">
                  <div className="postcard-meta">
                    <span className="ldr-track-stamp postcard-track">{letter.track}</span>
                    <span className="postcard-sub">COASTAL POST · FROM {letter.name.toUpperCase()}</span>
                  </div>

                  <div className="postcard-header__right">
                    <PostageStampSvg />
                    <button
                      type="button"
                      className="closeLetter"
                      title={`Put aside ${letter.track}`}
                      aria-label={`Put aside ${letter.track}`}
                      onClick={() => handleCloseLetter(letter.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>

                {letter.lyric && (
                  <div className="postcard-lyric-block">
                    <p className="ldr-epigraph postcard-lyric">“{letter.lyric}”</p>
                    {letter.song && (
                      <span className="ldr-track-stamp postcard-song">— {letter.song}</span>
                    )}
                  </div>
                )}

                <p className="postcard-body">{letter.text}</p>

                <footer className="postcard-footer">
                  <span className="ldr-track-stamp postcard-drag-hint">Grab anywhere &amp; drag</span>
                  <cite className="postcard-cite">— {letter.name}</cite>
                </footer>
              </blockquote>
            )
          })}

          {openEnvelope && letters.length === 0 && (
            <div className="postcard-empty-card">
              <span className="ldr-track-stamp">ALL 5 POSTCARDS READ</span>
              <p>Every postcard from {sender.name} has been opened.</p>
              <div className="postcard-empty-actions">
                <button type="button" className="love-ctrl-btn" onClick={resetNotes}>
                  Restack Postcards
                </button>
                <Link to="/scrapbook" className="love-ctrl-btn love-ctrl-btn--crimson">
                  Explore Scrapbook →
                </Link>
              </div>
            </div>
          )}
        </div>

        <TreasureHeart id="notes" className="ldr-notes-treasure" />

        {openEnvelope && letters.length > 0 && (
          <div className="love-controls" role="group" aria-label="Browse birthday postcards">
            <button type="button" className="love-ctrl-btn" onClick={showPrev}>
              ← Prev
            </button>

            <div className="love-ctrl-dots" role="tablist" aria-label="Select postcard">
              {letters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === activeId}
                  aria-label={`Bring ${item.track} to front`}
                  className={`love-ctrl-dot${item.id === activeId ? ' is-current' : ''}`}
                  onClick={() => bringToFront(item.id, true)}
                />
              ))}
            </div>

            <span className="love-ctrl-count">
              {activeIndex + 1}/{letters.length}
            </span>

            {hasScatteredCards && (
              <button
                type="button"
                className="love-ctrl-reset"
                onClick={tidyStack}
                aria-label="Tidy postcard stack back to center"
              >
                Tidy
              </button>
            )}

            <button type="button" className="love-ctrl-btn" onClick={showNext}>
              Next →
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default LoveLetter
