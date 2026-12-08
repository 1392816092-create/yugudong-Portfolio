import { isPortfolioSection, portfolioSections } from "@/portfolio-sections"
import { defaultSiteContent, type SiteContent } from "@/site-content"

export const mainNavigation = [
  ["home", "/"],
  ["director", portfolioSections.director.path],
  ["projects", "/projects"],
  ["prompts", portfolioSections.prompts.path],
  ["about", "/about"],
] as const

export type PublicPortfolioPage = (typeof mainNavigation)[number][0]

export function navigationLabel(key: PublicPortfolioPage, site: Partial<SiteContent>) {
  return isPortfolioSection(key)
    ? portfolioSections[key].title
    : site.navigation?.[key] || defaultSiteContent.navigation[key]
}
