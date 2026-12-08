# 首页《穿过花谷》· 丰富版

在上一版五层花谷里加入上方花枝和一簇浅色野花。首屏构图从单向的两侧围合，改成左上、右中和近处三点高低错落；中间仍留给姓名、身份和作品入口。奶白花瓣与青柠嫩叶只做局部提色。日轮有轻微的印刷颗粒，低处的花瓣和顶部枝叶在滚动时以不同速度穿过景别。

下方的深蓝过渡保留原来的导览标题，右侧加一层淡花影。第一排的项目、导演卡片从这块背景跨入白色内容区，卡片仍然排在同一网格上，不增添重复项目。

新素材位于 `public/assets/home/bloom-passage/`：

- `canopy-blooms.png`：左上遮幅。1774 × 887，透明原图。
- `sunlit-wildflowers.png`：近中景奶白与青柠花簇，复用在导览章的暗色印纹上。1774 × 887，透明原图。

两张使用内置 ImageGen 生成，工作区副本经哈希核对，与原图一致。旧版五张景片、项目资料和头像未替换。两个新图层在本地后台「全站文字与首页花卉」各有独立上传槽。减少动态效果时保留静态构图。

## 两张插画的生成提示词

### 上方花枝

```text
Use case: illustration-story
Asset type: ONE original transparent foreground cutout for the upper-left of a cinematic illustrated botanical valley. Approx. 2:1 landscape canvas; this is an illustration asset only, not a mockup.
Composition: an airy, asymmetrical silhouette hanging from above, not a bouquet, wreath, or tree trunk. A fine living dark-blue arching stem enters from the top left and reaches diagonally down and toward the right. Along it, two or three irregular groups of ivory star magnolia flowers, a clear large half-sideways bloom with softly folded blue-edged petals close to the left, a smaller side-facing opening farther along the twig and just a few tiny hanging buds. Long blue and blue-violet pointed leaves alternating with a few lively young acid-lime translucent leaves and yellow-green tips. Richer close-up detail among the leaves at the left edge; at the far right, only a slender taper and one small curl. Leaves spill down to bottom left through clear uneven gaps; the lower right quarter is genuinely empty. The stem originates off the top-left edge; do not include a straight horizontal cut, thick bark, or roots.
Medium: hand-painted matte gouache on paper rendered as a clean TRANSPARENT cutout, with lithographic dry ink texture and pencil fine azure contour in the folds. Sophisticated cool white, pale periwinkle, soft powder blue and a few deeper cobalt edges. Small flashes of modern chartreuse #b2e209 seen through leaves, never giant noisy lime flowers. Tangible translucent petal shapes with reflected off-white light.
Constraints: genuinely transparent alpha everywhere outside botanical forms and between stems; no white sky/backdrop, shadows, landscape, glitter, duplicate motifs, pink, red, black, typography, watermark or logo. High quality articulated hand-painted flower illustration, well-defined flower forms, original design.
```

### 浅色野花

```text
Use case: illustration-story
Asset type: ONE original transparent spray of near-middle-distance light flowers for a blue botanical valley parallax illustration, approx 2:1 landscape canvas. No interface.
Subject and framing: low tightly composed growth from the bottom edge around the right-center of the canvas, bending gently diagonally up and left, like a fresh breeze catching it. About two distinctly readable flowering sprays: small ivory laceflower umbels on tapered indigo stems with the petals catching light, a few downward-facing ivory campanula bells, translucent pale chartreuse beech-like elongated leaves, and a handful of small green buds. Rich variety of small forms with real gaps between them; no huge flowers and no dense floor. Let one arch reach up, one bow across the center, and let a few much lower individual leaves cross in front; a continuous elegant growth gesture, not unrelated stickers. Upper left and right corner remain empty alpha, no rectangular ground, no hard box edge, stem roots extend to real bottom edge.
Style: handmade European gouache / high-detail artist's screenprint with lightly dry brush character, fine dark cobalt stems and delicate leaf veins. Ivory pristine petals against ink blue, pale cornflower, muted lime and a few clear lime accents. Enough pale green to set off deeper cobalt foreground, but not intense neon or yellow. Readable and graceful at a 300px rendered width.
Constraints: real alpha transparency everywhere beyond flowers, leaves, and fine stems. No block of sky, solid backdrop, shadow, vase, flowers in pots, trees, people, text, border, or watermark. Crisp native high-resolution illustration.
```
