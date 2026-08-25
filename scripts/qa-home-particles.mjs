import { chromium } from "file:///C:/Users/13928/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs"
import path from "node:path"

const root = process.cwd()
const executablePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const browser = await chromium.launch({ executablePath, headless: true })

async function inspect(options = {}) {
  const context = await browser.newContext({
    viewport: options.viewport || { width: 1440, height: 900 },
    reducedMotion: options.reducedMotion || "no-preference",
  })
  const page = await context.newPage()
  const errors = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle" })
  await page.waitForTimeout(1600)

  const sample = () =>
    page.evaluate(() => {
      const canvas = document.querySelector(".home-particle-field")
      if (!(canvas instanceof HTMLCanvasElement)) return null
      const context = canvas.getContext("2d")
      if (!context) return null
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data
      let hash = 2166136261
      let visible = 0
      let colored = 0
      for (let index = 0; index < data.length; index += 16) {
        hash ^= data[index] + data[index + 1] * 3 + data[index + 2] * 7 + data[index + 3] * 11
        hash = Math.imul(hash, 16777619)
        if (data[index + 3] > 0) visible += 1
        if (
          data[index + 3] > 0 &&
          Math.max(data[index], data[index + 1], data[index + 2]) -
            Math.min(data[index], data[index + 1], data[index + 2]) >
            10
        ) {
          colored += 1
        }
      }
      const rect = canvas.getBoundingClientRect()
      return {
        hash: hash >>> 0,
        visible,
        colored,
        rect: `${rect.width}x${rect.height}`,
      }
    })

  const before = await sample()
  await page.waitForTimeout(350)
  const drifting = await sample()
  if (options.pointer !== false) {
    await page.mouse.move(260, 330)
    await page.mouse.move(620, 470, { steps: 12 })
    await page.mouse.move(1010, 560, { steps: 12 })
    await page.waitForTimeout(150)
  }
  const activated = await sample()

  const structure = await page.evaluate(() => {
    const canvas = document.querySelector(".home-particle-field")
    const title = document.querySelector(".home-reveal-title")
    const base = document.querySelector(".home-reveal-image--base")
    const reveal = document.querySelector(".home-reveal-layer .home-reveal-image")
    return {
      count: document.querySelectorAll(".home-particle-field").length,
      canvasZ: canvas ? getComputedStyle(canvas).zIndex : null,
      titleZ: title ? getComputedStyle(title).zIndex : null,
      baseSize:
        base instanceof HTMLImageElement ? `${base.naturalWidth}x${base.naturalHeight}` : null,
      revealSize:
        reveal instanceof HTMLImageElement
          ? `${reveal.naturalWidth}x${reveal.naturalHeight}`
          : null,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    }
  })

  if (options.screenshot) {
    await page.screenshot({
      path: path.join(root, "ui-qa", options.screenshot),
      fullPage: true,
    })
  }
  await context.close()
  return { before, drifting, activated, structure, errors }
}

const results = {
  desktop: await inspect({ screenshot: "desktop-home-particles.png" }),
  mobile: await inspect({ viewport: { width: 390, height: 844 }, pointer: false }),
  reducedMotion: await inspect({ reducedMotion: "reduce", pointer: false }),
}

console.log(JSON.stringify(results, null, 2))
await browser.close()
