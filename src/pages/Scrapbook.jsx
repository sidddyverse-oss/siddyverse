import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  goldenTicket,
  keepsakeNotes,
  memories,
  person,
  reasons,
  scrapbook,
  sender,
  wishes,
} from '../data/siteData'
import { TreasureHeart } from '../components/TreasureHunt'
import PolaroidLightbox from '../components/PolaroidLightbox'
import GoldenTicketScratch from '../components/GoldenTicketScratch'
import { tapHaptic } from '../utils/haptics'
import '../Scrapbook.css'

const TAPE = [
  '/stickers/tape-1.webp',
  '/stickers/tape-2.webp',
  '/stickers/tape-3.webp',
  '/stickers/tape-4.webp',
  '/stickers/tape-5.webp',
  '/stickers/tape-6.webp',
]

const MEMORY_ROTATIONS = [-2.0, 1.6, -1.3, 1.8, -1.6, 1.4]

const createWishOrder = () => {
  const order = wishes.map((_, index) => index)
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[order[index], order[swapIndex]] = [order[swapIndex], order[index]]
  }
  return order
}

const NAV_ITEMS = [
  { id: 'memories', label: '01 · Memories' },
  { id: 'reasons', label: '02 · Liner Notes' },
  { id: 'wish-jar', label: '03 · Wish Jar' },
  { id: 'golden-pass', label: '04 · Gold Pass' },
  { id: 'sticker-wall', label: '05 · Keepsakes' },
]

const SECTIONS = {
  memories: {
    kicker: 'SIDE B · 01 — THE POLAROID ARCHIVE',
    title: 'Memories worth keeping',
    subtitle: 'Tap any Polaroid to view close-up or download it as a keepsake PNG.',
  },
  reasons: {
    kicker: 'SIDE B · 02 — LINER NOTES',
    title: 'Reasons you are impossible to forget',
    subtitle: 'Tap any card to turn it over for the crimson velvet note.',
  },
  wishJar: {
    kicker: 'SIDE B · 03 — APOTHECARY WISH JAR',
    title: 'The birthday wish jar',
    subtitle: 'Tap the glass jar or press the button to draw a folded parchment wish.',
    button: 'Shake the jar',
    buttonAgain: 'Draw another wish',
    ariaLabel: 'Draw a birthday wish from the apothecary jar',
  },
  stickers: {
    kicker: 'SIDE B · 05 — COLLECTOR KEEPSAKES',
    title: 'Pressings & botanicals saved for you',
    subtitle: 'Tap any keepsake below to read its hidden liner note.',
  },
}

const VinylStickerSvg = () => (
  <svg viewBox="0 0 100 100" className="keepsake-svg" aria-hidden="true">
    <circle cx="50" cy="50" r="45" fill="#2B1E1A" stroke="#946B2D" strokeWidth="2" />
    <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(217,184,122,0.28)" strokeWidth="1" />
    <circle cx="50" cy="50" r="26" fill="none" stroke="rgba(217,184,122,0.22)" strokeWidth="1" />
    <circle cx="50" cy="50" r="17" fill="#8B1E2D" stroke="#D9B87A" strokeWidth="1.5" />
    <text x="50" y="52" textAnchor="middle" fill="#F7E7C8" fontSize="7.5" fontFamily="Antonio, sans-serif" letterSpacing="1">
      19 DEC
    </text>
  </svg>
)

const CherryBlossomSvg = () => (
  <svg viewBox="0 0 100 100" className="keepsake-svg" aria-hidden="true">
    <path d="M16 82 C36 62, 56 44, 84 20" fill="none" stroke="#5C463E" strokeWidth="3" strokeLinecap="round" />
    {[
      [38, 60],
      [56, 44],
      [72, 30],
    ].map(([cx, cy], idx) => (
      <g key={idx} transform={`translate(${cx} ${cy})`}>
        <circle cx="0" cy="-7" r="6" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" />
        <circle cx="7" cy="-2" r="6" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" />
        <circle cx="4" cy="6" r="6" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" />
        <circle cx="-4" cy="6" r="6" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" />
        <circle cx="-7" cy="-2" r="6" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" />
        <circle cx="0" cy="0" r="3" fill="#B88A44" />
      </g>
    ))}
  </svg>
)

