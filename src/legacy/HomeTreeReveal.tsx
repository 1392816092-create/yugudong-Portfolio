"use client"

// Archived, unmounted homepage edition. Its original media and effects are intentionally kept.
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"
import { BlurText } from "@/BlurText"
import { HomeParticleField } from "@/HomeParticleField"
import { HomeSpringParallax } from "@/HomeSpringParallax"
import { PointerDataFlow } from "@/PointerDataFlow"
import type { SiteContent } from "@/site-content"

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

// Alpha-only mattes for the registered driftwood pair. Keep the original RGB sources.
const homeWhiteMattes: Record<string, string> = {
  "/assets/home/base.png": "/assets/home/base-white-matte-v1.png",
  "/assets/home/reveal.png": "/assets/home/reveal-white-matte-v1.png",
}

function HomeRevealPicture({
  src,
  alt,
  className,
  matte,
  imageRef,
  fetchPriority = "auto",
  onLoad,
  onError,
}: {
  src: string
  alt: string
  className: string
  matte?: string
  imageRef?: RefObject<HTMLImageElement | null>
  fetchPriority?: "high" | "low" | "auto"
  onLoad?: () => void
  onError?: () => void
}) {
  const optimized = optimizedHomeImages[src]
  const image = (
    <img
      ref={imageRef}
      className={matte ? `${className} home-reveal-image--matte` : className}
      style={matte ? { "--home-tree-matte": `url("${matte}")` } as CSSProperties : undefined}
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
  const [matteStatus, setMatteStatus] = useState<"loading" | "ready" | "unavailable">("loading")
  const baseMatte = homeWhiteMattes[site.home.baseImage]
  const revealMatte = homeWhiteMattes[site.home.revealImage]
  const whiteBackdrop = Boolean(baseMatte && revealMatte && matteStatus !== "unavailable")
  const visualReady = revealReady && (!whiteBackdrop || matteStatus === "ready")

  useEffect(() => {
    if (!baseMatte || !revealMatte) return
    let cancelled = false
    setMatteStatus("loading")

    function preload(src: string) {
      return new Promise<boolean>((resolve) => {
        const image = new Image()
        image.onload = () => resolve(true)
        image.onerror = () => resolve(false)
        image.src = src
      })
    }

    void Promise.all([preload(baseMatte), preload(revealMatte)]).then((loaded) => {
      if (!cancelled) setMatteStatus(loaded.every(Boolean) ? "ready" : "unavailable")
    })

    return () => { cancelled = true }
  }, [baseMatte, revealMatte])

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

    hero.addEventListener("pointermove", handlePointerMove, { passive: true })
    return () => {
      hero.removeEventListener("pointermove", handlePointerMove)
      window.clearTimeout(movementTimer)
      hero.classList.remove("is-data-active", "is-data-moving")
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  const imageStyle = {
    "--home-image-position": site.home.imagePosition,
    "--home-image-position-mobile": site.home.mobileImagePosition,
  } as CSSProperties

  return (
    <section
      className={`home-reveal${whiteBackdrop ? " home-reveal--white" : ""}${visualReady ? " is-reveal-ready" : ""}`}
      ref={heroRef}
      style={imageStyle}
    >
      {whiteBackdrop && site.home.revealImage === "/assets/home/reveal.png" && (
        <HomeSpringParallax heroRef={heroRef} />
      )}
      <div className="home-reveal-media">
        <HomeRevealPicture
          className="home-reveal-image home-reveal-image--base"
          src={site.home.baseImage}
          alt={site.home.baseImageAlt}
          matte={whiteBackdrop ? baseMatte : undefined}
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
              matte={whiteBackdrop ? revealMatte : undefined}
              fetchPriority="low"
              onLoad={() => setRevealReady(true)}
            />
          </div>
        )}
        {visualReady && (
          <div className="home-reveal-fragments" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div className={`home-reveal-fragment home-reveal-fragment--${index + 1}`} key={index}>
                <HomeRevealPicture
                  className="home-reveal-image"
                  src={site.home.revealImage}
                  alt=""
                  matte={whiteBackdrop ? revealMatte : undefined}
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

      <div className="home-reveal-entry">
        <p className="home-reveal-hint">
          <span aria-hidden="true" />
          {site.home.revealHint}
        </p>
        <a className="home-reveal-action" href="/projects">
          <span>{site.home.cta}</span>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
        </a>
      </div>
      <a className="home-reveal-scroll" href="#portfolio-index">
        浏览栏目
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M12 5v13m-5-5 5 5 5-5" />
        </svg>
      </a>
    </section>
  )
}
