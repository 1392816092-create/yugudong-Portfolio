"use client"

import { useEffect, useRef, type RefObject } from "react"
import { createAuroraScene } from "@/aurora-night"
import { createLiquidGlassRenderer, type GlassStroke, type InkPointer } from "@/liquid-glass-renderer"

type GlassProps = {
  heroRef: RefObject<HTMLElement | null>
}

// The intro overlay announces that the visual space is synced; the cover answers
// by assembling itself. Keep these names in sync with InitialSyncScreen.
const revealEvent = "portfolio:visual-ready"
// The painted plate the cover is built on. The procedural sky stays behind it as
// an instant stand-in, and takes over only if this file cannot be decoded.
const coverPlate = "/assets/home/aurora/aurora-night.webp"
const plateWaitMs = 1600
const inkDelayMs = 480
const inkFadeMs = 1400
const auroraIntervalMs = 64

function paintTitleInk(ink: HTMLCanvasElement, art: HTMLCanvasElement, hero: HTMLElement) {
  const title = hero.querySelector<HTMLElement>(".bloom-cover-title")
  if (!title) return null
  const viewport = hero.getBoundingClientRect()
  const block = title.getBoundingClientRect()
  if (!viewport.width || !viewport.height || !block.width || !block.height) return null
  ink.width = art.width
  ink.height = art.height
  const ctx = ink.getContext("2d")
  if (!ctx) return null
  const scale = art.width / viewport.width
  ctx.clearRect(0, 0, ink.width, ink.height)
  ctx.scale(scale, art.height / viewport.height)
  const style = getComputedStyle(title)
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.fillStyle = style.color
  ctx.textBaseline = "alphabetic"
  ctx.shadowColor = "rgba(6, 15, 28, .55)"
  ctx.shadowBlur = 11 * scale
  ctx.shadowOffsetY = 2 * scale
  let painted = false
  for (const letter of title.querySelectorAll<HTMLElement>("[data-glass-letter]")) {
    const baseline = letter.querySelector(".bloom-glass-baseline")
    if (!baseline || !letter.textContent?.trim()) continue
    ctx.fillText(letter.textContent, letter.getBoundingClientRect().left - viewport.left,
      baseline.getBoundingClientRect().top - viewport.top)
    painted = true
  }
  if (!painted) return null
  const margin = 24
  return {
    width: viewport.width, height: viewport.height,
    rect: [
      (block.left - viewport.left - margin) / viewport.width,
      1 - (block.bottom - viewport.top + margin) / viewport.height,
      (block.right - viewport.left + margin) / viewport.width,
      1 - (block.top - viewport.top - margin) / viewport.height,
    ] as const,
  }
}

