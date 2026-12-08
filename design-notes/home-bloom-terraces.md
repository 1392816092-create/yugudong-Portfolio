# 首页 · 八层花谷

重新润色蓝色花谷，不用原来连续的一种草地纹理。参考图只借明暗关系、轮廓遮挡和前后尺度，不借橙色、人物、塔楼或标志。静止时远景是浅冰蓝色块，中景是粉蓝与钴蓝转折，草坡由远到近分成稀疏亮点和更深的野花剪影。近景花瓣和最前的靛蓝长叶分开运动。

从远到近：纸色天光与日轮、冰蓝远山、粉蓝山肩、钴蓝河谷、花点坡地、深蓝野花剪影、鸢尾与钟花、靛蓝长叶。河道与两岸始终共用一个景片。五个远中景沿地形轮廓拆开，共用一张绘制底图；野花近坡、大花和长叶分别使用透明原图。野花坡图层只露出真实的花茎和草尖，不带山坡底色。层片边缘遮挡优先于夸张位移，底部与导览的墨蓝同色。

`public/assets/home/bloom-terraces/` 保存六张内置 ImageGen 原图，均未额外压缩或缩小：

- `terrace-master.png`：润色完成的全景母图。
- `terrace-valley.png`：移除大花和墨色长叶后、仍保留野花近坡的工作底片，存档。
- `terrace-banks.png`：修补掉野花近坡的连续底图，供五层远中景共用。
- `terrace-umbels.png`、`terrace-flowers.png`、`terrace-ink.png`：深蓝野花坡、近景大花和最前墨色长叶，三张透明景片。

在本地后台可替换四张运行素材，也可切回旧版五层、两层或七层花谷。母图、旧版素材、作品及头像没有覆盖。点击「下滑看叠景」或正常向下滚动可查看视差；系统启用减少动态效果时只保留静态叠层。

## 生成与拆层提示词

### 润色完整花谷

```text
Use case: style-transfer
Asset: a revised complete 16:9 hero painting for the same filmmaker portfolio.
Image 1 is the edit target: the exact blue flowering valley, large ivory-cobalt iris on the left, bluebells on the right, winding waterway and pale sun. Keep that place, subject, family of colors, viewpoint and widescreen framing. Image 2 is a reference for depth VALUES AND OCCLUSION ONLY: distinct tonal steps, asymmetrical overlapping silhouettes, far objects lighter and simpler and near ones darker and larger. Do not import its scene, trees, man, tower, logo, text, framing device, or orange palette.
Repaint the valley and grass as one original sophisticated color-script illustration with EIGHT clearly legible overlapping depths, visible even as a small still image: (1) luminous near-white paper sky and pale citron sun; (2) bleached ice-blue distant summit silhouettes; (3) muted periwinkle shoulders, one high on the right and one very low at center; (4) a cobalt-slate river valley with a thin pale twisting river, keeping both banks integrated; (5) denim-blue middle flower terraces with only a few pale pinpoints of flowers; (6) deeper ultramarine near meadow shelves, with distinctive taller flower-stem outlines, almost like silhouettes; (7) the foreground iris and bluebells as sharp recognizable blue/ivory flower forms with sparse lime buds; (8) very dark ink-navy curled leaf silhouettes at the lower edges. Break the old continuous stippled grass texture up into bold, different-sized painterly silhouettes with real overlap; do not evenly stripe the meadow or randomly spread flowerheads everywhere. Make the left and right contours strongly staggered in height. Use a clear separation of VALUES between adjacent slopes (icy blue-gray, periwinkle, slate cobalt, rich indigo, navy), no white gaps between hills. Have strips of lighter far terrain show behind the dark closer shelf, clearly following the silhouettes. Some dry-brush grain in color masses and a few nice cut-paper petal edges make the original illustration feel rich without being ornate.
Palette: porcelain paper white and ice light, restrained citron/acid lime only in some light and buds, several distinct royal and cobalt blues, deepest indigo at bottom. No orange, sepia, or multicolor flowers. Keep an uncluttered pale opening in the upper center (roughly x=32%–64%, y=7%–34%) where actual HTML lettering will go; put the shapes well into the middle of the frame below it so it does not feel empty. Keep detail strongest in the front and fine scale hints far away; flatter graphic contours and painted area values, not photography, cartoon outlines, or fog over the whole image. Single original image, no text/typography, labels, ruler, collage edges or watermark.
```

### 清理前景后的花谷底片

```text
Use case: precise-object-edit
Image 1 is the edit target: a complete 16:9 layered blue gouache river meadow, not just a style reference. Make its clean landscape plate for the very same parallax scene. ONLY inpaint away the two massive white-and-cobalt iris flowers and their leaves at the very left, the very large attached blue bellflower stems on the far right, and only the very closest extremely dark smooth arching ink-navy ribbon leaves that cross the bottommost edge. Where they were, continue the SAME meadow surfaces and the near meadow silhouette behind them.
Crucial: preserve the dark indigo silhouettes of the middle-near wildflowers (the dark daisy and umbel heads along the rising left field and the lower central terrace), as well as the strong value-and-hue steps between all the hills. Do not fade or smooth the blocks back into one wash. Keep exactly the picture boundaries, width/height ratio, sun in same x/y, texture, view, shapes and colors of all other layers, hill crests and the unbroken winding river with its water and banks. Same ultramarine, lifted distant cool ice and porcelain white. Inpaint only the really nearest parts. Extend the nearest field down to the edge naturally. Opaque full composition, no added scenery, transparent holes, words or borders.
```

