# 首页《穿过花谷》

参考短视频的是运动关系：日轮和远景比近景留在画面中更久，深色近景向上，并直接过渡到下一段内容。本项目画的是一座蓝色花谷，不使用参考视频的帧、商标、文案或配色。保留纸白、群青和少量青柠，改用连续的景深和明暗过渡组织开场。

| 画面位置 | 素材与实现 |
| --- | --- |
| 天空 | HTML/CSS 日轮、淡蓝气色、少量矢量花瓣 |
| 远方花谷 | `porcelain-valley.png`，浅蓝山势和一条弯向地平线的白径 |
| 蓝雾花影 | `wildflower-relief.svg`，松散的花影和远处的坡线 |
| 中景花坡 | `wildflower-meadow.png`，接成一整片的野花坡 |
| 近景主花 | `cobalt-overhang.png`，不同高度的鸢尾、蓝罂粟与近景茎叶 |
| 最前剪影 | `indigo-sill.svg`，深蓝轮廓直接接入「作品集导览」 |

素材目录为 `public/assets/home/bloom-passage/`。三张 PNG 使用内置 ImageGen 原图，复制后校验哈希一致，未缩小或压缩。两份 SVG 是项目内独立绘制的可维护景片。旧版插画、枯木素材、作品数据、彩色头像与项目路由均保留。

- 滚动保持原生。视差由一个按需更新的帧回调驱动；越近的景片越早离开画面。主标题在退出顶部前收淡，按钮和文字仍按正常阅读顺序。无强制吸附、播放视窗视频或其他外部素材请求。
- 首访保留「正在同步视觉空间」。单张图加载失败不挡住页面。系统启用减少动态效果时，保留全部图层，关闭视差与随滚动的标题变化。
- 本地后台「全站文字与首页花卉」可逐张更换五层景片。建议远、中景用底部连贯的透明宽图；近景用中心留空、两侧有花的透明宽图。用户已有上传不会被默认值覆盖。

## 原创插画生成提示词

### 远方花谷 · porcelain-valley.png

```text
Use case: illustration-story
Asset type: distant botanical valley plate, wide transparent PNG for the lower middle of a white cinematic website title scene. Original art, not a UI mockup.
Primary request: paint a continuous faraway valley of flowering hills; the soft, slightly rising and falling silhouette reads from edge to edge as one wide landscape, not two isolated decorative objects.
Composition: approximately 2:1 panorama. Keep the top 24% completely transparent and the landscape profile irregular. A broad pale rounded bank on the left, a lower scalloped headland behind it, a more distant higher sloping shoulder near the right third. A quiet winding white/transparent light channel begins at the vanishing point at x=55%, y=49%, and widens between the layered hills toward the lower middle. Let successive low ridges partially hide one another at varied elevations. Add a few soft scattered blue inflorescence silhouettes far away but no identifiable big flowers. No sun: a sun is composited behind this plate in the website.
Style: very fine printed-gouache and screenprint wash, textured tone on tone rather than flat vector polygons. Precise but airy asymmetrical silhouettes, a bit of softly misty optical depth. This is distant scenery within a premium illustrated editorial short film.
Palette: pale porcelain blue, washed denim/periwinkle, a little cornflower blue on the nearest of these remote hills, paper white. The blocks still have enough pigment contrast to read over white. No navy blacks, saturated greens, pinks, orange, or gold.
Constraints: true transparent alpha ABOVE the landscape and within the light channel, no full-page painted background, output wide landscape, only this distance plane. No large leaves or flowers, animals, humans, towers, lettering, borders, watermark, logos, or graphics. Sharp high resolution. At the bottom, some pastel solid ground is fine.
```

### 中景花坡 · wildflower-meadow.png