export function HomeLiquidGlass({ heroRef }: GlassProps) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLCanvasElement>(null)
  const glassRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const hero = heroRef.current, scene = sceneRef.current, art = artRef.current, glass = glassRef.current
    if (!hero || !scene || !art || !glass) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const ctx = art.getContext("2d", { alpha: false })
    if (!ctx) return
    const aurora = createAuroraScene()
    const plate = new Image()
    let plateReady = false
    const ink = document.createElement("canvas")
    const pointer: InkPointer = { x: .5, y: .5, dx: 1, dy: 0, strength: 0 }
    let renderer: ReturnType<typeof createLiquidGlassRenderer> = null
    let frame = 0, resizeFrame = 0, inkFrame = 0, previous = 0, auroraAt = 0
    let started = performance.now(), revealAt = 0, inkAt = 0
    let cancelled = false, lost = false, revealTimer = 0
    let bounds: DOMRect | undefined
    let feel = 0
    let lastPoint: readonly [number, number] | undefined
    const strokes: GlassStroke[] = []
    hero.dataset.homeVisualReady = "false"

    // Portrait viewports keep the left-hand curtain instead of the frame centre.
    const drawPlate = () => {
      const sw = plate.naturalWidth, sh = plate.naturalHeight
      if (!sw || !sh) return false
      const scale = Math.max(art.width / sw, art.height / sh)
      const dw = sw * scale, dh = sh * scale
      const focusX = art.width / art.height < 1.1 ? .40 : .5
      ctx.drawImage(plate, (art.width - dw) * focusX, (art.height - dh) * .5, dw, dh)
      // Quiet the pixels under the type inside the canvas: the glass ink is
      // composited by the shader, so a DOM scrim would grey the lettering out.
      const w = art.width, h = art.height
      const halo = ctx.createRadialGradient(w * .5, h * .31, 0, w * .5, h * .31, Math.max(w, h) * .48)
      halo.addColorStop(0, "rgba(4,9,20,.46)")
      halo.addColorStop(.55, "rgba(4,9,20,.18)")
      halo.addColorStop(1, "rgba(4,9,20,0)")
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, w, h)
      const foot = ctx.createLinearGradient(0, h * .70, 0, h)
      foot.addColorStop(0, "rgba(3,7,16,0)")
      foot.addColorStop(.55, "rgba(3,7,16,.26)")
      foot.addColorStop(1, "rgba(2,5,12,.60)")
      ctx.fillStyle = foot
      ctx.fillRect(0, h * .70, w, h * .30)
      const corners = ctx.createRadialGradient(w * .5, h * .5, Math.min(w, h) * .34,
        w * .5, h * .52, Math.max(w, h) * .78)
      corners.addColorStop(0, "rgba(0,0,0,0)")
      corners.addColorStop(1, "rgba(2,6,14,.42)")
      ctx.fillStyle = corners
      ctx.fillRect(0, 0, w, h)
      return true
    }

    const paintArt = (now: number) => {
      if (plateReady && drawPlate()) return
      // Stand-in until the plate arrives: fully lit, because the overlay covers it.
      aurora.draw(ctx, art.width, art.height, Math.max(4, (now - started) / 1000), 1)
    }

    const markReady = () => { if (!cancelled) hero.dataset.homeVisualReady = "true" }

    const stop = () => {
      window.cancelAnimationFrame(frame)
      frame = previous = 0
      pointer.strength = 0
    }
    const show = (mode: "image" | "static" | "webgl") => { scene.dataset.glassRenderer = mode }

    const syncInk = () => {
      window.cancelAnimationFrame(inkFrame)
      inkFrame = 0
      if (cancelled || lost || reduced.matches || !revealAt) return
      if (!renderer) {
        scene.dataset.glassInk = "dom"
        return
      }
      try {
        const title = paintTitleInk(ink, art, hero)
        if (title && renderer.setInk(ink, title.rect, title.width, title.height)) {
          scene.dataset.glassInk = "glass"
          renderer.setInkFade(inkAt ? 1 : 0)
          inkAt ||= performance.now()
          return
        }
      } catch { /* Keep the live heading if text composition is unavailable. */ }
      scene.dataset.glassInk = "dom"
      renderer.setInkFade(1)
    }
    const requestInk = () => { if (!inkFrame && !cancelled) inkFrame = window.requestAnimationFrame(syncInk) }

    const animate = (now: number) => {
      frame = 0
      if (!renderer || document.hidden || reduced.matches || lost || cancelled) return
      const elapsed = previous ? now - previous : 24
      if (!previous || elapsed >= 23) {
        previous = now
        const dt = Math.min(elapsed, 50) / 1000
        const current = strokes.splice(0)
        const newest = current.at(-1)
        if (newest && bounds) {
          const [fromX, fromY, toX, toY] = newest
          const dx = (toX - fromX) * bounds.width, dy = (toY - fromY) * bounds.height
          const speed = Math.max(.01, Math.hypot(dx, dy))
          pointer.x = toX
          pointer.y = toY
          pointer.dx = dx / speed
          pointer.dy = dy / speed
          pointer.strength = Math.max(pointer.strength, Math.min(1, .28 + speed * .092))
        } else {
          pointer.strength *= Math.exp(-dt * 3.9)
        }
        // Ease the facet highlights in and out instead of switching them.
        const feelRate = pointer.strength > feel ? 10 : 4.5
        feel += (pointer.strength - feel) * (1 - Math.exp(-dt * feelRate))
        renderer.setTouch(feel)
        if (!plateReady && now - auroraAt >= auroraIntervalMs) {
          auroraAt = now
          paintArt(now)
          renderer.refreshArt(art)
        }
        if (inkAt) {
          renderer.setInkFade(Math.max(0, Math.min(1, (now - inkAt - inkDelayMs) / inkFadeMs)))
        }
        renderer.paint((now - started) / 1000, dt, current, pointer)
      }
      frame = window.requestAnimationFrame(animate)
    }

    const startGlass = () => {
      stop()
      if (lost || reduced.matches || document.hidden) {
        show("static")
        syncInk()
        return
      }
      try {
        renderer ??= createLiquidGlassRenderer(glass)
        if (!renderer?.setArt(art)) {
          show("static")
          syncInk()
          return
        }
        // The night sky is a photographic plate, not a collage: keep the
        // refraction as a soft liquid veil instead of a folded-glass pattern.
        renderer.setCalm(1)
        syncInk()
        renderer.paint((performance.now() - started) / 1000, .025, [], pointer)
        show("webgl")
        frame = window.requestAnimationFrame(animate)
      } catch {
        show("static")
        syncInk()
      }
    }

    const fit = () => {
      resizeFrame = 0
      bounds = undefined
      if (cancelled || !scene.clientWidth || !scene.clientHeight) return
      const { clientWidth: w, clientHeight: h } = scene
      const scale = Math.min(window.devicePixelRatio || 1, 1.4, 1500 / Math.max(w, h))
      art.width = Math.max(1, Math.round(w * scale))
      art.height = Math.max(1, Math.round(h * scale))
      paintArt(performance.now())
      startGlass()
    }
    const requestFit = () => { if (!resizeFrame) resizeFrame = window.requestAnimationFrame(fit) }

    const move = (event: PointerEvent) => {
      if (reduced.matches || lost || (event.pointerType === "touch" && !event.isPrimary)) return
      bounds ??= hero.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      const limit = (v: number) => Math.max(0, Math.min(1, v))
      const point = [limit((event.clientX - bounds.left) / bounds.width),
        1 - limit((event.clientY - bounds.top) / bounds.height)] as const
      const start = event.type === "pointerdown" ? [point[0] - .010, point[1] - .009] as const : lastPoint
      if (start && Math.hypot(point[0] - start[0], point[1] - start[1]) > .0002) {
        if (strokes.length >= 6) {
          const tail = strokes[5]
          strokes[5] = [tail[0], tail[1], ...point]
        } else strokes.push([...start, ...point])
      }
      lastPoint = point
    }
    const rest = () => { lastPoint = undefined }
    const endTouch = (event: PointerEvent) => { if (event.pointerType === "touch") rest() }
    const onLost = (event: Event) => {
      event.preventDefault()
      lost = true
      renderer = null
      stop()
      show("static")
      scene.dataset.glassInk = "dom"
    }
    const onRestored = () => { lost = false; startGlass() }
    const onVisibility = () => {
      if (document.hidden) stop()
      else if (renderer && scene.dataset.glassRenderer === "webgl") frame = window.requestAnimationFrame(animate)
      else startGlass()
    }

    const reveal = () => {
      if (cancelled || revealAt) return
      window.clearTimeout(revealTimer)
      revealAt = performance.now()
      hero.dataset.reveal = "on"
      requestInk()
      if (reduced.matches) scene.dataset.glassInk = "dom"
    }
    const armReveal = () => {
      if (document.documentElement.classList.contains("visual-sync-complete")) {
        window.requestAnimationFrame(() => window.requestAnimationFrame(reveal))
        return
      }
      window.addEventListener(revealEvent, reveal, { once: true })
      // Never leave the cover blank if the intro overlay is skipped by an error.
      revealTimer = window.setTimeout(reveal, 5200)
    }

    const resize = new ResizeObserver(requestFit)
    resize.observe(scene)
    const title = hero.querySelector(".bloom-cover-title")
    const titleSize = new ResizeObserver(requestInk)
    const titleText = new MutationObserver(requestInk)
    if (title) {
      titleSize.observe(title)
      titleText.observe(title, { subtree: true, characterData: true, childList: true })
    }
    void document.fonts?.ready.then(requestInk)
    hero.addEventListener("pointermove", move, { passive: true })
    hero.addEventListener("pointerdown", move, { passive: true })
    hero.addEventListener("pointerleave", rest)
    hero.addEventListener("pointercancel", rest)
    hero.addEventListener("pointerup", endTouch)
    reduced.addEventListener("change", startGlass)
    glass.addEventListener("webglcontextlost", onLost)
    glass.addEventListener("webglcontextrestored", onRestored)
    document.addEventListener("visibilitychange", onVisibility)
    requestFit()

    const onPlate = () => {
      if (cancelled) return
      plateReady = true
      paintArt(performance.now())
      renderer?.refreshArt(art)
      markReady()
    }
    plate.decoding = "async"
    plate.addEventListener("load", onPlate, { once: true })
    plate.addEventListener("error", () => { markReady() }, { once: true })
    plate.src = coverPlate
    if (plate.complete && plate.naturalWidth) onPlate()
    const plateTimer = window.setTimeout(markReady, plateWaitMs)

    armReveal()
    return () => {
      cancelled = true
      stop()
      window.clearTimeout(revealTimer)
      window.clearTimeout(plateTimer)
      window.cancelAnimationFrame(resizeFrame)
      window.cancelAnimationFrame(inkFrame)
      window.removeEventListener(revealEvent, reveal)
      resize.disconnect()
      titleSize.disconnect()
      titleText.disconnect()
      renderer?.dispose()
      hero.removeEventListener("pointermove", move)
      hero.removeEventListener("pointerdown", move)
      hero.removeEventListener("pointerleave", rest)
      hero.removeEventListener("pointercancel", rest)
      hero.removeEventListener("pointerup", endTouch)
      reduced.removeEventListener("change", startGlass)
      glass.removeEventListener("webglcontextlost", onLost)
      glass.removeEventListener("webglcontextrestored", onRestored)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [heroRef])

  return (
    <div className="bloom-glass-scene" ref={sceneRef} data-glass-renderer="image" data-glass-ink="pending" aria-hidden="true">
      <canvas className="bloom-glass-art" ref={artRef} />
      <canvas className="bloom-glass-refraction" ref={glassRef} />
    </div>
  )
}
