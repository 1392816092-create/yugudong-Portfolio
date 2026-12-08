// Back to front, in the same order in the scene and in the local media editor.
export const botanicalPlates = [
  { field: "fieldHaze",     plane: "horizon",  label: "远方花谷", file: "porcelain-valley.png", kind: "panorama" },
  { field: "farFlowers",    plane: "shadow",   label: "蓝雾花影", file: "wildflower-relief.svg", kind: "panorama" },
  { field: "middleFlowers", plane: "stems",    label: "中景花坡", file: "wildflower-meadow.png", kind: "panorama" },
  { field: "meadowLight",   plane: "ivory",    label: "浅色野花", file: "sunlit-wildflowers.png", kind: "vignette" },
  { field: "nearFlowers",   plane: "blossoms", label: "近景主花", file: "cobalt-overhang.png", kind: "banks" },
  { field: "edgeLeaves",    plane: "leaves",   label: "最前剪影", file: "indigo-sill.svg", kind: "panorama" },
  { field: "overheadBranch", plane: "canopy",  label: "上方花枝", file: "canopy-blooms.png", kind: "vignette" },
] as const

export type BotanicalField = (typeof botanicalPlates)[number]["field"]
export const continuityPlates = [
  { field: "continuityValley", plane: "setting", label: "花谷连景底图", file: "valley-plate.png", kind: "backdrop" },
  { field: "continuityFront", plane: "close", label: "花谷近景花叶", file: "foreground-plate.png", kind: "foreground" },
] as const

export const plainTerraceMeadow = "/assets/home/bloom-terraces/terrace-umbels.png"

export const terracePlates = [
  { field: "terraceValley", label: "花谷底图 · 日照、山势与河谷", file: "terrace-colorfields.svg", kind: "backdrop" },
  { field: "terraceFlock", label: "远空细节 · 飞鸟", file: "terrace-flock.png", kind: "flock" },
  { field: "terraceMeadow", label: "野花近坡与人物 · 宽屏", file: "terrace-meadow-grounded-wide.png", kind: "meadow" },
  { field: "terraceMeadowMobile", label: "野花近坡与人物 · 窄屏", file: "terrace-meadow-grounded-mobile.png", kind: "meadow" },
  { field: "terraceFlowers", label: "近景花卉 · 鸢尾与钟花", file: "terrace-flowers.png", kind: "foreground" },
  { field: "terraceEdge", label: "最前叶岸 · 深靛剪影", file: "terrace-ink.png", kind: "foreground" },
  { field: "terraceCanopy", label: "花框 · 上沿垂花", file: "terrace-bower-canopy.png", kind: "canopy" },
  { field: "terraceSill", label: "花框 · 下沿繁花", file: "terrace-bower-sill.png", kind: "sill" },
  { field: "terraceObserver", label: "独立人物剪影 · 旧版兼容", file: "terrace-observer.png", kind: "observer" },
] as const

export type HomePlateField = BotanicalField | (typeof continuityPlates)[number]["field"] | (typeof terracePlates)[number]["field"]
export type HomeSceneEdition = "glass" | "terraces" | "relief" | "continuity" | "layered"
export const homeSceneEdition = (value: unknown): HomeSceneEdition =>
  value === "terraces" || value === "layered" || value === "continuity" || value === "relief" ? value : "glass"
export const homePlateFields = [...botanicalPlates, ...continuityPlates, ...terracePlates].map(({ field }) => field)
export const homeMediaFields = [...homePlateFields, "baseImage", "revealImage"] as const
export const plateDefaults = Object.fromEntries([
  ...botanicalPlates.map(({ field, file }) => [field, `/assets/home/bloom-passage/${file}`]),
  ...continuityPlates.map(({ field, file }) => [field, `/assets/home/bloom-continuity/${file}`]),
  ...terracePlates.map(({ field, file }) => [field, `/assets/home/bloom-terraces/${file}`]),
]) as Record<HomePlateField, string>

// Only the built-in defaults migrate. Local editor uploads and all old files stay untouched.
export const retiredPlates: Partial<Record<HomePlateField, readonly string[]>> = {
  fieldHaze: ["/assets/home/botanical-print-v2/field-haze.svg"],
  farFlowers: ["/assets/home/botanical-v1/meadow.png", "/assets/home/botanical-print-v2/flower-shadows.png"],
  middleFlowers: ["/assets/home/botanical-print-v2/blue-stems.png"],
  nearFlowers: ["/assets/home/botanical-v1/iris.png", "/assets/home/botanical-print-v2/cobalt-blooms.png"],
  edgeLeaves: ["/assets/home/botanical-print-v2/ink-leaves.svg"],
  terraceValley: ["/assets/home/bloom-terraces/terrace-banks.png", "/assets/home/bloom-terraces/terrace-sunlit.png"],
  terraceMeadow: [plainTerraceMeadow, "/assets/home/bloom-terraces/terrace-meadow-grounded.png"],
}
