"use client"

// Inner pages ported verbatim from the deployed site, so /projects, /about and
// /contact share its dark archive design instead of the light edition theme.
import { useEffect, useRef, useState } from "react"

import { BlurText } from "@/BlurText"
import { DataStarfield } from "@/DataStarfield"
import type { GalleryItem, PortfolioProject } from "@/data"
import { PointerDataFlow } from "@/PointerDataFlow"
import { mainNavigation, navigationLabel } from "@/portfolio-navigation"
import type { SiteContent } from "@/site-content"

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


export function ProjectPage({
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
    <div className="project-page live-page">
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


export function SiteHeader({ activePath, site }: { activePath: string; site: SiteContent }) {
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


export function ProjectsPage({ projects, site }: { projects: PortfolioProject[]; site: SiteContent }) {
  return (
    <div className="portfolio-site live-page">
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


export function AboutPage({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site live-page">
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


export function ContactPage({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site live-page">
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

