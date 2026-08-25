import type { GalleryItem, PortfolioProject } from "@/data"
import { requireAdmin } from "@/server/admin-auth"
import { deleteCloudUrl } from "@/server/cloud-storage"
import {
  formText,
  formTexts,
  readProjects,
  splitLabels,
  writeProjects,
} from "@/server/content-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteContext = { params: Promise<{ slug: string }> }

async function removeMedia(project: PortfolioProject) {
  const urls = [
    project.cover,
    project.trailer,
    ...project.stills.map((item) => item.src),
    ...project.characters.map((item) => item.src),
    ...project.scenes.map((item) => item.src),
  ]
  await Promise.all(urls.map((url) => deleteCloudUrl(url)))
}

function updateGallery(
  form: FormData,
  existing: GalleryItem[],
  field: string,
  formName: string,
  fallbackLabel: string,
) {
  const submittedSources = formTexts(form, `existing${formName}Src`)
  const submittedLabels = formTexts(form, `existing${formName}Label`)
  const removedSources = new Set(formTexts(form, `remove${formName}`))
  const labelBySource = new Map(submittedSources.map((source, index) => [source, submittedLabels[index] || ""]))
  const retained = existing
    .map((item, index) => ({
      ...item,
      label: labelBySource.get(item.src)?.trim() || item.label || `${fallbackLabel} ${String(index + 1).padStart(2, "0")}`,
    }))
    .filter((item) => !removedSources.has(item.src))
  const labels = splitLabels(formText(form, `new${formName}Labels`))
  const incoming = formTexts(form, `${field}Url`).map((src, index) => ({
    src,
    label: labels[index] || `${fallbackLabel} ${String(retained.length + index + 1).padStart(2, "0")}`,
  }))
  if (retained.length + incoming.length > 12) throw new Error(`${fallbackLabel}最多保留 12 张，请先删除部分旧图片`)
  return { items: [...retained, ...incoming], removed: [...removedSources] }
}

export async function PUT(request: Request, context: RouteContext) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  try {
    const { slug } = await context.params
    const form = await request.formData()
    const projects = await readProjects()
    const index = projects.findIndex((project) => project.slug === slug)
    if (index < 0) return Response.json({ error: "找不到该项目" }, { status: 404 })

    const existing = projects[index]
    const title = formText(form, "title")
    const synopsis = formText(form, "synopsis")
    if (!title || !synopsis) return Response.json({ error: "作品名称和项目简介为必填项" }, { status: 400 })

    const stills = updateGallery(form, existing.stills, "stills", "Stills", "剧照")
    const characters = updateGallery(form, existing.characters, "characters", "Characters", "人物设定")
    const scenes = updateGallery(form, existing.scenes, "scenes", "Scenes", "场景设定")
    const coverReplacement = formText(form, "coverUrl")
    const trailerReplacement = formText(form, "trailerUrl")
    const removeTrailer = formText(form, "removeTrailer") === "true"

    const project: PortfolioProject = {
      ...existing,
      title,
      category: formText(form, "category", "未分类"),
      format: formText(form, "format", "AIGC 叙事作品"),
      year: formText(form, "year", String(new Date().getFullYear())),
      synopsis,
      cover: coverReplacement || existing.cover,
      trailer: trailerReplacement || (removeTrailer ? "" : existing.trailer || ""),
      watchUrl: formText(form, "watchUrl"),
      role: formText(form, "role"),
      tools: formText(form, "tools"),
      notes: formText(form, "notes"),
      stills: stills.items,
      characters: characters.items,
      scenes: scenes.items,
      managed: true,
      updatedAt: new Date().toISOString(),
    }

    const removed = [...stills.removed, ...characters.removed, ...scenes.removed]
    if (coverReplacement && coverReplacement !== existing.cover) removed.push(existing.cover)
    if ((trailerReplacement && trailerReplacement !== existing.trailer) || removeTrailer) removed.push(existing.trailer)
    await Promise.all(removed.map((url) => deleteCloudUrl(url)))

    projects[index] = project
    await writeProjects(projects)
    return Response.json({ project })
  } catch (error) {
    console.error(error)
    return Response.json({ error: error instanceof Error ? error.message : "更新项目失败" }, { status: 500 })
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  const { slug } = await context.params
  const projects = await readProjects()
  const index = projects.findIndex((project) => project.slug === slug)
  if (index < 0) return Response.json({ error: "找不到该项目" }, { status: 404 })
  const [removed] = projects.splice(index, 1)
  await writeProjects(projects)
  await removeMedia(removed)
  return Response.json({ deleted: true })
}
