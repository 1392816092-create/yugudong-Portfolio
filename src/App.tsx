"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type RefObject,
} from "react"

import { projects as builtInProjects, type GalleryItem, type PortfolioProject } from "@/data"
import { DataStarfield } from "@/DataStarfield"
import { BlurText } from "@/BlurText"
import { HomeParticleField } from "@/HomeParticleField"
import { PageGlitchTransition, type PageGlitchKey } from "@/PageGlitchTransition"
import { PointerDataFlow } from "@/PointerDataFlow"
import { isPortfolioSection, portfolioSections, type PortfolioSectionKey } from "@/portfolio-sections"
import { defaultSiteContent, type SiteContent } from "@/site-content"

const mainNavigation = [
  ["home", "/"],
  ["projects", "/projects"],
  ["director", portfolioSections.director.path],
  ["visuals", portfolioSections.visuals.path],
  ["prompts", portfolioSections.prompts.path],
  ["about", "/about"],
  ["experience", "/experience"],
  ["contact", "/contact"],
] as const

type PublicPortfolioPage = (typeof mainNavigation)[number][0]
export type PortfolioPage = PublicPortfolioPage | "project" | "admin"

function navigationLabel(key: PublicPortfolioPage, site: SiteContent) {
  return isPortfolioSection(key) ? portfolioSections[key].title : site.navigation[key]
}

function Icon({ name }: { name: "arrow" | "back" | "menu" | "close" | "download" }) {
  const path = {
    arrow: "M7 17 17 7M8 7h9v9",
    back: "m14.5 6-6 6 6 6M9 12h10",
    menu: "M5 8h14M5 16h14",
    close: "m6 6 12 12M18 6 6 18",
    download: "M12 3v12m0 0 5-5m-5 5-5-5M5 21h14",
  }[name]
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  )
}

function AmbientField({ starfield = false }: { starfield?: boolean }) {
  return (
    <div className="ambient-field" aria-hidden="true">
      {starfield && <DataStarfield />}
      <span className="ambient-light ambient-light--pointer" />
      <span className="ambient-light ambient-light--drift" />
    </div>
  )
}

function projectHref(slug: string) {
  return `/projects/${encodeURIComponent(slug)}`
}

function Gallery({
  title,
  note,
  items,
  shape,
  closeText,
}: {
  title: string
  note: string
  items: GalleryItem[]
  shape: "still" | "portrait" | "scene"
  closeText: string
}) {
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null)
  return (
    <section className="project-section">
      <header className="project-section-header">
        <p>{note}</p>
        <h2>{title}</h2>
      </header>
      <div className={`project-gallery project-gallery--${shape}`}>
        {items.map((item, index) => (
          <button className="project-gallery-item" key={item.src} type="button" onClick={() => setLightbox(item)}>
            <span>
              <img src={item.src} alt={item.label} loading="lazy" />
            </span>
            <b>{String(index + 1).padStart(2, "0")} / {item.label}</b>
          </button>
        ))}
      </div>
      {lightbox && (
        <button className="lightbox" type="button" onClick={() => setLightbox(null)} aria-label={closeText}>
          <img src={lightbox.src} alt={lightbox.label} />
          <span>{closeText}</span>
        </button>
      )}
    </section>
  )
}

function ProjectPage({
  project,
  projects,
  site,
}: {
  project: PortfolioProject
  projects: PortfolioProject[]
  site: SiteContent
}) {
  const index = projects.findIndex((item) => item.slug === project.slug)
  const previous = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [project.slug])

  return (
    <div className="project-page">
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <AmbientField starfield />
      <PointerDataFlow mode="ambient" />
      <header className="project-topbar">
        <a className="project-back" href="/projects">
          <Icon name="back" /> {site.projectDetail.backLink}
        </a>
        <span>{site.projectDetail.topbarLabel}</span>
        <span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
      </header>

      <main id="main-content">
        <header className="project-intro">
          <div className="project-intro-cover">
            <img src={project.cover} alt={project.title} />
          </div>
          <div className="project-intro-copy">
            <p className="section-label">{project.category} / {project.year}</p>
            <h1>
              <BlurText
                text={project.title}
                animateBy="characters"
                delay={45}
                direction="top"
                stepDuration={0.3}
                wrap
              />
            </h1>
            <p className="project-summary">{project.synopsis}</p>
            <dl className="project-facts">
              <div><dt>{site.projectDetail.formatLabel}</dt><dd>{project.format}</dd></div>
              <div><dt>{site.projectDetail.roleLabel}</dt><dd>{project.role || site.projectDetail.missingValue}</dd></div>
              <div><dt>{site.projectDetail.toolsLabel}</dt><dd>{project.tools || site.projectDetail.missingValue}</dd></div>
            </dl>
            <div className="project-actions">
              {project.trailer && <a href="#trailer">{site.projectDetail.trailerLink}</a>}
              {project.watchUrl && (
                <a className="button-primary" href={project.watchUrl} target="_blank" rel="noreferrer">
                  {site.projectDetail.watchLink} <Icon name="arrow" />
                </a>
              )}
            </div>
          </div>
        </header>

        {project.trailer && (
          <section className="project-section project-section--trailer" id="trailer">
            <header className="project-section-header">
              <p>{site.projectDetail.trailerEyebrow}</p>
              <h2>{site.projectDetail.trailerTitle}</h2>
            </header>
            <video
              className="project-trailer"
              controls
              controlsList="nodownload noremoteplayback"
              disablePictureInPicture
              playsInline
              preload="metadata"
              poster={project.cover}
              onContextMenu={(event) => event.preventDefault()}
            >
              <source src={project.trailer} type="video/mp4" />
            </video>
          </section>
        )}

        {project.stills.length > 0 && <Gallery title={site.projectDetail.stillsTitle} note={site.projectDetail.stillsEyebrow} items={project.stills} shape="still" closeText={site.projectDetail.closeLightbox} />}
        {project.characters.length > 0 && <Gallery title={site.projectDetail.charactersTitle} note={site.projectDetail.charactersEyebrow} items={project.characters} shape="portrait" closeText={site.projectDetail.closeLightbox} />}
        {project.scenes.length > 0 && <Gallery title={site.projectDetail.scenesTitle} note={site.projectDetail.scenesEyebrow} items={project.scenes} shape="scene" closeText={site.projectDetail.closeLightbox} />}

        <section className="project-notes">
          <p className="section-label">{site.projectDetail.notesEyebrow}</p>
          <h2>{project.notes ? site.projectDetail.notesTitle : site.projectDetail.missingNotesTitle}</h2>
          <p>{project.notes || site.projectDetail.missingNotes}</p>
        </section>

        <nav className="project-switcher" aria-label="切换项目">
          <a href={projectHref(previous.slug)}>
            <span>{site.projectDetail.previousLink}</span>
            <strong>{previous.title}</strong>
          </a>
          <a href={projectHref(next.slug)}>
            <span>{site.projectDetail.nextLink}</span>
            <strong>{next.title}</strong>
          </a>
        </nav>
      </main>
    </div>
  )
}