const CassetteSvg = () => (
  <svg viewBox="0 0 120 84" className="keepsake-svg" aria-hidden="true">
    <rect x="6" y="8" width="108" height="68" rx="7" fill="#2C4A5E" stroke="#946B2D" strokeWidth="2" />
    <rect x="16" y="16" width="88" height="32" rx="3" fill="#FBF6EE" />
    <text x="60" y="28" textAnchor="middle" fill="#8B1E2D" fontSize="8.5" fontFamily="Antonio, sans-serif" letterSpacing="1.2">
      KHUSHI&apos;S MIX
    </text>
    <circle cx="38" cy="39" r="6" fill="#2B1E1A" stroke="#B88A44" strokeWidth="1.5" />
    <circle cx="82" cy="39" r="6" fill="#2B1E1A" stroke="#B88A44" strokeWidth="1.5" />
    <line x1="46" y1="39" x2="74" y2="39" stroke="#5C463E" strokeWidth="2" />
    <polygon points="28,76 34,60 86,60 92,76" fill="#1F3645" />
  </svg>
)

const CoastalStampSvg = () => (
  <svg viewBox="0 0 100 100" className="keepsake-svg" aria-hidden="true">
    <rect x="10" y="10" width="80" height="80" rx="4" fill="#E6EEF2" stroke="#2C4A5E" strokeWidth="2" strokeDasharray="4 3" />
    <path d="M18 56 Q34 42 50 56 T82 56" fill="none" stroke="#2C4A5E" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M18 68 Q34 54 50 68 T82 68" fill="none" stroke="#3D627A" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="68" cy="32" r="9" fill="#D9B87A" />
    <text x="50" y="84" textAnchor="middle" fill="#2C4A5E" fontSize="7.5" fontFamily="Antonio, sans-serif" letterSpacing="1.3">
      COASTAL POST
    </text>
  </svg>
)

const KEEPSAKE_WALL = [
  { type: 'svg', render: () => <VinylStickerSvg />, caption: '19 DEC Vinyl Pressing' },
  { type: 'img', src: '/stickers/sticker-1.webp', caption: 'Crimson Rose' },
  { type: 'svg', render: () => <CherryBlossomSvg />, caption: 'Cherry Blossom Sprig' },
  { type: 'img', src: '/stickers/sticker-3.webp', caption: 'Pressed Botanicals' },
  { type: 'svg', render: () => <CassetteSvg />, caption: "Khushi's Mixtape" },
  { type: 'img', src: '/stickers/sticker-5.webp', caption: 'Coastal Butterfly' },
  { type: 'svg', render: () => <CoastalStampSvg />, caption: 'Coastal Wave Stamp' },
  { type: 'img', src: '/stickers/sticker-6.webp', caption: 'Wild Lavender' },
]

const SectionHeading = ({ id, kicker, title, subtitle }) => (
  <header className="scrapbook-heading" data-reveal>
    <p className="ldr-track-stamp scrapbook-kicker">{kicker}</p>
    <h2 id={id}>{title}</h2>
    <p className="scrapbook-subtitle">{subtitle}</p>
  </header>
)

