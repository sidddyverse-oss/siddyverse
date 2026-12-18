import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import BookCanvas from '../components/BookCanvas'
import SmallLetter from '../components/SmallLetter'
import ScrapbookTab from '../components/ScrapbookTab'
import BirthdayCandleModal from '../components/BirthdayCandleModal'
import { useVinylPlayer } from '../utils/vinylPlayerContext'
import { TreasureHeart } from '../components/TreasureHunt'
import { home, person, sender, themeQuotes } from '../data/siteData'

const getBirthdayCountdown = (now = new Date()) => {
  const month = person.birthdayMonth - 1
  const day = person.birthdayDay
  const isBirthday = now.getMonth() === month && now.getDate() === day

  if (isBirthday) return { isBirthday: true }

  const nextBirthday = new Date(now.getFullYear(), month, day)
  if (nextBirthday < now) nextBirthday.setFullYear(nextBirthday.getFullYear() + 1)

  let remaining = Math.max(0, nextBirthday.getTime() - now.getTime())
  const days = Math.floor(remaining / 86400000)
  remaining %= 86400000
  const hours = Math.floor(remaining / 3600000)
  remaining %= 3600000
  const minutes = Math.floor(remaining / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)

  return { isBirthday: false, days, hours, minutes, seconds }
}

const pad2 = (n) => String(n).padStart(2, '0')

const Home = () => {
  const [letterOpen, setLetterOpen] = useState(true)
  const [candleOpen, setCandleOpen] = useState(false)
  const [countdown, setCountdown] = useState(getBirthdayCountdown)
  const { isPlaying, togglePlay } = useVinylPlayer()

  useEffect(() => {
    const updateCountdown = () => setCountdown(getBirthdayCountdown())
    updateCountdown()
    const intervalId = window.setInterval(updateCountdown, 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  return (
    <>
      <main id="wrapper" className="ldr-home-shell" aria-label="Birthday Gatefold Home">
        <div className="ldr-gatefold">
          <div className="ldr-gatefold__crease" aria-hidden="true" />

          {/* Left Sleeve: Editorial Typography, Quotes, Countdown & Actions */}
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

            {/* Live Birthday Countdown / Birthday Day Banner */}
            <div className="ldr-countdown-box" aria-live="polite">
              {countdown.isBirthday ? (
                <div className="ldr-birthday-banner">
                  <span className="ldr-track-stamp ldr-birthday-tag">TODAY · {person.birthday.toUpperCase()}</span>
                  <p className="ldr-countdown-today">
                    Happy Birthday, {person.name} — today is all yours!
                  </p>
                </div>
              ) : (
                <div className="ldr-countdown-grid">
                  {[
                    { value: pad2(countdown.days), label: 'Days' },
                    { value: pad2(countdown.hours), label: 'Hours' },
                    { value: pad2(countdown.minutes), label: 'Mins' },
                    { value: pad2(countdown.seconds), label: 'Secs' },
                  ].map((unit) => (
                    <div className="ldr-countdown-tile" key={unit.label}>
                      <span className="ldr-countdown-num">{unit.value}</span>
                      <span className="ldr-countdown-lbl">{unit.label}</span>
                    </div>
                  ))}
                </div>
              )}

              <p className="ldr-countdown-quote">
                “{themeQuotes.countdown.lyric}”{' '}
                <span className="ldr-track-stamp">— {themeQuotes.countdown.song}</span>
              </p>
            </div>

            {/* Primary, Secondary & Side-B Gatefold Actions */}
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
                  <span className="ldr-vinyl-label__bot">18 DEC</span>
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
