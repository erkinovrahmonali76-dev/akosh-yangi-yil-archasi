/**
 * effects.js — qor yog‘ishi va konfetti uchun 2D canvas effektlari.
 * Ikkala canvas ham butun ekranni qoplaydi va sichqonchani ushlamaydi.
 */

const CONFETTI_COLORS = [
  '#38bdf8',
  '#60a5fa',
  '#6366f1',
  '#a855f7',
  '#e879f9',
  '#f472b6',
  '#fbbf24',
  '#fde68a',
  '#34d399',
  '#ffffff',
  '#fb7185',
]

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function setupCanvas(canvas) {
  const ctx = canvas.getContext('2d')
  const state = { w: window.innerWidth, h: window.innerHeight, dpr: 1 }
  const resize = () => {
    state.w = window.innerWidth
    state.h = window.innerHeight
    state.dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(state.w * state.dpr)
    canvas.height = Math.floor(state.h * state.dpr)
    canvas.style.width = `${state.w}px`
    canvas.style.height = `${state.h}px`
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)
  return { ctx, state, resize }
}

function makeSnowSprite() {
  const sprite = document.createElement('canvas')
  sprite.width = 64
  sprite.height = 64
  const ctx = sprite.getContext('2d')
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.28, 'rgba(235,245,255,0.92)')
  gradient.addColorStop(0.62, 'rgba(200,225,255,0.35)')
  gradient.addColorStop(1, 'rgba(180,215,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return sprite
}

export class Snowfall {
  constructor(canvas) {
    this.canvas = canvas
    const { ctx, state } = setupCanvas(canvas)
    this.ctx = ctx
    this.state = state
    this.sprite = makeSnowSprite()
    this.reduced = prefersReducedMotion()
    this.intensity = 1
    this.flakes = []
    this.time = 0
    this.last = performance.now()
    this.count = this.reduced ? 34 : window.innerWidth < 700 ? 72 : 130
    this.createFlakes()
    this.loop = this.loop.bind(this)
    requestAnimationFrame(this.loop)
  }

  createFlakes() {
    const { w, h } = this.state
    this.flakes = Array.from({ length: this.count }, () => this.makeFlake(w, h, true))
  }

  makeFlake(w, h, randomY = false) {
    const depth = Math.random()
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -12,
      r: 1.1 + depth * 3.4,
      speed: (18 + depth * 46) * (this.reduced ? 0.45 : 1),
      drift: 8 + depth * 22,
      phase: Math.random() * Math.PI * 2,
      sway: 0.5 + Math.random() * 1.2,
      alpha: 0.35 + depth * 0.55,
      depth,
    }
  }

  setIntensity(value) {
    this.intensity = value
  }

  loop(now) {
    const dt = Math.min((now - this.last) / 1000, 0.05)
    this.last = now
    this.time += dt

    const { ctx, state } = this
    const { w, h } = state
    ctx.clearRect(0, 0, w, h)

    const wind = Math.sin(this.time * 0.22) * 14
    const boost = this.intensity

    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i]
      f.y += f.speed * boost * dt
      f.x += (Math.sin(this.time * f.sway + f.phase) * f.drift + wind * (0.4 + f.depth)) * dt

      if (f.y > h + 14) {
        const fresh = this.makeFlake(w, h, false)
        this.flakes[i] = fresh
        continue
      }
      if (f.x < -20) f.x = w + 20
      if (f.x > w + 20) f.x = -20

      ctx.globalAlpha = f.alpha
      ctx.drawImage(this.sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2)
    }

    ctx.globalAlpha = 1
    requestAnimationFrame(this.loop)
  }
}

export class Confetti {
  constructor(canvas) {
    this.canvas = canvas
    const { ctx, state } = setupCanvas(canvas)
    this.ctx = ctx
    this.state = state
    this.pieces = []
    this.running = false
    this.rainUntil = 0
    this.rainRate = 0
    this.last = 0
    this.time = 0
    this.reduced = prefersReducedMotion()
    this.maxPieces = this.reduced ? 180 : 620
    this.loop = this.loop.bind(this)
  }

