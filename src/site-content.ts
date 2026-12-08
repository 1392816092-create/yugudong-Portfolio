import rawSiteContent from "../content/site.json"
import { homePlateFields, homeSceneEdition, plateDefaults, retiredPlates, type HomePlateField, type HomeSceneEdition } from "@/floral-edition"

export type TextEntry = {
  period: string
  title: string
  subtitle: string
  description: string
}

export type SiteContent = {
  seo: {
    title: string
    description: string
  }
  identity: {
    name: string
    englishName: string
    role: string
    portfolioLabel: string
    year: string
  }
  navigation: {
    home: string
    about: string
    projects: string
    experience: string
    contact: string
  }
  transitions: {
    accessibilityLabel: string
    loadingLabel: string
    loadingMessage: string
  }
  home: {
    titleLine1: string
    titleLine2: string
    coverTitle?: string
    coverEntry?: string
    description: string
    cta: string
    baseImage: string
    revealImage: string
    baseImageAlt: string
    revealImageAlt: string
    imagePosition: string
    mobileImagePosition: string
    revealHint: string
    browseLabel?: string
    depthHint?: string
    directoryTitle?: string
    directoryKicker?: string
    sceneEdition?: HomeSceneEdition
  } & Partial<Record<HomePlateField, string>>
  projects: {
    eyebrow: string
    title: string
    descriptionPrefix: string
    descriptionSuffix: string
    detailLink: string
    watchLink: string
  }
  about: {
    eyebrow: string
    titleLine1: string
    titleLine2: string
    lead: string
    body: string
    facts: Array<{ label: string; value: string }>
    skillsEyebrow: string
    skillsTitle: string
    skillsDescription: string
    skills: Array<{ number: string; title: string; description: string }>
    resume: {
      eyebrow: string
      title: string
      description: string
      downloadLabel: string
      file: string
      profileLabel: string
      profile: string
      workLabel: string
      work: Array<{
        period: string
        company: string
        role: string
        bullets: string[]
      }>
      educationLabel: string
      education: Array<{
        period: string
        school: string
        degree: string
      }>
      toolsLabel: string
      tools: Array<{
        label: string
        description: string
      }>
      projectsLabel: string
      projects: string[]
      awardsLabel: string
      awards: Array<{
        year: string
        title: string
      }>
    }
  }
  experience: {
    eyebrow: string
    title: string
    description: string
    workLabel: string
    work: TextEntry[]
    projectLabel: string
    projectItems: TextEntry[]
    educationLabel: string
    education: TextEntry[]
  }
  contact: {
    eyebrow: string
    title: string
    description: string
    phoneLabel: string
    phone: string
    phoneDisplay: string
    emailLabel: string
    email: string
    locationLabel: string
    location: string
    homeLink: string
  }
  projectDetail: {
    backLink: string
    topbarLabel: string
    formatLabel: string
    roleLabel: string
    toolsLabel: string
    missingValue: string
    trailerLink: string
    watchLink: string
    trailerEyebrow: string
    trailerTitle: string
    stillsEyebrow: string
    stillsTitle: string
    charactersEyebrow: string
    charactersTitle: string
    scenesEyebrow: string
    scenesTitle: string
    notesEyebrow: string
    notesTitle: string
    missingNotesTitle: string
    missingNotes: string
    previousLink: string
    nextLink: string
    closeLightbox: string
    notFound: string
    notFoundLink: string
    loadingProject: string
    loadingProjects: string
  }
  footer: {
    copyright: string
    adminLink: string
    portfolio: string
  }
}

// Add the new edition without migrating or overwriting the archived tree pair in the CMS.
export const floralHomeDefaults = {
  ...plateDefaults,
  sceneEdition: "glass",
  browseLabel: "浏览栏目",
  depthHint: "下滑看叠景",
  directoryTitle: "作品集导览",
  directoryKicker: "PORTFOLIO INDEX",
} as const

export function withFloralHomeDefaults(site: SiteContent): SiteContent {
  const home = {
    ...floralHomeDefaults,
    ...site.home,
    coverTitle: site.home.coverTitle?.trim() || `${site.identity.name}作品集`,
    coverEntry: site.home.coverEntry?.trim() || "ENTER",
    sceneEdition: homeSceneEdition(site.home.sceneEdition),
  }
  // Adopt the new scene for a saved stock preset, never an editor's uploaded artwork.
  for (const field of homePlateFields) {
    if (!home[field] || retiredPlates[field]?.includes(home[field])) home[field] = plateDefaults[field]
  }
  return { ...site, home }
}

export const defaultSiteContent = withFloralHomeDefaults(rawSiteContent as SiteContent)
