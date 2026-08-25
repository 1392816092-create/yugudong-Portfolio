import rawSiteContent from "../content/site.json"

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
    description: string
    cta: string
    baseImage: string
    revealImage: string
    baseImageAlt: string
    revealImageAlt: string
    imagePosition: string
    mobileImagePosition: string
    revealHint: string
  }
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

export const defaultSiteContent = rawSiteContent as SiteContent
