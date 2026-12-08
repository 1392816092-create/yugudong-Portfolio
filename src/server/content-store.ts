import type { PortfolioProject } from "@/data"
import type { SiteContent } from "@/site-content"
import { readCloudJson, writeCloudJson } from "@/server/cloud-storage"
import { mediaUrlDeep } from "@/media-base"
import projectsFallback from "../../content/projects.json"
import siteFallback from "../../content/site.json"

const projectsKey = "portfolio/content/projects.json"
const siteKey = "portfolio/content/site.json"

export async function readProjects() {
  const value = await readCloudJson<PortfolioProject[]>(projectsKey, projectsFallback as PortfolioProject[])
  return Array.isArray(value) ? mediaUrlDeep(value) : []
}

export async function writeProjects(projects: PortfolioProject[]) {
  await writeCloudJson(projectsKey, projects)
}

export async function readSite() {
  return mediaUrlDeep(await readCloudJson<SiteContent>(siteKey, siteFallback as SiteContent))
}

export async function writeSite(site: SiteContent) {
  await writeCloudJson(siteKey, site)
}

export function cleanSiteValue(value: unknown, depth = 0): unknown {
  if (depth > 10) return undefined
  if (typeof value === "string") return value.slice(0, 20_000)
  if (Array.isArray(value)) {
    return value
      .slice(0, 100)
      .map((item) => cleanSiteValue(item, depth + 1))
      .filter((item) => item !== undefined)
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !["__proto__", "prototype", "constructor"].includes(key))
        .slice(0, 500)
        .map(([key, item]) => [key, cleanSiteValue(item, depth + 1)])
        .filter(([, item]) => item !== undefined),
    )
  }
  return undefined
}

export function createSlug(input: string) {
  const normalized = input
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
  return normalized || `work-${Date.now()}`
}

export function formText(form: FormData, key: string, fallback = "") {
  const value = form.get(key)
  return typeof value === "string" ? value.trim() : fallback
}

export function formTexts(form: FormData, key: string) {
  return form.getAll(key).filter((value): value is string => typeof value === "string")
}

export function splitLabels(value: string) {
  return value.split(/[\n,，]+/).map((item) => item.trim()).filter(Boolean)
}
