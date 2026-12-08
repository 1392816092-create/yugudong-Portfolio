"use client"

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"

import { projects as builtInProjects, type GalleryItem, type PortfolioProject } from "@/data"
import { mediaUrl } from "@/media-base"
import { BlurText } from "@/BlurText"
import { HomeBloomHero } from "@/HomeBloomHero"
import { LiveHome } from "@/live-home/LiveHome"
import { mainNavigation, navigationLabel, type PublicPortfolioPage } from "@/portfolio-navigation"
import { isPortfolioSection, portfolioSections, type PortfolioSectionKey } from "@/portfolio-sections"
import { defaultSiteContent, withFloralHomeDefaults, type SiteContent } from "@/site-content"
import { botanicalPlates, continuityPlates, homeMediaFields, homeSceneEdition, terracePlates } from "@/floral-edition"

export type PortfolioPage = PublicPortfolioPage | "project" | "admin" | "notfound"

function Icon({ name }: { name: "arrow" | "back" | "close" | "download" }) {
  const path = {
    arrow: "M7 17 17 7M8 7h9v9",
    back: "m14.5 6-6 6 6 6M9 12h10",
    close: "m6 6 12 12M18 6 6 18",
    download: "M12 3v12m0 0 5-5m-5 5-5-5M5 21h14",
  }[name]
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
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
      <SiteHeader activePath="/projects" site={site} inProject />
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

        <div className="edition-paper project-archive-body">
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
              preload="none"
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
        </div>
      </main>
      <SiteFooter site={site} />
    </div>
  )
}

function SiteHeader({ activePath, site, inProject = false }: { activePath: string; site: SiteContent; inProject?: boolean }) {
  const [clock, setClock] = useState("")

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Shanghai",
    })
    function updateClock() { setClock(formatter.format(new Date())) }
    updateClock()
    const timer = window.setInterval(updateClock, 30_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <header className="edition-header portfolio-navigation-header">
        <a className="edition-brand portfolio-navigation-brand" href="/" aria-label={`${site.identity.name} · ${navigationLabel("home", site)}`}>
          <strong>{site.identity.name}</strong>
          <span>STUDIO.</span>
        </a>
        <nav className="portfolio-navigation" aria-label="主导航">
          {mainNavigation.map(([key, href]) => (
            <a
              href={href}
              key={href}
              aria-current={activePath === href ? (inProject ? "location" : "page") : undefined}
            >
              {navigationLabel(key, site)}
            </a>
          ))}
        </nav>
        <div className="edition-header-right portfolio-navigation-meta">
          <span className="edition-role portfolio-navigation-status">{site.identity.role}</span>
          <span className="edition-time">{clock ? `${clock} GMT +8` : "GMT +8"}</span>
          <a className="edition-admin-link" href="/admin">{site.footer.adminLink}</a>
        </div>
      </header>
    </>
  )
}

function PageMasthead({ label, title, description, archiveIndex = false, action }: {
  label?: string
  title: ReactNode
  description?: string
  archiveIndex?: boolean
  action?: ReactNode
}) {
  const mastheadLabel = label && <p className="section-label">{label}</p>

  return (
    <header className={archiveIndex ? "edition-masthead edition-masthead--archive" : "edition-masthead"}>
      <div className="edition-masthead-inner">
        <div>
          {!archiveIndex && mastheadLabel}
          <h1>{title}</h1>
          {archiveIndex && mastheadLabel}
        </div>
        <div className="edition-masthead-aside">
          {description && <p className="edition-masthead-description">{description}</p>}
          {action && <div className="edition-masthead-action">{action}</div>}
        </div>
      </div>
    </header>
  )
}

function SiteFooter({ site }: { site: SiteContent }) {
  return (
    <footer className="site-footer">
      <span>{site.footer.copyright.replace("{year}", String(new Date().getFullYear()))}</span>
      <span aria-hidden="true" />
      <span>{site.footer.portfolio}</span>
    </footer>
  )
}

function MainPage({ site }: { site: SiteContent }) {
  // Home is the deployed cover (tree reveal + ambient field), migrated verbatim.
  return <LiveHome site={site} />
}

