# 首页 · 极光星夜（glass 版）

底图：用户提供的极光大图 `public/assets/home/aurora/aurora-night.webp`（1672×941，WebP q86，255 KB）。
首屏结构沿用"极光夜 + 编辑式标题卡 + 中央光门 + 缓慢显露"。

## 结构

| 文件 | 作用 |
| --- | --- |
| `public/assets/home/aurora/aurora-night.webp` | 首屏底图（生产用图，勿随意覆盖） |
| `src/aurora-night.ts` | 程序化极光：**仅作兜底**，底图加载失败时才顶上 |
| `src/HomeLiquidGlass.tsx` | 底图绘制（cover 裁切 + 画布内压暗）、WebGL 琉璃层、幕启时序、标题墨迹 |
| `src/liquid-glass-renderer.ts` | `refreshArt()` 换背景纹理、`setInkFade()` 标题淡入、`setCalm()` 收住折光 |
| `src/HomeBloomHero.tsx` | 标题卡 DOM：顶部栏 / 名称 / 英文 / 副标题 / 中央光门 / 底部坐标 |
| `src/home-cover.css` | 版式、居中、幕启动画、边缘压暗、移动端断点 |
| `app/page.tsx` | 底图 `preload`，让图在 HTML 解析阶段就开始下载 |

## 版式

- 顶部左右：`AIGC EXECUTIVE DIRECTOR / TEAM LEAD` 与 `PORTFOLIO / 2026`。
- 中线以上：`余国栋`（墨迹走 WebGL，DOM 只留语义）+ `YU GUODONG` + `作品集 · 生成式影像视觉叙事`。
- 页面几何正中：圆形光门（`ENTER` / `进入作品集`），点击进入 `/projects`。
- 中线以下：`GENERATIVE IMAGERY / NARRATIVE FILM` 与 `HANGZHOU 30.27°N 120.15°E`。

## 两个容易踩的坑

1. **压暗必须画进 canvas，不能放 DOM。** 标题墨迹是 shader 合成在 WebGL 画布里的，DOM 遮罩会盖在它上面，把白字压成灰字。所以标题区的暗光晕、底部、四角暗角都在 `drawPlate()` 里画进底图。
2. **居中用 `translate` 属性，不要用 `transform`。** 入场动画会写 `transform`，写在 `transform` 上的 `translateX(-50%)` 会被动画覆盖，整块标题被推到右边。

## 幕启时序（约 3 秒）

`visual-sync` 遮罩退场后，`HomeLiquidGlass` 给 `.bloom-cover` 打 `data-reveal="on"`：

1. `0.00s` 底图淡入 1.5s，同时极缓推进 `scale 1.055 → 1`（16s）。
2. `0.10s` 顶部栏。
3. `0.50s` 标题卡上浮；标题本体由 `inkFade` 在 0.48s 后 1.4s 内浮现（无 WebGL 时退回 DOM 逐字动画）。
4. `1.15s / 1.40s` 英文与副标题。
5. `1.65s` 中央光门。
6. `2.15s` 底部坐标。

`prefers-reduced-motion: reduce` 下全部直出终态，标题走 DOM，底图不缩放。

## 调参位置

- 裁切焦点：`HomeLiquidGlass.tsx` 的 `drawPlate()`，竖屏取 `focusX = .40`（保住左侧极光帘）。
- 压暗强度：同函数里的 `halo` / `foot` / `corners` 三段渐变。
- 折光强度：`renderer.setCalm(1)`（1 最克制，0 是原始折纸感）。
- 幕启节奏：文件顶部的 `inkDelayMs / inkFadeMs`，以及 `home-cover.css` 里各条 `animation` 的 delay。
- 换底图：直接替换 `aurora-night.webp` 即可，代码不需要改；换比例时检查 `drawPlate()` 的 cover 裁切与竖屏焦点。

## 构建与预览

生产走 `next build` 后 `node server.mjs`（3002）。调试另起一份不污染生产产物的实例：

```powershell
$env:PORTFOLIO_DIST_DIR='.next-dev'; $env:PORT='3100'; node server.mjs --dev
```

`next.config.mjs` 里的 `distDir` 就是为这个用法留的，默认仍是 `.next`。