const ApothecaryWishJar = () => (
  <svg className="wish-jar__svg" viewBox="0 0 220 300" aria-hidden="true">
    <defs>
      <linearGradient id="ldrJarGlass" x1="0" x2="1">
        <stop offset="0" stopColor="#FFFDF9" stopOpacity="0.92" />
        <stop offset="0.5" stopColor="#E6EEF2" stopOpacity="0.48" />
        <stop offset="1" stopColor="#D9B87A" stopOpacity="0.48" />
      </linearGradient>
      <linearGradient id="ldrCork" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#B88A44" />
        <stop offset="1" stopColor="#7A571F" />
      </linearGradient>
    </defs>

    <ellipse cx="110" cy="282" rx="64" ry="8" fill="rgba(43,30,26,0.14)" />
    <rect x="74" y="26" width="72" height="24" rx="5" fill="url(#ldrCork)" />
    <rect x="66" y="48" width="88" height="10" rx="4" fill="#946B2D" />
    <path
      d="M58 64h104c8 0 14 6 14 14v166c0 16-12 28-28 28H72c-16 0-28-12-28-28V78c0-8 6-14 14-14z"
      fill="url(#ldrJarGlass)"
      stroke="#946B2D"
      strokeWidth="2"
    />

    <g>
      <rect x="64" y="214" width="44" height="20" rx="3" fill="#FBF6EE" stroke="#946B2D" strokeWidth="1" transform="rotate(-12 86 224)" />
      <rect x="108" y="220" width="46" height="20" rx="3" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" transform="rotate(9 131 230)" />
      <rect x="78" y="182" width="48" height="20" rx="3" fill="#F4EBDC" stroke="#946B2D" strokeWidth="1" transform="rotate(6 102 192)" />
      <rect x="112" y="160" width="42" height="18" rx="3" fill="#F6E7E4" stroke="#8E3342" strokeWidth="1" transform="rotate(-16 133 169)" />
      <rect x="66" y="148" width="44" height="18" rx="3" fill="#FFFDF9" stroke="#946B2D" strokeWidth="1" transform="rotate(14 88 157)" />
      <rect x="90" y="118" width="44" height="18" rx="3" fill="#F7E7C8" stroke="#946B2D" strokeWidth="1" transform="rotate(-8 112 127)" />
    </g>

    <rect x="72" y="130" width="76" height="46" rx="3" fill="#FFFDF9" stroke="#946B2D" strokeWidth="1.2" opacity="0.95" />
    <text x="110" y="150" textAnchor="middle" fill="#8B1E2D" fontSize="9.5" fontFamily="Antonio, sans-serif" letterSpacing="1.5">
      WISHES
    </text>
    <text x="110" y="165" textAnchor="middle" fill="#5C463E" fontSize="8" fontFamily="Cormorant Garamond, serif" fontStyle="italic">
      for Khushi
    </text>

    <path d="M62 84v150" stroke="rgba(255,253,249,0.78)" strokeWidth="4" strokeLinecap="round" />
  </svg>
)

const computeSnapSlide = (container) => {
  if (!container || !container.children.length) return 0
  const center = container.scrollLeft + container.clientWidth / 2
  let bestIdx = 0
  let bestDist = Infinity
  Array.from(container.children).forEach((child, idx) => {
    const childCenter = child.offsetLeft + child.offsetWidth / 2
    const dist = Math.abs(childCenter - center)
    if (dist < bestDist) {
      bestDist = dist
      bestIdx = idx
    }
  })
  return bestIdx
}

const scrollToSnapChild = (container, index) => {
  if (!container || !container.children[index]) return
  const child = container.children[index]
  const left = child.offsetLeft - (container.clientWidth - child.offsetWidth) / 2
  container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
}

