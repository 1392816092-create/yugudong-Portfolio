// Media lives in Cloudflare R2 in production, under the same /media/ paths.
// When NEXT_PUBLIC_MEDIA_BASE (or R2_PUBLIC_BASE_URL server side) is set, every
// local media path is rewritten to the bucket's public origin.

function mediaBase() {
  return (process.env.NEXT_PUBLIC_MEDIA_BASE || process.env.R2_PUBLIC_BASE_URL || "").replace(/\/+$/, "")
}

export function mediaUrl<T extends string | undefined | null>(value: T): T {
  if (!value) return value
  const base = mediaBase()
  if (!base || !value.startsWith("/media/")) return value
  return `${base}${value}` as T
}

export function mediaUrlDeep<T>(value: T): T {
  if (typeof value === "string") return mediaUrl(value) as unknown as T
  if (Array.isArray(value)) return value.map((item) => mediaUrlDeep(item)) as unknown as T
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = mediaUrlDeep(item)
    }
    return out as unknown as T
  }
  return value
}