function SiteHeader({ activePath, site }: { activePath: string; site: SiteContent }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <AmbientField starfield={activePath !== "/"} />
      {activePath !== "/" && <PointerDataFlow mode="ambient" />}
      <header className={`site-header${activePath === "/" ? " site-header--home" : ""}`}>
      <a className="site-name" href="/">
        <strong>{site.identity.name}</strong>
        <small>{site.identity.englishName}</small>
      </a>
      <span className="site-role">{site.identity.role}</span>
      <nav className="site-nav" aria-label="主导航">
        {mainNavigation.map(([key, href]) => (
          <a className={activePath === href ? "is-active" : undefined} href={href} key={href} aria-current={activePath === href ? "page" : undefined}>
            {navigationLabel(key, site)}
          </a>
        ))}
      </nav>
      <button
        className="menu-button"
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "关闭导航" : "打开导航"}
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? "site-mobile-menu" : undefined}
      >
        <Icon name={menuOpen ? "close" : "menu"} />
      </button>
      {menuOpen && (
        <nav className="mobile-menu" id="site-mobile-menu" aria-label="移动端导航">
          {mainNavigation.map(([key, href]) => (
            <a
              className={activePath === href ? "is-active" : undefined}
              href={href}
              key={href}
              aria-current={activePath === href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {navigationLabel(key, site)}
            </a>
          ))}
        </nav>
      )}
      </header>
    </>
  )
}

function SiteFooter({ site }: { site: SiteContent }) {
  return (
    <footer className="site-footer">
      <span>{site.footer.copyright.replace("{year}", String(new Date().getFullYear()))}</span>
      <a href="/admin">{site.footer.adminLink}</a>
      <span>{site.footer.portfolio}</span>
    </footer>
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

function HomeRevealHero({ site }: { site: SiteContent }) {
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
          <Icon name="arrow" />
        </a>
      </div>
    </section>
  )
}

function MainPage({ site }: { site: SiteContent; projects: PortfolioProject[] }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/" site={site} />
      <main id="main-content">
        <HomeRevealHero site={site} />
      </main>
    </div>
  )
}