### 透明近景花朵

```text
Use case: background-extraction
Image 1 is the exact 16:9 illustration to separate. Extract on genuinely transparent alpha ONLY the very near recognizable white-and-royal-blue irises along the left and cobalt / periwinkle bellflower blooms, buds and their delicate attached branching stems along far right. Keep their exact canvas coordinates, scale, light, irregular silhouette, brushwork and petal colors. Do not reposition or recenter or create another flower. Keep any tied-in iris blade and bluebell foliage that belongs to those two groups, but EXCLUDE the horizontally sweeping darkest ink-blue ribbon leaves that line the bottom across the frame; those are another layer. EXCLUDE all dark background silhouette daisy heads, meadow patterns, hill, sky, sun and river. Center and top must be completely transparent all the way to the fine cutout edges, also leave transparent between stems. No matte, residual hills, halos, black fill, new shadows, text or frame. 16:9 same full-size registered canvas.
```

### 透明最前叶片

```text
Use case: background-extraction
Image 1 is the exact wide 16:9 edit target. Extract ONLY the very closest extremely dark ink navy blade silhouettes sweeping across the very bottom like a low botanical proscenium. Preserve original canvas framing and their off-screen bottom roots. Keep all of the original curving long leaves that arch from the bottom into the lower 13–20%, the subtle ink-blue highlights along them, and enough continuous darkest rooted mass near bottom to connect naturally. They should be one distinct very dark foreground plane. Do not include white iris petals, bluebells, tall leaves belonging to those flowers, silhouettes of daisy/umbel heads, meadows, river, hills, or sky. Never add new plants or translate the extracted leaves. Preserve the exact 16:9 proportions and dark blue color depth, no black fringe. Every pixel not belonging to those front silhouette blades and their bottom origin must have genuinely transparent alpha, including the entire upper 78%, gaps between arcs, and open space in the bottom corners where no leaves occur. No background rectangle or marks, borders, type or watermark.
```

### 修补剥离野花坡后的底图

```text
Use case: precise-object-edit
Asset: the matching INPAINTED background landscape plate, same exact landscape and same matte coordinates.
Using this exact 16:9 luminous blue gouache valley as the edit target, preserve literally everything in the upper 39% plus the sun, ice-blue distant crests, the tall periwinkle right ridge, the bright curved S-river with both banks and all the stony blue shoulders at identical size and exact coordinates. Do not shift the camera, crop, zoom, change sky or recompose. Only remove the nearest dark blue meadow which slopes down across the image from about x=0% y=40% to x=78% y=90%, notably all its dark silhouetted tall daisies and umbrella-top stems and the very dark scratched grass connected to them in the lowest quarter. Imagine lifting off an opaque painted foreground animation cel. Inpaint the revealed areas using the adjacent MEDIUM dusty denim color (not navy) of the more distant low grass shoulder by the river; continue the same warm small cream specks of flowers in 2 or 3 restrained patches and a little gouache paper grain. Keep the underlying field angular and quiet, without more near plants. The older grass should never leave a ghost; no large identifiable black or dark blue plant stems or blooms anywhere across the middle or bottom of the edited art. Delineate middle hill shapes with value/color rather than linear stripes. Keep the artwork absolutely continuous, no holes, text or borders. Output a full opaque widescreen registered 16:9 PNG painting.
```

### 独立的透明野花坡剪影

```text
Use case: background-extraction
Asset: one registered TRANSPARENT, genuinely alpha, foreground-midground animation cel at exactly the original 16:9 size.
Lift ONLY the darkest nearest ultramarine wildflower meadow out of this specific original painting. It starts around x=0%, y=39%, slants down from the left through the lower half and rests near the bottom at right. Take its original fine naturally jagged grasses and tall indigo daisy and umbel heads, angled thin stems and tapered blade silhouettes down to their textured dark-blue ground attached right down to the bottom edge. Keep the original position and staggered diagonal posture, plus very sparse dim ivory flecks and deep night-blue dark-to-deeper in the lower part. Keep the canvas coordinates identical. This is the layer between the medium-light riverbanks and large iris foliage, and should have a distinct deep rich mostly monochromatic ultramarine silhouette, with substantial differences of bare and detailed edges. It must be alpha NONE above the full grass edge, and truly transparent in EVERY gap over and between the individual flower heads, valleys, slivers of grass and through the fine stems. Trace each daisy and every stem accurately; don't include the blue background between petals, solid blue lobes around flower heads, a straight/top border, pale hill behind the plant, sky, river, near ivory/blue iris, giant leaves, opaque rectangle, fog, whitening, or a text label. This asset will be laid over a lighter 16:9 painted landscape and move at a different rate, so the open silhouettes are critical. Don't cut off roots; anchor it from the bottom. Transparent PNG.
```
