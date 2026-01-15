import { useRef, useEffect, useState, useCallback } from 'react'
import './Game.css'

// Game constants
const GRAVITY = 0.25
const FRICTION = 0.99
const GROUND_Y = 550
const SLINGSHOT_X = 120
const SLINGSHOT_Y = 450

// Level definitions
const levels = [
  {
    bananas: 3,
    monkeys: [{ x: 700, y: GROUND_Y - 40 }],
    blocks: [
      { x: 650, y: GROUND_Y - 30, w: 20, h: 60, type: 'wood' },
      { x: 750, y: GROUND_Y - 30, w: 20, h: 60, type: 'wood' },
      { x: 700, y: GROUND_Y - 70, w: 120, h: 20, type: 'wood' }
    ]
  },
  {
    bananas: 3,
    monkeys: [
      { x: 750, y: GROUND_Y - 40 },
      { x: 750, y: GROUND_Y - 120 }
    ],
    blocks: [
      { x: 700, y: GROUND_Y - 30, w: 20, h: 60, type: 'wood' },
      { x: 800, y: GROUND_Y - 30, w: 20, h: 60, type: 'wood' },
      { x: 750, y: GROUND_Y - 70, w: 120, h: 20, type: 'wood' },
      { x: 700, y: GROUND_Y - 110, w: 20, h: 60, type: 'wood' },
      { x: 800, y: GROUND_Y - 110, w: 20, h: 60, type: 'wood' },
      { x: 750, y: GROUND_Y - 150, w: 120, h: 20, type: 'wood' }
    ]
  },
  {
    bananas: 4,
    monkeys: [
      { x: 650, y: GROUND_Y - 40 },
      { x: 800, y: GROUND_Y - 40 }
    ],
    blocks: [
      { x: 600, y: GROUND_Y - 40, w: 20, h: 80, type: 'stone' },
      { x: 700, y: GROUND_Y - 40, w: 20, h: 80, type: 'wood' },
      { x: 650, y: GROUND_Y - 90, w: 120, h: 20, type: 'stone' },
      { x: 750, y: GROUND_Y - 40, w: 20, h: 80, type: 'wood' },
      { x: 850, y: GROUND_Y - 40, w: 20, h: 80, type: 'stone' },
      { x: 800, y: GROUND_Y - 90, w: 120, h: 20, type: 'stone' }
    ]
  },
  {
    bananas: 4,
    monkeys: [
      { x: 700, y: GROUND_Y - 40 },
      { x: 800, y: GROUND_Y - 40 },
      { x: 750, y: GROUND_Y - 120 }
    ],
    blocks: [
      { x: 600, y: GROUND_Y - 30, w: 20, h: 60, type: 'wood' },
      { x: 900, y: GROUND_Y - 30, w: 20, h: 60, type: 'wood' },
      { x: 750, y: GROUND_Y - 70, w: 320, h: 20, type: 'wood' },
      { x: 650, y: GROUND_Y - 110, w: 20, h: 60, type: 'stone' },
      { x: 850, y: GROUND_Y - 110, w: 20, h: 60, type: 'stone' },
      { x: 750, y: GROUND_Y - 150, w: 220, h: 20, type: 'wood' },
      { x: 750, y: GROUND_Y - 190, w: 20, h: 60, type: 'stone' },
      { x: 750, y: GROUND_Y - 230, w: 60, h: 20, type: 'wood' }
    ]
  },
  {
    bananas: 5,
    monkeys: [
      { x: 550, y: GROUND_Y - 40 },
      { x: 700, y: GROUND_Y - 40 },
      { x: 850, y: GROUND_Y - 40 },
      { x: 700, y: GROUND_Y - 180 }
    ],
    blocks: [
      { x: 500, y: GROUND_Y - 40, w: 20, h: 80, type: 'stone' },
      { x: 600, y: GROUND_Y - 40, w: 20, h: 80, type: 'stone' },
      { x: 550, y: GROUND_Y - 90, w: 120, h: 20, type: 'stone' },
      { x: 650, y: GROUND_Y - 40, w: 20, h: 80, type: 'wood' },
      { x: 750, y: GROUND_Y - 40, w: 20, h: 80, type: 'wood' },
      { x: 700, y: GROUND_Y - 90, w: 120, h: 20, type: 'wood' },
      { x: 650, y: GROUND_Y - 130, w: 20, h: 60, type: 'wood' },
      { x: 750, y: GROUND_Y - 130, w: 20, h: 60, type: 'wood' },
      { x: 700, y: GROUND_Y - 170, w: 120, h: 20, type: 'wood' },
      { x: 700, y: GROUND_Y - 210, w: 20, h: 60, type: 'stone' },
      { x: 700, y: GROUND_Y - 250, w: 60, h: 20, type: 'stone' },
      { x: 800, y: GROUND_Y - 40, w: 20, h: 80, type: 'stone' },
      { x: 900, y: GROUND_Y - 40, w: 20, h: 80, type: 'stone' },
      { x: 850, y: GROUND_Y - 90, w: 120, h: 20, type: 'stone' }
    ]
  }
]

// Audio context for sounds
let audioCtx = null

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioCtx
}

