import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { person, sender } from '../data/siteData'
import { tapHaptic } from '../utils/haptics'
import './PolaroidLightbox.css'

const parseVerticalPos = (posStr = 'center center') => {
  const match = String(posStr).match(/(\d+)%/)
  if (match) return Number(match[1]) / 100
  if (String(posStr).includes('top')) return 0.12
  if (String(posStr).includes('bottom')) return 0.85
  return 0.5
}

const wrapCanvasLines = (ctx, text, maxWidth) => {
  const words = text.split(/\s+/)
  const lines = []
  let current = ''
  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) {
      current = test
    } else {
      if (current) lines.push(current)
      current = word
    }
  })
  if (current) lines.push(current)
  return lines
}

const exportPolaroidPng = async (memory) => {
  const img = new Image()
  img.decoding = 'async'
  img.src = memory.image
  await new Promise((resolve, reject) => {
    img.onload = resolve
    img.onerror = reject
  })

  const W = 1080
  const H = 1360
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // Warm parchment-ivory Polaroid mat
  ctx.fillStyle = '#FFFDF9'
  ctx.fillRect(0, 0, W, H)

  // Double gold collector border
  ctx.strokeStyle = '#946B2D'
  ctx.lineWidth = 4
  ctx.strokeRect(22, 22, W - 44, H - 44)
  ctx.strokeStyle = 'rgba(148, 107, 45, 0.35)'
  ctx.lineWidth = 2
  ctx.strokeRect(34, 34, W - 68, H - 68)

  // Photo frame area
  const padX = 76
  const photoY = 76
  const photoW = W - padX * 2
  const photoH = 920

  const srcRatio = img.naturalWidth / img.naturalHeight
  const dstRatio = photoW / photoH
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (srcRatio > dstRatio) {
    sw = img.naturalHeight * dstRatio
    sx = (img.naturalWidth - sw) * 0.5
  } else {
    sh = img.naturalWidth / dstRatio
    const vFactor = parseVerticalPos(memory.imagePosition)
    sy = Math.max(0, Math.min(img.naturalHeight - sh, (img.naturalHeight - sh) * vFactor))
  }

  ctx.save()
  ctx.fillStyle = '#F4EBDC'
  ctx.fillRect(padX, photoY, photoW, photoH)
  ctx.drawImage(img, sx, sy, sw, sh, padX, photoY, photoW, photoH)
  ctx.strokeStyle = 'rgba(148, 107, 45, 0.45)'
  ctx.lineWidth = 2
  ctx.strokeRect(padX, photoY, photoW, photoH)
  ctx.restore()

  // Editorial track kicker
  ctx.fillStyle = '#7A571F'
  ctx.font = '600 24px Antonio, Arial, sans-serif'
  ctx.fillText(memory.date.toUpperCase(), padX, 1048)

  // Handwritten title
  ctx.fillStyle = '#2B1E1A'
  ctx.font = '600 58px Caveat, Georgia, serif'
  ctx.fillText(memory.title, padX, 1110)

  // Verbatim Lana lyric
  if (memory.lyric) {
    ctx.fillStyle = '#8E3342'
    ctx.font = 'italic 31px "Cormorant Garamond", Georgia, serif'
    const quoteText = `“${memory.lyric}” — ${memory.song}`
    const lines = wrapCanvasLines(ctx, quoteText, photoW)
    lines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, padX, 1162 + idx * 38)
    })
  }

  // Footer collector signature
  ctx.strokeStyle = 'rgba(148, 107, 45, 0.35)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(padX, 1264)
  ctx.lineTo(W - padX, 1264)
  ctx.stroke()

  ctx.fillStyle = '#8B1E2D'
  ctx.font = '600 23px Antonio, Arial, sans-serif'
  ctx.fillText(
    `FOR ${person.name.toUpperCase()} · ${person.birthday.toUpperCase()} · PRESSED BY ${sender.name.toUpperCase()}`,
    padX,
    1302
  )

  await new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve()
        return
      }
      const slug = memory.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `khushi-${slug}-polaroid.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1500)
      resolve()
    }, 'image/png')
  })
}

const PolaroidLightbox = ({ items, index, onClose, onSelectIndex }) => {
  const [saving, setSaving] = useState(false)
  const touchStartRef = useRef(null)

  useEffect(() => {
    if (index === null || index < 0) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') {
        onSelectIndex((index - 1 + items.length) % items.length)
      }
      if (e.key === 'ArrowRight') {
        onSelectIndex((index + 1) % items.length)
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [index, items.length, onClose, onSelectIndex])

  if (index === null || index < 0 || !items[index]) return null
  const memory = items[index]

  const handleDownload = async () => {
    if (saving) return
    setSaving(true)
    try {
      await exportPolaroidPng(memory)
    } finally {
      setSaving(false)
    }
  }

  const handleTouchStart = (e) => {
    const t = e.touches?.[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    const t = e.changedTouches?.[0]
    if (!start || !t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      tapHaptic(10)
      if (dx < 0) {
        onSelectIndex((index + 1) % items.length)
      } else {
        onSelectIndex((index - 1 + items.length) % items.length)
      }
    }
  }

  return createPortal(
    <div
      className="polaroid-lb-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${memory.title} Polaroid close-up`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="polaroid-lb-card"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="polaroid-lb-top">
          <span className="ldr-track-stamp">
            {memory.date} · FRAME {index + 1} OF {items.length}
          </span>
          <button
            type="button"
            className="polaroid-lb-close"
            onClick={onClose}
            aria-label="Close Polaroid view"
          >
            ×
          </button>
        </div>

        <div className="polaroid-lb-photo">
          <img
            src={memory.image}
            alt={memory.imageAlt}
            style={{
              objectFit: memory.imageFit || 'cover',
              objectPosition: memory.imagePosition || 'center center',
            }}
          />
        </div>

        <div className="polaroid-lb-body">
          <h3 className="polaroid-lb-title">{memory.title}</h3>
          {memory.lyric && (
            <p className="ldr-epigraph polaroid-lb-lyric">
              “{memory.lyric}” <span className="ldr-track-stamp">— {memory.song}</span>
            </p>
          )}
          <p className="polaroid-lb-caption">{memory.caption}</p>
        </div>

        <div className="polaroid-lb-controls">
          <button
            type="button"
            className="polaroid-lb-nav"
            onClick={() => onSelectIndex((index - 1 + items.length) % items.length)}
            aria-label="Previous Polaroid"
          >
            ← Prev
          </button>

          <button
            type="button"
            className="polaroid-lb-save"
            onClick={handleDownload}
            disabled={saving}
          >
            {saving ? 'Saving PNG...' : 'Save Polaroid PNG ↓'}
          </button>

          <button
            type="button"
            className="polaroid-lb-nav"
            onClick={() => onSelectIndex((index + 1) % items.length)}
            aria-label="Next Polaroid"
          >
            Next →
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default PolaroidLightbox