  makePiece(x, y, vx, vy, options = {}) {
    const size = options.size ?? 5 + Math.random() * 7
    return {
      x,
      y,
      vx,
      vy,
      w: size * (0.65 + Math.random() * 0.7),
      h: size * (0.9 + Math.random() * 1.1),
      color: options.color ?? CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: options.shape ?? (Math.random() < 0.18 ? 'circle' : Math.random() < 0.25 ? 'ribbon' : 'rect'),
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 9,
      life: options.life ?? 2.6 + Math.random() * 1.8,
      maxLife: 0,
      gravity: options.gravity ?? 520 + Math.random() * 220,
      drag: 0.985,
      sway: 18 + Math.random() * 38,
      swayPhase: Math.random() * Math.PI * 2,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 4 + Math.random() * 7,
    }
  }

  addPiece(piece) {
    if (this.pieces.length >= this.maxPieces) return
    piece.maxLife = piece.life
    this.pieces.push(piece)
  }

  burst(x, y, count = 60, options = {}) {
    const amount = this.reduced ? Math.ceil(count * 0.35) : count
    const spread = options.spread ?? Math.PI * 2
    const baseAngle = options.angle ?? -Math.PI / 2
    const speedMin = options.speedMin ?? 180
    const speedMax = options.speedMax ?? 620

    for (let i = 0; i < amount; i += 1) {
      const angle = baseAngle + (Math.random() - 0.5) * spread
      const speed = speedMin + Math.random() * (speedMax - speedMin)
      const piece = this.makePiece(
        x + (Math.random() - 0.5) * 24,
        y + (Math.random() - 0.5) * 24,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        { life: 2.2 + Math.random() * 1.8, ...options },
      )
      this.addPiece(piece)
    }
    this.ensureLoop()
  }

  rain(duration = 5200, rate = 95) {
    this.rainUntil = performance.now() + duration
    this.rainRate = this.reduced ? rate * 0.35 : rate
    this.ensureLoop()
  }

  ensureLoop() {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    requestAnimationFrame(this.loop)
  }

  clear() {
    this.pieces = []
    this.rainUntil = 0
    this.ctx.clearRect(0, 0, this.state.w, this.state.h)
  }

  loop(now) {
    const dt = Math.min((now - this.last) / 1000, 0.05)
    this.last = now
    this.time += dt

    const { ctx, state } = this
    const { w, h } = state

    if (now < this.rainUntil) {
      const spawnCount = Math.min(8, Math.max(1, Math.round(this.rainRate * dt)))
      for (let i = 0; i < spawnCount; i += 1) {
        const piece = this.makePiece(
          Math.random() * w,
          -20 - Math.random() * 40,
          (Math.random() - 0.5) * 160,
          90 + Math.random() * 190,
          { life: 4.2 + Math.random() * 2.4, gravity: 150 + Math.random() * 120 },
        )
        this.addPiece(piece)
      }
    }

    ctx.clearRect(0, 0, w, h)

    for (let i = this.pieces.length - 1; i >= 0; i -= 1) {
      const p = this.pieces[i]
      p.life -= dt
      if (p.life <= 0 || p.y > h + 60) {
        this.pieces.splice(i, 1)
        continue
      }

      p.vy += p.gravity * dt
      p.vx *= Math.pow(p.drag, dt * 60)
      p.x += (p.vx + Math.sin(this.time * 2.4 + p.swayPhase) * p.sway) * dt
      p.y += p.vy * dt
      p.rotation += p.vr * dt
      p.wobble += p.wobbleSpeed * dt

      const fade = Math.min(1, p.life / 0.55)
      const flip = 0.25 + Math.abs(Math.cos(p.wobble)) * 0.75

      ctx.save()
      ctx.globalAlpha = fade
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.scale(1, flip)
      ctx.fillStyle = p.color

      if (p.shape === 'circle') {
        ctx.beginPath()
        ctx.arc(0, 0, p.w * 0.55, 0, Math.PI * 2)
        ctx.fill()
      } else if (p.shape === 'ribbon') {
        ctx.fillRect(-p.w * 0.35, -p.h * 1.15, p.w * 0.7, p.h * 2.3)
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      }
      ctx.restore()
    }

    ctx.globalAlpha = 1

    if (this.pieces.length === 0 && now >= this.rainUntil) {
      this.running = false
      ctx.clearRect(0, 0, w, h)
      return
    }

    requestAnimationFrame(this.loop)
  }
}