const commerceVideos = (
[
  { slug: "zhubingren", title: "朱炳仁铜", note: "品牌短片", duration: "0′58″", poster: "/assets/commerce/zhubingren.jpg", video: "/media/commerce/zhubingren.mp4" },
  { slug: "commerce-1030", title: "10.30 电商短片", note: "AI 电商视频", duration: "2′55″", poster: "/assets/commerce/commerce-1030.jpg", video: "/media/commerce/commerce-1030.mp4" },
  { slug: "commerce-1106", title: "11.06 电商短片", note: "AI 电商视频", duration: "6′00″", poster: "/assets/commerce/commerce-1106.jpg", video: "/media/commerce/commerce-1106.mp4" },
  { slug: "commerce-1105", title: "11.05 电商短片", note: "AI 电商视频", duration: "2′33″", poster: "/assets/commerce/commerce-1105.jpg", video: "/media/commerce/commerce-1105.mp4" },
] as const
).map((item) => ({ ...item, video: mediaUrl(item.video) }))

function CommerceSection() {
  const [active, setActive] = useState<(typeof commerceVideos)[number] | null>(null)

  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null)
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
    }
  }, [active])

  return (
    <section className="commerce" aria-labelledby="commerce-title">
      <header className="commerce-head">
        <div>
          <p className="section-label">02 / Commerce Films</p>
          <h2 id="commerce-title">AI电商视频作品</h2>
        </div>
        <p>面向电商与品牌的竖屏短片，从脚本、分镜到生成与剪辑由我独立完成。</p>
      </header>
      <div className="commerce-grid">
        {commerceVideos.map((item) => (
          <button className="commerce-card" key={item.slug} type="button" onClick={() => setActive(item)}>
            <span className="commerce-frame">
              <img src={item.poster} alt={`${item.title} 画面`} loading="lazy" />
              <span className="commerce-play" aria-hidden="true">
                <svg viewBox="0 0 16 18" width="11" height="12" aria-hidden="true"><path d="M2 1.6v14.8L14.5 9z" fill="currentColor" /></svg>
              </span>
              <span className="commerce-duration">{item.duration}</span>
            </span>
            <span className="commerce-meta">
              <strong>{item.title}</strong>
              <em>{item.note}</em>
            </span>
          </button>
        ))}
      </div>
      {active && (
        <div className="commerce-player" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActive(null)}>
          <button className="commerce-player-close" type="button" onClick={() => setActive(null)} aria-label="关闭">×</button>
          <video
            src={active.video}
            poster={active.poster}
            controls
            autoPlay
            playsInline
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </section>
  )
}

