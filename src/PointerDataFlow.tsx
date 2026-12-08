"use client"

import { useEffect, useRef } from "react"

type DataFlowMode = "reveal" | "ambient"

type DataParticle = {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  duration: number
  size: number
  kind: "line" | "block" | "code"
  code: string
  color: string
  layer: "color" | "white" | "white-outer"
}

const codes = ["01", "10", "//", "AI", "PX", "∆", "0x"]
const revealPalette = [
  "#63e6f5",
  "#9cdd72",
  "#f3a6c8",
  "#d9adf3",
  "#ffd27a",
  "#ff8fb1",
]
const ambientPalette = ["#63d6e5", "#8ee9f3", "#d7fbff"]
const editionPalette = ["#44757a", "#79a5a6", "#627c92"]

export function PointerDataFlow({ mode, palette }: { mode: DataFlowMode; palette?: "edition" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    if (reducedMotion.matches || !finePointer.matches) return

    const context = canvas.getContext("2d")
    if (!context) return
    let ambientColors = ambientPalette
    if (palette === "edition") {
      const theme = getComputedStyle(canvas)
      ambientColors = editionPalette.map((fallback, index) =>
        theme.getPropertyValue(`--edition-flow-color-${index + 1}`).trim() || fallback,
      )
    }

    let particles: DataParticle[] = []
    let frame = 0
    let lastFrame = performance.now()
    let lastSpawn = 0
    let lastIdleSpawn = 0
    let lastMove = 0
    let pointerX = -999
    let pointerY = -999
    let previousX = -999
    let previousY = -999
    let cssWidth = 1
    let cssHeight = 1
    let dpr = 1
    const revealSurface = mode === "reveal" ? canvas.closest(".home-reveal") : null

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      cssWidth = Math.max(1, Math.round(bounds.width))
      cssHeight = Math.max(1, Math.round(bounds.height))
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(cssWidth * dpr))
      canvas.height = Math.max(1, Math.round(cssHeight * dpr))
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const createParticle = (
      x: number,
      y: number,
      speedX: number,
      speedY: number,
      index: number,
      layer: "color" | "white" | "white-outer" = "color",
    ): DataParticle => ({
      x,
      y,
      vx: speedX,
      vy: speedY,
      age: 0,
      duration:
        mode === "reveal"
          ? layer === "white"
            ? 380 + Math.random() * 300
            : layer === "white-outer"
              ? 460 + Math.random() * 340
            : 420 + Math.random() * 360
          : 360 + Math.random() * 420,
      size:
        mode === "reveal"
          ? layer === "white"
            ? 2 + Math.random() * 5
            : layer === "white-outer"
              ? 3 + Math.random() * 7
            : 3 + Math.random() * 8
          : 2.5 + Math.random() * 5.5,
      kind: (["line", "block", "code"] as const)[index % 3],
      code: codes[Math.floor(Math.random() * codes.length)],
      color:
        mode === "reveal"
          ? layer === "white" || layer === "white-outer"
            ? "#ffffff"
            : revealPalette[Math.floor(Math.random() * revealPalette.length)]
          : ambientColors[Math.floor(Math.random() * ambientColors.length)],
      layer,
    })

    const spawnRevealFlow = (
      velocityX: number,
      velocityY: number,
      count = 6,
      layer: "color" | "white" | "white-outer" = "color",
    ) => {
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const radius =
          layer === "white"
            ? 100 + Math.random() * 58
            : layer === "white-outer"
              ? 142 + Math.random() * 64
              : 108 + Math.random() * 68
        const tangentSpeed =
          layer === "white"
            ? 7 + Math.random() * 16
            : layer === "white-outer"
              ? 11 + Math.random() * 24
              : 8 + Math.random() * 20
        const x = pointerX + Math.cos(angle) * radius
        const y = pointerY + Math.sin(angle) * radius
        particles.push(
          createParticle(
            x,
            y,
            velocityX * 0.035 - Math.sin(angle) * tangentSpeed + (Math.random() - 0.5) * 14,
            velocityY * 0.025 + Math.cos(angle) * tangentSpeed + (Math.random() - 0.5) * 14,
            index,
            layer,
          ),
        )
      }
    }

    const spawnAmbientFlow = (velocityX: number, velocityY: number) => {
      const speed = Math.hypot(velocityX, velocityY)
      const count = speed > 32 ? 6 : speed > 14 ? 4 : 2
      for (let index = 0; index < count; index += 1) {
        const trailFactor = 0.1 + Math.random() * 0.2
        const perpendicularJitter = (Math.random() - 0.5) * 16
        const normalX = speed > 0 ? -velocityY / speed : 0
        const normalY = speed > 0 ? velocityX / speed : 0
        particles.push(
          createParticle(
            pointerX - velocityX * trailFactor + normalX * perpendicularJitter,
            pointerY - velocityY * trailFactor + normalY * perpendicularJitter,
            -velocityX * 0.035 + (Math.random() - 0.5) * 18,
            -velocityY * 0.025 + (Math.random() - 0.5) * 12,
            index,
          ),
        )
      }
    }

    const drawParticle = (particle: DataParticle) => {
      const progress = Math.min(1, particle.age / particle.duration)
      const opacity =
        (1 - progress) *
        (mode === "reveal"
          ? particle.layer === "white-outer"
            ? 0.98
            : particle.layer === "white"
              ? 0.88
              : 0.76
          : 0.44) *
        Math.min(1, particle.age / 60)

      context.save()
      context.globalAlpha = opacity
      context.fillStyle = particle.color
      context.strokeStyle = particle.color

      if (particle.kind === "line") {
        context.lineWidth = mode === "ambient" ? 1.2 : 1
        context.beginPath()
        context.moveTo(particle.x, particle.y)
        context.lineTo(
          particle.x + particle.size * (mode === "ambient" ? 6 : 4.5),
          particle.y,
        )
        context.stroke()
      } else if (particle.kind === "block") {
        context.fillRect(particle.x, particle.y, particle.size, Math.max(1, particle.size * 0.32))
      } else {
        context.font = `${Math.max(7, particle.size + 3)}px Inter, Arial, sans-serif`
        context.fillText(particle.code, particle.x, particle.y)
      }

      context.restore()
    }

    const drawRevealBoundary = (now: number) => {
      if (pointerX < 0) return

      const idlePulse = 0.72 + Math.sin(now * 0.0042) * 0.12
      const opacity = 0.46 * idlePulse
      context.save()
      context.translate(pointerX, pointerY)
      context.lineWidth = 1
      context.globalAlpha = opacity

      for (let index = 0; index < 8; index += 1) {
        const start = index * 0.79 + now * (index % 2 === 0 ? 0.00036 : -0.00028)
        const radius = 122 + index * 4 + Math.sin(now * 0.003 + index) * 4
        const arcLength = 0.11 + (index % 3) * 0.055
        context.strokeStyle = revealPalette[index % revealPalette.length]
        context.beginPath()
        context.arc(0, 0, radius, start, start + arcLength)
        context.stroke()
      }

      context.globalAlpha = opacity * 0.9
      for (let index = 0; index < 10; index += 1) {
        context.fillStyle = revealPalette[(index + 2) % revealPalette.length]
        const angle = index * 0.69 - now * 0.00022
        const radius = 138 + Math.sin(index * 1.8 + now * 0.002) * 12
        const width = 6 + (index % 4) * 4
        context.save()
        context.rotate(angle)
        context.fillRect(radius, -0.5, width, 1)
        context.restore()
      }

      context.globalAlpha = opacity * 0.64
      for (let index = 0; index < 6; index += 1) {
        context.fillStyle = revealPalette[(index + 1) % revealPalette.length]
        const angle = index * 1.07 + now * 0.00016
        const radius = 154 + ((index * 7) % 18)
        const width = 5 + ((index * 3) % 8)
        const height = 2 + (index % 2)
        context.save()
        context.rotate(angle)
        context.fillRect(radius, -height / 2, width, height)
        context.restore()
      }
      context.restore()
    }

    const render = (now: number) => {
      const delta = Math.min(34, now - lastFrame)
      lastFrame = now
      context.clearRect(0, 0, cssWidth, cssHeight)

      if (mode === "reveal") {
        drawRevealBoundary(now)
        if (pointerX >= 0 && now - lastIdleSpawn > 50) {
          spawnRevealFlow(0, 0, 4, "color")
          spawnRevealFlow(0, 0, 3, "white")
          spawnRevealFlow(0, 0, 2, "white-outer")
          lastIdleSpawn = now
        }
      }

      particles.forEach((particle) => {
        particle.age += delta
        particle.x += (particle.vx * delta) / 1000
        particle.y += (particle.vy * delta) / 1000
        particle.vx *= 0.985
        particle.vy *= 0.985
      })
      particles.filter((particle) => particle.layer === "color").forEach(drawParticle)
      particles.filter((particle) => particle.layer === "white").forEach(drawParticle)
      particles.filter((particle) => particle.layer === "white-outer").forEach(drawParticle)
      particles = particles.filter((particle) => particle.age < particle.duration)

      if (particles.length > 0 || (mode === "reveal" && pointerX >= 0)) {
        frame = window.requestAnimationFrame(render)
      } else {
        frame = 0
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      if (revealSurface && event.target instanceof Node && !revealSurface.contains(event.target)) return
      if (palette === "edition" && event.target instanceof Element
        && event.target.closest(".edition-paper, .edition-header, .site-footer")) {
        previousX = previousY = -999
        return
      }

      const bounds = canvas.getBoundingClientRect()
      const x = mode === "reveal" ? cssWidth / 2 : event.clientX - bounds.left
      const y = mode === "reveal" ? cssHeight / 2 : event.clientY - bounds.top
      if (mode !== "reveal" && (x < 0 || y < 0 || x > bounds.width || y > bounds.height)) return

      const firstRevealMove = mode === "reveal" && pointerX < 0
      pointerX = x
      pointerY = y
      const sourceX = mode === "reveal" ? event.clientX : x
      const sourceY = mode === "reveal" ? event.clientY : y
      const velocityX = previousX < 0 ? 0 : sourceX - previousX
      const velocityY = previousY < 0 ? 0 : sourceY - previousY
      previousX = sourceX
      previousY = sourceY
      lastMove = performance.now()

      if (firstRevealMove) {
        spawnRevealFlow(velocityX, velocityY, 12, "color")
        spawnRevealFlow(velocityX, velocityY, 7, "white")
        spawnRevealFlow(velocityX, velocityY, 5, "white-outer")
      } else if (mode === "ambient" && lastMove - lastSpawn > 25) {
        spawnAmbientFlow(velocityX, velocityY)
        lastSpawn = lastMove
      }

      const maxParticles = mode === "reveal" ? 140 : 85
      if (particles.length > maxParticles) particles.splice(0, particles.length - maxParticles)
      if (!frame) {
        lastFrame = performance.now()
        frame = window.requestAnimationFrame(render)
      }
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener("pointermove", handlePointerMove, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener("pointermove", handlePointerMove)
      if (frame) window.cancelAnimationFrame(frame)
      particles = []
    }
  }, [mode, palette])

  return <canvas className={`pointer-data-flow pointer-data-flow--${mode}`} ref={canvasRef} aria-hidden="true" />
}
