import { useCallback, useEffect, useRef, useState } from 'react'
import { littleLetter, person } from '../data/siteData'
import '../SmallLetter.css'

const CLOSE_ANIMATION_MS = 320

const SmallLetter = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const closeTimer = useRef(0)
  const letterRef = useRef(null)

  const openLetter = () => {
    window.clearTimeout(closeTimer.current)
    setIsClosing(false)
    setIsOpen(true)
  }

  const closeLetter = useCallback(() => {
    if (!isOpen) return
    window.clearTimeout(closeTimer.current)
    setIsOpen(false)
    setIsClosing(true)
    closeTimer.current = window.setTimeout(() => setIsClosing(false), CLOSE_ANIMATION_MS)
  }, [isOpen])

  const toggleLetter = () => {
    if (isOpen) closeLetter()
    else openLetter()
  }

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeLetter()
    }

    const handleOutsidePress = (event) => {
      if (letterRef.current && !letterRef.current.contains(event.target)) {
        closeLetter()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handleOutsidePress)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handleOutsidePress)
    }
  }, [isOpen, closeLetter])

  const stateClass = isOpen
    ? 'small-note-letter--open'
    : isClosing
      ? 'small-note-letter--close'
      : ''

  return (
    <div ref={letterRef} className={`small-note-letter ${stateClass}`.trim()}>
      <button
        type="button"
        className="small-note-envelope"
        onClick={toggleLetter}
        aria-expanded={isOpen}
        aria-controls="small-note-paper"
        aria-label={isOpen ? `Close the little letter for ${person.name}` : `Open the little letter for ${person.name}`}
      >
        <span className="small-note-flap" aria-hidden="true"></span>

        <span className="small-note-envelope-body" aria-hidden="true">
          <span className="small-note-address">
            <span className="small-note-address-to">TO</span>
            <strong>{person.name}</strong>
          </span>
        </span>

        <span className="small-note-wax" aria-hidden="true">
          {person.name.charAt(0)}
        </span>
      </button>

      <article
        className="small-note-paper"
        id="small-note-paper"
        aria-hidden={!isOpen}
      >
        {isOpen && (
          <button
            type="button"
            className="small-note-paper-close"
            onClick={closeLetter}
            aria-label={`Close the little letter for ${person.name}`}
          >
            ×
          </button>
        )}

        <div className="small-note-paper-content">
          {littleLetter.epigraph && (
            <blockquote className="small-epigraph">
              <p className="ldr-epigraph">“{littleLetter.epigraph.lyric}”</p>
              <cite className="ldr-track-stamp">— {littleLetter.epigraph.song}</cite>
            </blockquote>
          )}

          <p className="small-note-greeting">{littleLetter.greeting}</p>

          {littleLetter.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          <p className="small-note-closing">{littleLetter.closing}</p>
          <p className="small-note-signature">{littleLetter.signature}</p>
        </div>
      </article>
    </div>
  )
}

export default SmallLetter
