import { chromium } from "file:///C:/Users/13928/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs"
import path from "node:path"

const root = process.cwd()
const executablePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const browser = await chromium.launch({ executablePath, headless: true })

async function inspect(route, options = {}) {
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
  await page.goto(`http://127.0.0.1:3000${route}`, { waitUntil: "networkidle" })
  await page.waitForTimeout(1200)
  if (options.wake) {
    await page.mouse.move(120, 470)
    await page.mouse.move(360, 430, { steps: 8 })
    await page.mouse.move(650, 500, { steps: 10 })
    await page.mouse.move(960, 420, { steps: 10 })
    await page.mouse.move(1260, 480, { steps: 10 })
    await page.waitForTimeout(120)
  }

  const snapshot = await page.evaluate(async () => {
    const canvas = document.querySelector(".data-starfield")
    if (!(canvas instanceof HTMLCanvasElement)) {
      return { count: 0, hashA: null, hashB: null, rect: null, zIndex: null }
    }
    const sample = () => {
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
          (Math.max(data[index], data[index + 1], data[index + 2]) -
            Math.min(data[index], data[index + 1], data[index + 2]) >
            10)
        ) {
          colored += 1
        }
      }
      return { hash: hash >>> 0, visible, colored }
    }
    const first = sample()
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    const second = sample()
    const rect = canvas.getBoundingClientRect()
    return {
      count: document.querySelectorAll(".data-starfield").length,
      hashA: first,
      hashB: second,
      rect: { width: rect.width, height: rect.height },
      zIndex: getComputedStyle(canvas.closest(".ambient-field")).zIndex,
    }
  })

  if (options.screenshot) {
    await page.screenshot({
      path: path.join(root, "ui-qa", options.screenshot),
      fullPage: true,
    })
  }
  await context.close()
  return { route, ...snapshot, errors }
}

const results = [
  await inspect("/about", { screenshot: "desktop-about-data-starfield.png" }),
  await inspect("/about", {
    wake: true,
    screenshot: "desktop-about-data-starfield-wake.png",
  }),
  await inspect("/projects"),
  await inspect("/projects/dayin"),
  await inspect("/"),
  await inspect("/admin"),
  await inspect("/about", { reducedMotion: "reduce" }),
  await inspect("/about", { viewport: { width: 390, height: 844 } }),
]

console.log(JSON.stringify(results, null, 2))
await browser.close()
