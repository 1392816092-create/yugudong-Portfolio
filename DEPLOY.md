# 上线流程（Vercel + GitHub + Cloudflare R2）

这份文档记录的是**已经在用**的上线方式，以及把这个「首页替换版」推上线需要做的步骤。

## 现状

| 项 | 值 |
|---|---|
| 托管 | Vercel，项目名 `yuguodong-portfolio`（team `2Ayb…`） |
| 代码仓库 | GitHub `1392816092-create/yugudong-Portfolio`，分支 `main` |
| 域名 | `yuguodong.top`（Vercel 托管，HTTPS 已生效，区域 hnd1/东京） |
| 媒体与数据 | Cloudflare R2，bucket `portfolio-media`，公开域名 `https://media.yuguodong.top` |
| 本地部署目录 | `F:\网页设计\项目\作品集网站`（含 `.git` 与 `.vercel` 关联） |
| 本目录 | `F:\网页设计\项目\作品集网站-首页替换版`（新版，尚未入库） |

线上跑的还是旧版：有 `/contact`、没有 `/director`。

## 两个环境的分工

- **本地**：`node server.mjs` 起 Express + Next，`server.mjs` 自己实现 `/api/*`，媒体读 `public/media`。
- **线上**：Vercel 不跑 Express，`app/api/*` 的 Route Handler 生效；`content-store` 从 R2 读写 `projects.json` / `site.json`；后台上传的图片视频直接进 R2。

所以：**数据文件本身在 R2 里，不在 git 里**（git 里的 `content/*.json` 只是首次部署的兜底）。后台改的内容不会随部署丢失，也不会被覆盖。

## 环境变量（Vercel → Settings → Environment Variables）

| 名称 | 用途 |
|---|---|
| `ADMIN_PASSWORD` | 后台登录密码（务必改掉默认值） |
| `ADMIN_SESSION_SECRET` | 后台会话签名 |
| `R2_ACCOUNT_ID` | R2 账号 ID |
| `R2_ACCESS_KEY_ID` | R2 访问密钥 |
| `R2_SECRET_ACCESS_KEY` | R2 密钥 |
| `R2_BUCKET` | `portfolio-media` |
| `R2_PUBLIC_BASE_URL` | `https://media.yuguodong.top` |
| `NEXT_PUBLIC_MEDIA_BASE` | 同 `R2_PUBLIC_BASE_URL`；给浏览器端拼媒体地址用 |

## 媒体迁移到 R2

现在视频共约 300 MB，不进 git（`.gitignore` 已忽略 `public/media/`），改由 R2 提供。

```powershell
# 1. 把 5 个 R2 变量写进本目录的 .env.local（不要提交）
# 2. 先看会传什么
node scripts/upload-media-to-r2.mjs --dry-run
# 3. 正式上传（已存在的对象自动跳过）
node scripts/upload-media-to-r2.mjs
```

上传后对象的 key 形如 `media/director/mirror-lake.mp4`，公开地址即
`https://media.yuguodong.top/media/director/mirror-lake.mp4`，与站内 `/media/...` 路径一一对应。

代码里的换算集中在 `src/media-base.ts`：

- 有 `NEXT_PUBLIC_MEDIA_BASE`（或服务端 `R2_PUBLIC_BASE_URL`）→ 所有 `/media/...` 变成 R2 绝对地址；
- 两个都没配 → 保持相对路径，本地照常读 `public/media`。

## 发布步骤

```powershell
# 在仓库目录（含 .git 的那个）里
cd F:\网页设计\项目\作品集网站
git add -A
git commit -m "Update portfolio"
git push origin main
```

推上去后 Vercel 自动构建、自动上线。域名不用动。

> 机器上没有全局 git，用 Codex 自带的那份：
> `C:\Users\13928\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe`

## 上线后自查清单

1. 首页、`/projects`、`/projects/<slug>`、`/director`、`/prompts`、`/about` 全部 200；
2. `/contact` 应为 404（联系页已删除）；
3. 随便点一个项目详情，预告片能播放（说明 R2 地址可用、Range 正常）；
4. `/admin` 用 `ADMIN_PASSWORD` 登录，改一处文字保存后刷新确认生效（说明 R2 读写正常）；
5. 后台上传一张图，确认返回的是 `media.yuguodong.top` 的地址；
6. 手机宽度看一眼导航是否为一行五项。

## 回滚

Vercel 控制台 → Deployments → 选上一个成功的部署 → Promote to Production。
R2 里的数据不受影响。

## 提示词库（/prompts）

提示词库是一个独立的静态站点，源码在 `local-content/prompt-library/`（该目录被 `.gitignore` 忽略，只用于本地）。
线上由 iframe 加载 `/prompt-library/index.html`，因此**部署版本必须放在 `public/prompt-library/`**。

更新流程：

```powershell
# 1. 用最新的本地库覆盖部署副本
robocopy local-content\prompt-library public\prompt-library /MIR
# 2. 提交并推送
git add -f public/prompt-library
git commit -m "Update prompt library"
git push origin main
```

> 如果只改了 `local-content` 而没有同步到 `public`，线上不会变化——2026-12 之前线上一直是 404，就是因为它从没进过仓库。
