"use client"

import { useEffect, type RefObject } from "react"

const limit = (value: number) => Math.min(1, Math.max(-1, value))

/** Drive only the artwork; never transform the hero or the readable foreground UI. */
export function useBloomPointer(heroRef: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const hero = heroRef.current
    if (!enabled || !hero) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const finePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)")
    let bounds: DOMRect | null = null
    let frame = 0
    let previousTime = 0
    let x = 0
    let y = 0
    let targetX = 0
    let targetY = 0

    const clear = () => {
      window.cancelAnimationFrame(frame)
      frame = 0
      previousTime = 0
      bounds = null
      x = y = targetX = targetY = 0
      hero.style.removeProperty("--bloom-point-x")
      hero.style.removeProperty("--bloom-point-y")
    }
    const paint = (time: number) => {
      frame = 0
      const elapsed = previousTime ? Math.min(48, time - previousTime) : 16
      previousTime = time
      // Independent of mouse event rate and of the existing scroll motion.
      const ease = 1 - Math.exp(-elapsed / 87)
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      const moving = Math.abs(targetX - x) > .045 || Math.abs(targetY - y) > .045
      if (!moving) {
        x = targetX
        y = targetY
        previousTime = 0
      }
      hero.style.setProperty("--bloom-point-x", `${x.toFixed(2)}px`)
      hero.style.setProperty("--bloom-point-y", `${y.toFixed(2)}px`)
      if (moving) frame = window.requestAnimationFrame(paint)
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(paint) }
    const refreshBounds = () => { bounds = null }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !finePointer.matches || reduce.matches || document.hidden) return
      bounds ??= hero.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      targetX = limit(2 * (event.clientX - bounds.left) / bounds.width - 1) * 16
      targetY = limit(2 * (event.clientY - bounds.top) / bounds.height - 1) * 11
      schedule()
    }
    const rest = () => {
      refreshBounds()
      targetX = targetY = 0
      if (frame || x !== 0 || y !== 0) schedule()
    }
    const checkMode = () => { if (reduce.matches || !finePointer.matches || document.hidden) clear() }

    hero.addEventListener("pointermove", onMove, { passive: true })
    hero.addEventListener("pointerleave", rest)
    hero.addEventListener("pointercancel", rest)
    window.addEventListener("scroll", refreshBounds, { passive: true })
    window.addEventListener("resize", refreshBounds, { passive: true })
    window.addEventListener("blur", rest)
    reduce.addEventListener("change", checkMode)
    finePointer.addEventListener("change", checkMode)
    document.addEventListener("visibilitychange", checkMode)
    return () => {
      clear()
      hero.removeEventListener("pointermove", onMove)
      hero.removeEventListener("pointerleave", rest)
      hero.removeEventListener("pointercancel", rest)
      window.removeEventListener("scroll", refreshBounds)
      window.removeEventListener("resize", refreshBounds)
      window.removeEventListener("blur", rest)
      reduce.removeEventListener("change", checkMode)
      finePointer.removeEventListener("change", checkMode)
      document.removeEventListener("visibilitychange", checkMode)
    }
  }, [heroRef, enabled])
}
