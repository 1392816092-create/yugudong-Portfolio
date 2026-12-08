import { requireAdmin } from "@/server/admin-auth"
import { deleteCloudUrl } from "@/server/cloud-storage"
import { readSite, writeSite } from "@/server/content-store"
import { homeMediaFields } from "@/floral-edition"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function PUT(request: Request) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  try {
    const slots = homeMediaFields
    const body = (await request.json()) as Partial<Record<(typeof slots)[number], string>>
    if (!slots.some((key) => typeof body[key] === "string" && body[key])) {
      return Response.json({ error: "请至少选择一张首页图片" }, { status: 400 })
    }
    const site = await readSite()
    for (const key of slots) {
      const src = body[key]
      if (typeof src !== "string" || !src || src === site.home[key]) continue
      await deleteCloudUrl(site.home[key])
      site.home[key] = src
    }
    await writeSite(site)
    return Response.json({ site })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "保存首页图片失败" }, { status: 500 })
  }
}
