# 首页 · 四边繁花与鼠标视差

参考用户提供的繁花页面截图：最前方的边缘花簇更亮、更有体积，中间的景物压低一点，不借用原站的图片、色彩或装饰。核对参考网址时，根页面为「BzsJ · 创作日历」。新画继续沿用作品集的冷蓝、象牙白和少量浅青绿色。

保留原八层花谷、人物、日轮和飞鸟。上方新绘垂花、左右沿用鸢尾与钟花，下方加入自然低矮花簇。仅在景物上叠一层柔和的中心暗色，靠近字区减弱，花框不经过该暗层。小档案编号加纸色底以免在花簇上丢失对比度，导航和按钮仍按原样布局、独立于画层。

鼠标进入首屏后，近花略快、远山更轻；画层和原滚动视差各自计算。离开时平缓归位，静止后不再持续占用动画帧。触屏仍可自然滚动；启用「减少动态效果」时不运行鼠标跟随、视差或飞鸟漂移。设计校验沿用作品集视觉规范，UI UX Pro Max 的取舍重点是对比度、键盘可访问性和动效幅度。

内置 ImageGen 生成，按原始 PNG 复制到 `public/assets/home/bloom-terraces/`，没有重新压缩：

- `terrace-bower-canopy.png`：上沿垂花，透明中洞。
- `terrace-bower-sill.png`：下沿低矮花丛，露出河谷、远处青年和两侧大花。

两张都可由本地后台分别替换。边缘图失败时保留原花谷、文字和按钮。导览与其他页面未改动。

## 图像生成与调整提示词

### 上沿垂花初稿

```text
Use case: stylized-concept
Asset type: one foreground matte for a widescreen website title-card, real transparent RGBA PNG, NOT a scene or an image of a website.
Images 1 and 2 are COLOR AND MEDIUM references: the exact existing ivory and cobalt-blue flower valley and its close, painted iris and bellflowers. Match the existing hand-painted, matte paper-gouache texture, the thin dry pigment strokes, the luminous white-to-periwinkle petals, deep royal/cobalt blue, sparse cool chartreuse and pale warm flower centers. Image 3 is a reference ONLY for the composition of close, irregular large flower clusters surrounding a quieter central opening; do not reproduce its flowers, reddish/gold palette, decorative ornaments, typography, branding or background.
Paint botanical forms with a little daylight volume; elegant art-directed luminous petals, not photorealism, not glitter or metallic filigree, no ornate gold borders or symmetrical garland. Strong silhouette variety and overlapping leaves and blooms toward the edges, scale changes from a few bold identifiable flowers to fine sparse buds, and true open alpha between the petals. The foreground needs to read lively and brighter than the landscape it will cover. No background sky, mountains, meadow or people, no text, panel or watermark.
Composition: a very wide horizontal strip, about 3.4:1. Paint an asymmetrical overhead curtain of flowering branches hanging DOWN into frame from the cropped top and both upper corners, with the darkest stems disappearing out of that top edge. Main left cluster at x=6–25%: luminous inky-blue-and-ivory, creamy white anemones, two or three larger iris-like heads and a few thin green tips extending past the little flowers. Smaller right cluster x=76–97%: blue wisteria-like blossoms, cobalt bells and only a few white petals catching the light. These two corner clusters trail down long and loosely, occupying about 75–90% of the height at their silhouettes; trails use irregular open spots, not solid side bars. Between them, thread a few quiet smaller ivory/cobalt blossoms attached high across the top, in short irregular patches, so the top clearly has flowers as well as the sides. Below the first 17% of the image the CENTRAL band x=33%–67% MUST remain genuinely transparent and wide-open all the way down—no expensive-looking pattern, no branch, no haze in the opening, since the title is there. Crop some blossoms at the left, top and right edges as if they come from outside the viewer's frame. Let the lower edge be transparent except for a handful of trailing little petals and tips at far left and far right. Think garden canopy, not costume or a decorative line of flowers.
```

### 下沿花园初稿

