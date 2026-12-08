"use client"

import { useState } from "react"
import type { PortfolioProject } from "@/data"
import { homeSceneEdition, plateDefaults } from "@/floral-edition"
import { mainNavigation, navigationLabel } from "@/portfolio-navigation"
import { portfolioSections } from "@/portfolio-sections"
import type { SiteContent } from "@/site-content"

type NavigationItem = (typeof mainNavigation)[number]
type PreviewItem = Exclude<NavigationItem, readonly ["home", string]>
type PreviewPage = PreviewItem[0]
const items = mainNavigation.filter((item): item is PreviewItem => item[0] !== "home")
const captions: Record<PreviewPage, string> = {
  director: "DIRECTOR’S SCREEN", projects: "SELECTED WORKS",
  prompts: "PROMPT ATLAS", about: "DIRECTOR PROFILE",
}
const serial = (n: number) => String(n).padStart(2, "0")

function CardArrow() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.5" aria-hidden="true"><path d="M5 19 19 5M7 5h12v12" /></svg>
}

function CardPhoto({ src, position }: { src?: string; position?: string }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null
  return <img src={src} alt="" loading="lazy" decoding="async" draggable={false}
    style={position ? { objectPosition: position } : undefined} onError={() => setFailed(true)} />
}

function FrameArt({ page, projects, site }: {
  page: PreviewPage; projects: PortfolioProject[]; site: SiteContent
}) {
  const featured = projects.find((p) => p.stills?.[0]?.src || p.cover)
  const featureSrc = featured?.stills?.[0]?.src || featured?.cover
  switch (page) {
    case "projects":
      return <div className="folio-art art-still" aria-hidden="true">
        <span className="art-fallback">FRAME / 01</span>
        <CardPhoto key={featureSrc} src={featureSrc} />
        {featured && <span className="film-caption">{featured.title}</span>}
      </div>
    case "director":
      return <div className="folio-art art-viewfinder" aria-hidden="true">
        <span className="frame-corners"><i /><i /><i /><i /></span>
        <svg className="aperture-mark" viewBox="0 0 112 112" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="56" cy="56" r="48" /><circle cx="56" cy="56" r="44" strokeDasharray="1 5" />
          {[0,60,120,180,240,300].map((angle) =>
            <path key={angle} transform={`rotate(${angle} 56 56)`} d="M56 8 76 44 62 67" />)}
        </svg>
        <span className="reel-code">REC <i /></span>
      </div>
    case "prompts":
      return <div className="folio-art art-type" aria-hidden="true">
        <span className="type-line" /><span className="type-bracket">[</span><b>Aa</b><span className="type-bracket">]</span>
        <span className="type-cross">+</span>
      </div>
    case "about":
      return <div className="folio-art art-profile" aria-hidden="true">
        <span className="profile-name">{site.identity.englishName}</span>
        <CardPhoto src="/home-reference/media/creator-portrait-photo-v10.webp" position="50% 28%" />
      </div>
  }
}

export function HomePreviewNavigation({ site, projects }: { site: SiteContent; projects: PortfolioProject[] }) {
  const edition = homeSceneEdition(site.home.sceneEdition)
  const printField = edition === "terraces" ? "terraceFlowers" : edition === "layered" ? "meadowLight" : "continuityFront"
  const chapterPrint = site.home[printField] || plateDefaults[printField]
  const descriptions: Record<PreviewPage, string> = {
    projects: `${site.projects.descriptionPrefix} ${projects.length} ${site.projects.descriptionSuffix}`,
    director: portfolioSections.director.description,
    prompts: portfolioSections.prompts.description, about: site.about.lead,
  }
  return (
    <section id="portfolio-index" className="folio-directory" data-bloom-edition={edition} aria-labelledby="folio-title" tabIndex={-1}>
      <header className="folio-chapter">
        <div className="folio-emulsion" aria-hidden="true">
          <CardPhoto key={chapterPrint} src={chapterPrint} />
        </div>
        <div className="folio-inner folio-heading">
          <div><p className="folio-kicker">{site.home.directoryKicker}</p><h2 id="folio-title">{site.home.directoryTitle}</h2></div>
          <span className="folio-range" aria-hidden="true">01 <i /> {serial(items.length)}</span>
        </div>
      </header>
      <nav className="folio-inner folio-index" aria-labelledby="folio-title">
        <ol className="folio-grid">
          {items.map(([page, href], i) => (
            <li key={page} className={`folio-slot folio-slot--${page}`}>
              <a href={href} className="folio-card" data-section={page}
                aria-labelledby={`folio-${page}`} aria-describedby={`folio-note-${page}`}>
                <FrameArt page={page} projects={projects} site={site} />
                <div className="folio-body">
                  <span className="folio-label"><span>{serial(i + 1)}</span> / {captions[page]}</span>
                  <div className="folio-title-row"><h3 id={`folio-${page}`}>{navigationLabel(page, site)}</h3><CardArrow /></div>
                  <p id={`folio-note-${page}`}>{descriptions[page]}</p>
                </div>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  )
}
