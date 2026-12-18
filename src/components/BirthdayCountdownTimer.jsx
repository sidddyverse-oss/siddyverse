import { useEffect, useRef, useState } from 'react'
import { person, themeQuotes } from '../data/siteData'
import { fireLanaCelebration } from '../utils/lanaConfetti'
import { tapHaptic } from '../utils/haptics'
import './BirthdayCountdownTimer.css'

const getBirthdayCountdown = (now = new Date()) => {
  const month = person.birthdayMonth - 1
  const day = person.birthdayDay
  const isBirthday = now.getMonth() === month && now.getDate() === day

  if (isBirthday) {
    return {
      isBirthday: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      finalDayProgress: 100,
    }
  }

  const nextBirthday = new Date(now.getFullYear(), month, day, 0, 0, 0, 0)
  if (nextBirthday <= now) {
    nextBirthday.setFullYear(nextBirthday.getFullYear() + 1)
  }

  const totalMs = Math.max(0, nextBirthday.getTime() - now.getTime())
  let remaining = totalMs
  const days = Math.floor(remaining / 86400000)
  remaining %= 86400000
  const hours = Math.floor(remaining / 3600000)
  remaining %= 3600000
  const minutes = Math.floor(remaining / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)

  // Progress through the final 24 hours when days === 0
  const dayMs = 86400000
  const finalDayProgress =
    days === 0 ? Math.min(100, Math.max(0, ((dayMs - totalMs) / dayMs) * 100)) : 0

  return {
    isBirthday: false,
    days,
    hours,
    minutes,
    seconds,
    finalDayProgress,
  }
}

const pad2 = (n) => String(n).padStart(2, '0')

const BirthdayCountdownTimer = () => {
  const [countdown, setCountdown] = useState(getBirthdayCountdown)
  const celebratedRef = useRef(false)

  useEffect(() => {
    const tick = () => {
      const next = getBirthdayCountdown()
      setCountdown(next)
      if (next.isBirthday && !celebratedRef.current) {
        celebratedRef.current = true
        fireLanaCelebration({ particleCount: 70, spread: 75, origin: { y: 0.65 } })
      }
    }

    const intervalId = window.setInterval(tick, 1000)
    return () => window.clearInterval(intervalId)
  }, [])

  const units = [
    {
      label: 'Days',
      value: pad2(countdown.days),
      fillPct: Math.min(100, ((365 - Math.min(365, countdown.days)) / 365) * 100),
    },
    {
      label: 'Hours',
      value: pad2(countdown.hours),
      fillPct: ((24 - countdown.hours) / 24) * 100,
    },
    {
      label: 'Mins',
      value: pad2(countdown.minutes),
      fillPct: ((60 - countdown.minutes) / 60) * 100,
    },
    {
      label: 'Secs',
      value: pad2(countdown.seconds),
      fillPct: ((60 - countdown.seconds) / 60) * 100,
    },
  ]

  const isFinalDay = !countdown.isBirthday && countdown.days === 0

  return (
    <section
      className="ldr-timer-card"
      aria-label={`Live birthday countdown to ${person.birthday}`}
      aria-live="off"
    >
      {/* Velvet Brass Header */}
      <div className="ldr-timer-head">
        <span className="ldr-timer-live">
          <span className="ldr-timer-dot" aria-hidden="true" />
          <span className="ldr-timer-kicker">
            {countdown.isBirthday
              ? `IT'S ${person.birthday.toUpperCase()}!`
              : isFinalDay
                ? `FINAL HOURS TO ${person.birthday.toUpperCase()}`
                : `COUNTDOWN TO ${person.birthday.toUpperCase()}`}
          </span>
        </span>
        <span className="ldr-timer-badge" aria-hidden="true">
          {countdown.isBirthday ? 'CELEBRATE' : 'MIDNIGHT'}
        </span>
      </div>

      {countdown.isBirthday ? (
        <div className="ldr-timer-celebrate">
          <p className="ldr-timer-celebrate__title">
            Happy Birthday, {person.name}!
          </p>
          <p className="ldr-timer-celebrate__sub">
            {person.birthday} has arrived — wishing you the brightest, happiest day ahead.
          </p>
          <button
            type="button"
            className="ldr-timer-burst-btn"
            onClick={() => {
              tapHaptic(18)
              fireLanaCelebration({ particleCount: 75, spread: 80, origin: { y: 0.65 } })
            }}
          >
            Pop Birthday Confetti
          </button>
        </div>
      ) : (
        <>
          {/* 4 Split-Flap Brass Dial Cards */}
          <div className="ldr-timer-grid">
            {units.map((unit) => (
              <div className="ldr-dial" key={unit.label}>
                <div className="ldr-dial__face">
                  <span className="ldr-dial__crease" aria-hidden="true" />
                  <span className="ldr-dial__num" key={unit.value}>
                    {unit.value}
                  </span>
                </div>
                <div className="ldr-dial__meter" aria-hidden="true">
                  <span
                    className="ldr-dial__meter-fill"
                    style={{ width: `${Math.max(6, unit.fillPct)}%` }}
                  />
                </div>
                <span className="ldr-dial__label">{unit.label}</span>
              </div>
            ))}
          </div>

          {/* Final 24-Hour Midnight Progress Bar when Days === 0 */}
          {isFinalDay && (
            <div className="ldr-timer-finalbar">
              <div className="ldr-timer-finalbar__meta">
                <span>Almost {person.birthday}</span>
                <span>{Math.round(countdown.finalDayProgress)}% to midnight</span>
              </div>
              <div className="ldr-timer-finalbar__track" aria-hidden="true">
                <span
                  className="ldr-timer-finalbar__fill"
                  style={{ width: `${countdown.finalDayProgress}%` }}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* Verbatim Lana Del Rey Countdown Lyric */}
      <p className="ldr-timer-quote">
        “{themeQuotes.countdown.lyric}”{' '}
        <span className="ldr-timer-quote__song">— {themeQuotes.countdown.song}</span>
      </p>
    </section>
  )
}

export default BirthdayCountdownTimer
