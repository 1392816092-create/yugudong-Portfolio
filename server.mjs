import { randomBytes, timingSafeEqual } from "node:crypto"
import {
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import express from "express"
import multer from "multer"
import next from "next"

const root = path.dirname(fileURLToPath(import.meta.url))
const projectsRoot = path.dirname(root)
const contentRoot = path.join(root, "content")
const publicRoot = path.join(root, "public")
const webMediaRoot = path.join(publicRoot, "media")
const uploadsRoot = path.join(root, "uploads")
const uploadTempRoot = path.join(uploadsRoot, ".tmp")
const promptLibraryRoot = path.join(root, "local-content", "prompt-library")
const projectsFile = path.join(contentRoot, "projects.json")
const siteFile = path.join(contentRoot, "site.json")
const host = process.env.HOST || "127.0.0.1"
const port = Number(process.env.PORT || 3002)
const adminPassword = process.env.ADMIN_PASSWORD || "yuguodong123."
const development = process.argv.includes("--dev")
const nextServer = next({
  dev: development,
  dir: root,
  hostname: host,
  port,
})

mkdirSync(contentRoot, { recursive: true })
mkdirSync(uploadTempRoot, { recursive: true })
if (!existsSync(projectsFile)) writeFileSync(projectsFile, "[]\n", "utf8")
if (!existsSync(siteFile)) writeFileSync(siteFile, "{}\n", "utf8")

const app = express()
const sessions = new Map()
const loginAttempts = new Map()

function safePath(base, requested) {
  const resolved = path.resolve(base, requested)
  return resolved === base || resolved.startsWith(`${base}${path.sep}`) ? resolved : null
}

function readProjects() {
  try {
    const parsed = JSON.parse(readFileSync(projectsFile, "utf8"))
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error("Unable to read projects.json:", error)
    return []
  }
}

function writeProjects(projects) {
  const temporaryFile = `${projectsFile}.tmp`
  writeFileSync(temporaryFile, `${JSON.stringify(projects, null, 2)}\n`, "utf8")
  renameSync(temporaryFile, projectsFile)
}

function readSite() {
  try {
    const parsed = JSON.parse(readFileSync(siteFile, "utf8"))
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {}
  } catch (error) {
    console.error("Unable to read site.json:", error)
    return {}
  }
}

function cleanSiteValue(value, depth = 0) {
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

function writeSite(site) {
  const temporaryFile = `${siteFile}.tmp`
  if (existsSync(siteFile)) writeFileSync(`${siteFile}.bak`, readFileSync(siteFile))
  writeFileSync(temporaryFile, `${JSON.stringify(site, null, 2)}\n`, "utf8")
  renameSync(temporaryFile, siteFile)
}

function secureEqual(left, right) {
  const leftBuffer = Buffer.from(String(left))
  const rightBuffer = Buffer.from(String(right))
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

function createSlug(input) {
  const normalized = String(input || "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
  return normalized || `work-${Date.now()}`
}

function splitLabels(value) {
  return String(value || "")
    .split(/[\n,，]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function extensionFor(file, fallback) {
  const original = path.extname(file.originalname).toLowerCase()
  const allowed = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".mov", ".m4v"])
  return allowed.has(original) ? original : fallback
}

function cleanupFiles(files) {
  Object.values(files || {})
    .flat()
    .forEach((file) => {
      if (existsSync(file.path)) rmSync(file.path, { force: true })
    })
}

function removeUploadedFiles(projectRoot, prefix) {
  if (!existsSync(projectRoot)) return
  readdirSync(projectRoot, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => name === prefix || name.startsWith(`${prefix}.`) || name.startsWith(`${prefix}-`))
    .forEach((name) => {
      const target = safePath(projectRoot, name)
      if (target && target !== projectRoot) rmSync(target, { force: true })
    })
}

function moveUploadedFile(file, projectRoot, slug, filename, fallbackExtension) {
  if (!file) return ""
  mkdirSync(projectRoot, { recursive: true })
  removeUploadedFiles(projectRoot, filename)
  const extension = extensionFor(file, fallbackExtension)
  const destination = path.join(projectRoot, `${filename}${extension}`)
  renameSync(file.path, destination)
  return `/uploads/${slug}/${path.basename(destination)}`
}

function moveUploadedGallery(files, field, labels, fallbackLabel, projectRoot, slug) {
  removeUploadedFiles(projectRoot, field)
  return (files[field] || []).map((file, index) => ({
    src: moveUploadedFile(
      file,
      projectRoot,
      slug,
      `${field}-${String(index + 1).padStart(2, "0")}`,
      ".jpg",
    ),
    label: labels[index] || `${fallbackLabel} ${String(index + 1).padStart(2, "0")}`,
  }))
}

function appendUploadedGallery(files, field, labels, fallbackLabel, projectRoot, slug) {
  const stamp = Date.now()
  return (files[field] || []).map((file, index) => ({
    src: moveUploadedFile(
      file,
      projectRoot,
      slug,
      `${field}-${stamp}-${String(index + 1).padStart(2, "0")}`,
      ".jpg",
    ),
    label: labels[index] || `${fallbackLabel} ${String(index + 1).padStart(2, "0")}`,
  }))
}

function bodyValues(value) {
  if (Array.isArray(value)) return value.map(String)
  return value === undefined || value === null ? [] : [String(value)]
}

function removeManagedAsset(assetUrl, slug) {
  const prefix = `/uploads/${slug}/`
  if (!String(assetUrl || "").startsWith(prefix)) return
  const projectRoot = path.join(uploadsRoot, slug)
  const filename = path.basename(String(assetUrl))
  const target = safePath(projectRoot, filename)
  if (target && target !== projectRoot) rmSync(target, { force: true })
}

function streamFile(request, response, filePath) {
  const size = statSync(filePath).size
  const range = request.headers.range
  response.setHeader("Content-Type", "video/mp4")
  response.setHeader("Accept-Ranges", "bytes")
  response.setHeader("Cache-Control", "public, max-age=86400")

  if (!range) {
    response.writeHead(200, { "Content-Length": size })
    if (request.method === "HEAD") response.end()
    else createReadStream(filePath).pipe(response)
    return
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match) {
    response.writeHead(416, { "Content-Range": `bytes */${size}` })
    response.end()
    return
  }
  const start = match[1] ? Number(match[1]) : 0
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  if (start > end || start >= size) {
    response.writeHead(416, { "Content-Range": `bytes */${size}` })
    response.end()
    return
  }
  response.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${size}`,
    "Content-Length": end - start + 1,
  })
  if (request.method === "HEAD") response.end()
  else createReadStream(filePath, { start, end }).pipe(response)
}

function requireAdmin(request, response, next) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, "")
  const expiresAt = token ? sessions.get(token) : undefined
  if (!token || !expiresAt || expiresAt < Date.now()) {
    if (token) sessions.delete(token)
    response.status(401).json({ error: "请先登录管理后台" })
    return
  }
  sessions.set(token, Date.now() + 12 * 60 * 60 * 1000)
  next()
}

const homeMediaNames = {
  baseImage: "base", revealImage: "reveal", farFlowers: "meadow", nearFlowers: "iris",
  fieldHaze: "distant-field", middleFlowers: "middle-stems", edgeLeaves: "edge-leaves",
  meadowLight: "sunlit-wildflowers", overheadBranch: "canopy-blooms",
  continuityValley: "continuity-valley", continuityFront: "continuity-front",
  terraceValley: "terrace-valley", terraceFlock: "terrace-flock", terraceMeadow: "terrace-meadow",
  terraceMeadowMobile: "terrace-meadow-mobile",
  terraceFlowers: "terrace-flowers", terraceEdge: "terrace-edge", terraceObserver: "terrace-observer",
  terraceCanopy: "terrace-canopy", terraceSill: "terrace-sill",
}
const imageFields = new Set(["cover", "stills", "characters", "scenes", ...Object.keys(homeMediaNames)])
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadTempRoot,
    filename: (_request, file, callback) =>
      callback(null, `${Date.now()}-${randomBytes(8).toString("hex")}${extensionFor(file, "")}`),
  }),
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024,
    files: 38,
    fields: 160,
  },
  fileFilter: (_request, file, callback) => {
    if (imageFields.has(file.fieldname) && file.mimetype.startsWith("image/")) {
      callback(null, true)
      return
    }
    if (file.fieldname === "trailer" && file.mimetype.startsWith("video/")) {
      callback(null, true)
      return
    }
    callback(new Error(`不支持的文件类型：${file.originalname}`))
  },
})

const projectUpload = upload.fields([
  { name: "cover", maxCount: 1 },
  { name: "trailer", maxCount: 1 },
  { name: "stills", maxCount: 12 },
  { name: "characters", maxCount: 12 },
  { name: "scenes", maxCount: 12 },
])
const homeMediaUpload = upload.fields(Object.keys(homeMediaNames).map((name) => ({ name, maxCount: 1 })))

app.disable("x-powered-by")
app.use(express.json({ limit: "1mb" }))

app.post("/api/admin/login", (request, response) => {
  const key = request.ip || "local"
  const recent = (loginAttempts.get(key) || []).filter((time) => Date.now() - time < 60_000)
  if (recent.length >= 8) {
    response.status(429).json({ error: "尝试次数过多，请一分钟后再试" })
    return
  }
  if (!secureEqual(request.body?.password || "", adminPassword)) {
    recent.push(Date.now())
    loginAttempts.set(key, recent)
    response.status(401).json({ error: "密码错误" })
    return
  }
  loginAttempts.delete(key)
  const token = randomBytes(32).toString("hex")
  sessions.set(token, Date.now() + 12 * 60 * 60 * 1000)
  response.json({ token })
})

app.get("/api/admin/status", requireAdmin, (_request, response) => {
  response.json({ authenticated: true })
})

// Media is served from Cloudflare R2 in production; mirror that rewrite locally
// so the local preview and the deployed build hand out identical URLs.
const mediaBase = (process.env.NEXT_PUBLIC_MEDIA_BASE || process.env.R2_PUBLIC_BASE_URL || "").replace(/\/+$/, "")
const withMediaBase = (value) => {
  if (!mediaBase) return value
  if (typeof value === "string") return value.startsWith("/media/") ? `${mediaBase}${value}` : value
  if (Array.isArray(value)) return value.map(withMediaBase)
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withMediaBase(item)]))
  }
  return value
}

app.get("/api/projects", (_request, response) => {
  response.setHeader("Cache-Control", "no-store")
  response.json({ projects: withMediaBase(readProjects()) })
})

app.get("/api/site", (_request, response) => {
  response.setHeader("Cache-Control", "no-store")
  response.json({ site: withMediaBase(readSite()) })
})

app.put("/api/site", requireAdmin, (request, response) => {
  try {
    const site = cleanSiteValue(request.body?.site)
    if (!site || typeof site !== "object" || Array.isArray(site)) {
      response.status(400).json({ error: "网页内容格式无效" })
      return
    }
    writeSite(site)
    response.json({ site })
  } catch (error) {
    console.error(error)
    response.status(500).json({ error: "保存网页内容失败，请查看服务器窗口" })
  }
})

app.put("/api/site/home-media", requireAdmin, homeMediaUpload, (request, response) => {
  const files = request.files || {}
  try {
    const replacements = Object.entries(homeMediaNames).filter(([key]) => files[key]?.[0])
    if (replacements.length === 0) {
      response.status(400).json({ error: "请至少选择一张首页图片" })
      return
    }

    const site = readSite()
    const homeRoot = path.join(uploadsRoot, "site-home")
    const currentHome = site.home && typeof site.home === "object" ? site.home : {}
    site.home = { ...currentHome }
    for (const [key, filename] of replacements) {
      const src = moveUploadedFile(files[key][0], homeRoot, "site-home", filename, ".png")
      // Local uploads use stable filenames and a one-day cache; each new plate needs a fresh URL.
      site.home[key] = key === "baseImage" || key === "revealImage" ? src : `${src}?v=${randomBytes(6).toString("hex")}`
    }
    writeSite(site)
    response.json({ site })
  } catch (error) {
    cleanupFiles(files)
    console.error(error)
    response.status(500).json({ error: "保存首页图片失败，请查看服务器窗口" })
  }
})

app.post("/api/projects", requireAdmin, projectUpload, (request, response) => {
  const files = request.files || {}
  try {
    const title = String(request.body.title || "").trim()
    const synopsis = String(request.body.synopsis || "").trim()
    if (!title || !synopsis || !files.cover?.[0]) {
      cleanupFiles(files)
      response.status(400).json({ error: "作品名称、项目简介和封面图为必填项" })
      return
    }

    const projects = readProjects()
    const slug = createSlug(request.body.slug || title)
    if (projects.some((project) => project.slug === slug)) {
      cleanupFiles(files)
      response.status(409).json({ error: "项目地址已存在，请换一个英文地址" })
      return
    }

    const projectRoot = path.join(uploadsRoot, slug)
    mkdirSync(projectRoot, { recursive: true })

    const characterLabels = splitLabels(request.body.newCharactersLabels || request.body.characterLabels)
    const sceneLabels = splitLabels(request.body.newScenesLabels || request.body.sceneLabels)
    const stillLabels = splitLabels(request.body.newStillsLabels || request.body.stillLabels)
    const project = {
      slug,
      title,
      category: String(request.body.category || "未分类").trim(),
      format: String(request.body.format || "AIGC 叙事作品").trim(),
      year: String(request.body.year || new Date().getFullYear()).trim(),
      synopsis,
      cover: moveUploadedFile(files.cover[0], projectRoot, slug, "cover", ".jpg"),
      trailer: moveUploadedFile(files.trailer?.[0], projectRoot, slug, "trailer", ".mp4"),
      watchUrl: String(request.body.watchUrl || "").trim(),
      role: String(request.body.role || "").trim(),
      tools: String(request.body.tools || "").trim(),
      notes: String(request.body.notes || "").trim(),
      stills: moveUploadedGallery(files, "stills", stillLabels, "剧照", projectRoot, slug),
      characters: moveUploadedGallery(files, "characters", characterLabels, "人物设定", projectRoot, slug),
      scenes: moveUploadedGallery(files, "scenes", sceneLabels, "场景设定", projectRoot, slug),
      managed: true,
      createdAt: new Date().toISOString(),
    }
    projects.push(project)
    writeProjects(projects)
    response.status(201).json({ project })
  } catch (error) {
    cleanupFiles(files)
    console.error(error)
    response.status(500).json({ error: "保存项目失败，请查看服务器窗口" })
  }
})

app.put("/api/projects/:slug", requireAdmin, projectUpload, (request, response) => {
  const files = request.files || {}
  try {
    const projects = readProjects()
    const index = projects.findIndex((project) => project.slug === request.params.slug)
    if (index < 0) {
      cleanupFiles(files)
      response.status(404).json({ error: "找不到该项目" })
      return
    }

    const existing = projects[index]
    const title = String(request.body.title || "").trim()
    const synopsis = String(request.body.synopsis || "").trim()
    if (!title || !synopsis) {
      cleanupFiles(files)
      response.status(400).json({ error: "作品名称和项目简介为必填项" })
      return
    }

    const slug = existing.slug
    const projectRoot = path.join(uploadsRoot, slug)
    const updateGallery = (field, formName, fallbackLabel) => {
      const submittedSources = bodyValues(request.body[`existing${formName}Src`])
      const submittedLabels = bodyValues(request.body[`existing${formName}Label`])
      const removedSources = new Set(bodyValues(request.body[`remove${formName}`]))
      const labelBySource = new Map(
        submittedSources.map((source, itemIndex) => [source, submittedLabels[itemIndex] || ""]),
      )
      const retained = (Array.isArray(existing[field]) ? existing[field] : [])
        .map((item, itemIndex) => ({
          ...item,
          label:
            labelBySource.get(item.src)?.trim() ||
            item.label ||
            `${fallbackLabel} ${String(itemIndex + 1).padStart(2, "0")}`,
        }))
        .filter((item) => !removedSources.has(item.src))
      const incomingCount = files[field]?.length || 0
      if (retained.length + incomingCount > 12) {
        throw new Error(`${fallbackLabel}最多保留 12 张，请先删除部分旧图片`)
      }
      removedSources.forEach((source) => removeManagedAsset(source, slug))

      const newLabels = splitLabels(request.body[`new${formName}Labels`])
      const appended = appendUploadedGallery(
        files,
        field,
        newLabels,
        fallbackLabel,
        projectRoot,
        slug,
      )
      const result = [...retained, ...appended]
      return result
    }

    const removeTrailer = String(request.body.removeTrailer || "") === "true"
    if (removeTrailer && !files.trailer?.[0]) removeManagedAsset(existing.trailer, slug)

    const project = {
      ...existing,
      title,
      category: String(request.body.category || "未分类").trim(),
      format: String(request.body.format || "AIGC 叙事作品").trim(),
      year: String(request.body.year || new Date().getFullYear()).trim(),
      synopsis,
      cover: files.cover?.[0]
        ? moveUploadedFile(files.cover[0], projectRoot, slug, "cover", ".jpg")
        : existing.cover,
      trailer: files.trailer?.[0]
        ? moveUploadedFile(files.trailer[0], projectRoot, slug, "trailer", ".mp4")
        : removeTrailer
          ? ""
          : existing.trailer || "",
      watchUrl: String(request.body.watchUrl || "").trim(),
      role: String(request.body.role || "").trim(),
      tools: String(request.body.tools || "").trim(),
      notes: String(request.body.notes || "").trim(),
      stills: updateGallery("stills", "Stills", "剧照"),
      characters: updateGallery("characters", "Characters", "人物设定"),
      scenes: updateGallery("scenes", "Scenes", "场景设定"),
      managed: true,
      updatedAt: new Date().toISOString(),
    }
    projects[index] = project
    writeProjects(projects)
    response.json({ project })
  } catch (error) {
    cleanupFiles(files)
    console.error(error)
    response.status(500).json({ error: "更新项目失败，请查看服务器窗口" })
  }
})

app.delete("/api/projects/:slug", requireAdmin, (request, response) => {
  const projects = readProjects()
  const index = projects.findIndex((project) => project.slug === request.params.slug)
  if (index < 0) {
    response.status(404).json({ error: "找不到该项目" })
    return
  }
  const [removed] = projects.splice(index, 1)
  writeProjects(projects)
  const projectRoot = safePath(uploadsRoot, removed.slug)
  if (projectRoot && projectRoot !== uploadsRoot) rmSync(projectRoot, { recursive: true, force: true })
  response.json({ deleted: true })
})

app.use("/uploads", express.static(uploadsRoot, { maxAge: "1d", index: false }))

const localAddresses = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"])
const localHostnames = new Set(["localhost", "127.0.0.1", "[::1]"])
const promptLibraryPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join("; ")

app.use(
  "/prompt-library",
  (request, response, next) => {
    if (!localAddresses.has(request.socket.remoteAddress) || !localHostnames.has(request.hostname.toLowerCase())) {
      response.sendStatus(404)
      return
    }
    next()
  },
  express.static(promptLibraryRoot, {
    setHeaders(response, filePath) {
      response.setHeader("X-Content-Type-Options", "nosniff")
      if (path.extname(filePath) === ".html") {
        response.setHeader("Content-Security-Policy", promptLibraryPolicy)
        response.setHeader("Referrer-Policy", "no-referrer")
      }
    },
  }),
)

app.get("/media/:folder/trailer.mp4", (request, response) => {
  const relativePath = path.join(request.params.folder, "trailer.mp4")
  const optimizedPath = safePath(webMediaRoot, relativePath)
  const sourcePath = safePath(projectsRoot, relativePath)
  const mediaPath = optimizedPath && existsSync(optimizedPath) ? optimizedPath : sourcePath
  if (!mediaPath || !existsSync(mediaPath) || !statSync(mediaPath).isFile()) {
    response.status(404).send("找不到视频文件")
    return
  }
  streamFile(request, response, mediaPath)
})

app.use((error, _request, response, _next) => {
  console.error(error)
  if (error instanceof multer.MulterError) {
    response.status(400).json({ error: `上传失败：${error.message}` })
    return
  }
  response.status(500).json({ error: error.message || "服务器内部错误" })
})

await nextServer.prepare()
const nextHandler = nextServer.getRequestHandler()
app.use((request, response) => nextHandler(request, response))

app.listen(port, host, () => {
  console.log(`AIGC Portfolio (Next.js): http://${host}:${port}`)
  console.log(`Admin: http://${host}:${port}/#/admin`)
  console.log(`Content: ${projectsFile}`)
  console.log(`Mode: ${development ? "development" : "production"}`)
  if (!process.env.ADMIN_PASSWORD) {
    console.warn("Using the default local admin password. Set ADMIN_PASSWORD before publishing.")
  }
})
