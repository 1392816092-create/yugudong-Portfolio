import { createHmac, randomBytes, timingSafeEqual } from "node:crypto"

const maxAgeSeconds = 12 * 60 * 60

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "yuguodong123."
  if (!value || value === "admin123") throw new Error("后台安全密钥尚未配置")
  return value
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url")
}

export function createAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Math.floor(Date.now() / 1000) + maxAgeSeconds, nonce: randomBytes(16).toString("hex") }),
  ).toString("base64url")
  return `${payload}.${sign(payload)}`
}

export function verifyAdminToken(token: string | null) {
  if (!token) return false
  const [payload, signature] = token.split(".")
  if (!payload || !signature) return false
  const expected = sign(payload)
  const left = Buffer.from(signature)
  const right = Buffer.from(expected)
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { expiresAt?: number }
    return typeof data.expiresAt === "number" && data.expiresAt > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}

export function adminTokenFrom(request: Request) {
  return request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || null
}

export function requireAdmin(request: Request) {
  return verifyAdminToken(adminTokenFrom(request))
}

export function securePasswordMatch(value: string) {
  const expected = process.env.ADMIN_PASSWORD || "yuguodong123."
  if (!expected || expected === "admin123") return false
  const left = Buffer.from(value)
  const right = Buffer.from(expected)
  return left.length === right.length && timingSafeEqual(left, right)
}

