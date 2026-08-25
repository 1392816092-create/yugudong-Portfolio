"use client"

import { useEffect, useRef } from "react"

type DataStar = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  phase: number
  pulseSpeed: number
  opacity: number
  color: string
  kind: "dot" | "line" | "bit"
  bit: "0" | "1"
  wakeVx: number
  wakeVy: number
  wake: number
}

const colors = [
  "99, 214, 229",
  "130, 164, 255",
  "193, 148, 238",
  "238, 179, 211",
  "239, 202, 123",
]

function createRandom(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

export function DataStarfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext("2d")
    if (!context) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let stars: DataStar[] = []
    let frame = 0
    let width = 1
    let height = 1
    let dpr = 1
    let previousTime = performance.now()
    let previousPointerX = -999
    let previousPointerY = -999
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")

    const buildStars = () => {
      const random = createRandom(Math.round(width * 31 + height * 17))
      const desktopCount = Math.min(260, Math.max(180, Math.floor((width * height) / 5600)))
      const count = width < 720 ? 72 : desktopCount

      stars = Array.from({ length: count }, (_, index) => ({
        x: random() * width,
        y: random() * height,
        vx: (random() - 0.5) * 2.4,
        vy: -0.45 - random() * 1.8,
        size: 0.8 + random() * 1.7,
        phase: random() * Math.PI * 2,
        pulseSpeed: 0.00045 + random() * 0.0011,
        opacity: 0.16 + random() * 0.24,
        color: colors[Math.floor(random() * colors.length)],
        kind: index % 13 === 0 ? "bit" : index % 4 === 0 ? "line" : "dot",
        bit: random() > 0.5 ? "1" : "0",
        wakeVx: 0,
        wakeVy: 0,
        wake: 0,
      }))
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(bounds.width))
      height = Math.max(1, Math.round(bounds.height))
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      buildStars()
      if (reducedMotion.matches) {
        draw(performance.now(), false)
      }
    }

    const draw = (time: number, advance: boolean) => {
      const delta = Math.min(34, time - previousTime)
      previousTime = time
      context.clearRect(0, 0, width, height)

      context.lineWidth = 0.9
      for (let index = 0; index < stars.length - 1; index += 7) {
        const star = stars[index]
        const next = stars[index + 1]
        const distance = Math.hypot(star.x - next.x, star.y - next.y)
        if (distance > 230) continue
        context.strokeStyle = `rgba(${star.color}, ${0.075 * (1 - distance / 230)})`
        context.beginPath()
        context.moveTo(star.x, star.y)
        context.lineTo(next.x, next.y)
        context.stroke()
      }

      stars.forEach((star, index) => {
        if (advance) {
          const wakeDamping = Math.pow(0.955, delta / 16.67)
          const energyDamping = Math.pow(0.94, delta / 16.67)
          star.x += ((star.vx + star.wakeVx) * delta) / 1000
          star.y += ((star.vy + star.wakeVy) * delta) / 1000
          star.wakeVx *= wakeDamping
          star.wakeVy *= wakeDamping
          star.wake *= energyDamping
          if (star.y < -12) star.y = height + 12
          if (star.x < -18) star.x = width + 18
          if (star.x > width + 18) star.x = -18
        }

        const breath = reducedMotion.matches
          ? 0.62
          : 0.42 + ((Math.sin(time * star.pulseSpeed + star.phase) + 1) / 2) * 0.58
        const alpha = Math.min(0.82, star.opacity * breath * (1 + star.wake * 1.15))
        context.fillStyle = `rgba(${star.color}, ${alpha})`
        context.strokeStyle = `rgba(${star.color}, ${alpha})`

        if (star.kind === "line") {
          context.fillRect(star.x, star.y, 6 + star.size * 7, Math.max(0.9, star.size * 0.6))
        } else if (star.kind === "bit") {
          context.font = "8px Inter, Arial, sans-serif"
          context.fillText(star.bit, star.x, star.y)
        } else {
          if (index % 6 === 0 || star.wake > 0.12) {
            context.fillStyle = `rgba(${star.color}, ${alpha * (0.2 + star.wake * 0.18)})`
            context.beginPath()
            context.arc(star.x, star.y, star.size * (3.8 + star.wake * 2.2), 0, Math.PI * 2)
            context.fill()
            context.fillStyle = `rgba(${star.color}, ${alpha})`
          }
          context.beginPath()
          context.arc(star.x, star.y, star.size, 0, Math.PI * 2)
          context.fill()
        }
      })
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (
        event.pointerType === "touch" ||
        reducedMotion.matches ||
        !finePointer.matches
      ) {
        return
      }

      const bounds = canvas.getBoundingClientRect()
      const x = event.clientX - bounds.left
      const y = event.clientY - bounds.top
      if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) return

      if (previousPointerX < 0) {
        previousPointerX = x
        previousPointerY = y
        return
      }

      const moveX = x - previousPointerX
      const moveY = y - previousPointerY
      const moveDistance = Math.hypot(moveX, moveY)
      if (moveDistance < 0.75) return

      const directionX = moveX / moveDistance
      const directionY = moveY / moveDistance
      const normalX = -directionY
      const normalY = directionX
      const segmentLengthSquared = moveX * moveX + moveY * moveY
      const wakeRadius = 132
      const movementEnergy = 0.45 + Math.min(1, moveDistance / 42) * 0.55

      stars.forEach((star) => {
        const projection = Math.max(
          0,
          Math.min(
            1,
            ((star.x - previousPointerX) * moveX + (star.y - previousPointerY) * moveY) /
              segmentLengthSquared,
          ),
        )
        const closestX = previousPointerX + moveX * projection
        const closestY = previousPointerY + moveY * projection
        const offsetX = star.x - closestX
        const offsetY = star.y - closestY
        const distance = Math.hypot(offsetX, offsetY)
        if (distance >= wakeRadius) return

        const side = offsetX * normalX + offsetY * normalY >= 0 ? 1 : -1
        const falloff = Math.pow(1 - distance / wakeRadius, 1.35) * movementEnergy
        const lateralImpulse = (92 + Math.min(78, moveDistance) * 1.35) * falloff
        const trailingImpulse = (24 + Math.min(42, moveDistance) * 0.45) * falloff

        star.wakeVx += normalX * side * lateralImpulse + directionX * trailingImpulse
        star.wakeVy += normalY * side * lateralImpulse + directionY * trailingImpulse
        const wakeSpeed = Math.hypot(star.wakeVx, star.wakeVy)
        if (wakeSpeed > 245) {
          star.wakeVx = (star.wakeVx / wakeSpeed) * 245
          star.wakeVy = (star.wakeVy / wakeSpeed) * 245
        }
        star.wake = Math.min(1, star.wake + falloff * 0.9)
      })

      previousPointerX = x
      previousPointerY = y
    }

    const resetPointer = () => {
      previousPointerX = -999
      previousPointerY = -999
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
      if (reducedMotion.matches) {
        draw(performance.now(), false)
      } else {
        previousTime = performance.now()
        frame = window.requestAnimationFrame(render)
      }
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    syncMotionPreference()
    reducedMotion.addEventListener("change", syncMotionPreference)
    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    window.addEventListener("pointerleave", resetPointer)

    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener("change", syncMotionPreference)
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("pointerleave", resetPointer)
      if (frame) window.cancelAnimationFrame(frame)
      stars = []
    }
  }, [])

  return <canvas className="data-starfield" ref={canvasRef} aria-hidden="true" />
}
