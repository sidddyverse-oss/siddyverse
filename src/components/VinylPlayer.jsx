import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { musicBox, VINYL_TRACKS } from '../utils/vintageMusicBox'
import { VinylPlayerContext, useVinylPlayer } from '../utils/vinylPlayerContext'
import './VinylPlayer.css'

export const VinylPlayerProvider = ({ children }) => {
  const [playerState, setPlayerState] = useState(() => musicBox.getState())

  useEffect(() => musicBox.subscribe(setPlayerState), [])

  const value = {
    ...playerState,
    tracks: VINYL_TRACKS,
    togglePlay: () => musicBox.toggle(),
    selectTrack: (idx) => musicBox.selectTrack(idx),
    toggleCrackle: () => musicBox.toggleCrackle(),
    playChime: () => musicBox.playCelebrationChime(),
  }

  return (
    <VinylPlayerContext.Provider value={value}>
      {children}
    </VinylPlayerContext.Provider>
  )
}

export const VinylPlayerHUD = () => {
  const location = useLocation()
  const { isPlaying, crackleEnabled, trackIndex, track, tracks, togglePlay, selectTrack, toggleCrackle } =
    useVinylPlayer()
  const [menuOpen, setMenuOpen] = useState(false)
  const rootRef = useRef(null)

  // On /love-letter, top-right holds 'Side B ->', so dock neatly at bottom-left!
  const isNotesRoute = location.pathname === '/love-letter'

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('pointerdown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  return (
    <div
      ref={rootRef}
      className={`vinyl-hud ${isNotesRoute ? 'vinyl-hud--bottom-left' : 'vinyl-hud--top-right'}`}
    >
      <div className="vinyl-hud__bar">
        <button
          type="button"
          className={`vinyl-hud__play ${isPlaying ? 'is-playing' : ''}`}
          onClick={togglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title} music box`}
          title={isPlaying ? 'Pause vinyl music box' : 'Play birthday vinyl music box'}
        >
          <span className={`vinyl-hud__disc ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true">
            <span className="vinyl-hud__disc-core" />
          </span>
          <span className="vinyl-hud__label">
            {isPlaying ? track.title : 'Play Vinyl'}
          </span>
        </button>

        <button
          type="button"
          className="vinyl-hud__menu-btn"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Choose vinyl melody track"
          title="Choose melody track"
        >
          ♪
        </button>
      </div>

      {menuOpen && (
        <div className="vinyl-hud__popover" role="dialog" aria-label="Vinyl turntable tracks">
          <div className="vinyl-hud__pop-head">
            <span className="ldr-track-stamp">TURNTABLE · 33⅓ RPM</span>
            <button
              type="button"
              className="vinyl-hud__crackle-btn"
              onClick={toggleCrackle}
              aria-pressed={crackleEnabled}
            >
              Crackle: {crackleEnabled ? 'On' : 'Off'}
            </button>
          </div>

          <div className="vinyl-hud__tracklist">
            {tracks.map((t, idx) => {
              const active = idx === trackIndex
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`vinyl-hud__track ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    selectTrack(idx)
                  }}
                >
                  <span className="vinyl-hud__track-code">{t.code}</span>
                  <span className="vinyl-hud__track-name">{t.title}</span>
                  <span className="vinyl-hud__track-state" aria-hidden="true">
                    {active && isPlaying ? '❚❚' : '▶'}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
