# 首页 · 繁花版画

本地版首页美术记录。采用白纸上的限色植物插画：近处花瓣有笔触和转折，向后逐层减小反差、消去细节。参考用户提供的海报只取远近遮挡、明暗分层，不套用海报的暖色色板、图像或标志。

| 从远到近 | 素材（public/assets/home/botanical-print-v2/） | 构图角色 |
| --- | --- | --- |
| 远方花田 | field-haze.svg | 两岸极淡的色块，中间留一条未上色的白色小径。 |
| 淡蓝花影 | flower-shadows.png | 大而虚的花形；不画轮廓线和花蕊。 |
| 中景花序 | blue-stems.png | 下垂的细钟花连接花影与近景，左高右低。 |
| 近景主花 | cobalt-blooms.png | 群青与乳白的花瓣，右侧主花较高。青柠只用在少量花心。 |
| 最前叶缘 | ink-leaves.svg | 两侧下沿裁切的靛蓝叶片，滚动时掠过前景。 |

三张 PNG 都是 ImageGen 生成的本地透明原图，未经重采样；两张 SVG 是本项目绘制的独立景片。姓名、身份及作品入口是 HTML 正文，不在图片里。没有外部图片请求、鼠标擦除、整屏模糊、暗罩或黑白滤镜。

## 调整与维护

- 在本地后台的“全站文字与首页花卉”中逐层选择图片，点击“替换首页花卉”保存，不必同时替换五层。旧树木素材另行保留。
- 三张花卉建议使用近 1.9:1 的透明横图；左右的植物群不要相接。两侧窗口分别显示原图左、右半幅并共享同一个下载资源。上传方形或竖图时会完整显示在单侧。远方花田、最前叶缘使用透明横幅。
- 分层顺序、默认素材和后台字段在 `src/floral-edition.ts` 中定义；版式、各层速度与手机构图在 `src/home-bloom.css`；自然滚动与先导页就绪信号在 `src/HomeBloomHero.tsx`。
- 检查桌面和手机的初始构图，并向下滚动约 200 像素观察各层的相对位移。系统设置“减少动态效果”时还应看到完整构图，只关闭视差。下方导览卡片和头像不属于首页花卉素材。

## 三张原创插画的生成提示词

### 群青主花 · cobalt-blooms.png

Use case: illustration-story. Asset type: single original transparent WIDE landscape foreground plate for a contemporary Chinese film director's portfolio (approx 1.9:1 landscape). Make an unmistakably DRAWN editorial botanical illustration, not a photograph or a 3D rendering. Composition is two separate banks of flowers growing IN from the lower LEFT and lower RIGHT edges. The stems originate off the bottom of the sheet; avoid a vase or a tied bouquet. Asymmetric: the right bank rises higher with a full-face indigo anemone, a cupped blue poppy in three-quarter view, a paler open flower behind it and 2 slender buds. The left bank is lower, gently leaning in from the left with a milk-white bloom outlined in ultramarine, a cobalt half-turned bloom, a younger folded flower and a few slender leaves. Let the flowers overlap locally in connected groups of generous scale; fewer, beautifully observed silhouettes, never a wallpaper of tiny scatter flowers. The two groups DO NOT TOUCH. Leave the middle 40 percent of the image entirely transparent from top to bottom, including substantial clear sky between the highest flowers. The tallest open flower is in the rightmost quarter, shorter open flowers are in the leftmost quarter, and leaves end irregularly well before the empty middle. Art direction: limited-ink artist's book illustration, opaque gouache and cut-paper-like petal planes, selective fine nib contour and 2–4 expressive dry-brush striations following each fold, matte pigment, slightly imperfect human edges. Clearly described petal overlaps and stamens in the front; rich ultramarine/cobalt #1739b8/#254bdd, china white petals with cool cornflower shadows and tiny acidic yellow-green #b2e209 flecks only at a few flower centres. Foliage in ink-blue, not green filler. Quiet and cultured; substantial flowers but breathable gaps. Transparent PNG with REAL alpha between stems, zero background everywhere, including the centre; opaque illustrated white petals, not holes. No text, lettering, labels, logos, drawn border, gold, pink, red, ornament, butterflies, glitter, drop shadows, scenery, photo realism or floating confetti. High-resolution finished illustration, all drawing on one plane; the distant shadows will be added separately on the website.

### 花影 · flower-shadows.png

Use case: illustration-story. A wide transparent 1.9:1 landscape BACKGROUND SHADOW PLATE, no foreground and no words, to accompany a cobalt gouache botanical print on white. Draw an abstract second row of flowers as very spare, enlarged paper-cut SHADOW SILHOUETTES. Think of flower shadows projected onto a gallery wall, captured as a single flat piece of stencil art, NOT an illustration with internal petal details, not a photograph. Two separated banks rise from the outside and lower edges; left bank is the taller, with two softly irregular open blossom profiles, one curved bud and a few long broad lanceolate leaf shadows in loose upward gestures. On the right, one reclining blossom silhouette and a taller spare bud and two long curved leaves frame the outer edge. Unequal spacing and scale; natural negative holes among thin stems; avoid perfectly symmetrical daisy symbols. Use just ONE calm periwinkle/denim-blue ink at medium value (#829fd9 or similar), opaque shapes with smooth slightly feathered silhouettes. NO different foreground colors, NO outlines, veins, hatching, stamens, centers, internal colors, glazing, grey fog, gradients outside silhouettes, no ground/horizon, no little confetti. IMPORTANT: empty middle 42% of the canvas all the way from top to bottom; everything outside the actual flower shadows is genuinely transparent alpha, not white paper, not a rectangle. No logos, labels, border or watermark. The shadows should read as oversized fragments of plants, not a busy decorative pattern. The website will set their opacity and very soft optical blur; retain clean clusters on transparency.

### 中景钟花 · blue-stems.png

Use case: illustration-story. A MID-DISTANCE print layer for a five-plane original botanical illustration, a matte gouache/screenprinted companion for a film director portfolio. One wide landscape transparent PNG, approximately 1.9:1. The ONLY subject is two distinct drifts of SMALL elegant bell-shaped blossoms and cornflower buds on fine, arching stems; no large hero flowers. The left drift is slightly taller, fans upwards and gently towards the center; the right is lower, a lighter reclining rhythm. Stems disappear naturally off the lower outside corners. Compose for depth: repeated small motifs and slender leaves close together in the outer quarter of each side, then spread apart towards the interior; clusters of flowerheads, not filler dots. Keep the central 45% of the image completely empty alpha, including the middle of the bottom edge. The whole upper middle is empty too. Gentle asymmetry, positively identifiable as a hand-drawn botanical plate rather than generic floral clip art. Use just two opaque matte inks: cornflower/periwinkle blue #7795cf and very pale washed blue #b9c9e9 with an occasional ivory cut-in within a bell. Limited pen marks; no black outlines, thick dark foliage, bright lime, purple, pink, gold, or deep cobalt. Middle distance is more defined than an abstract shadow but much simpler than the foreground. French pochoir plate / contemporary editorial hand-painted cut-paper shapes. Transparent background, open space between stems; no paper, backdrop, field of grass, ground, landscape, text, vase, logos, shadows or border. Deliberately sparse, no scattered dots or ornament.