function playSound(type, enabled) {
  if (!enabled || !audioCtx) return

  const oscillator = audioCtx.createOscillator()
  const gainNode = audioCtx.createGain()
  oscillator.connect(gainNode)
  gainNode.connect(audioCtx.destination)

  switch(type) {
    case 'launch':
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(300, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1)
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2)
      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.2)
      break
    case 'hit':
      oscillator.type = 'square'
      oscillator.frequency.setValueAtTime(200, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.15)
      gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15)
      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.15)
      break
    case 'destroy':
      oscillator.type = 'sawtooth'
      oscillator.frequency.setValueAtTime(400, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.3)
      gainNode.gain.setValueAtTime(0.25, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)
      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.3)
      break
    case 'monkeyHit':
      oscillator.type = 'sawtooth'
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.2)
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2)
      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.2)
      break
    case 'win':
      const notes = [523.25, 659.25, 783.99, 1046.50]
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.15)
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime + i * 0.15)
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.15 + 0.3)
        osc.start(audioCtx.currentTime + i * 0.15)
        osc.stop(audioCtx.currentTime + i * 0.15 + 0.3)
      })
      return
    case 'lose':
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(400, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.5)
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5)
      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.5)
      break
    case 'bounce':
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(250, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.1)
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1)
      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.1)
      break
    default:
      break
  }
}

