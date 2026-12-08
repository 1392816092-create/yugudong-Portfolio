# 首页 · 连景花谷

这一版优先处理构图连续性：白色留在姓名和入口附近，光和花径在同一幅画里。从一幅 16:9 母图派生出背景和透明近景，不并排拼接互不相干的插画。日轮、远山、花坡和河道作为一个景片一起移动；取自同一个机位的鸢尾、钟花和前缘叶片另有一层轻微近景运动。手机使用等比裁切，不把横幅强拉成竖图。

## 素材与维护

`public/assets/home/bloom-continuity/` 里是内置 ImageGen 输出的三个 1672 × 941 PNG，均原样保存、未缩小或转码：

- `valley-master.png`：完整母图，用于美术留档。
- `valley-plate.png`：从母图移除最前面的花和叶，补足后面的花坡。天、日轮、山、花地、水道在同一张底图。
- `foreground-plate.png`：同机位的近景花叶，真实透明。底图之上的视差不拆动山水。

在本地后台「全站文字与首页花卉」可分别替换新版的两张景片。选择「上一版 · 七层花谷」并点「应用首页版本」可以回到旧版；旧版七层素材与枯木存档仍能单独编辑。没有修改项目 JSON、外部观看链接、预告片或彩色头像。

首屏按自然滚动移动，减少动态效果时使用静态构图。首页下沿以同色墨蓝收进短导览带；第一排卡片顺着同一网格出现，没有做重复项目展示。图片缺失时先导页不会卡住链接。

## 原创生成与拆层提示词

### 完整母图

```text
Use case: illustration-story
Asset type: ONE complete landscape master painting for a cinematic AIGC filmmaker's portfolio opening. Artwork only, no words. 16:9 full bleed panorama with no border.
Scene: looking into an original flowering valley in cool early morning light, sophisticated contemporary hand-painted editorial illustration. All elements share one eye level, a common upper-left soft light, the same very fine dry-gouache grain and ink edge treatment. Unlike a few flowers on pure white, it is a continuous wide landscape with a deliberate small text-sized luminous opening.
Composition and depth: dark ink-blue grass and broad near leaves emerge from the bottom and lower corners. A small number of large white-and-cobalt irises at the extreme lower left and cobalt bellflower stems at the lower right frame the point of view, with open holes to see between them. Ground their stems in the very bottom edge. In the middle, rising pale cornflower slopes and low fields of differently sized wildflowers connect from the left into the bottom center; one larger pale slope rises into the left third of the upper half, another quieter blue bank rises on the right. A delicate pearly winding river/path is actually painted into the valley, bending in a diagonal from just right of center toward the lower right; it is not a flat white cutout. Mist allows some hillside outlines and little follow-on crests to nest into one another with real overlapping forms. A small soft butter-green light disk peeks through the far ridges around x=59%, y=44%, bleached by the mist; its reflected light, if present, belongs to the river itself. Keep x=32% to 65%, y=10% to 40% quiet, silver-ivory and light enough for dark live text to be added later. Within the very central 32% crop, still see sun, valley, flowered shoulder and path, since that crop will also be used on a phone. No massive empty white horizontal band between the quiet sky and the valley.
Palette: pearl white and very pale blue light, softly layered cornflower and slate ultramarine into strong cobalt and indigo #172752 in bottom leaves. Very sparse muted lime/chartreuse in little young leaves, reflective light and a few centers. No pink, bright green carpet, saturated orange, dark sky, gold or black silhouette. Subtle tonal shifts, textured foreground, far shapes more abstract and edged in soft atmosphere. Make the lower edge generally ink blue behind the grasses, not a separate vector bar.
Style: fully hand-painted original gouache landscape, selective woodcut-like marks on petal edges, painterly paper grain across the whole scene, grown and harmonious rather than clip art or a thumbnail montage. No photorealism, people, houses, text, sun rings, logos, grids, floating petals, glossy effects, or ornamental borders.
```

### 同机位远中景

```text
Use case: precise-object-edit
Input image 1: the exact 16:9 gouache scene to edit, not just a style reference.
Primary request: create its clean back/middle landscape plate for parallax. Inpaint away ONLY the two giant foreground iris blooms and iris leaves hugging the extreme left/bottom, the large drooping bluebell cluster hugging the extreme right, and the very nearest tall, dark ribbon-like leaves that overlap the scene across the bottom edge. Replace the areas they were hiding with natural continuations of the SAME middle-distance slopes and wildflower banks already painted directly behind them. The bottom should continue the same painted blue meadow texture, never a black or solid-colored stripe; no new big flowers.
Invariants: keep the exact 16:9 composition, camera, scale and position of the low sun, every mountain in the middle and distance, the many existing small daisies and meadow flowers, the winding river, all sky/cloud positions, directional light, finely textured dry-gouache medium and art style. The top 45% and middle river MUST look like the same identical picture. Only edit the near plants, do not redraw the whole scene or crop. Opaque full-frame master clean plate, no white cutouts, text, logos, or extra elements.
```

### 透明近景花叶

```text
Use case: background-extraction
Input image 1: the exact original 16:9 gouache valley to separate, not merely a style reference.
Primary request: make a true alpha TRANSPARENT foreground plate from ONLY the very nearest fragments in this exact painting: the two large white-and-blue iris blossoms and winding leaves at the far lower left, the tall blue drooping bellflowers rooted at the far lower right, and the closely painted indigo ribbon grass and large blades whose roots and some arcs appear from the bottom edge across the lower center. Keep their original fine gouache texture, light, positions, scale, and colors and the exact 16:9 canvas. Do not close gaps between stems. This is an extraction for a layered re-composite, not a new bouquet painting.
Critical matte: everything else is truly transparent alpha, including all sky, sun, distant slopes, river and middle flower field. There is no background matte, no leftover hillside or broad dark ground patch. Only the selected near separate leaves/flowers, opaque petals and textured shapes, connected to original bottom corners. Outer shapes can run off the original edges just as in the original. Do not recenter, flip, crop, zoom, move, or generate extra flowers. No halos, text, symbols, or watermarks.
```
