import type { GalleryItem, PortfolioProject } from "@/data"
import { requireAdmin } from "@/server/admin-auth"
import {
  createSlug,
  formText,
  formTexts,
  readProjects,
  splitLabels,
  writeProjects,
} from "@/server/content-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function galleryFrom(form: FormData, field: string, labelsField: string, fallbackLabel: string): GalleryItem[] {
  const urls = formTexts(form, `${field}Url`)
  const labels = splitLabels(formText(form, labelsField))
  return urls.slice(0, 12).map((src, index) => ({
    src,
    label: labels[index] || `${fallbackLabel} ${String(index + 1).padStart(2, "0")}`,
  }))
}

export async function GET() {
  const projects = await readProjects()
  return Response.json({ projects }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  try {
    const form = await request.formData()
    const title = formText(form, "title")
    const synopsis = formText(form, "synopsis")
    const cover = formText(form, "coverUrl")
    if (!title || !synopsis || !cover) {
      return Response.json({ error: "作品名称、项目简介和封面图为必填项" }, { status: 400 })
    }

    const projects = await readProjects()
    const slug = createSlug(formText(form, "slug") || title)
    if (projects.some((project) => project.slug === slug)) {
      return Response.json({ error: "项目地址已存在，请换一个英文地址" }, { status: 409 })
    }

    const project: PortfolioProject = {
      slug,
      title,
      category: formText(form, "category", "未分类"),
      format: formText(form, "format", "AIGC 叙事作品"),
      year: formText(form, "year", String(new Date().getFullYear())),
      synopsis,
      cover,
      trailer: formText(form, "trailerUrl"),
      watchUrl: formText(form, "watchUrl"),
      role: formText(form, "role"),
      tools: formText(form, "tools"),
      notes: formText(form, "notes"),
      stills: galleryFrom(form, "stills", "newStillsLabels", "剧照"),
      characters: galleryFrom(form, "characters", "newCharactersLabels", "人物设定"),
      scenes: galleryFrom(form, "scenes", "newScenesLabels", "场景设定"),
      managed: true,
      createdAt: new Date().toISOString(),
    }
    projects.push(project)
    await writeProjects(projects)
    return Response.json({ project }, { status: 201 })
  } catch (error) {
    console.error(error)
    return Response.json({ error: error instanceof Error ? error.message : "保存项目失败" }, { status: 500 })
  }
}

