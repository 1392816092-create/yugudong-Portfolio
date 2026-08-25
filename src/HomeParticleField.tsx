"use client"

import { useEffect, useRef } from "react"

type HomeParticle = {
  x: number
  y: number
  vx: number
  vy: number
  baseVx: number
  baseVy: number
  size: number
  length: number
  phase: number
  pulseSpeed: number
  opacity: number
  color: string
  kind: "dust" | "data" | "bit"
  bit: "0" | "1"
  energy: number
}

const palette = [
  "247, 245, 239",
  "247, 245, 239",
  "247, 245, 239",
  "99, 230, 245",
  "243, 166, 200",
  "217, 173, 243",
  "255, 210, 122",
]

function createRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

export function HomeParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const hero = canvas?.closest(".home-reveal")
    if (!canvas || !(hero instanceof HTMLElement)) return

    const context = canvas.getContext("2d")
    if (!context) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let particles: HomeParticle[] = []
    let width = 1
    let height = 1
    let dpr = 1
    let frame = 0
    let previousTime = performance.now()

    const buildParticles = () => {
      const random = createRandom(Math.round(width * 23 + height * 41))
      const desktopCount = Math.min(210, Math.max(142, Math.floor((width * height) / 7200)))
      const count = width < 720 ? 58 : desktopCount

      particles = Array.from({ length: count }, (_, index) => {
        const baseVx = 2 + random() * 7
        const baseVy = -2.5 + random() * 5
        return {
          x: random() * width,
          y: random() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          size: 0.55 + random() * 1.45,
          length: 5 + random() * 14,
          phase: random() * Math.PI * 2,
          pulseSpeed: 0.00045 + random() * 0.001,
          opacity: 0.14 + random() * 0.28,
          color: palette[Math.floor(random() * palette.length)],
          kind: index % 17 === 0 ? "bit" : index % 7 === 0 ? "data" : "dust",
          bit: random() > 0.5 ? "1" : "0",
          energy: 0,
        }
      })
    }

    const readRevealPosition = () => {
      const style = getComputedStyle(hero)
      return {
        x: Number.parseFloat(style.getPropertyValue("--reveal-x")),
        y: Number.parseFloat(style.getPropertyValue("--reveal-y")),
      }
    }

    const draw = (time: number, advance: boolean) => {
      const delta = Math.min(34, Math.max(0, time - previousTime))
      const step = delta / 1000
      previousTime = time
      context.clearRect(0, 0, width, height)

      const reveal = readRevealPosition()
      const revealActive =
        Number.isFinite(reveal.x) &&
        Number.isFinite(reveal.y) &&
        reveal.x > -200 &&
        reveal.y > -200

      particles.forEach((particle, index) => {
        let influence = 0
        if (revealActive) {
          const offsetX = particle.x - reveal.x
          const offsetY = particle.y - reveal.y
          const distance = Math.hypot(offsetX, offsetY)
          influence = Math.max(0, 1 - distance / 205)

          if (advance && influence > 0 && distance > 0.1) {
            const normalX = offsetX / distance
            const normalY = offsetY / distance
            const tangentX = -normalY
            const tangentY = normalX
            particle.vx += (normalX * 13 + tangentX * 9) * influence * step
            particle.vy += (normalY * 13 + tangentY * 9) * influence * step
          }
        }

        if (advance) {
          const settle = 1 - Math.pow(0.975, delta / 16.67)
          particle.vx += (particle.baseVx - particle.vx) * settle
          particle.vy += (particle.baseVy - particle.vy) * settle
          particle.energy += (influence - particle.energy) * Math.min(1, delta / 130)
          particle.x += particle.vx * step
          particle.y += particle.vy * step

          if (particle.x > width + 24) particle.x = -24
          if (particle.x < -24) particle.x = width + 24
          if (particle.y > height + 24) particle.y = -24
          if (particle.y < -24) particle.y = height + 24
        } else {
          particle.energy = influence
        }

        const breath = reducedMotion.matches
          ? 0.72
          : 0.48 + ((Math.sin(time * particle.pulseSpeed + particle.phase) + 1) / 2) * 0.52
        const alpha = Math.min(
          0.78,
          particle.opacity * breath * (1 + particle.energy * 1.25),
        )

        context.fillStyle = `rgba(${particle.color}, ${alpha})`
        context.strokeStyle = `rgba(${particle.color}, ${alpha})`

        if (particle.kind === "data") {
          context.lineWidth = Math.max(0.75, particle.size * 0.58)
          context.beginPath()
          context.moveTo(particle.x, particle.y)
          context.lineTo(particle.x + particle.length, particle.y - particle.length * 0.08)
          context.stroke()
        } else if (particle.kind === "bit") {
          context.font = `${7 + particle.size}px Inter, Arial, sans-serif`
          context.fillText(particle.bit, particle.x, particle.y)
        } else {
          if (particle.energy > 0.16 || index % 19 === 0) {
            context.fillStyle = `rgba(${particle.color}, ${alpha * 0.18})`
            context.beginPath()
            context.arc(
              particle.x,
              particle.y,
              particle.size * (3.2 + particle.energy * 2.2),
              0,
              Math.PI * 2,
            )
            context.fill()
            context.fillStyle = `rgba(${particle.color}, ${alpha})`
          }
          context.beginPath()
          context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
          context.fill()
        }
      })
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(bounds.width))
      height = Math.max(1, Math.round(bounds.height))
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      buildParticles()
      if (reducedMotion.matches) draw(performance.now(), false)
    }

    const render = (time: number) => {
      if (reducedMotion.matches) {
        draw(time, false)
        frame = 0
        return
      }
      draw(time, true)
      frame = window.requestAnimationFrame(render)
    }

    const syncMotionPreference = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
      previousTime = performance.now()
      if (reducedMotion.matches) {
        draw(previousTime, false)
      } else {
        frame = window.requestAnimationFrame(render)
      }
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    syncMotionPreference()
    reducedMotion.addEventListener("change", syncMotionPreference)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener("change", syncMotionPreference)
      if (frame) window.cancelAnimationFrame(frame)
      particles = []
    }
  }, [])

  return <canvas className="home-particle-field" ref={canvasRef} aria-hidden="true" />
}
