"use client"

// Verbatim copy of the deployed cover hero (src/App.tsx in the live project),
// kept in its own module so the home page can be restored without touching it.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"

import { BlurText } from "@/BlurText"
import { HomeParticleField } from "@/HomeParticleField"
import { PointerDataFlow } from "@/PointerDataFlow"
import type { SiteContent } from "@/site-content"

function ArrowGlyph() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

const optimizedHomeImages: Record<string, { avif: string; webp: string }> = {
  "/assets/home/base.png": {
    avif:
      "/assets/home/optimized-v1/base-1600.avif 1600w, /assets/home/optimized-v1/base-2560.avif 2560w, /assets/home/optimized-v1/base-3840.avif 3840w",
    webp:
      "/assets/home/optimized-v1/base-1600.webp 1600w, /assets/home/optimized-v1/base-2560.webp 2560w, /assets/home/optimized-v1/base-3840.webp 3840w",
  },
  "/assets/home/reveal.png": {
    avif:
      "/assets/home/optimized-v1/reveal-1600.avif 1600w, /assets/home/optimized-v1/reveal-2560.avif 2560w, /assets/home/optimized-v1/reveal-3840.avif 3840w",
    webp:
      "/assets/home/optimized-v1/reveal-1600.webp 1600w, /assets/home/optimized-v1/reveal-2560.webp 2560w, /assets/home/optimized-v1/reveal-3840.webp 3840w",
  },
}

function HomeRevealPicture({
  src,
  alt,
  className,
  imageRef,
  fetchPriority = "auto",
  onLoad,
  onError,
}: {
  src: string
  alt: string
  className: string
  imageRef?: RefObject<HTMLImageElement | null>
  fetchPriority?: "high" | "low" | "auto"
  onLoad?: () => void
  onError?: () => void
}) {
  const optimized = optimizedHomeImages[src]
  const image = (
    <img
      ref={imageRef}
      className={className}
      src={src}
      alt={alt}
      draggable={false}
      decoding="async"
      fetchPriority={fetchPriority}
      onLoad={onLoad}
      onError={onError}
    />
  )

  if (!optimized) return image

  return (
    <picture className="home-reveal-picture">
      <source type="image/avif" srcSet={optimized.avif} sizes="100vw" />
      <source type="image/webp" srcSet={optimized.webp} sizes="100vw" />
      {image}
    </picture>
  )
}

