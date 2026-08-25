import { chromium } from "file:///C:/Users/13928/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs"
import path from "node:path"

const root = process.cwd()
const executablePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const browser = await chromium.launch({ executablePath, headless: true })

async function inspect(viewport, reducedMotion = "no-preference") {
  const context = await browser.newContext({ viewport, reducedMotion })
  const page = await context.newPage()
  const errors = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto("http://127.0.0.1:3000/", { waitUntil: "domcontentloaded" })
  await page.waitForSelector(".home-reveal-title h1 > span > span")

  const read = () =>
    page.locator(".home-reveal-title h1 > span > span").evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element)
        return {
          text: element.textContent,
          filter: style.filter,
          opacity: Number(style.opacity),
          transform: style.transform,
        }
      }),
    )

  const early = await read()
  await page.waitForTimeout(240)
  const staggered = await read()
  await page.waitForTimeout(1100)
  const final = await read()
  const structure = await page.evaluate(() => ({
    heading: document.querySelector(".home-reveal-title h1")?.textContent,
    label: document.querySelector(".home-reveal-title h1 > span")?.getAttribute("aria-label"),
    fontWeight: getComputedStyle(
      document.querySelector(".home-reveal-title h1"),
    ).fontWeight,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }))
  await context.close()
  return { early, staggered, final, structure, errors }
}

const desktop = await inspect({ width: 1440, height: 900 })
const mobile = await inspect({ width: 390, height: 844 })
const reduced = await inspect({ width: 1440, height: 900 }, "reduce")

const screenshotContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const screenshotPage = await screenshotContext.newPage()
await screenshotPage.goto("http://127.0.0.1:3000/", { waitUntil: "networkidle" })
await screenshotPage.waitForTimeout(1200)
await screenshotPage.screenshot({
  path: path.join(root, "ui-qa", "desktop-home-blur-text.png"),
  fullPage: true,
})
await screenshotContext.close()

console.log(JSON.stringify({ desktop, mobile, reduced }, null, 2))
await browser.close()
