// Procedural "aurora starry night" used as the homepage cover backdrop.
// Everything is painted with Canvas2D so the scene can assemble itself slowly
// instead of arriving as one flat photograph.

type Star = {
  x: number
  y: number
  r: number
  phase: number
  speed: number
  alpha: number
  warm: boolean
}

type Band = {
  base: number
  thick: number
  color: readonly [number, number, number]
  alpha: number
  drift: number
  skew: number
}

type Surface = { element: HTMLCanvasElement; ctx: CanvasRenderingContext2D }

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)
const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp01((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), state | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function surface(width: number, height: number): Surface | null {
  const element = document.createElement("canvas")
  element.width = Math.max(1, Math.round(width))
  element.height = Math.max(1, Math.round(height))
  const ctx = element.getContext("2d")
  return ctx ? { element, ctx } : null
}

// Curtains hang across the sky, light gathering at their hem.
const bands: readonly Band[] = [
  { base: .085, thick: .120, color: [86, 250, 218], alpha: 1.00, drift: .118, skew: 1.0 },
  { base: .185, thick: .105, color: [66, 178, 255], alpha: .74, drift: .082, skew: .84 },
  { base: .290, thick: .100, color: [96, 255, 196], alpha: .62, drift: .101, skew: 1.26 },
  { base: .030, thick: .105, color: [168, 126, 255], alpha: .52, drift: .052, skew: .68 },
]

// Bright vertical folds: a few octaves of sine noise keep the rays irregular.
// `x` is normalised across the frame, so the frequencies below are cycles, not pixels.
function ray(x: number, t: number) {
  const a = .5 + .5 * Math.sin(x * 46.0 + t * .31)
  const b = .5 + .5 * Math.sin(x * 18.0 - t * .19 + 1.3)
  const c = .5 + .5 * Math.sin(x * 92.0 - t * .53 + .6)
  return .05 + .50 * Math.pow(a, 2.6) + .44 * Math.pow(b, 3.6) + .22 * Math.pow(c, 7)
}

const horizon = .663

export type AuroraScene = {
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, time: number, level?: number) => void
}