function ProjectsPage({ projects, site }: { projects: PortfolioProject[]; site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/projects" site={site} />
      <main className="page-main" id="main-content">
        <PageMasthead
          archiveIndex
          label={site.projects.eyebrow}
          title={
            <BlurText
              text={site.projects.title}
              animateBy="characters"
              delay={60}
              stepDuration={0.25}
              animationFrom={{ filter: "blur(6px)", opacity: 0.5, y: -12 }}
              wrap
            />
          }
          description={`${site.projects.descriptionPrefix} ${projects.length} ${site.projects.descriptionSuffix}`}
        />
        <section className="works edition-work-index" id="works" aria-label={site.projects.title}>
          <div className="works-grid">
            {projects.map((project, index) => (
              <article className="work-card" key={project.slug}>
                <a className="work-cover" href={projectHref(project.slug)}>
                  <img src={project.cover} alt={project.title} loading="lazy" />
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                </a>
                <div className="work-info">
                  <p>{project.category} / {project.year}</p>
                  <h3><a href={projectHref(project.slug)}>{project.title}</a></h3>
                  <div>
                    <a href={projectHref(project.slug)}>{site.projects.detailLink} <Icon name="arrow" /></a>
                    {project.watchUrl && <a href={project.watchUrl} target="_blank" rel="noreferrer">{site.projects.watchLink} <Icon name="arrow" /></a>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
        <CommerceSection />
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
          <>
            <h1 className="sr-only">{section.title}</h1>
            <iframe
              className="prompt-library-frame"
              src="/prompt-library/index.html"
              title="创作档案 · 提示词资料库"
              allow="clipboard-write"
            />
          </>
        ) : (
          <>
            <PageMasthead title={<BlurText text={section.title} animateBy="characters" delay={75} />} description={section.description} />
            <section className="edition-paper edition-empty" aria-label={section.title}>
              <p>{section.emptyMessage}</p>
              <a href="/projects">{site.navigation.projects} <Icon name="arrow" /></a>
            </section>
          </>
        )}
      </main>
      {!isPromptLibrary && <SiteFooter site={site} />}
    </div>
  )
}

function employmentKey(company: string, role: string, period: string) {
  const dates = period.replace(/\b(\d{4}\.\d{2})\.\d{2}\b/g, "$1").replace(/\s/g, "")
  return JSON.stringify([company.trim(), role.trim(), dates])
}

function AboutExperience({ site }: { site: SiteContent }) {
  const { experience, about: { resume } } = site
  const resumeWork = new Map(resume.work.map((item) => [employmentKey(item.company, item.role, item.period), item]))
  const experienceKeys = new Set(experience.work.map((item) => employmentKey(item.title, item.subtitle, item.period)))
  const jobs = [
    ...experience.work.map((item) => ({
      ...item,
      bullets: resumeWork.get(employmentKey(item.title, item.subtitle, item.period))?.bullets ?? [],
    })),
    ...resume.work
      .filter((item) => !experienceKeys.has(employmentKey(item.company, item.role, item.period)))
      .map((item) => ({ title: item.company, subtitle: item.role, period: item.period, description: "", bullets: item.bullets })),
  ]

  // The newer resume supplies the public degree when both records cover the same school and dates.
  const schoolKey = (school: string, period: string) => JSON.stringify([school.trim(), period.replace(/\s/g, "")])
  const resumeSchools = new Set(resume.education.map((item) => schoolKey(item.school, item.period)))
  const education = [
    ...resume.education.map((item) => ({ title: item.school, period: item.period, subtitle: "", description: item.degree })),
    ...experience.education.filter((item) => !resumeSchools.has(schoolKey(item.title, item.period))),
  ]

  return (
    <section className="process about-experience" id="experience" aria-labelledby="experience-heading">
      <header className="section-heading">
        <div>
          <p className="section-label">{experience.eyebrow}</p>
          <h2 id="experience-heading">{experience.title}</h2>
        </div>
        <p>{experience.description}</p>
      </header>

      <section className="experience-group" aria-labelledby="work-history-heading">
        <h3 className="section-label" id="work-history-heading">{experience.workLabel}</h3>
        <div className="process-list">
          {jobs.map((item, index) => (
            <article key={`${item.title}-${index}`}>
              <span>{item.period}</span>
              <h4>{item.title}{item.subtitle && <small>{item.subtitle}</small>}</h4>
              <div className="experience-entry-copy">
                {item.description && <p>{item.description}</p>}
                {item.bullets.length > 0 && (
                  item.description ? (
                    <details className="experience-details">
                      <summary>查看职责明细</summary>
                      <ul>{item.bullets.map((bullet, bulletIndex) => <li key={bulletIndex}>{bullet}</li>)}</ul>
                    </details>
                  ) : <ul>{item.bullets.map((bullet, bulletIndex) => <li key={bulletIndex}>{bullet}</li>)}</ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="experience-group" aria-labelledby="education-history-heading">
        <h3 className="section-label" id="education-history-heading">{experience.educationLabel}</h3>
        <div className="process-list">
          {education.map((item, index) => (
            <article key={`${item.title}-${index}`}>
              <span>{item.period}</span>
              <h4>{item.title}{item.subtitle && <small>{item.subtitle}</small>}</h4>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  )
}

function AboutPage({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <SiteHeader activePath="/about" site={site} />
      <main className="page-main" id="main-content">
        <PageMasthead
          label={site.about.eyebrow}
          title={
            <>
              <BlurText text={site.about.titleLine1} animateBy="characters" delay={90} wrap />
              <BlurText text={site.about.titleLine2} animateBy="characters" delay={70} startDelay={270} wrap />
            </>
          }
          description={site.about.lead}
          action={
            <a className="masthead-resume" href={site.about.resume.file} download="余国栋_AIGC执行导演.pdf">
              <span className="masthead-resume__text">
                <strong>{site.about.resume.downloadLabel}</strong>
                <em>PDF · 2026 版 · 完整履历与项目</em>
              </span>
              <Icon name="download" />
            </a>
          }
        />
        <div className="edition-paper">
        <section className="about" id="about">
          <div className="about-grid">
            <figure className="edition-portrait">
              <img src="/home-reference/media/creator-portrait-photo-v10.webp" width={1122} height={1402} alt={site.identity.name} />
              <figcaption>
                <strong>{site.identity.name}</strong>
                <span>{site.identity.englishName}</span>
              </figcaption>
            </figure>
            <div className="edition-about-copy">
              <p>{site.about.body}</p>
              <dl>
                {site.about.facts.map((fact, index) => (
                  <div key={`${fact.label}-${index}`}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>
        <AboutExperience site={site} />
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
        </div>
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
  transitions: "首次访问加载提示",
  home: "首页",
  projects: "项目作品页",
  about: "关于我与专业技能",
  experience: "关于我 · 经历",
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
  titleLine1: "第一行标题",
  titleLine2: "第二行标题",
  coverTitle: "首页封面标题",
  coverEntry: "首页封面入口文字",
  cta: "按钮文字",
  browseLabel: "首屏栏目入口文字",
  depthHint: "叠景观看入口文字",
  directoryTitle: "导览标题",
  directoryKicker: "导览英文小标",
  index: "档案编号",
  baseImageAlt: "首页生成前图片说明",
  revealImageAlt: "首页生成后图片说明",
  imagePosition: "旧版枯木桌面端图片焦点",
  mobileImagePosition: "旧版枯木移动端图片焦点",
  revealHint: "旧版影像揭示提示（存档）",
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
    (field) => field.path !== "navigation.experience" && field.path !== "home.sceneEdition" &&
      field.path !== "transitions.accessibilityLabel" &&
      !homeMediaFields.some((slot) => field.path === `home.${slot}`),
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
    try {
      const values = new FormData(event.currentTarget)
      const sceneChange = values.has("home.sceneEdition")
      setMessage(sceneChange ? "正在切换首页插画……" : "正在保存全站文字……")
      const nextSite = JSON.parse(JSON.stringify(site)) as SiteContent
      values.forEach((value, path) => {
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
      setMessage(sceneChange ? "首页插画版本已切换" : "全站文字已保存，前台已同步更新")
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
      const plates = homeMediaFields.filter((key) => (formData.get(key) as File | null)?.size)
      if (plates.length === 0) throw new Error("请至少选择一张首页图片")
      let response: Response
      try {
        const body: Partial<Record<(typeof plates)[number], string>> = {}
        for (const key of plates) {
          const file = formData.get(key) as File | null
          if (file?.size) body[key] = await uploadAdminFile(file, token, {
            scope: "site", group: key === "baseImage" ? "home-base" : key === "revealImage" ? "home-reveal" : `home-${key}`, slugHint: "home",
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
      setMessage(plates.every(key => key === "baseImage" || key === "revealImage") ? "旧版影像存档已更新，不影响当前首页" : "首页花谷已更新，未进行压缩或转码")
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
          <p>双击“启动作品集网站.bat”，然后打开 http://127.0.0.1:3002/admin</p>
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
          <p>登录后可以修改全站文字，并新增、编辑和删除作品项目及其图片、视频。</p>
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
              <h2>全站文字与首页花卉</h2>
              <p>首页可在液态琉璃与花谷叠景之间切换。原有景片和文字不会被覆盖。</p>
            </div>
          </header>
          <form className="admin-home-media-form" onSubmit={submitSiteText}>
            <div className="admin-fields admin-fields--two">
              <label>首页插画版本
                <select name="home.sceneEdition" key={site.home.sceneEdition} defaultValue={homeSceneEdition(site.home.sceneEdition)}>
                  <option value="glass">新版 · 液态琉璃</option>
                  <option value="terraces">上一版 · 八层花谷</option>
                  <option value="relief">旧版 · 同图五层叠景</option>
                  <option value="continuity">两层 · 连景花谷</option>
                  <option value="layered">旧版 · 七层花谷</option>
                </select>
              </label>
            </div>
            <div className="admin-submit">
              <button className="admin-primary" type="submit" disabled={busy}>应用首页版本</button>
            </div>
          </form>
          <form className="admin-home-media-form" onSubmit={submitHomeMedia}>
            <div className="admin-home-media-grid">
              {terracePlates.map(({ field, label, kind }, index) => (
                <label key={field}>
                  <span>0{index + 1} / {label}</span>
                  <img src={site.home[field]} alt={`当前${label}`} loading="lazy" />
                  <input name={field} type="file" accept="image/*" />
                  <small>{kind === "backdrop" ? "日照、山势与水道来自同一张横幅。保留山脊和河道的位置以免错层。" :
                    kind === "flock" ? "使用背景透明的横向鸟群图，留出鸟之间的空隙。" :
                    kind === "meadow" ? "使用透明 16:9 横图，人物与脚下草坡画在同一张图。宽屏与窄屏的人物构图分别设置。" :
                    kind === "canopy" ? "透明宽幅横图，花枝从上边缘垂下来，标题所在的中央留空。" :
                    kind === "sill" ? "透明宽幅横图，花叶贴下边缘生长，中央上方留空给河谷和人物。" :
                    kind === "observer" ? "默认人物已画入草坡。只有上传独立剪影时才继续使用旧版叠放方式。" :
                    "使用同构图的透明横图，不带天空和中远景。"}</small>
                </label>
              ))}
            </div>
            <div className="admin-submit">
              <button className="admin-primary" type="submit" disabled={busy}>{busy ? "上传中……" : "替换新版景片"}</button>
              <p className="admin-message">液态琉璃封面使用花框上沿和下沿，以及下方七层花谷中的近景主花。未选择的图片会保留原样。</p>
            </div>
          </form>
          <details className="admin-text-section">
            <summary>旧版五层与两层连景（共用素材）</summary>
            <form className="admin-home-media-form" onSubmit={submitHomeMedia}>
              <div className="admin-home-media-grid">
                {continuityPlates.map(({ field, label }) => (
                  <label key={field}>
                    <span>{label}</span>
                    <img src={site.home[field]} alt={`当前${label}`} loading="lazy" />
                    <input name={field} type="file" accept="image/*" />
                  </label>
                ))}
              </div>
              <button className="admin-primary" type="submit" disabled={busy}>替换旧版连景素材</button>
            </form>
          </details>
          <details className="admin-text-section">
            <summary>上一版七层花谷素材</summary>
            <form className="admin-home-media-form" onSubmit={submitHomeMedia}>
              <div className="admin-home-media-grid">
                {botanicalPlates.map(({ field, label, kind }, index) => (
                  <label key={field}>
                    <span>0{index + 1} / {label}</span>
                    <img src={site.home[field]} alt={`当前${label}`} loading="lazy" />
                    <input name={field} type="file" accept="image/*" />
                    <small>{kind === "banks" ? "推荐透明横图：主花在两侧，中间留白。竖图会完整放在一侧。" :
                      kind === "vignette" ? "使用背景透明的独立花枝，保留枝叶之间的空隙。" :
                      "推荐透明宽幅横图：植物在下，天空留透明，以便衔接后一层。"}</small>
                  </label>
                ))}
              </div>
              <button className="admin-primary" type="submit" disabled={busy}>替换七层花谷素材</button>
            </form>
          </details>
          <details className="admin-text-section">
            <summary>旧版枯木影像存档（不在首页显示）</summary>
            <form className="admin-home-media-form" onSubmit={submitHomeMedia}>
              <div className="admin-home-media-grid">
                <label><span>生成前底图</span><img src={site.home.baseImage} alt={site.home.baseImageAlt} loading="lazy" />
                  <input name="baseImage" type="file" accept="image/*" /></label>
                <label><span>生成后揭示图</span><img src={site.home.revealImage} alt={site.home.revealImageAlt} loading="lazy" />
                  <input name="revealImage" type="file" accept="image/*" /></label>
              </div>
              <button className="admin-primary" type="submit" disabled={busy}>替换存档图片</button>
            </form>
          </details>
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
      if (result.site?.navigation && result.site?.home) setSite(withFloralHomeDefaults(result.site as SiteContent))
    } catch (error) {
      console.error("Unable to load site content:", error)
      setSite(defaultSiteContent)
    }
  }

  useEffect(() => {
    if (page !== "home") void loadManagedProjects()
    void loadSite()
  }, [page])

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

  if (page === "notfound") {
    return (
      <div className="portfolio-site">
        <SiteHeader activePath="" site={site} />
        <main className="page-main" id="main-content">
          <section className="not-found-page" aria-labelledby="not-found-title">
            <p className="not-found-index" aria-hidden="true">404</p>
            <h1 id="not-found-title">页面不存在</h1>
            <p className="not-found-note">你要找的页面可能已经移动，或者已经不在这个地址了。</p>
            <div className="not-found-links">
              <a href="/">返回首页 <Icon name="arrow" /></a>
              <a href="/projects">看看作品 <Icon name="arrow" /></a>
            </div>
          </section>
        </main>
        <SiteFooter site={site} />
      </div>
    )
  }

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
        <div className="portfolio-page-frame">
          <ProjectPage project={project} projects={projects} site={site} />
        </div>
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

  const publicPage =
    isPortfolioSection(page) ? (
      <PortfolioSectionPage sectionKey={page} site={site} />
    ) : page === "projects" ? (
      <ProjectsPage projects={projects} site={site} />
    ) : page === "about" ? (
      <AboutPage site={site} />
    ) : (
      <MainPage site={site} />
    )

  return <div className="portfolio-page-frame">{publicPage}</div>
}

export default App
