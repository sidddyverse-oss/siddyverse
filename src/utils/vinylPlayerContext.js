import { createContext, useContext } from 'react'
import { musicBox, VINYL_TRACKS } from './vintageMusicBox'

export const VinylPlayerContext = createContext(null)

export const useVinylPlayer = () => {
  const ctx = useContext(VinylPlayerContext)
  if (!ctx) {
    return {
      isPlaying: false,
      crackleEnabled: true,
      trackIndex: 0,
      track: VINYL_TRACKS[0],
      tracks: VINYL_TRACKS,
      togglePlay: () => musicBox.toggle(),
      selectTrack: (idx) => musicBox.selectTrack(idx),
      toggleCrackle: () => musicBox.toggleCrackle(),
      playChime: () => musicBox.playCelebrationChime(),
    }
  }
  return ctx
}