```text
Use case: illustration-story
Asset type: middle-distance floating cutout plate for a botanical parallax environment, original artwork as a wide transparent PNG, approx 1.9:1 panorama.
Primary request: paint a single continuous, real flowering valley slope seen at medium distance in a detailed gouache/japonisme artist's print. The meadow is NOT two flower bouquets. A winding S-shaped opening comes from a small notch around x=55% at the horizon down through the lower middle. Connect the low mounds across the bottom with a thin irregular dark strip of plant growth; allow the opening to read behind it. Preserve the top 18–25% and most of the upper middle naturally empty on TRANSPARENCY behind the silhouette.
Composition: rolling banks at three clearly distinct heights. One swept long slope crests on the middle-left around x=26%; the lower shrub mass swings back to the center, another clustered rise appears toward x=82% with delicate arcing sprays above it. Show plant groups of different sizes, dense brush-painted low wildflowers, seedheads, fine pointed foliage, and upward-curving bellflower shapes that emerge from the terrain. Distinct clusters, beautiful negative holes, a few ivory or chartreuse centers. Never a solid wallpaper of flower heads. No equal symmetric arrangements. Make the bottom joined botanical horizon with recognizable clumps, receding in a graceful S curve.
Style: tactile opaque gouache, thin dry ink and subtle grain. Hand-authored screenprint with irregular fine marks, economically described forms rather than vector repetition or photography. Silhouettes have fine dynamic detail.
Palette: harmonious washed periwinkle #a0b9e5 furthest away, cornflower, cobalt #3152ac and indigo #20377a, with scattered paper-white dots and a few restrained pale lime florets. No pink, gold, warm yellow, bright green foliage or dark gray. Bright and lively, but the strongest cobalt will be in a separate foreground close-up.
Constraints: genuine alpha above the plant edge and between protruding stems, no backdrop or empty filled sky; keep the full width of the panorama from left to right. No trees, forest, rocks, giant flowers, people, text, icons, logo, or watermark.
```

### 近景主花 · cobalt-overhang.png

```text
Use case: illustration-story
Asset type: ultra-wide transparent hero foreground art plate used to create parallax with a separately rendered flowering valley behind it. Angle: looking across blue flowers in the immediate foreground with the viewer among the plants. Original hand-painted illustrations, not a photo.
Composition: two DISTINCT irregular foreground occluders composed like a cinematic frame, NOT two equally-sized bouquets. The camera is so close that at LEFT two very large oblique ivory/cobalt iris petals and indigo leaves are cropped off the left and bottom, folding over one another; a dark blue petal tip and long slender stem reach back into the shot, diagonally toward centre. At RIGHT a taller independent blue poppy and several buds emerge from a curling dense mass of navy foliage, its top reaching much farther up than the left. Add one smaller brilliant pale-blue half-open bloom angled away; three levels of overlap, a few low flowers spread toward the center. Scene begins at the very bottom edges, not floating. Leave the central ~36% genuinely transparent from top to bottom, no tiny separate bits in the middle. Keep handpainted blooms and stems comfortably inside their respective half, left-to-right around x=1–35% and 65–99%. Trim at the edges with intention. Center is where the valley and title will be visible underneath; don't fill with sky or vegetation.
Medium: masterful modern gouache and woodcut's contrast, extremely tactile, long fine edge contours on translucent milky petals, dark ink-blue creases, raised uneven print texture, strong silhouettes even at thumbnail size. Each flower has its own angle and shape; not a generic symmetrical stock bouquet. Front near petals are sharply described, color saturated. Very dark indigo silhouettes and many woven leaf shapes at the extreme base, with two or three substantially brighter main floral forms, smudged stippling, expressive 45-degree stems and extremely occasional chartreuse stamens.
Palette: luminous porcelain and pale cornflower against finessed deep cobalt and very dark indigo #172755. Use vivid blue, no shades of orange, pink, metallic gold, bright green foliage, black. No gradient rectangle, no paper background, no typography, border, symbols or watermark. Real transparent PNG alpha, very wide 1.9:1 composition suitable for edge-modified full viewport layouts. High quality.
```
