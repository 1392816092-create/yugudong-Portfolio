# 首页 · 八层花谷的日照与人物

沿用[原八层花谷](home-bloom-terraces.md)的轮廓、层速、姓名和入口。本次只改三个画面细节：日轮在山口做大并把光落到水面；若隐若现的飞鸟跟随最远的天空层；右下的年轻男人面向山谷，脚边由最前面的墨蓝叶片遮挡。这两个细节不是新的一排滚动图层。窄屏单独调整取景，让日轮从按钮右侧露出来。

内置 ImageGen 生成和编辑。保留 PNG 的原始分辨率与透明通道，未覆写原底图。运行中的新素材位于 `public/assets/home/bloom-terraces/`：

- `terrace-sunlit.png`：日轮、光束及河面反光，未改山脊与河道位置；旧底图 `terrace-banks.png` 保留。
- `terrace-flock.png`：透明飞鸟组。随天空视差轻缓飘移，减少动态时保持静态。
- `terrace-observer.png`：透明人物剪影，沿用前景叶片的视差，移动端稍向右靠。

在本地后台的「替换新版景片」可以分别更换这三张图。已经上传的自定义底图不会自动覆盖，其他插画版本不使用本次新增素材。

## 最终生成提示词

### 日照花谷

```text
Use case: lighting-weather
Asset type: registered 16:9 background painting for the existing layered blue-flower valley.
Image 1 is the exact edit target. Edit only the sun and its illumination, not the scenery. Enlarge the tiny yellow sun at the same x-position, approximately (980,400) on the original 1672×941 painting, into a clearly visible citron-ivory disk about 125–145 pixels across, its lower rim still partly occluded by the same ice-blue horizon. Let the light be notably stronger, with a luminous pale golden corona and two to four wide, irregular softly edged brush-painted shafts fanning across the open mountain pass at a shallow diagonal. Let the strongest sunbeams touch the interior faces of the hills and catch the upper bends of the river with champagne-white reflection. Keep the far shadows blue, the outer hills cobalt, the far blue-on-blue contours readable, sky overall porcelain white, and the thin-paper gouache grain intact. Sunny and luminous, not an orange sunset or a neon lens effect. Preserve exactly the original canvas boundaries, 16:9 aspect, horizon, ridge lines and sizes, river path and banks, meadow and flecks of flowers, camera position and silhouette shapes; this image must register with transparent foreground layers. Do not repaint the upper central white space or add anything there; a name and supporting text are rendered separately. Do not add humans, birds, flowers, trees, glare dots, text, borders, logos, or any new objects. Full opaque matching image, no inset frame.
```

### 年轻男人剪影

```text
Use case: stylized-concept
Asset type: a single original foreground young adult man silhouette, standalone truly transparent PNG, for a layered blue gouache landscape website.
Images 1 and 2 are STYLE AND COLOR references only. Do not include any of those images or their entire landscape in the output. Paint exactly ONE fictional young adult man, approximately 24–28. Full body, from short naturally shaped hair to both shoes; natural adult proportions. Standing still, weight shared with one leg slightly bent, seen from behind in a subtle three-quarter view angled to the LEFT, looking out toward a far valley and sun to his left. Backlit dark indigo (#0d1b3c approximately), not pitch black. Restrained tonal variation at the outer edge of his collar and left shoulder, a quiet contemporary dark jacket and straight trousers, both arms down naturally; reads as an elegant hand-painted silhouette at small size. No recognizable identity, face, hat, bag, brand, weapon, or props. Place him in the center of the output to use later in the bottom-right of the landscape. Both shoes visibly grounded to a very small low wedge of nondescript dark blue meadow with 3–4 wisps of grass, the same deep tone as his shoes. The little ground wedge must have an irregular top and side edge and quietly fade to transparent outside the feet; it must never look like a floating platform, horizontal rectangle, hill, large rock, cliff, or intentional pedestal. Delicate gouache on the figure only, matte slightly textured edge; avoid photography, outlines, neon, light skin, environment, decorative rings, extra figures and words. Portrait composition, full figure about 85% of canvas height, with close even transparent margins, genuinely empty alpha around the complete silhouette and between legs and arms.
```

### 远处飞鸟

```text
Use case: stylized-concept
Asset type: one isolated small distant flock for the pale sky of a blue painted valley, on real transparent alpha.
Image 1 is the palette and illustrated painting STYLE reference, not the geometry or background. Paint only exactly five widely spaced tiny faraway birds in flight in an asymmetric, roughly horizontal and gently rising loose group. The five birds have varied physically believable gliding/open-wing poses (read as distant natural avian profiles with tapered wing tips, no repeated chevron stamp). The slightly nearer birds are misty slate-periwinkle gray and others are fainter, gray blue with a little hand-brushed feather texture; no black, white outlines, gloss, bright colors or shading underneath. No branching/contact between birds. Keep the group roughly 3.3:1 overall; all within one wide canvas, roughly filling the middle 80% width with an empty transparent margin. This will be scaled down to ~110 px total width, a fleeting incidental hint of life against a porcelain sky. No paper, landscape, sun, clouds, text, border, ghost trail, blur rectangle, or other objects; true transparency all the way to edges including between birds.
```
