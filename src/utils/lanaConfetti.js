import confetti from 'canvas-confetti'

const LANA_COLORS = ['#8B1E2D', '#B88A44', '#F7E7C8', '#2C4A5E', '#D9B87A']

const safeConfetti = confetti.create(undefined, {
  resize: true,
  useWorker: false,
  disableForReducedMotion: true,
})

export const fireLanaCelebration = (options = {}) => {
  const {
    particleCount = 64,
    spread = 76,
    origin = { y: 0.66 },
    angle,
    startVelocity = 34,
  } = options

  safeConfetti({
    particleCount,
    spread,
    origin,
    startVelocity,
    ...(angle !== undefined ? { angle } : {}),
    colors: LANA_COLORS,
    ticks: 180,
    scalar: 0.95,
  })
}

export default fireLanaCelebration
