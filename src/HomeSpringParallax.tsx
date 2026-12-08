"use client"

import { useEffect, type RefObject } from "react"

const scrollProperties = [
  "--spring-far-y",
  "--spring-near-left-y",
  "--spring-near-right-y",
  "--spring-far-opacity",
  "--spring-near-opacity",
] as const

export function HomeSpringParallax({ heroRef }: { heroRef: RefObject<HTMLElement | null> }) {
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const compact = window.matchMedia("(max-width: 720px)")
    let frame = 0
    let previousDistance = -1
    let heroHeight = hero.offsetHeight

    const reset = () => scrollProperties.forEach((property) => hero.style.removeProperty(property))

    const draw = () => {
      frame = 0
      if (reducedMotion.matches) return

      const distance = Math.min(heroHeight, Math.max(window.scrollY, 0))
      if (distance === previousDistance) return
      previousDistance = distance

      const isCompact = compact.matches
      const travel = distance * (isCompact ? 0.64 : 1)
      const progress = Math.min(1, distance / Math.max(1, Math.min(heroHeight * 0.42, 260)))
      const fade = 1 - (1 - progress) ** 2

      hero.style.setProperty("--spring-far-y", `${travel * 0.24}px`)
      hero.style.setProperty("--spring-near-left-y", `${36 - travel * 0.31}px`)
      hero.style.setProperty("--spring-near-right-y", `${48 - travel * 0.48}px`)
      hero.style.setProperty("--spring-far-opacity", String(0.11 + fade * 0.08))
      hero.style.setProperty("--spring-near-opacity", String(0.08 + fade * (isCompact ? 0.51 : 0.64)))
    }

    const requestDraw = () => {
      if (!frame && !reducedMotion.matches) frame = window.requestAnimationFrame(draw)
    }

    const measure = () => {
      heroHeight = hero.offsetHeight
      previousDistance = -1
      requestDraw()
    }

    const onMotionChange = () => {
      if (reducedMotion.matches) {
        if (frame) window.cancelAnimationFrame(frame)
        frame = 0
        reset()
      } else {
        measure()
      }
    }

    window.addEventListener("scroll", requestDraw, { passive: true })
    window.addEventListener("resize", measure, { passive: true })
    reducedMotion.addEventListener("change", onMotionChange)
    requestDraw()

    return () => {
      window.removeEventListener("scroll", requestDraw)
      window.removeEventListener("resize", measure)
      reducedMotion.removeEventListener("change", onMotionChange)
      if (frame) window.cancelAnimationFrame(frame)
      reset()
    }
  }, [heroRef])

  return (
    <>
      <div className="home-spring-plane home-spring-plane--far" aria-hidden="true">
        <span className="home-spring-shoot" />
      </div>
      <div className="home-spring-plane home-spring-plane--left" aria-hidden="true">
        <span className="home-spring-shoot" />
      </div>
      <div className="home-spring-plane home-spring-plane--right" aria-hidden="true">
        <span className="home-spring-shoot" />
      </div>
    </>
  )
}
