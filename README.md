# 余国栋 AIGC 叙事作品集

本地版使用端口 `3002`。首页 `/` 保留「枯木逢春」双层影像揭示，第二段是栏目预览导航。原玻璃卡片首页现由 `/director` 提供，继续使用 `src/home-reference/index.html` 模板。项目作品通过 `/projects` 浏览。

基于 React、Next.js App Router、TypeScript、Tailwind CSS 和 shadcn/ui 构建的 Node.js 作品集网站。
图片、字体、首页视频和项目预告片均可从本地加载。

前台导航包含七个页面：

- 首页：`/`
- 项目作品：`/projects`
- 导演影像：`/director`
- 视觉作品：`/visuals`
- 提示词库：`/prompts`
- 关于我：`/about`（含工作和教育经历）
- 联系：`/contact`

原经历链接 `/experience` 跳转到 `/about#experience`。

项目详情地址为 `/projects/[slug]`，后台管理地址为 `/admin`。

Express 与 Multer 作为 Next.js 自定义服务器的一部分，继续负责后台登录、JSON 数据和大文件上传。

## 目录关系

网站依赖同级作品目录中的 `trailer.mp4`，请保持以下结构：

```text
项目/
├─ 作品集网站/
│  ├─ src/
│  ├─ app/
│  ├─ .next/
│  ├─ content/projects.json
│  ├─ uploads/
│  ├─ package.json
│  └─ server.mjs
├─ 大胤狂婿/trailer.mp4
├─ 一针缝回半生春/trailer.mp4
└─ 其他作品/trailer.mp4
```

## 安装与开发

```bash
npm install
npm run dev
```

开发地址默认为 `http://127.0.0.1:3002`。开发模式也会从同级作品文件夹提供预告片。

## 一键本地部署（推荐）

直接双击项目根目录中的 `启动作品集网站.bat`。

它会依次完成：

1. 检查 Node.js；
2. 首次运行时检查并构建 Next.js；
3. 启动本地服务器；
4. 等待服务器响应；
5. 自动在浏览器打开 `http://127.0.0.1:3002/`。

服务器运行期间请保留新打开的命令窗口。关闭该窗口即可停止服务器。

## 后台管理

服务器启动后访问：

```text
http://127.0.0.1:3002/admin
```

本地默认管理密码：

```text
admin123
```

后台统一管理全站文字和全部作品（包括最初的 8 个项目和以后新增的项目），支持：

- 修改导航、首页、作品页、关于、技能、经历、联系、项目详情固定文案和页脚中的全部文字；
- 新增、编辑和删除项目；
- 修改名称、分类、年份、简介、创作信息和观看链接；
- 预览和替换封面、预告片；
- 预览、改名、删除或继续添加剧照、人物设定和场景设定。

编辑项目时不选择新文件，就会继续保留原有封面、视频和图库。

新增内容保存在：

```text
content/projects.json
content/site.json
uploads/
```

请定期备份这些位置。每次保存全站文字时会自动生成 `content/site.json.bak`。重新执行 `npm run build` 不会删除后台内容。

上线服务器前必须通过 `ADMIN_PASSWORD` 环境变量更换密码，不要继续使用默认密码。

## 命令行本地部署

```bash
npm run build
npm start
```

生产地址默认为 `http://127.0.0.1:3002`。

可通过环境变量修改监听地址：

```bash
PORT=8080 HOST=0.0.0.0 npm start
```

Windows PowerShell：

```powershell
$env:PORT=8080
npm start
```

## 关于离线使用

Next.js 版本不再通过双击 `dist/index.html` 启动。无需互联网，但必须双击 BAT 或运行 `npm start` 启动本地 Node.js 服务器。

迁移前的 Vite 源码和数据备份位于同级目录 `作品集网站-Vite迁移备份-20260729`。

## 上线服务器

将整个“项目”目录上传到服务器，进入“作品集网站”目录后执行：

```bash
npm install
npm run build
npm start
```

推荐使用 PM2 常驻运行，具体配置见 `ecosystem.config.cjs`。
