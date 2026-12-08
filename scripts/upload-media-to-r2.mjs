// Upload public/media to Cloudflare R2 so the deployed build no longer carries video.
//
//   node scripts/upload-media-to-r2.mjs --dry-run     # list what would change
//   node scripts/upload-media-to-r2.mjs               # upload everything missing
//   node scripts/upload-media-to-r2.mjs --force       # re-upload everything
//
// Reads credentials from the environment or from .env.local:
//   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL

import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const mediaRoot = path.join(root, "public", "media")
const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const force = args.includes("--force")

// tiny .env loader so this works without extra dependencies
const envFile = path.join(root, ".env.local")
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "")
    }
  }
}

const accountId = process.env.R2_ACCOUNT_ID
const accessKeyId = process.env.R2_ACCESS_KEY_ID
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY
const bucket = process.env.R2_BUCKET
const publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/+$/, "")

const missing = [
  ["R2_ACCOUNT_ID", accountId],
  ["R2_ACCESS_KEY_ID", accessKeyId],
  ["R2_SECRET_ACCESS_KEY", secretAccessKey],
  ["R2_BUCKET", bucket],
  ["R2_PUBLIC_BASE_URL", publicBaseUrl],
].filter(([, value]) => !value)

if (missing.length) {
  console.error("Missing credentials:", missing.map(([name]) => name).join(", "))
  process.exit(1)
}

const TYPES = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
}

const client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
})

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

const files = walk(mediaRoot)
let uploaded = 0
let skipped = 0
let bytes = 0

console.log(`${files.length} files in public/media${dryRun ? "  (dry run)" : ""}`)

for (const file of files) {
  const rel = path.relative(path.join(root, "public"), file).split(path.sep).join("/")
  const key = rel // media/... → https://<bucket-domain>/media/...
  const size = statSync(file).size
  const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream"

  if (!force && !dryRun) {
    try {
      await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
      skipped++
      continue
    } catch {
      // not present yet
    }
  }

  if (dryRun) {
    console.log(`  would upload ${rel}  ${(size / 1048576).toFixed(1)} MB`)
    bytes += size
    uploaded++
    continue
  }

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: createReadStream(file),
      ContentLength: size,
      ContentType: type,
      CacheControl: "public, max-age=604800",
    }),
  )
  uploaded++
  bytes += size
  process.stdout.write(`  ↑ ${rel}  ${(size / 1048576).toFixed(1)} MB\n`)
}

console.log(
  `\nuploaded ${uploaded} (${(bytes / 1048576).toFixed(1)} MB), skipped ${skipped}`,
)
console.log(`public base: ${publicBaseUrl}`)
console.log(`sample url : ${publicBaseUrl}/media/director/mirror-lake.mp4`)