```text
Use case: stylized-concept
Asset type: one foreground matte for a widescreen website title-card, real transparent RGBA PNG, NOT a scene or an image of a website.
Images 1 and 2 are COLOR AND MEDIUM references: the exact existing ivory and cobalt-blue flower valley and its close, painted iris and bellflowers. Match the existing hand-painted, matte paper-gouache texture, the thin dry pigment strokes, the luminous white-to-periwinkle petals, deep royal/cobalt blue, sparse cool chartreuse and pale warm flower centers. Image 3 is a reference ONLY for the composition of close, irregular large flower clusters surrounding a quieter central opening; do not reproduce its flowers, reddish/gold palette, decorative ornaments, typography, branding or background.
Paint botanical forms with a little daylight volume; elegant art-directed luminous petals, not photorealism, not glitter or metallic filigree, no ornate gold borders or symmetrical garland. Strong silhouette variety and overlapping leaves and blooms toward the edges, scale changes from a few bold identifiable flowers to fine sparse buds, and true open alpha between the petals. The foreground needs to read lively and brighter than the landscape it will cover. No background sky, mountains, meadow or people, no text, panel or watermark.
Composition: a very wide horizontal strip, about 3.4:1, this layer enters from BELOW the bottom edge. Make asymmetric lush low banks of blooming stems with bold close-cut flowers at left and right and visibly smaller scattered cream and blue flowers carrying across the bottom central edge. Left x=7–38%: a few large ivory, pale blue and rich cobalt iris or anemone blooms with translucent petals, broader sweeping navy leaves nestled under them. Right x=73–97%: a smaller irregular cluster of royal-blue bells, ivory blue-edged flowers, tiny chartreuse tips, some curved leaves. Leave a deep open, truly transparent dip from x=45–70% in the upper 76–83% of the image, through which the existing river, grass and a small distant man will remain visible. Use three or four smaller flowers across the very bottom, where their stems grow out of the same bottom edge, to suggest one continuous garden, not separate icons sitting on bases. Large blossom lobes at sides can reach the upper quarter of this transparent strip, with sculptural irregular gaps in between. Keep mass at the bottom edges only. No rectangular soil strip, horizontal clipped top line, dark fog layer, light flare, panel, bubbles, or extra props. The upper background is fully transparent, except for the tips of the specifically requested flower groups.
```

### 上沿花型修订

```text
Use case: precise-object-edit
Asset type: edit the attached original WIDE transparent top-garden canopy PNG for a hand-painted blue flower valley website. Image 1 is the exact wide strip to edit; Image 2 is only for the medium and cool blue palette to match. Preserve its 3:1 widescreen canvas edges, true empty alpha, asymmetrical slopes and the generous clear opening at the middle, and maintain the delicate gouache texture. Only change the large duplicated blue-and-white irises and upright bellflowers from the first draft: REPLACE them entirely with organically hanging smaller flower species that connect to fine branches disappearing up off-screen. Left: hanging cobalt clematis and a few open creamy-white clematis with broad airy petals, fine silky ivory flower centers, cooler green leaves. Right: small dangling racemes of lavender-blue wisteria and some white falling bell-like blooms, broken up with a few translucent pale leaves. Vary scale and texture between sides, with dense foliage at upper corners and more open trailing stems at their lowest points. Pass a light, mostly open, broken arc of little ivory blossoms across the TOP middle at about 12–18% height; these must stay high while the center opening below 20% remains completely transparent for online lettering. Keep strong edges but a slight delicacy, not two identical curtains. Never reuse the same exact petal shapes as the original iris and bellflowers; no large existing iris, no large upright bellflower. Genuine alpha in every space between stems and petals. Matte cel texture, no artificial bright green fringe or dark halo, no photo, no background, no text.
```

### 下沿花型修订

```text
Use case: precise-object-edit
Asset type: edit the attached WIDE transparent lower-garden PNG. Image 1 is the exact panoramic transparent fanned-out border to edit; Image 2 gives the existing blue/cream matte paint and color style. Keep the same 3:1 dimensions and a loose concave/U-shaped botanical garden edge rooted at the bottom. Targeted change: remove the big duplicated iris and upright bluebells at the sides entirely, so they cannot repeat the iris and bells already on the homepage. Repaint at the base, instead, several varied ivory windflowers and white anemones (a few substantial recognizable single faces with amber centers), little cobalt bachelor’s buttons, cooler periwinkle crocus/primrose, slim muted cool olive twigs, and curled blue-gray leaves. Keep the plants lower than in the first draft and their forms irregular. The fullest groups come from the lower-left corner and at x=77–94% toward bottom-right. Taper to a low trail of little white and cool blue blooms that is visible across the BOTTOM middle, rooted in the same bed, and leave open gaps among the stems. The tall negative space over center-right x=46–70% must remain perfectly alpha so a small distant person is visible behind it. No two repeated prominent flowers, no iris or big bell blossoms, no color from outside the restrained ivory/cobalt/blue-green family, no separate clipped flower islands or lawn shape, no backgrounds, text, logo or straight top edge; real PNG transparency.
```
