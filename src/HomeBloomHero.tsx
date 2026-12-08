"use client"

import { useEffect, useRef, type CSSProperties } from "react"
import { BlurText } from "@/BlurText"
import { BloomRelief } from "@/BloomRelief"
import { BloomTerraces } from "@/BloomTerraces"
import { HomeLiquidGlass } from "@/HomeLiquidGlass"
import { botanicalPlates, continuityPlates, homeSceneEdition, plainTerraceMeadow, plateDefaults, terracePlates } from "@/floral-edition"
import type { SiteContent } from "@/site-content"
import { useBloomPointer } from "@/useBloomPointer"

const portfolioSuffix = "作品集"
const coverFootline = "GENERATIVE IMAGERY / NARRATIVE FILM"
const coverLocale = "HANGZHOU 30.27°N 120.15°E"

function GlassTitleLine({ text, from = 0 }: { text: string; from?: number }) {
  return <span className="bloom-glass-title-line" aria-hidden="true">
    {Array.from(text).map((letter, i) => (
      <span data-glass-letter key={i} style={{ "--letter": from + i } as CSSProperties}>
        <span className="bloom-glass-baseline" />
        {letter === " " ? "\u00a0" : letter}
      </span>
    ))}
  </span>
}

export function HomeBloomHero({ site }: { site: SiteContent }) {
  const heroRef = useRef<HTMLElement>(null)
  const edition = homeSceneEdition(site.home.sceneEdition)
  useBloomPointer(heroRef, edition === "terraces")
  const plates = edition === "layered" ? botanicalPlates : continuityPlates
  const scene = plates.map(plate => ({ ...plate, src: site.home[plate.field] || plateDefaults[plate.field] }))
  const meadow = site.home.terraceMeadow || plateDefaults.terraceMeadow
  const narrowMeadow = site.home.terraceMeadowMobile || plateDefaults.terraceMeadowMobile
  // A deliberately uploaded older observer keeps its original compositing mode.
  const observer = site.home.terraceObserver === plateDefaults.terraceObserver ? undefined : site.home.terraceObserver
  const coverTitle = site.home.coverTitle || `${site.identity.name}${portfolioSuffix}`
  const titleHasSuffix = coverTitle.length > portfolioSuffix.length && coverTitle.endsWith(portfolioSuffix)
  const coverName = titleHasSuffix ? coverTitle.slice(0, -portfolioSuffix.length).trimEnd() : coverTitle
  const coverEntry = site.home.coverEntry || "ENTER"
  const sourceKey = JSON.stringify([edition, ...(edition === "terraces"
    ? terracePlates.map(({ field }) => site.home[field] || plateDefaults[field])
    : scene.map(plate => plate.src))])

  // The first-visit screen waits for both the main plates and their painted details.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero || edition === "glass") return
    let cancelled = false
    hero.dataset.homeVisualReady = "false"
    const planes = [...hero.querySelectorAll<HTMLElement>("[data-bloom-plane], [data-bloom-decor]")]
    const artwork = planes.flatMap(plane => {
      const img = plane.querySelector("img")
      if (!img) return []
      const syncMedia = () => {
        if (cancelled) return
        plane.toggleAttribute("data-unavailable", !img.naturalWidth)
        if (plane.hasAttribute("data-layout") && img.naturalHeight) {
          plane.dataset.layout = img.naturalWidth / img.naturalHeight >= 1.42 ? "spread" : "single"
        }
      }
      img.addEventListener("load", syncMedia)
      img.addEventListener("error", syncMedia)
      return [{ img, syncMedia }]
    })
    const settled = Promise.all(artwork.map(async ({ img, syncMedia }) => {
      try { await img.decode() } catch { /* One missing illustration must not block the page. */ }
      syncMedia()
    }))
    void settled.then(() => { if (!cancelled) hero.dataset.homeVisualReady = "true" })
    return () => {
      cancelled = true
      for (const { img, syncMedia } of artwork) {
        img.removeEventListener("load", syncMedia)
        img.removeEventListener("error", syncMedia)
      }
    }
  }, [edition, sourceKey])

  return (
    <section ref={heroRef} className="bloom-hero bloom-cover" data-bloom-edition={edition}
      data-home-visual-ready="false" aria-labelledby="bloom-name">
      <div className="bloom-art" aria-hidden="true">
        {edition === "glass" ? (
          <HomeLiquidGlass heroRef={heroRef} />
        ) : edition === "layered" ? <div className="bloom-sky">
          <span className="bloom-sun" />
          <svg className="bloom-wind" viewBox="0 0 1440 824" preserveAspectRatio="none">
            <path d="M824 450c71-11 107-39 173-40 49-2 87 14 153 3 30-5 52-12 79-18M860 461c72-14 88-29 121-30 33-1 58 4 83 7m-56 13c37 4 71 6 108-1m-793-8c39 1 65-9 96-19 22-7 51-6 73-4" fill="none" stroke="currentColor" strokeLinecap="round" />
          </svg>
          <svg className="bloom-air" viewBox="0 0 1440 820" preserveAspectRatio="none">
            <g className="bloom-petals-high">
              <path d="M363 258c14-4 23-15 30-15-5 10-13 20-30 15Zm758-29c15 3 19 7 25 4-5 7-14 9-25-4Zm103 46c-12 4-24 2-31-5 12-3 19-5 31 5Z" fill="#7896d1" opacity=".57"/>
              <path d="M390 193c5-9 11-11 18-12-1 6-10 12-18 12Zm777-20q15 2 18 8-14 2-18-8Z" fill="#a3bb42" opacity=".71"/>
            </g>
            <g className="bloom-petals-low">
              <path d="M237 359c13-3 21-13 28-11-5 10-13 16-28 11Zm777 66c-10 0-16-4-19-11 8 2 13 5 19 11Z" fill="#7f9fd5" opacity=".55"/>
              <path d="M301 392q16-14 26-9-12 14-26 9Zm764-53q12-5 25 2-15 5-25-2Z" fill="#b3c754" opacity=".65"/>
            </g>
          </svg>
        </div> : edition === "terraces" ? (
          <BloomTerraces
            valley={site.home.terraceValley || plateDefaults.terraceValley}
            flock={site.home.terraceFlock || plateDefaults.terraceFlock}
            meadow={observer && meadow === plateDefaults.terraceMeadow ? plainTerraceMeadow : meadow}
            narrowMeadow={!observer && (meadow === plateDefaults.terraceMeadow || narrowMeadow !== plateDefaults.terraceMeadowMobile) ? narrowMeadow : undefined}
            flowers={site.home.terraceFlowers || plateDefaults.terraceFlowers}
            edge={site.home.terraceEdge || plateDefaults.terraceEdge}
            canopy={site.home.terraceCanopy || plateDefaults.terraceCanopy}
            sill={site.home.terraceSill || plateDefaults.terraceSill}
            observer={observer}
          />
        ) : edition === "relief" ? (
          <BloomRelief
            valley={site.home.continuityValley || plateDefaults.continuityValley}
            foreground={site.home.continuityFront || plateDefaults.continuityFront}
          />
        ) : scene.map(({ field, plane, kind, src }) => kind === "backdrop" || kind === "foreground" ? (
          <div key={field + src} className={`bloom-continuity-plane bloom-continuity-${plane}`} data-bloom-plane={plane}>
            <img src={src} alt="" draggable={false} decoding="async" fetchPriority={kind === "backdrop" ? "high" : "auto"} />
          </div>
        ) : (
          <div key={field + src} className="bloom-plane" data-bloom-plane={plane} data-layout="spread">
            {kind !== "banks" ?
              <img className={kind === "vignette" ? "bloom-vignette" : "bloom-strip"}
                src={src} alt="" draggable={false} decoding="async" /> :
              (["left", "right"] as const).map(side => (
                <div key={side} className={`bloom-bank bloom-bank--${side}`}>
                  <img src={src} alt="" draggable={false} decoding="async" fetchPriority={field === "nearFlowers" ? "high" : "auto"} />
                </div>
              ))}
            {plane === "leaves" && <div className="bloom-bed" />}
          </div>
        ))}
      </div>
      {edition === "glass" ? (
        <>
          <div className="cover-rail" aria-hidden="true">
            <span className="cover-rail__side">{site.identity.role}</span>
            <span className="cover-rail__side">{site.identity.portfolioLabel} / {site.identity.year}</span>
          </div>
          <div className="cover-title-stack">
            <h1 className="bloom-cover-title" id="bloom-name" aria-label={coverTitle}>
              <GlassTitleLine text={coverName} />
            </h1>
            <p className="cover-latin" aria-hidden="true">{site.identity.englishName}</p>
            <p className="cover-subtitle" aria-hidden="true">
              <span className="cover-hair" />{portfolioSuffix}<span className="cover-dot" />{site.home.titleLine2}<span className="cover-hair" />
            </p>
          </div>
          <a className="cover-gate" href="/director">
            <span className="cover-gate__ring" aria-hidden="true" />
            <span className="cover-gate__halo" aria-hidden="true" />
            <span className="cover-gate__caption">
              <span className="cover-gate__word">{coverEntry}</span>
              <span className="cover-gate__cn">进入作品集</span>
            </span>
          </a>
          <div className="cover-foot" aria-hidden="true">
            <span>{coverFootline}</span>
            <span>{coverLocale}</span>
          </div>
        </>
      ) : (
        <div className="bloom-cover-content">
          <h1 className="bloom-cover-title" id="bloom-name" aria-label={coverTitle}>
            <span className="bloom-cover-name" aria-hidden="true">
              <BlurText text={coverName} animateBy="characters" delay={65} stepDuration={.26}
                animationFrom={{ filter: "blur(7px)", opacity: 0, y: -14 }} wrap />
            </span>
            {titleHasSuffix && <span className="bloom-cover-label" aria-hidden="true">{portfolioSuffix}</span>}
          </h1>
          <a className="bloom-cover-enter" href="/projects">{coverEntry}</a>
        </div>
      )}
    </section>
  )
}