export default function Game({ onBackToMenu }) {
  const canvasRef = useRef(null)
  const gameRef = useRef({
    bananas: [],
    monkeys: [],
    blocks: [],
    particles: [],
    stars: [],
    currentBanana: null,
    bananasLeft: 3,
    isDragging: false,
    dragEnd: { x: 0, y: 0 },
    gameState: 'aiming',
    cloudOffset: 0,
    time: 0
  })

  const [currentLevel, setCurrentLevel] = useState(1)
  const [score, setScore] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showMessage, setShowMessage] = useState(null)
  const [uiState, setUiState] = useState({ bananasLeft: 3, monkeysLeft: 1 })

  // Initialize stars
  useEffect(() => {
    gameRef.current.stars = Array.from({ length: 100 }, () => ({
      x: Math.random() * 1000,
      y: Math.random() * 300,
      size: Math.random() * 2 + 0.5,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.01
    }))
  }, [])

  const loadLevel = useCallback((levelNum) => {
    const level = levels[levelNum - 1]
    const game = gameRef.current

    game.bananas = []
    game.particles = []
    game.bananasLeft = level.bananas
    game.gameState = 'aiming'

    game.monkeys = level.monkeys.map(m => ({
      ...m,
      alive: true,
      vx: 0,
      vy: 0,
      bobOffset: Math.random() * Math.PI * 2,
      blinkTimer: 0,
      width: 40,
      height: 50
    }))

    game.blocks = level.blocks.map(b => ({
      ...b,
      health: b.type === 'stone' ? 2 : 1,
      maxHealth: b.type === 'stone' ? 2 : 1,
      vx: 0,
      vy: 0,
      rotation: 0,
      destroyed: false
    }))

    game.currentBanana = {
      x: SLINGSHOT_X,
      y: SLINGSHOT_Y - 20,
      vx: 0,
      vy: 0,
      radius: 18,
      rotation: 0,
      rotationSpeed: 0,
      active: false,
      settled: false,
      settleTimer: 0,
      trail: []
    }

    setUiState({ bananasLeft: level.bananas, monkeysLeft: level.monkeys.length })
    setShowMessage(null)
  }, [])

  useEffect(() => {
    loadLevel(currentLevel)
  }, [currentLevel, loadLevel])

  // Drawing functions
  const drawBackground = useCallback((ctx, canvas) => {
    const game = gameRef.current
    game.time += 0.016

    // Animated sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    const timeOfDay = (Math.sin(game.time * 0.1) + 1) / 2

    gradient.addColorStop(0, `hsl(${220 + timeOfDay * 20}, 70%, ${20 + timeOfDay * 10}%)`)
    gradient.addColorStop(0.3, `hsl(${200 + timeOfDay * 20}, 60%, ${40 + timeOfDay * 20}%)`)
    gradient.addColorStop(0.6, `hsl(${30 + timeOfDay * 10}, 80%, ${70 + timeOfDay * 15}%)`)
    gradient.addColorStop(1, '#4CAF50')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Stars (visible in darker sky)
    const starAlpha = Math.max(0, 0.8 - timeOfDay)
    if (starAlpha > 0) {
      game.stars.forEach(star => {
        star.twinkle += star.speed
        const twinkle = (Math.sin(star.twinkle) + 1) / 2
        ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha * twinkle})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size * twinkle + 0.5, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // Sun/Moon with rays
    const celestialY = 80 + Math.sin(game.time * 0.1) * 30
    const sunGrad = ctx.createRadialGradient(850, celestialY, 10, 850, celestialY, 80)
    sunGrad.addColorStop(0, '#FFEB3B')
    sunGrad.addColorStop(0.3, '#FFC107')
    sunGrad.addColorStop(0.6, 'rgba(255,193,7,0.3)')
    sunGrad.addColorStop(1, 'rgba(255,193,7,0)')
    ctx.fillStyle = sunGrad
    ctx.beginPath()
    ctx.arc(850, celestialY, 80, 0, Math.PI * 2)
    ctx.fill()

    // Animated sun rays
    ctx.save()
    ctx.translate(850, celestialY)
    ctx.rotate(game.time * 0.2)
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2
      const rayGrad = ctx.createLinearGradient(0, 0, Math.cos(angle) * 100, Math.sin(angle) * 100)
      rayGrad.addColorStop(0, 'rgba(255,235,59,0.4)')
      rayGrad.addColorStop(1, 'rgba(255,235,59,0)')
      ctx.strokeStyle = rayGrad
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(Math.cos(angle) * 40, Math.sin(angle) * 40)
      ctx.lineTo(Math.cos(angle) * 100, Math.sin(angle) * 100)
      ctx.stroke()
    }
    ctx.restore()

    // Parallax clouds
    game.cloudOffset += 0.5
    const drawCloud = (x, y, size, speed) => {
      const cx = ((x + game.cloudOffset * speed) % (canvas.width + 200)) - 100
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.shadowColor = 'rgba(0,0,0,0.1)'
      ctx.shadowBlur = 15
      ctx.shadowOffsetY = 5
      ctx.beginPath()
      ctx.arc(cx, y, size * 0.5, 0, Math.PI * 2)
      ctx.arc(cx + size * 0.35, y - size * 0.25, size * 0.4, 0, Math.PI * 2)
      ctx.arc(cx + size * 0.7, y - size * 0.1, size * 0.45, 0, Math.PI * 2)
      ctx.arc(cx + size * 0.9, y + size * 0.1, size * 0.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    }

    drawCloud(100, 100, 70, 0.3)
    drawCloud(400, 60, 55, 0.4)
    drawCloud(700, 130, 65, 0.35)
    drawCloud(250, 80, 50, 0.5)

    // Mountains with depth
    const drawMountain = (points, color) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(points[0].x, GROUND_Y)
      points.forEach(p => ctx.lineTo(p.x, p.y))
      ctx.lineTo(points[points.length - 1].x, GROUND_Y)
      ctx.fill()
    }

    // Far mountains
    drawMountain([
      { x: 0, y: GROUND_Y - 60 },
      { x: 200, y: GROUND_Y - 120 },
      { x: 400, y: GROUND_Y - 80 },
      { x: 600, y: GROUND_Y - 140 },
      { x: 800, y: GROUND_Y - 100 },
      { x: 1000, y: GROUND_Y - 90 }
    ], '#66BB6A')

    // Near mountains
    drawMountain([
      { x: 0, y: GROUND_Y - 40 },
      { x: 150, y: GROUND_Y - 80 },
      { x: 350, y: GROUND_Y - 50 },
      { x: 500, y: GROUND_Y - 90 },
      { x: 700, y: GROUND_Y - 60 },
      { x: 900, y: GROUND_Y - 70 },
      { x: 1000, y: GROUND_Y - 50 }
    ], '#4CAF50')

    // Ground with gradient
    const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, canvas.height)
    groundGrad.addColorStop(0, '#4CAF50')
    groundGrad.addColorStop(0.3, '#388E3C')
    groundGrad.addColorStop(1, '#2E7D32')
    ctx.fillStyle = groundGrad
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y)

    // Animated grass
    for (let x = 0; x < canvas.width; x += 12) {
      const wave = Math.sin(x * 0.05 + game.time * 2) * 2
      const height = 10 + Math.sin(x * 0.1) * 3 + wave
      ctx.fillStyle = '#66BB6A'
      ctx.beginPath()
      ctx.moveTo(x, GROUND_Y)
      ctx.quadraticCurveTo(x + 3, GROUND_Y - height, x + 6, GROUND_Y)
      ctx.quadraticCurveTo(x + 9, GROUND_Y - height * 0.7, x + 12, GROUND_Y)
      ctx.fill()
    }
  }, [])

  const drawSlingshot = useCallback((ctx) => {
    const game = gameRef.current

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.beginPath()
    ctx.ellipse(SLINGSHOT_X, GROUND_Y - 5, 30, 10, 0, 0, Math.PI * 2)
    ctx.fill()

    // Main post gradient
    const postGrad = ctx.createLinearGradient(SLINGSHOT_X - 12, 0, SLINGSHOT_X + 12, 0)
    postGrad.addColorStop(0, '#4E342E')
    postGrad.addColorStop(0.3, '#6D4C41')
    postGrad.addColorStop(0.5, '#8D6E63')
    postGrad.addColorStop(0.7, '#6D4C41')
    postGrad.addColorStop(1, '#4E342E')
    ctx.fillStyle = postGrad

    // Post body
    ctx.beginPath()
    ctx.moveTo(SLINGSHOT_X - 8, GROUND_Y)
    ctx.lineTo(SLINGSHOT_X - 10, SLINGSHOT_Y - 75)
    ctx.lineTo(SLINGSHOT_X + 10, SLINGSHOT_Y - 75)
    ctx.lineTo(SLINGSHOT_X + 8, GROUND_Y)
    ctx.fill()

    // Left fork
    ctx.beginPath()
    ctx.moveTo(SLINGSHOT_X - 10, SLINGSHOT_Y - 75)
    ctx.lineTo(SLINGSHOT_X - 32, SLINGSHOT_Y - 110)
    ctx.lineTo(SLINGSHOT_X - 20, SLINGSHOT_Y - 110)
    ctx.lineTo(SLINGSHOT_X - 5, SLINGSHOT_Y - 75)
    ctx.fill()

    // Right fork
    ctx.beginPath()
    ctx.moveTo(SLINGSHOT_X + 10, SLINGSHOT_Y - 75)
    ctx.lineTo(SLINGSHOT_X + 32, SLINGSHOT_Y - 110)
    ctx.lineTo(SLINGSHOT_X + 20, SLINGSHOT_Y - 110)
    ctx.lineTo(SLINGSHOT_X + 5, SLINGSHOT_Y - 75)
    ctx.fill()

    // Wood grain highlights
    ctx.strokeStyle = 'rgba(139, 90, 43, 0.4)'
    ctx.lineWidth = 1
    for (let i = 0; i < 6; i++) {
      const y = SLINGSHOT_Y - 50 + i * 18
      ctx.beginPath()
      ctx.moveTo(SLINGSHOT_X - 6, y)
      ctx.bezierCurveTo(SLINGSHOT_X - 3, y - 2, SLINGSHOT_X + 3, y + 2, SLINGSHOT_X + 6, y)
      ctx.stroke()
    }

    // Rubber band
    ctx.lineCap = 'round'
    if (game.isDragging && game.currentBanana) {
      // Stretched band with glow effect
      ctx.shadowColor = 'rgba(198, 40, 40, 0.5)'
      ctx.shadowBlur = 10

      const bandGrad = ctx.createLinearGradient(SLINGSHOT_X - 27, SLINGSHOT_Y - 95, game.dragEnd.x, game.dragEnd.y)
      bandGrad.addColorStop(0, '#E53935')
      bandGrad.addColorStop(0.5, '#C62828')
      bandGrad.addColorStop(1, '#B71C1C')

      ctx.strokeStyle = bandGrad
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(SLINGSHOT_X - 27, SLINGSHOT_Y - 95)
      ctx.lineTo(game.dragEnd.x, game.dragEnd.y)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(game.dragEnd.x, game.dragEnd.y)
      ctx.lineTo(SLINGSHOT_X + 27, SLINGSHOT_Y - 95)
      ctx.stroke()

      ctx.shadowBlur = 0

      // Inner highlight
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(SLINGSHOT_X - 27, SLINGSHOT_Y - 95)
      ctx.lineTo(game.dragEnd.x, game.dragEnd.y)
      ctx.lineTo(SLINGSHOT_X + 27, SLINGSHOT_Y - 95)
      ctx.stroke()
    } else {
      ctx.strokeStyle = '#C62828'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(SLINGSHOT_X - 27, SLINGSHOT_Y - 95)
      ctx.quadraticCurveTo(SLINGSHOT_X, SLINGSHOT_Y - 75, SLINGSHOT_X + 27, SLINGSHOT_Y - 95)
      ctx.stroke()

      ctx.strokeStyle = 'rgba(255,255,255,0.3)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(SLINGSHOT_X - 27, SLINGSHOT_Y - 95)
      ctx.quadraticCurveTo(SLINGSHOT_X, SLINGSHOT_Y - 75, SLINGSHOT_X + 27, SLINGSHOT_Y - 95)
      ctx.stroke()
    }
  }, [])

  const drawBanana = useCallback((ctx, banana) => {
    // Draw trail
    banana.trail.forEach((t, i) => {
      if (t.alpha > 0) {
        ctx.globalAlpha = t.alpha * 0.6
        const grad = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, banana.radius * 0.6 * (i / banana.trail.length))
        grad.addColorStop(0, '#FFE135')
        grad.addColorStop(1, 'rgba(255,225,53,0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(t.x, t.y, banana.radius * 0.6 * (i / banana.trail.length), 0, Math.PI * 2)
        ctx.fill()
      }
    })
    ctx.globalAlpha = 1

    ctx.save()
    ctx.translate(banana.x, banana.y)
    ctx.rotate(banana.rotation)

    // Glow effect
    ctx.shadowColor = 'rgba(255, 225, 53, 0.6)'
    ctx.shadowBlur = 15

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)'
    ctx.beginPath()
    ctx.ellipse(3, 3, 18, 11, 0.3, 0, Math.PI * 2)
    ctx.fill()

    // Banana body
    const gradient = ctx.createLinearGradient(-18, -14, 18, 10)
    gradient.addColorStop(0, '#FFF59D')
    gradient.addColorStop(0.3, '#FFF176')
    gradient.addColorStop(0.5, '#FFE135')
    gradient.addColorStop(0.7, '#FFC107')
    gradient.addColorStop(1, '#FFB300')

    ctx.fillStyle = gradient
    ctx.strokeStyle = '#F9A825'
    ctx.lineWidth = 2.5

    ctx.beginPath()
    ctx.moveTo(-18, 0)
    ctx.bezierCurveTo(-14, -20, 10, -18, 18, -5)
    ctx.bezierCurveTo(20, 3, 16, 12, 10, 12)
    ctx.bezierCurveTo(0, 12, -14, 10, -18, 0)
    ctx.fill()
    ctx.stroke()

    ctx.shadowBlur = 0

    // Highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(-12, -10)
    ctx.quadraticCurveTo(0, -14, 12, -10)
    ctx.stroke()

    // Tips
    ctx.fillStyle = '#5D4037'
    ctx.beginPath()
    ctx.ellipse(-17, 0, 5, 4, 0.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(18, -4, 5, 4, -0.3, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()
  }, [])

  const drawMonkey = useCallback((ctx, monkey) => {
    if (!monkey.alive) return

    const bob = Math.sin(monkey.bobOffset) * 3
    const isBlinking = monkey.blinkTimer > 175

    ctx.save()
    ctx.translate(monkey.x, monkey.y + bob)

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.beginPath()
    ctx.ellipse(0, 40, 25, 10, 0, 0, Math.PI * 2)
    ctx.fill()

    // Body glow
    ctx.shadowColor = 'rgba(161, 136, 127, 0.3)'
    ctx.shadowBlur = 10

    // Body
    const bodyGrad = ctx.createRadialGradient(0, 10, 5, 0, 10, 30)
    bodyGrad.addColorStop(0, '#BCAAA4')
    bodyGrad.addColorStop(0.5, '#A1887F')
    bodyGrad.addColorStop(1, '#6D4C41')
    ctx.fillStyle = bodyGrad
    ctx.beginPath()
    ctx.ellipse(0, 10, 22, 28, 0, 0, Math.PI * 2)
    ctx.fill()

    // Belly
    ctx.fillStyle = '#EFEBE9'
    ctx.beginPath()
    ctx.ellipse(0, 15, 14, 18, 0, 0, Math.PI * 2)
    ctx.fill()

    // Arms
    ctx.fillStyle = '#8D6E63'
    ctx.beginPath()
    ctx.ellipse(-25, 5, 10, 16, -0.3, 0, Math.PI * 2)
    ctx.ellipse(25, 5, 10, 16, 0.3, 0, Math.PI * 2)
    ctx.fill()

    // Head
    const headGrad = ctx.createRadialGradient(0, -18, 5, 0, -18, 22)
    headGrad.addColorStop(0, '#BCAAA4')
    headGrad.addColorStop(0.7, '#A1887F')
    headGrad.addColorStop(1, '#795548')
    ctx.fillStyle = headGrad
    ctx.beginPath()
    ctx.arc(0, -18, 22, 0, Math.PI * 2)
    ctx.fill()

    ctx.shadowBlur = 0

    // Ears
    ctx.fillStyle = '#795548'
    ctx.beginPath()
    ctx.arc(-22, -18, 10, 0, Math.PI * 2)
    ctx.arc(22, -18, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#FFCCBC'
    ctx.beginPath()
    ctx.arc(-22, -18, 6, 0, Math.PI * 2)
    ctx.arc(22, -18, 6, 0, Math.PI * 2)
    ctx.fill()

    // Face
    ctx.fillStyle = '#FFCCBC'
    ctx.beginPath()
    ctx.ellipse(0, -12, 14, 16, 0, 0, Math.PI * 2)
    ctx.fill()

    // Eyes
    ctx.fillStyle = 'white'
    ctx.beginPath()
    ctx.ellipse(-7, -18, 7, isBlinking ? 1 : 7, 0, 0, Math.PI * 2)
    ctx.ellipse(7, -18, 7, isBlinking ? 1 : 7, 0, 0, Math.PI * 2)
    ctx.fill()

    if (!isBlinking) {
      // Pupils with highlight
      ctx.fillStyle = '#3E2723'
      ctx.beginPath()
      ctx.arc(-7, -18, 4, 0, Math.PI * 2)
      ctx.arc(7, -18, 4, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = 'white'
      ctx.beginPath()
      ctx.arc(-8, -19, 2, 0, Math.PI * 2)
      ctx.arc(6, -19, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    // Nose
    ctx.fillStyle = '#5D4037'
    ctx.beginPath()
    ctx.ellipse(0, -8, 6, 5, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#3E2723'
    ctx.beginPath()
    ctx.arc(-2.5, -7, 2, 0, Math.PI * 2)
    ctx.arc(2.5, -7, 2, 0, Math.PI * 2)
    ctx.fill()

    // Smile
    ctx.strokeStyle = '#5D4037'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(0, -3, 7, 0.2, Math.PI - 0.2)
    ctx.stroke()

    ctx.restore()
  }, [])

  const drawBlock = useCallback((ctx, block) => {
    if (block.destroyed && block.y > 650) return

    ctx.save()
    ctx.translate(block.x, block.y)
    ctx.rotate(block.rotation)

    // Shadow
    if (!block.destroyed) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.fillRect(-block.w/2 + 5, -block.h/2 + 5, block.w, block.h)
    }

    let gradient
    if (block.type === 'wood') {
      gradient = ctx.createLinearGradient(-block.w/2, 0, block.w/2, 0)
      if (block.health < block.maxHealth) {
        gradient.addColorStop(0, '#8D6E63')
        gradient.addColorStop(0.5, '#6D4C41')
        gradient.addColorStop(1, '#8D6E63')
      } else {
        gradient.addColorStop(0, '#EFEBE9')
        gradient.addColorStop(0.2, '#D7CCC8')
        gradient.addColorStop(0.5, '#BCAAA4')
        gradient.addColorStop(0.8, '#A1887F')
        gradient.addColorStop(1, '#8D6E63')
      }
      ctx.strokeStyle = '#5D4037'
    } else {
      gradient = ctx.createLinearGradient(-block.w/2, -block.h/2, block.w/2, block.h/2)
      if (block.health < block.maxHealth) {
        gradient.addColorStop(0, '#78909C')
        gradient.addColorStop(0.5, '#546E7A')
        gradient.addColorStop(1, '#455A64')
      } else {
        gradient.addColorStop(0, '#CFD8DC')
        gradient.addColorStop(0.3, '#B0BEC5')
        gradient.addColorStop(0.6, '#90A4AE')
        gradient.addColorStop(1, '#78909C')
      }
      ctx.strokeStyle = '#37474F'
    }

    ctx.fillStyle = gradient
    ctx.lineWidth = 2.5

    // Rounded rect
    const r = 4
    ctx.beginPath()
    ctx.moveTo(-block.w/2 + r, -block.h/2)
    ctx.lineTo(block.w/2 - r, -block.h/2)
    ctx.quadraticCurveTo(block.w/2, -block.h/2, block.w/2, -block.h/2 + r)
    ctx.lineTo(block.w/2, block.h/2 - r)
    ctx.quadraticCurveTo(block.w/2, block.h/2, block.w/2 - r, block.h/2)
    ctx.lineTo(-block.w/2 + r, block.h/2)
    ctx.quadraticCurveTo(-block.w/2, block.h/2, -block.w/2, block.h/2 - r)
    ctx.lineTo(-block.w/2, -block.h/2 + r)
    ctx.quadraticCurveTo(-block.w/2, -block.h/2, -block.w/2 + r, -block.h/2)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Texture
    ctx.globalAlpha = 0.3
    if (block.type === 'wood') {
      ctx.strokeStyle = '#5D4037'
      ctx.lineWidth = 1
      for (let i = 0; i < 4; i++) {
        const yPos = -block.h/2 + (i + 1) * block.h / 5
        ctx.beginPath()
        ctx.moveTo(-block.w/2 + 4, yPos)
        ctx.bezierCurveTo(-block.w/4, yPos - 2, block.w/4, yPos + 2, block.w/2 - 4, yPos)
        ctx.stroke()
      }
    } else {
      ctx.strokeStyle = '#263238'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(-block.w/3, -block.h/2)
      ctx.lineTo(-block.w/4, 0)
      ctx.lineTo(-block.w/3, block.h/2)
      ctx.moveTo(block.w/4, -block.h/2)
      ctx.lineTo(block.w/3, block.h/4)
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Damage cracks
    if (block.health < block.maxHealth) {
      ctx.strokeStyle = block.type === 'wood' ? '#3E2723' : '#263238'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(-block.w/4, -block.h/3)
      ctx.lineTo(0, 0)
      ctx.lineTo(block.w/5, block.h/4)
      ctx.moveTo(0, 0)
      ctx.lineTo(-block.w/6, block.h/3)
      ctx.stroke()
    }

    ctx.restore()
  }, [])

  const drawTrajectory = useCallback((ctx) => {
    const game = gameRef.current
    if (!game.isDragging || !game.currentBanana) return

    const dx = SLINGSHOT_X - game.dragEnd.x
    const dy = SLINGSHOT_Y - 20 - game.dragEnd.y
    const power = Math.min(Math.sqrt(dx * dx + dy * dy), 150)
    const angle = Math.atan2(dy, dx)

    const vx = Math.cos(angle) * power * 0.18
    const vy = Math.sin(angle) * power * 0.18

    let px = SLINGSHOT_X
    let py = SLINGSHOT_Y - 20
    let pvx = vx
    let pvy = vy

    for (let i = 0; i < 70; i++) {
      pvy += GRAVITY
      px += pvx
      py += pvy

      if (py > GROUND_Y) break

      const alpha = 1 - (i / 70)
      const size = 10 - (i / 70) * 6

      // Glowing dots
      ctx.shadowColor = 'rgba(255, 225, 53, 0.8)'
      ctx.shadowBlur = 10

      ctx.fillStyle = `rgba(255, 225, 53, ${alpha * 0.9})`
      ctx.beginPath()
      ctx.arc(px, py, size, 0, Math.PI * 2)
      ctx.fill()

      ctx.shadowBlur = 0

      // Outer ring
      ctx.strokeStyle = `rgba(255, 193, 7, ${alpha * 0.5})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(px, py, size + 4, 0, Math.PI * 2)
      ctx.stroke()
    }
  }, [])

  const drawParticle = useCallback((ctx, particle) => {
    ctx.save()
    ctx.translate(particle.x, particle.y)
    ctx.rotate(particle.rotation)
    ctx.globalAlpha = particle.life / particle.maxLife

    if (particle.type === 'star') {
      ctx.shadowColor = particle.color
      ctx.shadowBlur = 8
      ctx.fillStyle = particle.color
      ctx.beginPath()
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2
        const r = particle.size
        if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r)
        else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
      }
      ctx.closePath()
      ctx.fill()
    } else {
      ctx.fillStyle = particle.color
      ctx.fillRect(-particle.size/2, -particle.size/2, particle.size, particle.size)
    }

    ctx.restore()
  }, [])

  const drawPowerIndicator = useCallback((ctx, canvas) => {
    const game = gameRef.current
    if (!game.isDragging) return

    const dx = SLINGSHOT_X - game.dragEnd.x
    const dy = (SLINGSHOT_Y - 20) - game.dragEnd.y
    const power = Math.min(Math.sqrt(dx * dx + dy * dy), 150)
    const powerPercent = power / 150

    // Background
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.beginPath()
    ctx.roundRect(20, canvas.height - 45, 160, 25, 12)
    ctx.fill()

    // Fill
    const barGrad = ctx.createLinearGradient(25, 0, 175, 0)
    barGrad.addColorStop(0, '#4CAF50')
    barGrad.addColorStop(0.5, '#FFC107')
    barGrad.addColorStop(1, '#F44336')
    ctx.fillStyle = barGrad
    ctx.beginPath()
    ctx.roundRect(25, canvas.height - 42, 150 * powerPercent, 19, 10)
    ctx.fill()

    // Glow
    ctx.shadowColor = powerPercent > 0.7 ? '#F44336' : powerPercent > 0.4 ? '#FFC107' : '#4CAF50'
    ctx.shadowBlur = 15
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(20, canvas.height - 45, 160, 25, 12)
    ctx.stroke()
    ctx.shadowBlur = 0

    // Text
    ctx.fillStyle = 'white'
    ctx.font = 'bold 14px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`${Math.round(powerPercent * 100)}%`, 100, canvas.height - 28)
  }, [])

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let animationId

    const gameLoop = () => {
      const game = gameRef.current

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw everything
      drawBackground(ctx, canvas)
      drawSlingshot(ctx)
      drawTrajectory(ctx)
      drawPowerIndicator(ctx, canvas)

      // Update and draw blocks
      game.blocks.forEach(block => {
        if (block.destroyed) {
          block.vy += GRAVITY
          block.x += block.vx
          block.y += block.vy
          block.rotation += block.vx * 0.05
        }
        drawBlock(ctx, block)
      })

      // Update and draw monkeys
      game.monkeys.forEach(monkey => {
        monkey.bobOffset += 0.05
        monkey.blinkTimer = (monkey.blinkTimer + 1) % 180
        if (!monkey.alive) {
          monkey.vy += GRAVITY
          monkey.x += monkey.vx
          monkey.y += monkey.vy
        }
        drawMonkey(ctx, monkey)
      })

      // Update and draw bananas
      game.bananas.forEach(banana => {
        if (banana.active && !banana.settled) {
          // Trail
          if (banana.trail.length < 15) {
            banana.trail.push({ x: banana.x, y: banana.y, alpha: 1 })
          } else {
            banana.trail.shift()
            banana.trail.push({ x: banana.x, y: banana.y, alpha: 1 })
          }
          banana.trail.forEach(t => t.alpha -= 0.07)

          banana.vy += GRAVITY
          banana.x += banana.vx
          banana.y += banana.vy
          banana.vx *= FRICTION
          banana.vy *= FRICTION
          banana.rotation += banana.rotationSpeed

          // Ground collision
          if (banana.y > GROUND_Y - banana.radius) {
            banana.y = GROUND_Y - banana.radius
            if (Math.abs(banana.vy) > 2) playSound('bounce', soundEnabled)
            banana.vy *= -0.5
            banana.vx *= 0.8
          }

          // Wall collisions
          if (banana.x < banana.radius) {
            banana.x = banana.radius
            banana.vx *= -0.5
          }
          if (banana.x > canvas.width - banana.radius) {
            banana.x = canvas.width - banana.radius
            banana.vx *= -0.5
          }

          // Settle check
          if (Math.abs(banana.vx) < 0.1 && Math.abs(banana.vy) < 0.1 && banana.y >= GROUND_Y - banana.radius - 1) {
            banana.settleTimer++
            if (banana.settleTimer > 60) banana.settled = true
          } else {
            banana.settleTimer = 0
          }
        }
        drawBanana(ctx, banana)
      })

      // Draw current banana
      if (game.currentBanana && game.gameState === 'aiming') {
        if (game.isDragging) {
          game.currentBanana.x = game.dragEnd.x
          game.currentBanana.y = game.dragEnd.y
        } else {
          game.currentBanana.x = SLINGSHOT_X
          game.currentBanana.y = SLINGSHOT_Y - 20
        }
        drawBanana(ctx, game.currentBanana)
      }

      // Update and draw particles
      game.particles = game.particles.filter(p => p.life > 0)
      game.particles.forEach(p => {
        p.vy += 0.25
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.98
        p.rotation += p.rotationSpeed
        p.life--
        drawParticle(ctx, p)
      })

      // Collision detection
      game.bananas.forEach(banana => {
        if (!banana.active || banana.settled) return

        // Monkey collisions
        game.monkeys.forEach(monkey => {
          if (!monkey.alive) return
          const dx = banana.x - monkey.x
          const dy = banana.y - monkey.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < banana.radius + 28) {
            monkey.alive = false
            monkey.vx = banana.vx * 0.5
            monkey.vy = banana.vy * 0.5 - 5
            setScore(s => s + 1000)
            playSound('monkeyHit', soundEnabled)

            // Particles
            for (let i = 0; i < 25; i++) {
              game.particles.push({
                x: monkey.x,
                y: monkey.y,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.5) * 12 - 5,
                life: 100,
                maxLife: 100,
                color: ['#FFE135', '#FFC107', '#FF9800', '#FFEB3B'][Math.floor(Math.random() * 4)],
                size: Math.random() * 10 + 4,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.4,
                type: 'star'
              })
            }
          }
        })

        // Block collisions
        game.blocks.forEach(block => {
          if (block.destroyed) return
          const closestX = Math.max(block.x - block.w/2, Math.min(banana.x, block.x + block.w/2))
          const closestY = Math.max(block.y - block.h/2, Math.min(banana.y, block.y + block.h/2))
          const dx = banana.x - closestX
          const dy = banana.y - closestY
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < banana.radius) {
            const speed = Math.sqrt(banana.vx * banana.vx + banana.vy * banana.vy)

            if (speed > 5) {
              block.health--
              setScore(s => s + 50)
              playSound('hit', soundEnabled)

              if (block.health <= 0) {
                block.destroyed = true
                block.vx = banana.vx * 0.3
                block.vy = -3
                setScore(s => s + 100)
                playSound('destroy', soundEnabled)

                for (let i = 0; i < 15; i++) {
                  game.particles.push({
                    x: block.x,
                    y: block.y,
                    vx: (Math.random() - 0.5) * 10,
                    vy: (Math.random() - 0.5) * 10 - 4,
                    life: 80,
                    maxLife: 80,
                    color: block.type === 'wood'
                      ? ['#A1887F', '#8D6E63', '#6D4C41'][Math.floor(Math.random() * 3)]
                      : ['#90A4AE', '#78909C', '#607D8B'][Math.floor(Math.random() * 3)],
                    size: Math.random() * 8 + 3,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 0.3,
                    type: 'square'
                  })
                }
              }
            }

            if (Math.abs(dx) > Math.abs(dy)) {
              banana.vx *= -0.6
            } else {
              banana.vy *= -0.6
            }
          }
        })
      })

      // Win/lose check
      const aliveMonkeys = game.monkeys.filter(m => m.alive).length

      if (aliveMonkeys === 0 && game.gameState !== 'won') {
        game.gameState = 'won'
        playSound('win', soundEnabled)
        setShowMessage(currentLevel >= 5 ? 'ALL LEVELS COMPLETE!' : 'LEVEL COMPLETE!')
      }

      const activeBananas = game.bananas.filter(b => b.active && !b.settled).length
      if (activeBananas === 0 && game.bananasLeft === 0 && game.gameState === 'flying') {
        if (aliveMonkeys > 0) {
          game.gameState = 'lost'
          playSound('lose', soundEnabled)
          setShowMessage('TRY AGAIN!')
        }
      }

      // Transition back to aiming
      if (game.gameState === 'flying') {
        const allSettled = game.bananas.every(b => !b.active || b.settled)
        if (allSettled && game.bananasLeft > 0 && aliveMonkeys > 0) {
          game.gameState = 'aiming'
          game.currentBanana = {
            x: SLINGSHOT_X,
            y: SLINGSHOT_Y - 20,
            vx: 0,
            vy: 0,
            radius: 18,
            rotation: 0,
            rotationSpeed: 0,
            active: false,
            settled: false,
            settleTimer: 0,
            trail: []
          }
        }
      }

      setUiState({
        bananasLeft: game.bananasLeft,
        monkeysLeft: game.monkeys.filter(m => m.alive).length
      })

      animationId = requestAnimationFrame(gameLoop)
    }

    gameLoop()
    return () => cancelAnimationFrame(animationId)
  }, [drawBackground, drawSlingshot, drawBanana, drawMonkey, drawBlock, drawTrajectory, drawParticle, drawPowerIndicator, soundEnabled, currentLevel])

  // Input handlers
  const constrainDrag = (x, y) => {
    const dx = SLINGSHOT_X - x
    const dy = (SLINGSHOT_Y - 20) - y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist > 150) {
      const angle = Math.atan2(dy, dx)
      x = SLINGSHOT_X - Math.cos(angle) * 150
      y = (SLINGSHOT_Y - 20) - Math.sin(angle) * 150
    }

    if (x > SLINGSHOT_X + 20) x = SLINGSHOT_X + 20
    return { x, y }
  }

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const clientX = e.clientX ?? e.touches?.[0]?.clientX
    const clientY = e.clientY ?? e.touches?.[0]?.clientY
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const handleStart = (e) => {
    e.preventDefault()
    initAudio()
    const game = gameRef.current
    if (game.gameState !== 'aiming' || game.bananasLeft <= 0) return

    const pos = getPos(e)
    const dx = pos.x - SLINGSHOT_X
    const dy = pos.y - (SLINGSHOT_Y - 20)
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist < 150) {
      game.isDragging = true
      game.dragEnd = constrainDrag(pos.x, pos.y)
    }
  }

  const handleMove = (e) => {
    const game = gameRef.current
    if (!game.isDragging) return
    e.preventDefault()
    const pos = getPos(e)
    game.dragEnd = constrainDrag(pos.x, pos.y)
  }

  const handleEnd = () => {
    const game = gameRef.current
    if (!game.isDragging || game.gameState !== 'aiming') return

    const dx = SLINGSHOT_X - game.dragEnd.x
    const dy = (SLINGSHOT_Y - 20) - game.dragEnd.y
    const power = Math.min(Math.sqrt(dx * dx + dy * dy), 150)
    const angle = Math.atan2(dy, dx)

    if (power > 10) {
      game.currentBanana.vx = Math.cos(angle) * power * 0.18
      game.currentBanana.vy = Math.sin(angle) * power * 0.18
      game.currentBanana.rotationSpeed = (Math.random() - 0.5) * 0.4
      game.currentBanana.active = true
      game.bananas.push(game.currentBanana)
      game.bananasLeft--
      game.gameState = 'flying'
      game.currentBanana = null
      playSound('launch', soundEnabled)
    }

    game.isDragging = false
  }

  useEffect(() => {
    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleEnd)
    document.addEventListener('touchmove', handleMove, { passive: false })
    document.addEventListener('touchend', handleEnd)

    return () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleEnd)
      document.removeEventListener('touchmove', handleMove)
      document.removeEventListener('touchend', handleEnd)
    }
  }, [soundEnabled])

  return (
    <div className="game-container">
      <canvas
        ref={canvasRef}
        width={1000}
        height={600}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
      />

      <div className="game-ui">
        <div className="ui-item">
          <span className="ui-label">Level</span>
          <span className="ui-value">{currentLevel}</span>
        </div>
        <div className="ui-item">
          <span className="ui-label">Bananas</span>
          <span className="ui-value banana-count">{uiState.bananasLeft}</span>
        </div>
        <div className="ui-item">
          <span className="ui-label">Monkeys</span>
          <span className="ui-value monkey-count">{uiState.monkeysLeft}</span>
        </div>
        <div className="ui-item">
          <span className="ui-label">Score</span>
          <span className="ui-value score">{score}</span>
        </div>
      </div>

      <button className="sound-btn" onClick={() => setSoundEnabled(!soundEnabled)}>
        {soundEnabled ? '🔊' : '🔇'}
      </button>

      <button className="menu-btn" onClick={onBackToMenu}>
        ← Menu
      </button>

      {showMessage && (
        <div className="message-overlay">
          <div className="message-content">
            <h2 className="message-text">{showMessage}</h2>
            <div className="message-buttons">
              <button className="game-btn restart-btn" onClick={() => loadLevel(currentLevel)}>
                Restart
              </button>
              {showMessage === 'LEVEL COMPLETE!' && currentLevel < 5 && (
                <button className="game-btn next-btn" onClick={() => setCurrentLevel(c => c + 1)}>
                  Next Level
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="game-instructions">
        Drag from slingshot to aim and release!
      </div>
    </div>
  )
}
