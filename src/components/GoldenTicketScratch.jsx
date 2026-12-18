import { useCallback, useEffect, useRef, useState } from 'react'
import { goldenTicket } from '../data/siteData'
import { fireLanaCelebration } from '../utils/lanaConfetti'
import { useVinylPlayer } from '../utils/vinylPlayerContext'
import './GoldenTicketScratch.css'

const paintGoldFoil = (canvas) => {
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return

  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(rect.width * dpr)
  canvas.height = Math.round(rect.height * dpr)

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)
  ctx.globalCompositeOperation = 'source-over'

  // Shimmering metallic gold-foil gradient
  const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height)
  grad.addColorStop(0, '#C79A4B')
  grad.addColorStop(0.25, '#EAD19B')
  grad.addColorStop(0.5, '#B88A44')
  grad.addColorStop(0.78, '#F2DFB4')
  grad.addColorStop(1, '#9E712F')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, rect.width, rect.height)

  // Subtle diagonal metallic sheen lines
  ctx.strokeStyle = 'rgba(255, 253, 249, 0.22)'
  ctx.lineWidth = 1.5
  for (let x = -rect.height; x < rect.width + rect.height; x += 18) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + rect.height * 0.65, rect.height)
    ctx.stroke()
  }

  // Inner embossed gold border
  ctx.strokeStyle = 'rgba(92, 62, 20, 0.55)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(12, 12, rect.width - 24, rect.height - 24)

  // Responsive embossed foil typography (clamped so 320px-360px phones never clip)
  const maxTextW = Math.max(160, rect.width - 36)
  const titlePx = Math.round(Math.min(15.5, Math.max(12, rect.width * 0.043)))
  const hintPx = Math.round(Math.min(17, Math.max(13, rect.width * 0.047)))

  ctx.fillStyle = '#3B2614'
  ctx.textAlign = 'center'
  ctx.font = `700 ${titlePx}px Antonio, Arial, sans-serif`
  ctx.fillText(goldenTicket.foilTitle, rect.width / 2, rect.height / 2 - 7, maxTextW)

  ctx.fillStyle = '#53371E'
  ctx.font = `italic ${hintPx}px "Cormorant Garamond", Georgia, serif`
  ctx.fillText(goldenTicket.foilHint, rect.width / 2, rect.height / 2 + 18, maxTextW)
}

const GoldenTicketScratch = () => {
  const { playChime } = useVinylPlayer()
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const isScratchingRef = useRef(false)
  const lastPointRef = useRef(null)
  const strokeCountRef = useRef(0)
  const [revealed, setRevealed] = useState(false)

  const triggerReveal = useCallback(() => {
    setRevealed((already) => {
      if (!already) {
        playChime()
        fireLanaCelebration({ particleCount: 65, spread: 74, origin: { y: 0.7 } })
      }
      return true
    })
  }, [playChime])

  useEffect(() => {
    if (revealed) return undefined
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return undefined

    paintGoldFoil(canvas)

    const ro = new ResizeObserver(() => {
      if (!isScratchingRef.current && !revealed) {
        paintGoldFoil(canvas)
      }
    })
    ro.observe(container)
    return () => ro.disconnect()
  }, [revealed])

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const rect = canvas.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    const dpr = Math.min(2, window.devicePixelRatio || 1)

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.save()
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 42

    ctx.beginPath()
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y)
      ctx.lineTo(x, y)
    } else {
      ctx.arc(x, y, 21, 0, Math.PI * 2)
    }
    ctx.stroke()
    ctx.fill()
    ctx.restore()

    lastPointRef.current = { x, y }
    strokeCountRef.current += 1

    if (strokeCountRef.current % 9 === 0) {
      const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let cleared = 0
      let total = 0
      for (let i = 3; i < sample.length; i += 32) {
        total += 1
        if (sample[i] < 90) cleared += 1
      }
      if (total > 0 && cleared / total >= 0.44) {
        triggerReveal()
      }
    }
  }

  const handlePointerDown = (e) => {
    if (revealed) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    isScratchingRef.current = true
    lastPointRef.current = null
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Ignore synthetic event errors
    }
    scratchAt(e.clientX, e.clientY)
  }

  const handlePointerMove = (e) => {
    if (!isScratchingRef.current || revealed) return
    scratchAt(e.clientX, e.clientY)
  }

  const handlePointerEnd = () => {
    isScratchingRef.current = false
    lastPointRef.current = null
  }

  const handleResetFoil = () => {
    strokeCountRef.current = 0
    setRevealed(false)
  }

  return (
    <div className="gold-ticket-wrap">
      <div ref={containerRef} className="gold-ticket-card">
        {/* Underlying Collector Best-Friend Voucher */}
        <div className="gold-ticket-inner">
          <div className="gold-ticket-head">
            <span className="ldr-track-stamp">{goldenTicket.passCode}</span>
            <span className="gold-ticket-badge">LIFETIME VALIDITY</span>
          </div>

          <h3 className="gold-ticket-title">{goldenTicket.passHeading}</h3>

          <ul className="gold-ticket-perks">
            {goldenTicket.passPerks.map((perk) => (
              <li key={perk}>{perk}</li>
            ))}
          </ul>

          <div className="gold-ticket-foot">
            <p className="ldr-epigraph gold-ticket-quote">
              “{goldenTicket.passQuote.lyric}”{' '}
              <span className="ldr-track-stamp">— {goldenTicket.passQuote.song}</span>
            </p>
            <span className="gold-ticket-sig">{goldenTicket.signedBy}</span>
          </div>
        </div>

        {/* Interactive Gold-Foil Scratch Layer */}
        <canvas
          ref={canvasRef}
          className={`gold-ticket-canvas ${revealed ? 'is-revealed' : ''}`}
          aria-hidden="true"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        />
      </div>

      <div className="gold-ticket-actions">
        {!revealed ? (
          <button
            type="button"
            className="gold-ticket-btn"
            onClick={triggerReveal}
          >
            Reveal Pass Instantly
          </button>
        ) : (
          <button
            type="button"
            className="gold-ticket-btn gold-ticket-btn--ghost"
            onClick={handleResetFoil}
          >
            Re-apply Gold Foil
          </button>
        )}
      </div>
    </div>
  )
}

export default GoldenTicketScratch
