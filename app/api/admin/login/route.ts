import { createAdminToken, securePasswordMatch } from "@/server/admin-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const attempts = new Map<string, number[]>()

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  const recent = (attempts.get(ip) || []).filter((time) => Date.now() - time < 60_000)
  if (recent.length >= 8) return Response.json({ error: "尝试次数过多，请一分钟后再试" }, { status: 429 })

  const body = (await request.json().catch(() => ({}))) as { password?: string }
  if (!securePasswordMatch(String(body.password || ""))) {
    recent.push(Date.now())
    attempts.set(ip, recent)
    return Response.json({ error: "密码错误" }, { status: 401 })
  }

  attempts.delete(ip)
  return Response.json({ token: createAdminToken() })
}