const Scrapbook = () => {
  const [flippedCards, setFlippedCards] = useState(() => new Set())
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [selectedKeepsake, setSelectedKeepsake] = useState('19 DEC Vinyl Pressing')
  const [activeSection, setActiveSection] = useState('memories')
  const [mobileMemoryLayout, setMobileMemoryLayout] = useState('filmstrip')
  const [activeMemorySlide, setActiveMemorySlide] = useState(0)
  const [activeReasonSlide, setActiveReasonSlide] = useState(0)

  const [wishOrder, setWishOrder] = useState(createWishOrder)
  const [wishPointer, setWishPointer] = useState(-1)
  const [wishKey, setWishKey] = useState(0)
  const [jarShaking, setJarShaking] = useState(false)

  const shakeTimer = useRef(0)
  const memoryTrackRef = useRef(null)
  const reasonTrackRef = useRef(null)

  // Scroll-reveal observer (persisted via data-revealed="true")
  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll('.scrapbook [data-reveal]'))

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.setAttribute('data-revealed', 'true')
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: '0px 180px -10px 180px' }
    )

    revealNodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  // Active section tracker for sticky mobile chip bar
  useEffect(() => {
    const sectionEls = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)?.closest('.scrapbook-section')
    ).filter(Boolean)

    if (!sectionEls.length) return undefined

    const secObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) {
          const anchor = visible[0].target.querySelector('.scrapbook-anchor')
          if (anchor?.id) setActiveSection(anchor.id)
        }
      },
      { threshold: [0.18, 0.45], rootMargin: '-110px 0px -45% 0px' }
    )

    sectionEls.forEach((el) => secObserver.observe(el))
    return () => secObserver.disconnect()
  }, [])

  useEffect(() => () => window.clearTimeout(shakeTimer.current), [])

  const toggleReason = (index) => {
    tapHaptic(10)
    setFlippedCards((previous) => {
      const next = new Set(previous)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  const drawWish = () => {
    if (wishes.length === 0) return
    tapHaptic(14)

    const nextPointer = wishPointer + 1
    if (nextPointer >= wishOrder.length) {
      setWishOrder(createWishOrder())
      setWishPointer(0)
    } else {
      setWishPointer(nextPointer)
    }

    setWishKey((key) => key + 1)
    setJarShaking(true)
    window.clearTimeout(shakeTimer.current)
    shakeTimer.current = window.setTimeout(() => setJarShaking(false), 650)
  }

  const activeWish = wishPointer >= 0 ? wishes[wishOrder[wishPointer]] : null
  const wishButtonLabel = wishPointer === -1 ? SECTIONS.wishJar.button : SECTIONS.wishJar.buttonAgain

  return (
    <main className="scrapbook">
      {/* Desktop/Tablet Top Bar (replaced on <=640px phones by unified MobileAppChrome) */}
      <div className="scrapbook-bar">
        <div className="scrapbook-bar__links">
          <Link className="scrapbook-back" to="/">
            <span aria-hidden="true">←</span> Side A · Home
          </Link>
          <Link className="scrapbook-back scrapbook-back--ghost" to="/love-letter">
            Postcards
          </Link>
        </div>
        <span className="ldr-track-stamp scrapbook-bar__note">
          FOR {person.name.toUpperCase()} · BY {sender.name.toUpperCase()}
        </span>
      </div>

      <header className="scrapbook-hero">
        <div className="scrapbook-hero__copy">
          <p className="ldr-track-stamp">SIDE B · VINTAGE FRIENDSHIP ARCHIVE</p>
          <h1 className="scrapbook-title">
            <span>Our</span>
            <em>Scrapbook</em>
          </h1>
          <p className="scrapbook-intro">{scrapbook.intro}</p>

          {/* Desktop inline jump links */}
          <nav className="scrapbook-nav scrapbook-nav--desktop" aria-label="Scrapbook sections">
            {NAV_ITEMS.map((item) => (
              <a key={item.id} className="scrapbook-nav__link" href={`#${item.id}`}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="scrapbook-hero__collage">
          <div className="hero-collage-stage">
            <div className="hero-vinyl-peek" aria-hidden="true" />
            <figure className="hero-polaroid">
              <img className="hero-tape" src={TAPE[0]} alt="" aria-hidden="true" />
              <div className="hero-polaroid__img-wrap">
                <img src={person.photo} alt={person.photoAlt} className="hero-polaroid__img" />
              </div>
              <figcaption className="hero-polaroid__cap">
                <span className="hero-scribble">bestie collector edition</span>
                <span className="ldr-track-stamp hero-polaroid__date">{person.birthday}</span>
              </figcaption>
            </figure>
            <TreasureHeart id="scrapbook" className="ldr-scrapbook-treasure" />
          </div>
        </div>
      </header>

      {/* Phone-Only Sticky Frosted Horizontal Chip Bar Tracking Scroll Position */}
      <nav className="scrapbook-sticky-chips" aria-label="Jump to scrapbook section">
        <div className="scrapbook-sticky-chips__track">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`scrapbook-chip ${active ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveSection(item.id)
                  tapHaptic(8)
                }}
              >
                {item.label}
              </a>
            )
          })}
        </div>
      </nav>

      {/* Section 01: Polaroid Memories (Touch-Snap Filmstrip on Phones + View Toggle) */}
      <section className="scrapbook-section" aria-labelledby="memories-title">
        <span id="memories" className="scrapbook-anchor" aria-hidden="true"></span>
        <SectionHeading id="memories-title" {...SECTIONS.memories} />

        {/* Phone-Only Filmstrip vs Vertical Stack Switcher */}
        <div className="mobile-view-toolbar">
          <span className="ldr-track-stamp mobile-view-toolbar__status">
            {mobileMemoryLayout === 'filmstrip'
              ? `FRAME ${activeMemorySlide + 1} OF ${memories.length} · SWIPE →`
              : `ALL ${memories.length} FRAMES`}
          </span>
          <div className="mobile-view-toggle" role="group" aria-label="Polaroid layout view">
            <button
              type="button"
              className={`mobile-view-toggle__btn ${mobileMemoryLayout === 'filmstrip' ? 'is-active' : ''}`}
              onClick={() => {
                setMobileMemoryLayout('filmstrip')
                tapHaptic(8)
              }}
            >
              Swipe
            </button>
            <button
              type="button"
              className={`mobile-view-toggle__btn ${mobileMemoryLayout === 'stack' ? 'is-active' : ''}`}
              onClick={() => {
                setMobileMemoryLayout('stack')
                tapHaptic(8)
              }}
            >
              Stack
            </button>
          </div>
        </div>

        <div
          ref={memoryTrackRef}
          onScroll={(e) => setActiveMemorySlide(computeSnapSlide(e.currentTarget))}
          className={`memory-grid ${
            mobileMemoryLayout === 'filmstrip' ? 'memory-grid--mobile-snap' : 'memory-grid--mobile-stack'
          }`}
        >
          {memories.map((memory, index) => (
            <div
              className="memory-cell"
              key={`${memory.title}-${index}`}
              data-reveal
              style={{ '--delay': `${index * 55}ms` }}
            >
              <figure
                className="memory-card"
                style={{ '--rotate': `${MEMORY_ROTATIONS[index % MEMORY_ROTATIONS.length]}deg` }}
              >
                <img className="memory-tape" src={TAPE[index % TAPE.length]} alt="" aria-hidden="true" />
                <button
                  type="button"
                  className="memory-photo memory-photo--btn"
                  onClick={() => {
                    tapHaptic(10)
                    setLightboxIndex(index)
                  }}
                  aria-label={`Open ${memory.title} Polaroid close-up and download option`}
                >
                  <img
                    src={memory.image}
                    alt={memory.imageAlt}
                    style={{
                      objectFit: memory.imageFit || 'cover',
                      objectPosition: memory.imagePosition || 'center center',
                    }}
                    loading="lazy"
                  />
                  <span className="memory-zoom-pill" aria-hidden="true">
                    View &amp; Save ↗
                  </span>
                </button>
                <figcaption>
                  <span className="ldr-track-stamp memory-date">{memory.date}</span>
                  <h3>{memory.title}</h3>
                  {memory.lyric && (
                    <p className="ldr-epigraph memory-lyric">
                      “{memory.lyric}” <span className="memory-song">— {memory.song}</span>
                    </p>
                  )}
                  <p className="memory-caption">{memory.caption}</p>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>

        {mobileMemoryLayout === 'filmstrip' && (
          <div className="mobile-snap-dots" aria-label="Select Polaroid frame">
            {memories.map((m, idx) => (
              <button
                key={m.title}
                type="button"
                aria-label={`Scroll to ${m.title}`}
                className={`mobile-snap-dot ${idx === activeMemorySlide ? 'is-active' : ''}`}
                onClick={() => {
                  tapHaptic(8)
                  scrollToSnapChild(memoryTrackRef.current, idx)
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 02: High-Contrast Crimson Velvet Reason Flip Cards (Touch-Snap Deck on Phones) */}
      <section className="scrapbook-section" aria-labelledby="reasons-title">
        <span id="reasons" className="scrapbook-anchor" aria-hidden="true"></span>
        <SectionHeading id="reasons-title" {...SECTIONS.reasons} />

        <div className="mobile-deck-cue">
          <span className="ldr-track-stamp">
            NOTE {activeReasonSlide + 1} OF {reasons.length} · SWIPE &amp; TAP TO FLIP
          </span>
        </div>

        <div
          ref={reasonTrackRef}
          onScroll={(e) => setActiveReasonSlide(computeSnapSlide(e.currentTarget))}
          className="reason-grid reason-grid--mobile-snap"
        >
          {reasons.map((reason, index) => {
            const isFlipped = flippedCards.has(index)

            return (
              <div
                className={`reason-card${isFlipped ? ' is-flipped' : ''}`}
                key={reason.front}
                data-reveal
                style={{ '--delay': `${index * 50}ms` }}
              >
                <button
                  type="button"
                  className="reason-card__button"
                  onClick={() => toggleReason(index)}
                  aria-pressed={isFlipped}
                  aria-label={`${reason.front}. ${isFlipped ? reason.back : 'Flip card to read note'}`}
                >
                  <span className="reason-card__inner">
                    <span className="reason-card__face reason-card__front">
                      <span className="reason-card__seal-dot" aria-hidden="true" />
                      <span className="ldr-track-stamp reason-card__num">LINER NOTE</span>
                      <span className="reason-card__title">{reason.front}</span>
                      <span className="reason-card__hint">Tap to turn over →</span>
                    </span>
                    <span className="reason-card__face reason-card__back">
                      <span className="reason-card__lyric">“{reason.lyric}”</span>
                      <span className="reason-card__song">— {reason.song}</span>
                      <span className="reason-card__text">{reason.back}</span>
                      <span className="reason-card__hint reason-card__hint--back">Tap to close</span>
                    </span>
                  </span>
                </button>
              </div>
            )
          })}
        </div>

        <div className="mobile-snap-dots" aria-label="Select Liner Note card">
          {reasons.map((r, idx) => (
            <button
              key={r.front}
              type="button"
              aria-label={`Scroll to ${r.front}`}
              className={`mobile-snap-dot ${idx === activeReasonSlide ? 'is-active' : ''}`}
              onClick={() => {
                tapHaptic(8)
                scrollToSnapChild(reasonTrackRef.current, idx)
              }}
            />
          ))}
        </div>
      </section>

      {/* Section 03: Vintage Apothecary Wish Jar */}
      <section className="scrapbook-section scrapbook-section--wish" aria-labelledby="wish-jar-title">
        <span id="wish-jar" className="scrapbook-anchor" aria-hidden="true"></span>
        <SectionHeading id="wish-jar-title" {...SECTIONS.wishJar} />

        <div className="wish-layout">
          <div className="wish-jar-wrap" data-reveal>
            <button
              type="button"
              className={`wish-jar-btn${jarShaking ? ' is-shaking' : ''}`}
              onClick={drawWish}
              aria-label={SECTIONS.wishJar.ariaLabel}
              title="Tap jar to draw a wish"
            >
              <ApothecaryWishJar />
            </button>
          </div>

          <div className="wish-panel" data-reveal style={{ '--delay': '100ms' }}>
            {activeWish ? (
              <div className="wish-slip wish-slip--drawn" key={wishKey}>
                <span className="ldr-track-stamp wish-slip__badge">
                  FOLDED WISH {wishPointer + 1} OF {wishes.length}
                </span>
                <p className="ldr-epigraph wish-slip__lyric">“{activeWish.lyric}”</p>
                <span className="ldr-track-stamp wish-slip__song">— {activeWish.song}</span>
                <p className="wish-slip__text">{activeWish.text}</p>
              </div>
            ) : (
              <p className="wish-slip wish-slip--empty">
                Eight folded parchment wishes wait inside the apothecary jar. Tap the jar or press below to unfold one.
              </p>
            )}

            <button
              type="button"
              className="wish-button"
              onClick={drawWish}
              aria-label={SECTIONS.wishJar.ariaLabel}
            >
              {wishButtonLabel}
            </button>

            <span className="ldr-track-stamp wish-count">
              {wishes.length} FOLDED WISHES · BY {sender.name.toUpperCase()}
            </span>
          </div>
        </div>
      </section>

      {/* Section 04: Gold-Foil Scratch-Off Collector Pass */}
      <section className="scrapbook-section" aria-labelledby="golden-pass-title">
        <span id="golden-pass" className="scrapbook-anchor" aria-hidden="true"></span>
        <SectionHeading
          id="golden-pass-title"
          kicker={goldenTicket.kicker}
          title={goldenTicket.title}
          subtitle={goldenTicket.subtitle}
        />
        <div data-reveal>
          <GoldenTicketScratch />
        </div>
      </section>

      {/* Section 05: Interactive Keepsake & Botanical Pinboard */}
      <section className="scrapbook-section" aria-labelledby="sticker-wall-title">
        <span id="sticker-wall" className="scrapbook-anchor" aria-hidden="true"></span>
        <SectionHeading id="sticker-wall-title" {...SECTIONS.stickers} />

        {selectedKeepsake && keepsakeNotes[selectedKeepsake] && (
          <div className="keepsake-note-banner" role="status" aria-live="polite" data-reveal>
            <span className="ldr-track-stamp keepsake-note-banner__tag">
              LINER NOTE · {selectedKeepsake.toUpperCase()}
            </span>
            <p className="keepsake-note-banner__text">{keepsakeNotes[selectedKeepsake]}</p>
          </div>
        )}

        <div className="sticker-wall" data-reveal>
          {KEEPSAKE_WALL.map((item, idx) => {
            const isSelected = selectedKeepsake === item.caption
            return (
              <button
                type="button"
                className={`sticker-tile sticker-tile--btn ${isSelected ? 'is-selected' : ''}`}
                key={item.caption}
                onClick={() => {
                  tapHaptic(8)
                  setSelectedKeepsake(item.caption)
                }}
                aria-pressed={isSelected}
                style={{ '--tile-tilt': `${idx % 2 === 0 ? -1.1 : 1.1}deg` }}
              >
                <span className="sticker-tile__media">
                  {item.type === 'svg' ? (
                    item.render()
                  ) : (
                    <img src={item.src} alt={item.caption} loading="lazy" />
                  )}
                </span>
                <span className="sticker-tile__caption">{item.caption}</span>
              </button>
            )
          })}
        </div>
      </section>

      <PolaroidLightbox
        items={memories}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />

      <footer className="scrapbook-footer">
        <p>{scrapbook.footer}</p>
        <div className="scrapbook-footer__actions">
          <Link to="/" className="scrapbook-footer__link">
            ← Back to Side A
          </Link>
          <Link to="/love-letter" className="scrapbook-footer__link scrapbook-footer__link--ghost">
            Read Postcards →
          </Link>
        </div>
      </footer>
    </main>
  )
}

export default Scrapbook
