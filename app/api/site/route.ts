import type { SiteContent } from "@/site-content"
import { requireAdmin } from "@/server/admin-auth"
import { cleanSiteValue, readSite, writeSite } from "@/server/content-store"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  const site = await readSite()
  return Response.json({ site }, { headers: { "Cache-Control": "no-store" } })
}

export async function PUT(request: Request) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  try {
    const body = (await request.json()) as { site?: unknown }
    const site = cleanSiteValue(body.site)
    if (!site || typeof site !== "object" || Array.isArray(site)) {
      return Response.json({ error: "网页内容格式无效" }, { status: 400 })
    }
    await writeSite(site as SiteContent)
    return Response.json({ site })
  } catch (error) {
    console.error(error)
    return Response.json({ error: "保存网页内容失败" }, { status: 500 })
  }
}