export function HomeRevealHero({ site }: { site: SiteContent }) {
  const heroRef = useRef<HTMLElement>(null)
  const baseImageRef = useRef<HTMLImageElement>(null)
  const [baseReady, setBaseReady] = useState(false)
  const [revealRequested, setRevealRequested] = useState(false)
  const [revealReady, setRevealReady] = useState(false)

  useEffect(() => {
    setBaseReady(false)
    setRevealRequested(false)
    setRevealReady(false)
    const image = baseImageRef.current
    if (image?.complete && image.naturalWidth > 0) setBaseReady(true)
  }, [site.home.baseImage, site.home.revealImage])

  useEffect(() => {
    if (!baseReady) return
    const hero = heroRef.current
    if (!hero) return

    const requestReveal = () => setRevealRequested(true)
    const timer = window.setTimeout(requestReveal, 320)
    hero.addEventListener("pointermove", requestReveal, { once: true, passive: true })
    return () => {
      window.clearTimeout(timer)
      hero.removeEventListener("pointermove", requestReveal)
    }
  }, [baseReady])

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    if (reducedMotion.matches || !finePointer.matches) return

    let targetX = -999
    let targetY = -999
    let currentX = -999
    let currentY = -999
    let frame = 0
    let movementTimer = 0

    const render = () => {
      currentX += (targetX - currentX) * 0.085
      currentY += (targetY - currentY) * 0.085
      hero.style.setProperty("--reveal-x", `${currentX}px`)
      hero.style.setProperty("--reveal-y", `${currentY}px`)
      if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
        frame = window.requestAnimationFrame(render)
      } else {
        frame = 0
      }
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      const bounds = hero.getBoundingClientRect()
      targetX = event.clientX - bounds.left
      targetY = event.clientY - bounds.top
      if (currentX < -900) {
        currentX = targetX
        currentY = targetY
      }
      hero.classList.add("is-data-active", "is-data-moving")
      window.clearTimeout(movementTimer)
      movementTimer = window.setTimeout(() => hero.classList.remove("is-data-moving"), 120)
      if (!frame) frame = window.requestAnimationFrame(render)
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", handlePointerMove)
      window.clearTimeout(movementTimer)
      hero.classList.remove("is-data-active", "is-data-moving")
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  // Touch devices have no cursor, so a soft spotlight drifts along a random
  // path and uncovers the flowering layer underneath as it goes.
  useEffect(() => {
    if (!revealReady) return
    const hero = heroRef.current
    if (!hero) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)")
    const wideViewport = window.matchMedia("(min-width: 721px)")
    if (reducedMotion.matches) return
    if (finePointer.matches && wideViewport.matches) return

    let bounds = hero.getBoundingClientRect()
    // keep the spotlight inside the band the trunk actually occupies
    const band = (b: DOMRect) => ({
      left: b.width * 0.1,
      right: b.width * 0.9,
      top: b.height * 0.22,
      bottom: b.height * 0.68,
    })
    let area = band(bounds)
    let x = (area.left + area.right) / 2
    let y = (area.top + area.bottom) / 2
    hero.style.setProperty("--reveal-x", `${x}px`)
    hero.style.setProperty("--reveal-y", `${y}px`)
    let targetX = x
    let targetY = y
    let switchAt = performance.now() + 1600
    let frame = 0
    let tickCount = 0

    const pickTarget = (now: number) => {
      area = band(bounds)
      targetX = area.left + Math.random() * Math.max(1, area.right - area.left)
      targetY = area.top + Math.random() * Math.max(1, area.bottom - area.top)
      switchAt = now + 2600 + Math.random() * 2400
    }

    const tick = (now: number) => {
      if (now > switchAt) pickTarget(now)
      if (++tickCount % 60 === 0) bounds = hero.getBoundingClientRect()

      x += (targetX - x) * 0.018
      y += (targetY - y) * 0.018
      hero.style.setProperty("--reveal-x", `${x.toFixed(1)}px`)
      hero.style.setProperty("--reveal-y", `${y.toFixed(1)}px`)
      frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [revealReady])

  // The gate is pulled toward the cursor and the type drifts a few pixels
  // against it, which gives the cover a little physical weight.
  useEffect(() => {
    if (!revealReady) return
    const hero = heroRef.current
    if (!hero) return
    const gate = hero.querySelector<HTMLElement>(".home-gate__link")
    const title = hero.querySelector<HTMLElement>(".home-reveal-title")
    const meta = hero.querySelector<HTMLElement>(".home-reveal-positioning")
    if (!gate) return
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return

    let frame = 0
    let gateX = 0, gateY = 0, gateTX = 0, gateTY = 0
    let driftX = 0, driftY = 0, driftTX = 0, driftTY = 0

    const render = () => {
      gateX += (gateTX - gateX) * 0.12
      gateY += (gateTY - gateY) * 0.12
      driftX += (driftTX - driftX) * 0.06
      driftY += (driftTY - driftY) * 0.06
      gate.style.transform = `translate3d(${gateX.toFixed(2)}px, ${gateY.toFixed(2)}px, 0)`
      if (title) title.style.transform = `translate3d(${driftX.toFixed(2)}px, ${(driftY * 0.5).toFixed(2)}px, 0)`
      if (meta) meta.style.transform = `translate3d(${driftX.toFixed(2)}px, ${(driftY * 0.35).toFixed(2)}px, 0)`

      const busy =
        Math.abs(gateTX - gateX) > 0.1 || Math.abs(gateTY - gateY) > 0.1 ||
        Math.abs(driftTX - driftX) > 0.1 || Math.abs(driftTY - driftY) > 0.1
      frame = busy ? window.requestAnimationFrame(render) : 0
    }

    const handleMove = (event: PointerEvent) => {
      const box = hero.getBoundingClientRect()
      const ring = gate.getBoundingClientRect()
      const dx = event.clientX - (ring.left + ring.width / 2)
      const dy = event.clientY - (ring.top + ring.height / 2)
      const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 300)
      gateTX = dx * 0.14 * pull
      gateTY = dy * 0.14 * pull
      driftTX = ((event.clientX - box.left) / box.width - 0.5) * -12
      driftTY = ((event.clientY - box.top) / box.height - 0.5) * -8
      if (!frame) frame = window.requestAnimationFrame(render)
    }

    window.addEventListener("pointermove", handleMove, { passive: true })
    return () => {
      window.removeEventListener("pointermove", handleMove)
      if (frame) window.cancelAnimationFrame(frame)
      gate.style.transform = ""
      if (title) title.style.transform = ""
      if (meta) meta.style.transform = ""
    }
  }, [revealReady])

  const imageStyle = {
    "--home-image-position": site.home.imagePosition,
    "--home-image-position-mobile": site.home.mobileImagePosition,
  } as CSSProperties

  return (
    <section
      className={`home-reveal${revealReady ? " is-reveal-ready" : ""}`}
      ref={heroRef}
      style={imageStyle}
    >
      <div className="home-reveal-media">
        <HomeRevealPicture
          className="home-reveal-image home-reveal-image--base"
          src={site.home.baseImage}
          alt={site.home.baseImageAlt}
          imageRef={baseImageRef}
          fetchPriority="high"
          onLoad={() => setBaseReady(true)}
          onError={() => setBaseReady(true)}
        />
        {revealRequested && (
          <div className="home-reveal-layer">
            <HomeRevealPicture
              className="home-reveal-image"
              src={site.home.revealImage}
              alt={site.home.revealImageAlt}
              fetchPriority="low"
              onLoad={() => setRevealReady(true)}
            />
          </div>
        )}
        {revealReady && (
          <div className="home-reveal-fragments" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div className={`home-reveal-fragment home-reveal-fragment--${index + 1}`} key={index}>
                <HomeRevealPicture
                  className="home-reveal-image"
                  src={site.home.revealImage}
                  alt=""
                  fetchPriority="low"
                />
              </div>
            ))}
          </div>
        )}
      </div>
      {baseReady && (
        <>
          <HomeParticleField />
          <PointerDataFlow mode="reveal" />
        </>
      )}

      <div className="home-reveal-index" aria-hidden="true">
        <span>{site.identity.portfolioLabel}</span>
        <span>{site.identity.year}</span>
      </div>

      <div className="home-reveal-title">
        <span className="home-reveal-rule" aria-hidden="true" />
        <p className="home-reveal-eyebrow">{site.identity.englishName}</p>
        <h1>
          <BlurText
            text={site.identity.name}
            animateBy="characters"
            delay={170}
            direction="top"
          />
        </h1>
      </div>

      <div className="home-reveal-positioning">
        <span aria-hidden="true">AIGC / DIRECTION</span>
        <p>{site.home.description}</p>
      </div>

      <div className="home-gate">
        <a className="home-gate__link" href="/director">
          <span className="home-gate__ring" aria-hidden="true" />
          <span className="home-gate__label">
            <strong>ENTER</strong>
            <em>进入作品</em>
          </span>
        </a>
        <p className="home-gate__hint">{site.home.revealHint}</p>
      </div>
    </section>
  )
}
