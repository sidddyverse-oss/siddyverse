import { useState } from 'react'
import { Link } from 'react-router'
import BookCanvas from '../components/BookCanvas'
import SmallLetter from '../components/SmallLetter'
import ScrapbookTab from '../components/ScrapbookTab'
import BirthdayCandleModal from '../components/BirthdayCandleModal'
import BirthdayCountdownTimer from '../components/BirthdayCountdownTimer'
import { useVinylPlayer } from '../utils/vinylPlayerContext'
import { TreasureHeart } from '../components/TreasureHunt'
import { home, person, sender } from '../data/siteData'

const Home = () => {
  const [letterOpen, setLetterOpen] = useState(true)
  const [candleOpen, setCandleOpen] = useState(false)
  const { isPlaying, togglePlay } = useVinylPlayer()

  return (
    <>
      <main id="wrapper" className="ldr-home-shell" aria-label="Birthday Gatefold Home">
        <div className="ldr-gatefold">
          <div className="ldr-gatefold__crease" aria-hidden="true" />

          {/* Left Sleeve: Editorial Typography, Quotes, Split-Flap Timer & Actions */}
          <section className="ldr-gatefold__copy">
            <div className="ldr-edition-row">
              <p className="ldr-track-stamp ldr-edition-stamp">{home.editionStamp}</p>
              <span className="ldr-edition-rpm" aria-hidden="true">33⅓ RPM · STEREO</span>
            </div>

            <h1 className="ldr-hero-title">
              Happy Birthday,
              <span className="ldr-hero-name">{person.name}</span>
            </h1>

            <blockquote className="ldr-hero-quote">
              <p className="ldr-epigraph">“{home.heroQuote.lyric}”</p>
              <cite className="ldr-track-stamp ldr-quote-cite">— {home.heroQuote.song}</cite>
            </blockquote>

            {/* Luxury Split-Flap Brass & Velvet Countdown Timer to 19 December */}
            <BirthdayCountdownTimer />

            {/* Primary, Candle, Postcards & Side-B Gatefold Actions */}
            <div className="ldr-home-actions">
              <button
                type="button"
                id="btn__letter"
                className="ldr-btn ldr-btn--primary"
                onClick={() => setLetterOpen(false)}
              >
                {home.letterButton}
              </button>

              <button
                type="button"
                className="ldr-btn ldr-btn--gold"
                onClick={() => setCandleOpen(true)}
              >
                {home.candleButton}
              </button>

              <Link
                to="/love-letter"
                id="FromSiddharth"
                className="ldr-btn ldr-btn--secondary"
              >
                {home.notesButton}
              </Link>

              <Link
                to="/scrapbook"
                className="ldr-btn ldr-btn--outline"
              >
                Side B · {home.scrapbookLabel} →
              </Link>
            </div>
          </section>

          {/* Right Sleeve: Clickable Grooved Vinyl Record & Washi-Taped Polaroid Portrait */}
          <section className="ldr-gatefold__visual" aria-label={`Portrait of ${person.name}`}>
            <div className="ldr-portrait-stage">
              <button
                type="button"
                className={`ldr-vinyl-disc ${isPlaying ? 'is-playing-audio' : ''}`}
                onClick={togglePlay}
                aria-pressed={isPlaying}
                aria-label={isPlaying ? 'Pause birthday vinyl music box' : 'Play birthday vinyl music box'}
                title={isPlaying ? 'Pause vinyl music box' : 'Tap vinyl record to play music'}
              >
                <span className="ldr-vinyl-grooves" aria-hidden="true" />
                <span className="ldr-vinyl-label" aria-hidden="true">
                  <span className="ldr-vinyl-label__top">{isPlaying ? '♪ ON' : 'PLAY'}</span>
                  <span className="ldr-vinyl-label__hole" />
                  <span className="ldr-vinyl-label__bot">19 DEC</span>
                </span>
              </button>

              <figure className="ldr-portrait-frame">
                <img
                  src="/stickers/tape-1.webp"
                  alt=""
                  aria-hidden="true"
                  className="ldr-portrait-tape"
                />
                <div className="ldr-portrait-img-wrap">
                  <img
                    src={person.photo}
                    alt={person.photoAlt}
                    className="ldr-portrait-img"
                  />
                </div>
                <figcaption className="ldr-portrait-caption">
                  <span className="ldr-portrait-greeting">{home.greeting}</span>
                  <span className="ldr-track-stamp">{person.birthday} · BY {sender.name.toUpperCase()}</span>
                </figcaption>
              </figure>

              <TreasureHeart id="home" className="ldr-home-treasure" />
            </div>
          </section>
        </div>

        <BookCanvas active={letterOpen} setActive={setLetterOpen} />
        <BirthdayCandleModal open={candleOpen} onClose={() => setCandleOpen(false)} />

        <section className="smallLetter" aria-label="Little envelope note">
          <SmallLetter />
        </section>
      </main>

      <ScrapbookTab />
    </>
  )
}

export default Home
