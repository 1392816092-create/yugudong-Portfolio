import { requireAdmin } from "@/server/admin-auth"
import { cloudStorageConfigured, createCloudUpload } from "@/server/cloud-storage"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  if (!requireAdmin(request)) return Response.json({ error: "请先登录管理后台" }, { status: 401 })
  if (!cloudStorageConfigured) return Response.json({ error: "云端媒体存储尚未配置" }, { status: 503 })

  try {
    const body = (await request.json()) as {
      filename?: string
      contentType?: string
      scope?: string
      group?: string
      slugHint?: string
    }
    const result = await createCloudUpload({
      filename: String(body.filename || "media"),
      contentType: String(body.contentType || "application/octet-stream"),
      scope: String(body.scope || "portfolio"),
      group: String(body.group || "media"),
      slugHint: String(body.slugHint || "project"),
    })
    return Response.json(result)
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "无法创建上传地址" }, { status: 400 })
  }
}