function ProjectsPage({ projects, site }: { projects: PortfolioProject[]; site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/projects" site={site} />
      <main className="page-main" id="main-content">
        <section className="works" id="works">
          <header className="section-heading">
            <div>
              <p className="section-label">{site.projects.eyebrow}</p>
              <h2>
                <BlurText
                  text={site.projects.title}
                  animateBy="characters"
                  delay={90}
                  direction="top"
                />
              </h2>
            </div>
            <p>{site.projects.descriptionPrefix} {projects.length} {site.projects.descriptionSuffix}</p>
          </header>
          <div className="works-grid">
            {projects.map((project, index) => (
              <article className="work-card" key={project.slug}>
                <a className="work-cover" href={projectHref(project.slug)}>
                  <img src={project.cover} alt={project.title} loading="lazy" />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </a>
                <div className="work-info">
                  <p>{project.category} / {project.year}</p>
                  <h3><a href={projectHref(project.slug)}>{project.title}</a></h3>
                  <div>
                    <a href={projectHref(project.slug)}>{site.projects.detailLink}</a>
                    {project.watchUrl && <a href={project.watchUrl} target="_blank" rel="noreferrer">{site.projects.watchLink}</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter site={site} />
    </div>
  )
}

function PortfolioSectionPage({ sectionKey, site }: { sectionKey: PortfolioSectionKey; site: SiteContent }) {
  const section = portfolioSections[sectionKey]
  const isPromptLibrary = sectionKey === "prompts"

  return (
    <div className="portfolio-site">
      <SiteHeader activePath={section.path} site={site} />
      <main className="page-main" id="main-content">
        {isPromptLibrary ? (
          <iframe
            className="prompt-library-frame"
            src="/prompt-library/index.html"
            title="创作档案 · 提示词资料库"
            allow="clipboard-write"
          />
        ) : (
          <section className="works portfolio-section" aria-labelledby="portfolio-section-title">
            <header className="section-heading">
              <h1 id="portfolio-section-title">{section.title}</h1>
              <p>{section.description}</p>
            </header>
            <p className="portfolio-section-empty">{section.emptyMessage}</p>
          </section>
        )}
      </main>
      {!isPromptLibrary && <SiteFooter site={site} />}
    </div>
  )
}

function AboutPage({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/about" site={site} />
      <main className="page-main" id="main-content">
        <section className="about" id="about">
          <p className="section-label">{site.about.eyebrow}</p>
          <div className="about-grid">
            <h2>
              <BlurText
                text={site.about.titleLine1}
                animateBy="characters"
                delay={90}
                direction="top"
              />
              <br />
              <BlurText
                text={site.about.titleLine2}
                animateBy="characters"
                delay={70}
                direction="top"
                startDelay={270}
              />
            </h2>
            <div>
              <p className="about-lead">{site.about.lead}</p>
              <p>{site.about.body}</p>
              <dl>
                {site.about.facts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>
        <section className="practice">
          <header className="section-heading section-heading--light">
            <div>
              <p className="section-label">{site.about.skillsEyebrow}</p>
              <h2>{site.about.skillsTitle}</h2>
            </div>
            <p>{site.about.skillsDescription}</p>
          </header>
          <div className="practice-grid">
            {site.about.skills.map((skill, index) => (
              <article key={`${skill.number}-${index}`}><span>{skill.number}</span><h3>{skill.title}</h3><p>{skill.description}</p></article>
            ))}
          </div>
        </section>
        <section className="resume-archive" aria-labelledby="resume-title">
          <header className="resume-heading">
            <div>
              <p className="section-label">{site.about.resume.eyebrow}</p>
              <h2 id="resume-title">{site.about.resume.title}</h2>
            </div>
            <div className="resume-heading-meta">
              <p>{site.about.resume.description}</p>
              <a
                className="resume-download"
                href={site.about.resume.file}
                download="余国栋_AIGC执行导演.pdf"
              >
                <span>{site.about.resume.downloadLabel}</span>
                <Icon name="download" />
              </a>
            </div>
          </header>

          <div className="resume-profile resume-ruled-block">
            <p className="section-label">{site.about.resume.profileLabel}</p>
            <p>{site.about.resume.profile}</p>
          </div>

          <section className="resume-group">
            <p className="section-label">{site.about.resume.workLabel}</p>
            <div className="resume-work-list">
              {site.about.resume.work.map((item, index) => (
                <article key={`${item.company}-${index}`}>
                  <time>{item.period}</time>
                  <div className="resume-work-heading">
                    <h3>{item.company}</h3>
                    <p>{item.role}</p>
                  </div>
                  <ul>
                    {item.bullets.map((bullet, bulletIndex) => (
                      <li key={`${item.company}-bullet-${bulletIndex}`}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <div className="resume-split">
            <section className="resume-group">
              <p className="section-label">{site.about.resume.educationLabel}</p>
              <div className="resume-education-list">
                {site.about.resume.education.map((item, index) => (
                  <article key={`${item.school}-${index}`}>
                    <time>{item.period}</time>
                    <h3>{item.school}</h3>
                    <p>{item.degree}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="resume-group">
              <p className="section-label">{site.about.resume.toolsLabel}</p>
              <div className="resume-tools-list">
                {site.about.resume.tools.map((item, index) => (
                  <article key={`${item.label}-${index}`}>
                    <h3>{item.label}</h3>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <div className="resume-split resume-split--credits">
            <section className="resume-group">
              <p className="section-label">{site.about.resume.projectsLabel}</p>
              <ol className="resume-project-list">
                {site.about.resume.projects.map((project, index) => (
                  <li key={`${project}-${index}`}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <p>{project}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="resume-group">
              <p className="section-label">{site.about.resume.awardsLabel}</p>
              <div className="resume-awards-list">
                {site.about.resume.awards.map((award, index) => (
                  <article key={`${award.title}-${index}`}>
                    <time>{award.year}</time>
                    <p>{award.title}</p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>
      <SiteFooter site={site} />
    </div>
  )
}

function ExperiencePage({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/experience" site={site} />
      <main className="page-main" id="main-content">
        <section className="process experience-page" id="experience">
          <header className="section-heading">
            <div>
              <p className="section-label">{site.experience.eyebrow}</p>
              <h2>
                <BlurText
                  text={site.experience.title}
                  animateBy="characters"
                  delay={85}
                  direction="top"
                  wrap
                />
              </h2>
            </div>
            <p>{site.experience.description}</p>
          </header>

          <div className="experience-group">
            <p className="section-label">{site.experience.workLabel}</p>
            <div className="process-list">
              {site.experience.work.map((item, index) => (
                <article key={`${item.title}-${index}`}>
                  <span>{item.period}</span>
                  <h3>{item.title}{item.subtitle && <><br /><small>{item.subtitle}</small></>}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="experience-group">
            <p className="section-label">{site.experience.educationLabel}</p>
            <div className="process-list">
              {site.experience.education.map((item, index) => (
                <article key={`${item.title}-${index}`}>
                  <span>{item.period}</span>
                  <h3>{item.title}{item.subtitle && <><br /><small>{item.subtitle}</small></>}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter site={site} />
    </div>
  )
}

function ContactPage({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/contact" site={site} />
      <main className="page-main" id="main-content">
        <section className="contact" id="contact">
          <p className="section-label">{site.contact.eyebrow}</p>
          <h2>
            <BlurText
              text={site.contact.title}
              animateBy="characters"
              delay={80}
              direction="top"
              wrap
            />
          </h2>
          <p>{site.contact.description}</p>
          <div className="contact-list">
            <a href={`tel:${site.contact.phone}`}>
              <span>{site.contact.phoneLabel}</span>
              <strong>{site.contact.phoneDisplay}</strong>
            </a>
            <a href={`mailto:${site.contact.email}`}>
              <span>{site.contact.emailLabel}</span>
              <strong>{site.contact.email}</strong>
            </a>
            <div>
              <span>{site.contact.locationLabel}</span>
              <strong>{site.contact.location}</strong>
            </div>
          </div>
          <a className="contact-home-link" href="/">{site.contact.homeLink}</a>
        </section>
      </main>
      <SiteFooter site={site} />
    </div>
  )
}

function ExistingGalleryEditor({
  title,
  formName,
  items,
}: {
  title: string
  formName: "Stills" | "Characters" | "Scenes"
  items: GalleryItem[]
}) {
  if (items.length === 0) return <p className="admin-media-empty">当前没有{title}。</p>
  return (
    <div className="admin-existing-gallery">
      {items.map((item) => (
        <article key={item.src}>
          <img src={item.src} alt={item.label} loading="lazy" />
          <input type="hidden" name={`existing${formName}Src`} value={item.src} />
          <label>
            图片名称
            <input name={`existing${formName}Label`} defaultValue={item.label} />
          </label>
          <label className="admin-remove-media">
            <input type="checkbox" name={`remove${formName}`} value={item.src} />
            删除这张图片
          </label>
        </article>
      ))}
    </div>
  )
}

type SiteTextField = {
  path: string
  value: string
}

const contentSectionLabels: Record<string, string> = {
  seo: "浏览器标题与说明",
  identity: "网站身份信息",
  navigation: "导航栏",
  transitions: "页面故障动态效果",
  home: "首页",
  projects: "项目作品页",
  about: "关于我与专业技能",
  experience: "经历页",
  contact: "联系页",
  projectDetail: "项目详情页固定文字",
  footer: "页脚",
}

const contentKeyLabels: Record<string, string> = {
  title: "标题",
  description: "说明文字",
  name: "姓名",
  englishName: "英文姓名",
  role: "职业定位",
  portfolioLabel: "作品集标识",
  year: "年份",
  home: "首页",
  about: "关于我",
  projects: "项目作品",
  experience: "经历",
  contact: "联系",
  titleLine1: "第一行标题",
  titleLine2: "第二行标题",
  cta: "按钮文字",
  accessibilityLabel: "无障碍说明",
  index: "档案编号",
  baseImageAlt: "首页生成前图片说明",
  revealImageAlt: "首页生成后图片说明",
  imagePosition: "桌面端图片焦点",
  mobileImagePosition: "移动端图片焦点",
  revealHint: "影像揭示交互提示",
  eyebrow: "页面小标题",
  descriptionPrefix: "项目数量前文字",
  descriptionSuffix: "项目数量后文字",
  detailLink: "详情链接文字",
  watchLink: "观看链接文字",
  lead: "重点简介",
  body: "详细简介",
  facts: "资料条目",
  label: "标签",
  value: "内容",
  skillsEyebrow: "技能小标题",
  skillsTitle: "技能标题",
  skillsDescription: "技能说明",
  skills: "技能条目",
  resume: "完整履历",
  downloadLabel: "简历下载按钮文字",
  file: "简历文件路径",
  profileLabel: "自我评价栏目名",
  profile: "自我评价",
  company: "公司名称",
  bullets: "工作内容",
  school: "学校名称",
  degree: "学历与专业",
  tools: "技能工具",
  projectsLabel: "漫剧项目栏目名",
  awardsLabel: "获奖经历栏目名",
  awards: "获奖经历",
  number: "序号",
  workLabel: "工作经历栏目名",
  work: "工作经历",
  projectLabel: "项目经历栏目名",
  projectItems: "项目经历",
  educationLabel: "教育经历栏目名",
  education: "教育经历",
  period: "时间或职责",
  subtitle: "副标题",
  phoneLabel: "电话标签",
  phone: "电话号码",
  phoneDisplay: "电话显示格式",
  emailLabel: "邮箱标签",
  email: "邮箱地址",
  locationLabel: "所在地标签",
  location: "所在地",
  homeLink: "返回首页文字",
  backLink: "返回作品集文字",
  topbarLabel: "详情页顶部标识",
  formatLabel: "项目形式标签",
  roleLabel: "创作职责标签",
  toolsLabel: "使用工具标签",
  missingValue: "缺失内容占位",
  trailerLink: "预告片链接文字",
  trailerEyebrow: "预告片小标题",
  trailerTitle: "预告片标题",
  stillsEyebrow: "剧照小标题",
  stillsTitle: "剧照标题",
  charactersEyebrow: "人物设定小标题",
  charactersTitle: "人物设定标题",
  scenesEyebrow: "场景设定小标题",
  scenesTitle: "场景设定标题",
  notesEyebrow: "创作说明小标题",
  notesTitle: "创作说明标题",
  missingNotesTitle: "缺失创作说明标题",
  missingNotes: "缺失创作说明占位",
  previousLink: "上一个项目文字",
  nextLink: "下一个项目文字",
  closeLightbox: "关闭大图文字",
  notFound: "项目不存在提示",
  notFoundLink: "项目不存在返回文字",
  loadingProject: "项目加载提示",
  loadingProjects: "作品加载提示",
  copyright: "版权文字",
  adminLink: "后台链接文字",
  portfolio: "页脚作品集文字",
}

function flattenSiteText(value: unknown, path = "", fields: SiteTextField[] = []) {
  if (typeof value === "string") {
    fields.push({ path, value })
    return fields
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => flattenSiteText(item, path ? `${path}.${index}` : String(index), fields))
    return fields
  }
  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, item]) =>
      flattenSiteText(item, path ? `${path}.${key}` : key, fields),
    )
  }
  return fields
}

function siteFieldLabel(path: string) {
  return path
    .split(".")
    .slice(1)
    .map((part) => (/^\d+$/.test(part) ? `第 ${Number(part) + 1} 项` : contentKeyLabels[part] || part))
    .join(" / ")
}

function setSiteTextValue(target: SiteContent, path: string, value: string) {
  const parts = path.split(".")
  let current: Record<string, unknown> | unknown[] = target as unknown as Record<string, unknown>
  parts.slice(0, -1).forEach((part) => {
    current = Array.isArray(current)
      ? (current[Number(part)] as Record<string, unknown> | unknown[])
      : (current[part] as Record<string, unknown> | unknown[])
  })
  const finalPart = parts.at(-1) || ""
  if (Array.isArray(current)) current[Number(finalPart)] = value
  else current[finalPart] = value
}

class CloudStorageUnavailableError extends Error {}

const cloudFileFields = [
  ["cover", "cover", "coverUrl"],
  ["trailer", "trailer", "trailerUrl"],
  ["stills", "stills", "stillsUrl"],
  ["characters", "characters", "charactersUrl"],
  ["scenes", "scenes", "scenesUrl"],
] as const

function isLocalAdminHost() {
  return ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname)
}

async function uploadAdminFile(
  file: File,
  token: string,
  input: { scope: string; group: string; slugHint: string },
) {
  const ticketResponse = await fetch("/api/admin/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type || "application/octet-stream",
      ...input,
    }),
  })
  const ticket = await ticketResponse.json()
  if (ticketResponse.status === 503) throw new CloudStorageUnavailableError(ticket.error)
  if (!ticketResponse.ok) throw new Error(ticket.error || "无法创建云端上传地址")

  const uploadResponse = await fetch(ticket.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  })
  if (!uploadResponse.ok) {
    throw new Error("媒体上传到云存储失败，请检查 R2 CORS 设置后重试")
  }
  return String(ticket.publicUrl)
}

async function prepareProjectPayload(form: HTMLFormElement, token: string, slugHint: string) {
  const localPayload = new FormData(form)
  const cloudPayload = new FormData(form)
  const uploads = cloudFileFields.flatMap(([field, group, urlField]) =>
    localPayload
      .getAll(field)
      .filter((value): value is File => value instanceof File && value.size > 0)
      .map((file) => ({ file, group, urlField })),
  )

  cloudFileFields.forEach(([field]) => cloudPayload.delete(field))
  if (!uploads.length) return cloudPayload

  try {
    for (let index = 0; index < uploads.length; index += 1) {
      const upload = uploads[index]
      const publicUrl = await uploadAdminFile(upload.file, token, {
        scope: "projects",
        group: upload.group,
        slugHint,
      })
      cloudPayload.append(upload.urlField, publicUrl)
    }
    return cloudPayload
  } catch (error) {
    if (error instanceof CloudStorageUnavailableError && isLocalAdminHost()) return localPayload
    throw error
  }
}

function AdminPage({
  projects,
  site,
  onReload,
  onReloadSite,
}: {
  projects: PortfolioProject[]
  site: SiteContent
  onReload: () => Promise<void>
  onReloadSite: () => Promise<void>
}) {
  const [token, setToken] = useState("")
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<PortfolioProject | null>(null)
  const [isServer, setIsServer] = useState(false)
  const siteFields = flattenSiteText(site).filter(
    (field) => field.path !== "home.baseImage" && field.path !== "home.revealImage",
  )

  useEffect(() => {
    setToken(sessionStorage.getItem("portfolio-admin-token") || "")
    setIsServer(window.location.protocol.startsWith("http"))
  }, [])

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setMessage("")
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "登录失败")
      sessionStorage.setItem("portfolio-admin-token", result.token)
      setToken(result.token)
      setPassword("")
      setMessage("登录成功")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "登录失败")
    } finally {
      setBusy(false)
    }
  }

  const submitProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setMessage(editing ? "正在更新项目，请勿关闭页面……" : "正在上传并保存项目，请勿关闭页面……")
    try {
      const form = event.currentTarget
      const endpoint = editing
        ? `/api/projects/${encodeURIComponent(editing.slug)}`
        : "/api/projects"
      const draft = new FormData(form)
      const slugHint = editing?.slug || String(draft.get("slug") || draft.get("title") || "project")
      const payload = await prepareProjectPayload(form, token, slugHint)
      const response = await fetch(endpoint, {
        method: editing ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      })
      const result = await response.json()
      if (response.status === 401) {
        sessionStorage.removeItem("portfolio-admin-token")
        setToken("")
      }
      if (!response.ok) throw new Error(result.error || "保存失败")
      form.reset()
      setEditing(null)
      await onReload()
      setMessage(`《${result.project.title}》已${editing ? "更新" : "发布"}，前台已同步`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存失败")
    } finally {
      setBusy(false)
    }
  }

  const submitSiteText = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setMessage("正在保存全站文字……")
    try {
      const nextSite = JSON.parse(JSON.stringify(site)) as SiteContent
      new FormData(event.currentTarget).forEach((value, path) => {
        if (typeof value === "string") setSiteTextValue(nextSite, path, value.trim())
      })
      const response = await fetch("/api/site", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ site: nextSite }),
      })
      const result = await response.json()
      if (response.status === 401) {
        sessionStorage.removeItem("portfolio-admin-token")
        setToken("")
      }
      if (!response.ok) throw new Error(result.error || "保存网页文字失败")
      await onReloadSite()
      setMessage("全站文字已保存，前台已同步更新")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存网页文字失败")
    } finally {
      setBusy(false)
    }
  }

  const submitHomeMedia = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setMessage("正在上传首页原始图片，请勿关闭页面……")
    try {
      const form = event.currentTarget
      const formData = new FormData(form)
      const hasBaseImage = (formData.get("baseImage") as File | null)?.size
      const hasRevealImage = (formData.get("revealImage") as File | null)?.size
      if (!hasBaseImage && !hasRevealImage) throw new Error("请至少选择一张首页图片")
      let response: Response
      try {
        const baseFile = formData.get("baseImage") as File | null
        const revealFile = formData.get("revealImage") as File | null
        const body: { baseImage?: string; revealImage?: string } = {}
        if (baseFile?.size) {
          body.baseImage = await uploadAdminFile(baseFile, token, {
            scope: "site",
            group: "home-base",
            slugHint: "home",
          })
        }
        if (revealFile?.size) {
          body.revealImage = await uploadAdminFile(revealFile, token, {
            scope: "site",
            group: "home-reveal",
            slugHint: "home",
          })
        }
        response = await fetch("/api/site/home-media", {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        })
      } catch (error) {
        if (!(error instanceof CloudStorageUnavailableError) || !isLocalAdminHost()) throw error
        response = await fetch("/api/site/home-media", {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })
      }
      const result = await response.json()
      if (response.status === 401) {
        sessionStorage.removeItem("portfolio-admin-token")
        setToken("")
      }
      if (!response.ok) throw new Error(result.error || "保存首页图片失败")
      form.reset()
      await onReloadSite()
      setMessage("首页原始图片已更新，未进行压缩或转码")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "保存首页图片失败")
    } finally {
      setBusy(false)
    }
  }

  const deleteProject = async (project: PortfolioProject) => {
    if (!window.confirm(`确认删除《${project.title}》及其上传文件吗？`)) return
    setBusy(true)
    setMessage("")
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(project.slug)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "删除失败")
      if (editing?.slug === project.slug) setEditing(null)
      await onReload()
      setMessage(`《${project.title}》已删除`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "删除失败")
    } finally {
      setBusy(false)
    }
  }

  if (!isServer) {
    return (
      <div className="admin-shell admin-centered">
        <div className="admin-notice">
          <p className="section-label">Admin</p>
          <h1>请通过本地服务器访问后台</h1>
          <p>双击“启动作品集网站.bat”，然后打开 http://127.0.0.1:3000/admin</p>
          <a href="/">返回作品集</a>
        </div>
      </div>
    )
  }

  if (!token) {
    return (
      <div className="admin-shell admin-centered">
        <form className="admin-login" onSubmit={login}>
          <p className="section-label">Portfolio Admin</p>
          <h1>后台管理</h1>
          <p>登录后可以修改全站文字、首页双层影像，并新增、编辑和删除全部作品项目及其图片、视频。</p>
          <label>
            管理密码
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoFocus />
          </label>
          <button className="admin-primary" type="submit" disabled={busy}>{busy ? "登录中……" : "登录"}</button>
          {message && <p className="admin-message">{message}</p>}
          <a className="admin-back-link" href="/">返回作品集</a>
        </form>
      </div>
    )
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="section-label">Portfolio Admin</p>
          <h1>内容管理</h1>
        </div>
        <div>
          <a href="/">查看前台</a>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem("portfolio-admin-token")
              setToken("")
            }}
          >
            退出登录
          </button>
        </div>
      </header>

      <main className="admin-main">
        {message && <p className="admin-global-message">{message}</p>}

        <section className="admin-panel" id="site-text-editor">
          <header>
            <span>01</span>
            <div>
              <h2>首页影像与全站文字</h2>
              <p>首页双层影像按上传原文件保存，不压缩、不转码；下方可管理导航、五个页面、项目详情固定文案和页脚文字。</p>
            </div>
          </header>
          <form className="admin-home-media-form" onSubmit={submitHomeMedia}>
            <div className="admin-home-media-grid">
              <label>
                <span>生成前底图</span>
                <img src={site.home.baseImage} alt={site.home.baseImageAlt} />
                <input name="baseImage" type="file" accept="image/*" />
                <small>可单独替换，文件将按原格式、原画质保存</small>
              </label>
              <label>
                <span>生成后揭示图</span>
                <img src={site.home.revealImage} alt={site.home.revealImageAlt} />
                <input name="revealImage" type="file" accept="image/*" />
                <small>请与底图保持相同构图和分辨率</small>
              </label>
            </div>
            <div className="admin-submit">
              <button className="admin-primary" type="submit" disabled={busy}>{busy ? "上传中……" : "替换首页图片"}</button>
              <p className="admin-message">未选择的图片会保留原样。</p>
            </div>
          </form>
          <form className="admin-form admin-site-text-form" onSubmit={submitSiteText}>
            {Object.entries(contentSectionLabels).map(([section, sectionLabel]) => {
              const fields = siteFields.filter((field) => field.path.startsWith(`${section}.`))
              if (fields.length === 0) return null
              return (
                <details className="admin-text-section" key={section} open={section === "seo"}>
                  <summary>
                    <span>{sectionLabel}</span>
                    <b>{fields.length} 项</b>
                  </summary>
                  <div className="admin-fields admin-fields--two admin-text-section-fields">
                    {fields.map((field) => {
                      const multiline = field.value.length > 80 || /(description|body|lead|missingNotes)$/.test(field.path)
                      return (
                        <label className={multiline ? "admin-text-field--wide" : undefined} key={field.path}>
                          {siteFieldLabel(field.path)}
                          {multiline ? (
                            <textarea name={field.path} rows={field.value.length > 180 ? 6 : 4} defaultValue={field.value} />
                          ) : (
                            <input name={field.path} defaultValue={field.value} />
                          )}
                        </label>
                      )
                    })}
                  </div>
                </details>
              )
            })}
            <div className="admin-submit">
              <button className="admin-primary" type="submit" disabled={busy}>{busy ? "保存中……" : "保存全站文字"}</button>
              <p className="admin-message">建议修改后先在前台检查排版，过长文字会自动换行。</p>
            </div>
          </form>
        </section>

        <section className="admin-panel">
          <header>
            <span>02</span>
            <div>
              <h2>全部项目（{projects.length}）</h2>
              <p>原有作品和以后新增的作品都在这里管理。点击“编辑内容”可修改文字、图片和视频。</p>
              <button
                className="admin-new-project"
                type="button"
                onClick={() => {
                  setEditing(null)
                  setMessage("正在创建新项目")
                  requestAnimationFrame(() =>
                    document.getElementById("project-editor")?.scrollIntoView({ behavior: "smooth" }),
                  )
                }}
              >
                + 添加新项目
              </button>
            </div>
          </header>
          {projects.length === 0 ? (
            <p className="admin-empty">暂时还没有项目。</p>
          ) : (
            <div className="admin-project-list">
              {projects.map((project) => (
                <article key={project.slug}>
                  <img src={project.cover} alt="" />
                  <div><span>{project.category} / {project.year}</span><h3>{project.title}</h3><a href={projectHref(project.slug)}>查看项目</a></div>
                  <div className="admin-project-actions">
                    <button
                      className="admin-edit"
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEditing(project)
                        setMessage(`正在编辑《${project.title}》`)
                        requestAnimationFrame(() =>
                          document.getElementById("project-editor")?.scrollIntoView({ behavior: "smooth" }),
                        )
                      }}
                    >
                      编辑内容
                    </button>
                    <button className="admin-delete" type="button" disabled={busy} onClick={() => deleteProject(project)}>删除</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel" id="project-editor">
          <header>
            <span>03</span>
            <div>
              <h2>{editing ? `编辑《${editing.title}》` : "添加新项目"}</h2>
              <p>{editing ? "文字可直接修改；旧媒体可预览、改名或勾选删除，也可以继续添加新图片。" : "带 * 的内容为必填项。保存后无需重新构建，前台立即显示。"}</p>
            </div>
          </header>
          <form key={editing?.slug || "new"} className="admin-form" onSubmit={submitProject}>
            <fieldset>
              <legend>基本信息</legend>
              <div className="admin-fields admin-fields--two">
                <label>作品名称 *<input name="title" defaultValue={editing?.title || ""} required /></label>
                <label>
                  英文地址（{editing ? "编辑时不可修改" : "可选"}）
                  <input
                    name="slug"
                    defaultValue={editing?.slug || ""}
                    placeholder="例如 new-project"
                    pattern="[A-Za-z0-9-]+"
                    disabled={Boolean(editing)}
                  />
                </label>
                <label>作品类型<input name="category" defaultValue={editing?.category || ""} placeholder="例如 都市 · 情感" /></label>
                <label>项目形式<input name="format" defaultValue={editing?.format || "AIGC 叙事短剧"} /></label>
                <label>年份<input name="year" defaultValue={editing?.year || String(new Date().getFullYear())} /></label>
                <label>观看全集链接<input name="watchUrl" type="url" defaultValue={editing?.watchUrl || ""} placeholder="https://..." /></label>
              </div>
              <label>项目简介 *<textarea name="synopsis" rows={7} defaultValue={editing?.synopsis || ""} required /></label>
            </fieldset>

            <fieldset>
              <legend>创作信息</legend>
              <div className="admin-fields admin-fields--two">
                <label>创作职责<input name="role" defaultValue={editing?.role || ""} placeholder="例如 导演 / 视觉开发" /></label>
                <label>使用工具<input name="tools" defaultValue={editing?.tools || ""} placeholder="例如 即梦 / 剪映" /></label>
              </div>
              <label>创作说明<textarea name="notes" rows={5} defaultValue={editing?.notes || ""} /></label>
            </fieldset>

            <fieldset>
              <legend>封面与视频</legend>
              {editing && (
                <div className="admin-primary-media">
                  <article>
                    <span>当前封面</span>
                    <img src={editing.cover} alt={`${editing.title} 当前封面`} />
                  </article>
                  <article>
                    <span>当前预告片</span>
                    {editing.trailer ? (
                      <>
                        <video src={editing.trailer} controls playsInline preload="metadata" poster={editing.cover} />
                        <label className="admin-remove-media">
                          <input type="checkbox" name="removeTrailer" value="true" />
                          删除当前预告片
                        </label>
                      </>
                    ) : (
                      <p className="admin-media-empty">当前没有预告片。</p>
                    )}
                  </article>
                </div>
              )}
              <div className="admin-fields admin-fields--two">
                <label className="admin-file">封面图 {editing ? "（可选替换）" : "*"}<input name="cover" type="file" accept="image/*" required={!editing} /><span>建议使用 3:4 竖版图片</span></label>
                <label className="admin-file">预告片（可选替换）<input name="trailer" type="file" accept="video/*" /><span>支持 MP4 等视频文件</span></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>剧照管理</legend>
              {editing && <ExistingGalleryEditor title="剧照" formName="Stills" items={editing.stills} />}
              <div className="admin-add-media">
                <label className="admin-file">{editing ? "添加新剧照" : "剧照"}<input name="stills" type="file" accept="image/*" multiple /><span>项目中最多保留 12 张</span></label>
                <label>新增图片名称<textarea name="newStillsLabels" rows={3} placeholder="每行一个名称，可不填" /></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>人物设定管理</legend>
              {editing && <ExistingGalleryEditor title="人物设定" formName="Characters" items={editing.characters} />}
              <div className="admin-add-media">
                <label className="admin-file">{editing ? "添加新人物设定" : "人物设定"}<input name="characters" type="file" accept="image/*" multiple /><span>项目中最多保留 12 张</span></label>
                <label>新增图片名称<textarea name="newCharactersLabels" rows={3} placeholder="每行一个名称，可不填" /></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>场景设定管理</legend>
              {editing && <ExistingGalleryEditor title="场景设定" formName="Scenes" items={editing.scenes} />}
              <div className="admin-add-media">
                <label className="admin-file">{editing ? "添加新场景设定" : "场景设定"}<input name="scenes" type="file" accept="image/*" multiple /><span>项目中最多保留 12 张</span></label>
                <label>新增图片名称<textarea name="newScenesLabels" rows={3} placeholder="每行一个名称，可不填" /></label>
              </div>
            </fieldset>

            <div className="admin-submit">
              <button className="admin-primary" type="submit" disabled={busy}>{busy ? "处理中……" : editing ? "保存修改" : "保存并发布"}</button>
              {editing && (
                <button
                  className="admin-secondary"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setEditing(null)
                    setMessage("已取消编辑")
                  }}
                >
                  取消编辑
                </button>
              )}
              {message && <p className="admin-message">{message}</p>}
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

function App({ page = "home", slug }: { page?: PortfolioPage; slug?: string }) {
  const [managedProjects, setManagedProjects] = useState<PortfolioProject[]>(builtInProjects)
  const [site, setSite] = useState<SiteContent>(defaultSiteContent)
  const [loading, setLoading] = useState(false)
  const projects = managedProjects
  const section = isPortfolioSection(page) ? portfolioSections[page] : undefined

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (reducedMotion.matches) return

    const root = document.documentElement
    let currentX = window.innerWidth * 0.72
    let currentY = window.innerHeight * 0.34
    let targetX = currentX
    let targetY = currentY
    let frame = 0

    const renderLight = () => {
      currentX += (targetX - currentX) * 0.075
      currentY += (targetY - currentY) * 0.075
      root.style.setProperty("--pointer-x", `${currentX}px`)
      root.style.setProperty("--pointer-y", `${currentY}px`)
      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        frame = window.requestAnimationFrame(renderLight)
      } else {
        frame = 0
      }
    }

    const moveLight = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      targetX = event.clientX
      targetY = event.clientY
      if (!frame) frame = window.requestAnimationFrame(renderLight)
    }

    root.style.setProperty("--pointer-x", `${currentX}px`)
    root.style.setProperty("--pointer-y", `${currentY}px`)
    window.addEventListener("pointermove", moveLight, { passive: true })
    return () => {
      window.removeEventListener("pointermove", moveLight)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".section-heading, .about-grid > h2, .contact > h2",
      ),
    )
    targets.forEach((target, index) => {
      target.classList.add("reveal-item")
      target.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`)
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add("is-visible")
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    )
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [page, projects.length])

  const loadManagedProjects = async () => {
    if (!window.location.protocol.startsWith("http")) {
      setManagedProjects(builtInProjects)
      setLoading(false)
      return
    }
    try {
      const response = await fetch("/api/projects")
      const result = await response.json()
      setManagedProjects(Array.isArray(result.projects) ? result.projects : [])
    } catch (error) {
      console.error("Unable to load managed projects:", error)
      setManagedProjects(builtInProjects)
    } finally {
      setLoading(false)
    }
  }

  const loadSite = async () => {
    if (!window.location.protocol.startsWith("http")) {
      setSite(defaultSiteContent)
      return
    }
    try {
      const response = await fetch("/api/site")
      const result = await response.json()
      if (result.site?.navigation && result.site?.home) setSite(result.site as SiteContent)
    } catch (error) {
      console.error("Unable to load site content:", error)
      setSite(defaultSiteContent)
    }
  }

  useEffect(() => {
    void loadManagedProjects()
    void loadSite()
  }, [])

  useEffect(() => {
    document.title = section ? `${section.title}｜${site.seo.title}` : site.seo.title
    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!description) {
      description = document.createElement("meta")
      description.name = "description"
      document.head.appendChild(description)
    }
    description.content = section?.description ?? site.seo.description
  }, [section, site.seo.description, site.seo.title])

  if (page === "admin") {
    return (
      <AdminPage
        projects={projects}
        site={site}
        onReload={loadManagedProjects}
        onReloadSite={loadSite}
      />
    )
  }

  if (page === "project") {
    if (loading) return <div className="route-loading">{site.projectDetail.loadingProject}</div>
    const project = projects.find((item) => item.slug === slug)
    if (project) {
      return (
        <>
          <PageGlitchTransition
            key={`project-detail-${project.slug}`}
            pageKey="project-detail"
            pageTitle={project.title}
            accessibilityLabel={
              site.transitions?.accessibilityLabel ||
              defaultSiteContent.transitions.accessibilityLabel
            }
          />
          <div className="page-glitch-live">
            <ProjectPage project={project} projects={projects} site={site} />
          </div>
        </>
      )
    }
    return (
      <div className="route-loading route-not-found">
        <span>{site.projectDetail.notFound}</span>
        <a href="/projects">{site.projectDetail.notFoundLink}</a>
      </div>
    )
  }

  if (page === "projects") {
    if (loading) return <div className="route-loading">{site.projectDetail.loadingProjects}</div>
  }

  const glitchKey: PageGlitchKey = page
  const publicPage =
    isPortfolioSection(glitchKey) ? (
      <PortfolioSectionPage sectionKey={glitchKey} site={site} />
    ) : glitchKey === "projects" ? (
      <ProjectsPage projects={projects} site={site} />
    ) : glitchKey === "about" ? (
      <AboutPage site={site} />
    ) : glitchKey === "experience" ? (
      <ExperiencePage site={site} />
    ) : glitchKey === "contact" ? (
      <ContactPage site={site} />
    ) : (
      <MainPage site={site} projects={projects} />
    )

  return (
    <>
      <PageGlitchTransition
        key={glitchKey}
        pageKey={glitchKey}
        pageTitle={navigationLabel(glitchKey, site)}
        accessibilityLabel={
          site.transitions?.accessibilityLabel || defaultSiteContent.transitions.accessibilityLabel
        }
      />
      <div className="page-glitch-live">{publicPage}</div>
    </>
  )
}

export default App
