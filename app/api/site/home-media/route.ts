import { requireAdmin } from "@/server/admin-auth"
import { deleteCloudUrl } from "@/server/cloud-storage"
import { readSite, writeSite } from "@/server/content-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function PUT(request: Request) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  try {
    const body = (await request.json()) as { baseImage?: string; revealImage?: string }
    if (!body.baseImage && !body.revealImage) {
      return Response.json({ error: "请至少选择一张首页图片" }, { status: 400 })
    }
    const site = await readSite()
    if (body.baseImage) {
      await deleteCloudUrl(site.home.baseImage)
      site.home.baseImage = body.baseImage
    }
    if (body.revealImage) {
      await deleteCloudUrl(site.home.revealImage)
      site.home.revealImage = body.revealImage
    }
    await writeSite(site)
    return Response.json({ site })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "保存首页图片失败" }, { status: 500 })
  }
}
