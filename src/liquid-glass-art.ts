type GlassPlate = "canopy" | "sill" | "blooms" | "iris"
export type GlassImages = Record<GlassPlate, HTMLImageElement | null>

const sprites = {
  canopy: ["canopy", 0, 0, 1, 1],
  sill: ["sill", 0, 0, 1, 1],
  ivory: ["sill", 0, 0, .48, 1],
  pearl: ["sill", .57, 0, .43, 1],
  cobalt: ["blooms", .53, 0, .47, 1],
  star: ["blooms", 0, 0, .49, 1],
  lace: ["canopy", .61, 0, .39, 1],
  iris: ["iris", 0, 0, 1, 1],
} as const satisfies Record<string, readonly [GlassPlate, number, number, number, number]>

type Pose = readonly [
  sprite: keyof typeof sprites, x: number, y: number, width: number, angle: number,
  opacity: number, mirrored?: boolean,
]

// Overlapping, angled botanical plates; the source PNGs remain unchanged.
const widescreen: readonly Pose[] = [
  ["lace", .45, .29, .49, 31, .42, true], ["iris", .62, .31, .22, -48, .48],
  ["cobalt", .70, .18, .34, 38, .77, true], ["star", .46, .07, .29, 161, .82],
  ["sill", .56, .86, 1.14, -13, .64], ["iris", .15, .55, .23, -32, .75],
  ["cobalt", .27, .36, .32, -17, .82], ["pearl", .51, .37, .28, -23, .59],
  ["lace", .81, .74, .37, 132, .75], ["cobalt", .62, .66, .33, 14, .78],
  ["ivory", .03, .24, .33, 101, .96], ["pearl", .90, .32, .44, -49, .96],
  ["star", .34, .66, .27, 24, .86, true], ["iris", .84, .60, .23, 16, .92],
  ["cobalt", .11, .95, .34, 18, .96, true], ["ivory", .92, .98, .40, -17, .93, true],
  ["lace", .53, 1.04, .36, 180, .77], ["canopy", .40, .035, 1.09, -6, .89],
]

const portrait: readonly Pose[] = [
  ["iris", .27, .25, .57, -64, .50], ["lace", .28, .54, .75, 110, .45, true],
  ["lace", .64, .24, .83, 37, .70, true], ["cobalt", .87, .14, .77, 42, .93, true],
  ["ivory", .07, .12, .88, 95, .96], ["iris", .85, .37, .53, 21, .88],
  ["star", .12, .39, .72, 35, .85], ["pearl", .59, .53, .77, -24, .56],
  ["cobalt", .31, .71, .79, -22, .92], ["iris", .13, .78, .51, -27, .77],
  ["star", .85, .76, .78, -10, .81, true], ["cobalt", .83, .97, .85, 19, .79],
  ["sill", .50, 1.02, 1.57, -6, .94], ["canopy", .43, .025, 1.42, 7, .93],
]

export function drawGlassFlowers(ctx: CanvasRenderingContext2D, w: number, h: number, images: GlassImages) {
  const narrow = w / h < .86
  const unit = narrow ? w : Math.max(w, h * 1.30)
  const base = ctx.createLinearGradient(w * .03, h * .1, w * .96, h)
  base.addColorStop(0, "#15273c")
  base.addColorStop(.5, "#152b40")
  base.addColorStop(1, "#0d172b")
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // Muted painted foliage fills gaps behind the original flowers.
  const leaves = [
    [.1, .34, .36, -41], [.19, .73, .43, -68], [.42, .37, .29, 124],
    [.56, .26, .40, 54], [.43, .69, .38, -17], [.70, .61, .31, 168],
    [.77, .40, .27, 134], [.80, .84, .35, -29], [.98, .72, .36, -122],
    [.30, .95, .35, 14], [.60, .94, .29, 186], [.12, .17, .25, 84],
  ]
  for (const [i, [x, y, span, angle]] of leaves.entries()) {
    const len = span * unit
    ctx.save()
    ctx.translate(x * w, y * h)
    ctx.rotate(angle * Math.PI / 180)
    const tint = ctx.createLinearGradient(0, len * -.20, len * .38, len * .17)
    tint.addColorStop(0, i % 3 ? "#253e49" : "#3b4b56")
    tint.addColorStop(.6, i % 3 ? "#1b3440" : "#233944")
    tint.addColorStop(1, "#102235")
    ctx.fillStyle = tint
    ctx.beginPath()
    ctx.moveTo(-len * .45, 0)
    ctx.bezierCurveTo(-len * .25, -len * .28, len * .17, -len * .27, len * .51, -len * .03)
    ctx.bezierCurveTo(len * .26, len * .03, -len * .06, len * .25, -len * .45, 0)
    ctx.fill()
    ctx.strokeStyle = "#6e87915a"
    ctx.lineWidth = Math.max(1, w * .0011)
    ctx.beginPath()
    ctx.moveTo(-len * .43, 0)
    ctx.bezierCurveTo(-len * .06, -len * .033, len * .21, -len * .096, len * .44, -len * .04)
    ctx.stroke()
    ctx.strokeStyle = "#6e87912e"
    ctx.beginPath()
    ctx.moveTo(-len * .12, -len * .04)
    ctx.quadraticCurveTo(-len * .17, -len * .103, -len * .08, -len * .157)
    ctx.moveTo(-len * .01, -len * .051)
    ctx.quadraticCurveTo(-len * .013, len * .006, len * .065, len * .085)
    ctx.moveTo(len * .17, -len * .067)
    ctx.quadraticCurveTo(len * .16, -len * .122, len * .22, -len * .144)
    ctx.stroke()
    ctx.restore()
  }

  for (const [key, x, y, scale, angle, opacity, mirrored] of narrow ? portrait : widescreen) {
    const [slot, u, v, s, t] = sprites[key]
    const img = images[slot]
    if (!img?.naturalWidth) continue
    const cw = img.naturalWidth * s, ch = img.naturalHeight * t
    const width = scale * unit, height = width * ch / cw
    ctx.save()
    ctx.translate(x * w, y * h)
    ctx.rotate(angle * Math.PI / 180)
    if (mirrored) ctx.scale(-1, 1)
    ctx.globalAlpha = opacity
    ctx.shadowColor = "#060d1b9c"
    ctx.shadowBlur = w * .019
    ctx.drawImage(img, u * img.naturalWidth, v * img.naturalHeight, cw, ch,
      -width / 2, -height / 2, width, height)
    ctx.restore()
  }
}
