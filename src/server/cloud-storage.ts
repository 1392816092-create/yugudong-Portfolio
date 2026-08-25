import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { randomBytes } from "node:crypto"
import path from "node:path"

const accountId = process.env.R2_ACCOUNT_ID || ""
const accessKeyId = process.env.R2_ACCESS_KEY_ID || ""
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || ""
const bucket = process.env.R2_BUCKET || ""
const publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/$/, "")

export const cloudStorageConfigured = Boolean(
  accountId && accessKeyId && secretAccessKey && bucket && publicBaseUrl,
)

let client: S3Client | null = null

function storageClient() {
  if (!cloudStorageConfigured) throw new Error("云端媒体存储尚未配置")
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    })
  }
  return client
}

function safeSegment(value: string, fallback: string) {
  const normalized = value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
  return normalized || fallback
}

function extensionFrom(filename: string, contentType: string) {
  const supplied = path.extname(filename).toLowerCase().replace(/[^.a-z0-9]/g, "")
  if (supplied && supplied.length <= 8) return supplied
  if (contentType === "image/png") return ".png"
  if (contentType === "image/webp") return ".webp"
  if (contentType === "image/gif") return ".gif"
  if (contentType.startsWith("image/")) return ".jpg"
  if (contentType === "video/quicktime") return ".mov"
  return ".mp4"
}

function objectUrl(key: string) {
  return `${publicBaseUrl}/${key.split("/").map(encodeURIComponent).join("/")}`
}

export async function readCloudJson<T>(key: string, fallback: T): Promise<T> {
  if (cloudStorageConfigured) {
    try {
      const result = await storageClient().send(new GetObjectCommand({ Bucket: bucket, Key: key }))
      const text = await result.Body?.transformToString("utf-8")
      if (text) return JSON.parse(text) as T
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode
      if (status !== 404) console.error(`Unable to read R2 object ${key}:`, error)
    }
  }

  return fallback
}

export async function writeCloudJson(key: string, value: unknown) {
  await storageClient().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: `${JSON.stringify(value, null, 2)}\n`,
      ContentType: "application/json; charset=utf-8",
      CacheControl: "no-store",
    }),
  )
}

export async function createCloudUpload(input: {
  filename: string
  contentType: string
  scope: string
  group: string
  slugHint?: string
}) {
  if (!input.contentType.startsWith("image/") && !input.contentType.startsWith("video/")) {
    throw new Error("只允许上传图片或视频")
  }

  const scope = safeSegment(input.scope, "portfolio")
  const group = safeSegment(input.group, "media")
  const slug = safeSegment(input.slugHint || "project", "project")
  const extension = extensionFrom(input.filename, input.contentType)
  const key = `portfolio/media/${scope}/${slug}/${group}/${Date.now()}-${randomBytes(6).toString("hex")}${extension}`
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: input.contentType,
    CacheControl: "public, max-age=31536000, immutable",
  })
  const uploadUrl = await getSignedUrl(storageClient(), command, { expiresIn: 15 * 60 })
  return { key, uploadUrl, publicUrl: objectUrl(key) }
}

export async function deleteCloudUrl(url: string | undefined) {
  if (!url || !cloudStorageConfigured || !url.startsWith(`${publicBaseUrl}/`)) return
  try {
    const encodedKey = url.slice(publicBaseUrl.length + 1)
    const key = encodedKey.split("/").map(decodeURIComponent).join("/")
    await storageClient().send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
  } catch (error) {
    console.error(`Unable to delete R2 object ${url}:`, error)
  }
}
