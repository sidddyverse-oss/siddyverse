import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { bigLetter, person } from '../data/siteData'

const BookCanvas = ({ active, setActive }) => {
  const containerRef = useRef(null)
  const [bookOpen, setBookOpen] = useState(false)

  const close = useCallback(() => {
    setBookOpen(false)
    setActive(true)
  }, [setActive])

  useEffect(() => {
    if (active) return undefined

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        close()
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [active, close])

  return createPortal(
    <div
      className={`boxMail ${active ? 'is-closed' : 'is-open'}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Birthday letter for ${person.name}`}
      aria-hidden={active}
      inert={active ? '' : undefined}
    >
      <button
        type="button"
        onClick={close}
        className="crossAll"
        aria-label="Close letter"
      >
        ×
      </button>

      <div
        ref={containerRef}
        className={`boxMail-container ${bookOpen ? 'book-open' : 'book-closed'}`}
      >
        {/* Center Spine Crease + Silk Bookmark Ribbon when Opened */}
        <div className="book-center-spine" aria-hidden="true">
          <span className="book-silk-ribbon" />
        </div>

        {/* Front Linen Cover (Flips Open to Reveal Spread Photo) */}
        <div
          className="card1"
          role="button"
          tabIndex={0}
          aria-label={bookOpen ? 'Close the poetry edition cover' : 'Open the poetry edition cover'}
          onClick={() => setBookOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              setBookOpen((open) => !open)
            }
          }}
        >
          {/* Front face of linen cover */}
          <div className="card1-front">
            <span className="book-binding-strip" aria-hidden="true" />
            <div className="card1-front__inner">
              <span className="ldr-track-stamp book-eyebrow">LINEN COLLECTOR EDITION · 18 DEC</span>
              <h4 className="book-cover-to">{bigLetter.coverTo}</h4>
              <h3 className="book-cover-title">{bigLetter.coverTitle}</h3>

              <div className="book-cover-medallion">
                <img src={person.photo} alt={person.photoAlt} />
              </div>

              <p className="book-cover-sub">{bigLetter.coverSubtitle}</p>
              <span className="book-tap-cue">Open Poetry Edition →</span>
            </div>
          </div>

          {/* Inside-left spread shown once flipped open on desktop */}
          <div className="card1-inside" aria-hidden={!bookOpen}>
            <span className="ldr-track-stamp book-inside-stamp">SIDE A · BEST FRIEND ARCHIVE</span>
            <figure className="book-spread-figure">
              <img
                src={bigLetter.spreadPhoto}
                alt={bigLetter.spreadPhotoAlt}
                className="book-spread-photo"
              />
              <figcaption className="book-spread-caption">
                <p className="ldr-epigraph">“{bigLetter.spreadQuote.lyric}”</p>
                <span className="ldr-track-stamp">— {bigLetter.spreadQuote.song}</span>
              </figcaption>
            </figure>
            <span className="book-flip-back-hint">← Tap page to close cover</span>
          </div>
        </div>

        {/* Right Page (or Single Mobile Reader): Full Birthday Letter */}
        <div className="card2">
          <div className="card2-content">
            <div className="card2-top-row">
              <span className="ldr-track-stamp book-page-tag">A LETTER FROM SIDDHARTH</span>
              <button
                type="button"
                className="book-mobile-cover-btn"
                onClick={() => setBookOpen(false)}
              >
                ← Cover
              </button>
            </div>

            <h3 className="card2-recipient">{bigLetter.heading}</h3>

            <div className="card2-message-text">
              {/* Mobile-only inline illustrated spread so <=680px phones also enjoy besties-meadow.jpg */}
              <figure className="book-mobile-spread">
                <img
                  src={bigLetter.spreadPhoto}
                  alt={bigLetter.spreadPhotoAlt}
                  className="book-mobile-spread__img"
                />
                <figcaption className="book-mobile-spread__cap">
                  <p className="ldr-epigraph">“{bigLetter.spreadQuote.lyric}”</p>
                  <span className="ldr-track-stamp">— {bigLetter.spreadQuote.song}</span>
                </figcaption>
              </figure>

              {bigLetter.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <blockquote className="book-closing-quote">
              <p className="ldr-epigraph">“{bigLetter.closingQuote.lyric}”</p>
              <cite className="ldr-track-stamp">— {bigLetter.closingQuote.song}</cite>
            </blockquote>

            <p className="signature">{bigLetter.signature}</p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default BookCanvas