export function createAuroraScene(): AuroraScene {
  let width = 0
  let height = 0
  let base: Surface | null = null
  let paint: Surface | null = null
  let soft: Surface | null = null
  let stars: Star[] = []

  const build = (nextWidth: number, nextHeight: number) => {
    width = nextWidth
    height = nextHeight
    base = surface(width, height)
    const curtainWidth = Math.min(480, Math.round(width * .5))
    const curtainHeight = Math.max(180, Math.round(height * .68))
    paint = surface(curtainWidth, curtainHeight)
    soft = surface(curtainWidth, curtainHeight)
    stars = []
    if (!base) return
    const ctx = base.ctx
    const random = seeded(0x5eed1a)
    const ridge = height * horizon

    const sky = ctx.createLinearGradient(0, 0, 0, ridge)
    sky.addColorStop(0, "#01030b")
    sky.addColorStop(.28, "#040b20")
    sky.addColorStop(.58, "#071a3a")
    sky.addColorStop(.82, "#0a2a52")
    sky.addColorStop(1, "#10365f")
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, width, ridge)

    // Faint galactic wash so the upper sky is never a flat ramp.
    for (const [cx, cy, radius, color] of [
      [.20, .16, .50, "rgba(88,64,178,.18)"],
      [.80, .09, .44, "rgba(40,140,180,.14)"],
      [.50, .38, .56, "rgba(104,74,182,.10)"],
    ] as const) {
      const wash = ctx.createRadialGradient(width * cx, height * cy, 0, width * cx, height * cy, Math.max(width, height) * radius)
      wash.addColorStop(0, color)
      wash.addColorStop(1, "rgba(0,0,0,0)")
      ctx.fillStyle = wash
      ctx.fillRect(0, 0, width, ridge)
    }

    // Horizon bloom: the warm magenta seam the aurora sits on.
    const bloom = ctx.createRadialGradient(width * .44, ridge, 0, width * .44, ridge, width * .58)
    bloom.addColorStop(0, "rgba(255,118,170,.46)")
    bloom.addColorStop(.24, "rgba(214,92,188,.24)")
    bloom.addColorStop(.60, "rgba(92,96,220,.09)")
    bloom.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = bloom
    ctx.fillRect(0, ridge * .55, width, ridge * .66)

    // Stars: denser high up, thinning into the glow.
    const count = Math.round(width * height / 5200)
    for (let i = 0; i < count; i++) {
      const y = Math.pow(random(), 1.24) * .92
      stars.push({
        x: random(),
        y: y * .93,
        r: .32 + Math.pow(random(), 2.2) * 1.8,
        phase: random() * Math.PI * 2,
        speed: .35 + random() * 1.5,
        alpha: .25 + Math.pow(random(), 1.4) * .9 * (1 - y * .5),
        warm: random() > .88,
      })
    }

    // Far ridge, then the nearer, darker one.
    const ridges: readonly [number, string, number][] = [[.0, "#0a1c36", .5], [.006, "#040d1c", .8]]
    for (const [offset, fill, bite] of ridges) {
      ctx.beginPath()
      ctx.moveTo(0, ridge)
      const steps = 26
      for (let i = 0; i <= steps; i++) {
        const x = width * i / steps
        const noise = Math.sin(i * 1.37 + offset * 40) * .32 + Math.sin(i * .71 + 2.1) * .5 + random() * .3
        const peak = ridge - (height * .012 + Math.abs(noise) * height * .085 * bite)
        ctx.lineTo(x, peak)
      }
      ctx.lineTo(width, ridge)
      ctx.closePath()
      ctx.fillStyle = fill
      ctx.fill()
    }

    // Air lit from the aurora, sitting just above the ridge line.
    const hemGlow = ctx.createLinearGradient(0, ridge - height * .13, 0, ridge)
    hemGlow.addColorStop(0, "rgba(64,196,236,0)")
    hemGlow.addColorStop(.62, "rgba(64,196,236,.08)")
    hemGlow.addColorStop(1, "rgba(126,206,255,.16)")
    ctx.fillStyle = hemGlow
    ctx.fillRect(0, ridge - height * .13, width, height * .13)

    // Water: a colder plane with a lit seam right under the ridge.
    const sea = ctx.createLinearGradient(0, ridge, 0, height)
    sea.addColorStop(0, "#0b2a44")
    sea.addColorStop(.16, "#081c33")
    sea.addColorStop(.6, "#04101f")
    sea.addColorStop(1, "#020812")
    ctx.fillStyle = sea
    ctx.fillRect(0, ridge, width, height - ridge)

    const seam = ctx.createLinearGradient(0, ridge, 0, ridge + height * .05)
    seam.addColorStop(0, "rgba(255,150,196,.30)")
    seam.addColorStop(.4, "rgba(120,220,240,.14)")
    seam.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = seam
    ctx.fillRect(0, ridge, width, height * .05)

    const randomSea = seeded(0x33aa77)
    for (let i = 0; i < 24; i++) {
      const y = ridge + Math.pow(randomSea(), 1.5) * (height - ridge)
      const w = width * (.05 + randomSea() * .3)
      ctx.strokeStyle = `rgba(150,220,240,${.02 + randomSea() * .045})`
      ctx.lineWidth = Math.max(1, height * .0012)
      ctx.beginPath()
      ctx.moveTo(randomSea() * width, y)
      ctx.lineTo(randomSea() * width + w, y)
      ctx.stroke()
    }
  }

  const paintCurtains = (time: number, level: number) => {
    if (!paint || !soft) return false
    const gw = paint.element.width
    const gh = paint.element.height
    const glare = paint.ctx
    glare.setTransform(1, 0, 0, 1, 0, 0)
    glare.globalCompositeOperation = "source-over"
    glare.globalAlpha = 1
    glare.clearRect(0, 0, gw, gh)

    for (const band of bands) {
      const [r, g, b] = band.color
      const drift = time * band.drift
      const top = (nx: number) => (band.base
        + Math.sin(nx * 3.7 + drift * 2.3 + band.skew) * .030
        + Math.sin(nx * 9.4 - drift * 1.7) * .012) * gh
      const hem = (nx: number) => top(nx) + band.thick * gh
        * (.72 + .28 * Math.sin(nx * 5.9 + drift * 3.1 + band.skew * 2))

      const ramp = glare.createLinearGradient(0, band.base * gh, 0, (band.base + band.thick) * gh)
      ramp.addColorStop(0, `rgba(${r},${g},${b},.05)`)
      ramp.addColorStop(.46, `rgba(${r},${g},${b},.50)`)
      ramp.addColorStop(.84, `rgba(${r},${g},${b},1)`)
      ramp.addColorStop(1, `rgba(${r},${g},${b},0)`)

      // 1. A very soft body so the sky behind never shows through the gaps.
      glare.save()
      glare.globalAlpha = .22 * band.alpha * level
      glare.fillStyle = ramp
      const body = new Path2D()
      body.moveTo(0, top(0))
      for (let x = 6; x <= gw; x += 6) body.lineTo(x, top(x / gw))
      for (let x = gw; x >= 0; x -= 6) body.lineTo(x, hem(x / gw))
      body.closePath()
      glare.fill(body)
      glare.restore()

      // 2. Sparse vertical filaments: the folds that make a curtain read as cloth.
      glare.fillStyle = ramp
      const count = 88
      for (let i = 0; i < count; i++) {
        const r1 = Math.abs((Math.sin((i + band.skew * 17) * 12.9898) * 43758.5453) % 1)
        const r2 = Math.abs((Math.sin((i * 7.13 + band.skew * 5) * 78.233) * 24634.6345) % 1)
        const r3 = Math.abs((Math.sin((i * 3.77 + band.skew * 9) * 39.425) * 51273.771) % 1)
        const nx = (r1 + drift * .016 * (r2 - .5)) % 1
        if (nx < .02 || nx > .98) continue
        const shade = ray(nx + band.skew * .19, drift * 6)
        const edge = smoothstep(0, .10, nx) * smoothstep(1, .90, nx)
        const alpha = Math.min(.9, (.16 + .84 * shade) * band.alpha * (.4 + .6 * r3) * edge * level)
        if (alpha < .006) continue
        glare.globalAlpha = alpha
        glare.fillRect(nx * gw, top(nx), 1.6 + r2 * 7.5, hem(nx) - top(nx))
      }
      glare.globalAlpha = 1
    }

    // Feather the buffer vertically so curtains dissolve into the sky instead of
    // ending on a straight shelf.
    glare.globalCompositeOperation = "destination-in"
    const fade = glare.createLinearGradient(0, 0, 0, gh)
    fade.addColorStop(0, "rgba(0,0,0,.35)")
    fade.addColorStop(.14, "rgba(0,0,0,1)")
    fade.addColorStop(.56, "rgba(0,0,0,.92)")
    fade.addColorStop(.72, "rgba(0,0,0,0)")
    glare.fillStyle = fade
    glare.fillRect(0, 0, gw, gh)
    glare.globalCompositeOperation = "source-over"
    glare.globalAlpha = 1

    // Blur the curtain buffer so the folds stay soft after upscaling.
    const wash = soft.ctx
    wash.setTransform(1, 0, 0, 1, 0, 0)
    wash.globalCompositeOperation = "source-over"
    wash.clearRect(0, 0, soft.element.width, soft.element.height)
    wash.filter = "blur(2.2px)"
    wash.drawImage(paint.element, 0, 0)
    wash.filter = "none"
    return true
  }

  return {
    draw(ctx, nextWidth, nextHeight, time, level = 1) {
      if (nextWidth !== width || nextHeight !== height) build(nextWidth, nextHeight)
      if (!base) return
      const strength = clamp01(level)
      const ridge = height * horizon
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      ctx.drawImage(base.element, 0, 0, width, height)

      ctx.globalCompositeOperation = "lighter"
      for (const star of stars) {
        const twinkle = .58 + .42 * Math.sin(time * star.speed + star.phase)
        const alpha = star.alpha * twinkle * (.30 + .70 * strength)
        if (alpha <= .01) continue
        ctx.fillStyle = star.warm ? `rgba(255,232,206,${alpha})` : `rgba(226,240,255,${alpha})`
        ctx.beginPath()
        ctx.arc(star.x * width, star.y * ridge, star.r * (width > 1200 ? 1.2 : .95), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = "source-over"

      if (paintCurtains(time, strength) && soft) {
        ctx.save()
        ctx.globalCompositeOperation = "lighter"
        ctx.globalAlpha = .96 * strength
        ctx.drawImage(soft.element, 0, 0, width, height)
        ctx.restore()
      }

      // Aurora light pooling at the water line.
      ctx.save()
      ctx.globalCompositeOperation = "lighter"
      const pool = ctx.createRadialGradient(width * .46, ridge, 0, width * .46, ridge, width * .58)
      const pulse = .74 + .26 * Math.sin(time * .37)
      pool.addColorStop(0, `rgba(255,138,184,${.18 * strength * pulse})`)
      pool.addColorStop(.34, `rgba(150,120,240,${.09 * strength})`)
      pool.addColorStop(1, "rgba(0,0,0,0)")
      ctx.fillStyle = pool
      ctx.fillRect(0, ridge - height * .09, width, height * .2)
      ctx.restore()

      // The water returns a compressed, wobbling copy of the sky above it.
      if (soft) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, ridge, width, height - ridge)
        ctx.clip()
        ctx.globalCompositeOperation = "lighter"
        const source = soft.element
        for (let y = ridge; y < height; y += 2) {
          const depth = (y - ridge) / (height - ridge)
          const srcY = ridge - (y - ridge) * .56
          if (srcY <= 0) break
          const slice = Math.max(1, (2.6 / height) * source.height)
          const wob = Math.sin((y - ridge) * .042 + time * 1.25) * width * .007 * (1 + depth)
          ctx.globalAlpha = Math.pow(1 - depth, 1.5) * .30 * strength
          ctx.drawImage(source, 0, (srcY / height) * source.height, source.width, slice,
            wob - width * .004, y, width * 1.008, 2.4)
        }
        ctx.restore()
      }
      ctx.globalAlpha = 1

      // Vignette keeps the eye on the middle of the frame.
      const vignette = ctx.createRadialGradient(width * .5, height * .48, Math.min(width, height) * .30,
        width * .5, height * .52, Math.max(width, height) * .82)
      vignette.addColorStop(0, "rgba(0,0,0,0)")
      vignette.addColorStop(.62, "rgba(2,6,16,.20)")
      vignette.addColorStop(1, "rgba(1,4,12,.62)")
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, width, height)
      ctx.globalAlpha = 1
    },
  }
}
