import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const scriptsRoot = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.dirname(scriptsRoot)
const sourceFile = path.join(projectRoot, "src", "data.ts")
const contentRoot = path.join(projectRoot, "content")
const projectsFile = path.join(contentRoot, "projects.json")

mkdirSync(contentRoot, { recursive: true })
globalThis.window = { location: { protocol: "http:" } }

const module = await import(`${pathToFileURL(sourceFile).href}?time=${Date.now()}`)
const existing = existsSync(projectsFile)
  ? JSON.parse(readFileSync(projectsFile, "utf8"))
  : []
const staticSlugs = new Set(module.projects.map((project) => project.slug))
const migrated = module.projects.map((project) => ({
  ...project,
  cover: project.cover.replace(/^\.\//, "/"),
  stills: project.stills.map((item) => ({ ...item, src: item.src.replace(/^\.\//, "/") })),
  characters: project.characters.map((item) => ({ ...item, src: item.src.replace(/^\.\//, "/") })),
  scenes: project.scenes.map((item) => ({ ...item, src: item.src.replace(/^\.\//, "/") })),
  managed: true,
  createdAt: project.createdAt || new Date().toISOString(),
}))
const laterProjects = Array.isArray(existing)
  ? existing.filter((project) => !staticSlugs.has(project.slug))
  : []

if (existsSync(projectsFile)) {
  copyFileSync(projectsFile, `${projectsFile}.before-existing-project-migration.bak`)
}
writeFileSync(projectsFile, `${JSON.stringify([...migrated, ...laterProjects], null, 2)}\n`, "utf8")
console.log(`Migrated ${migrated.length} existing projects; preserved ${laterProjects.length} later projects.`)
