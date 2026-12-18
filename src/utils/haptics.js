/**
 * Light tactile haptic pulse for supported mobile browsers (Android Chrome).
 * Safely no-ops on desktop, iOS, or when prefers-reduced-motion is enabled.
 */
export const tapHaptic = (durationMs = 10) => {
  try {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs)
    }
  } catch {
    // Ignore restricted vibration calls
  }
}
