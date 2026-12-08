import { mediaUrl } from "@/media-base"
import { readFile } from "node:fs/promises"
import path from "node:path"

import { mainNavigation, navigationLabel } from "@/portfolio-navigation"
import { portfolioSections } from "@/portfolio-sections"
import { defaultSiteContent, type SiteContent } from "@/site-content"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const projectRoot = process.cwd()
const templatePath = path.join(projectRoot, "src", "home-reference", "index.html")
const sitePath = path.join(projectRoot, "content", "site.json")

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

async function readDirectorContent(): Promise<Partial<SiteContent>> {
  try {
    return JSON.parse(await readFile(sitePath, "utf8")) as Partial<SiteContent>
  } catch {
    return defaultSiteContent
  }
}

export async function GET() {
  const [template, site] = await Promise.all([readFile(templatePath, "utf8"), readDirectorContent()])
  const copy: Record<string, string> = {
    SITE_TITLE: `${portfolioSections.director.title}｜${site.seo?.title ?? defaultSiteContent.seo.title}`,
    SITE_DESCRIPTION: portfolioSections.director.description,
    DIRECTOR_NAME: site.identity?.name ?? defaultSiteContent.identity.name,
    DIRECTOR_ROLE: site.identity?.role ?? defaultSiteContent.identity.role,
    DIRECTOR_YEAR: site.identity?.year ?? defaultSiteContent.identity.year,
    ABOUT_LEAD: site.about?.lead ?? defaultSiteContent.about.lead,
    ABOUT_BODY: site.about?.body ?? defaultSiteContent.about.body,
  }

  const navigation = mainNavigation.map(([key, href]) => {
    const current = key === "director" ? ' aria-current="page"' : ""
    return `<a href="${escapeHtml(href)}"${current}>${escapeHtml(navigationLabel(key, site))}</a>`
  }).join("")
  const rendered = template.replace(/\{\{([A-Z_]+)\}\}/g, (_match, name: string) =>
    name === "MAIN_NAVIGATION" ? navigation : escapeHtml(copy[name] ?? ""),
  )

  // Media lives in R2 in production: swap every /media/ path for the bucket origin.
  const html = rendered.replaceAll("/media/", mediaUrl("/media/").replace(/\/+$/, "") + "/")

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}
