import { chromium } from "file:///C:/Users/13928/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs"

const executablePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
const routes = [
  ["/", ".home-reveal-title h1"],
  ["/about", ".about-grid > h2"],
  ["/projects", ".works .section-heading h2"],
  ["/experience", ".experience-page .section-heading h2"],
  ["/contact", ".contact > h2"],
  ["/projects/dayin", ".project-intro-copy h1"],
]

const browser = await chromium.launch({ executablePath, headless: true })

async function inspect(viewport, reducedMotion = "no-preference") {
  const context = await browser.newContext({ viewport, reducedMotion })
  const results = []

  for (const [route, selector] of routes) {
    const page = await context.newPage()
    const errors = []
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(`http://127.0.0.1:3000${route}`, { waitUntil: "networkidle" })
    await page.waitForTimeout(1900)

    const title = page.locator(selector)
    const snapshot = await title.evaluate((element) => {
      const animatedLetters = Array.from(
        element.querySelectorAll(":scope > span > span"),
      )
      return {
        text: element.textContent?.replace(/\s+/g, ""),
        animatedLetters: animatedLetters.length,
        allClear: animatedLetters.every((letter) => {
          const style = getComputedStyle(letter)
          return style.filter === "blur(0px)" && Number(style.opacity) === 1
        }),
        width: element.getBoundingClientRect().width,
        parentWidth: element.parentElement?.getBoundingClientRect().width,
      }
    })
    results.push({
      route,
      ...snapshot,
      overflow: await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      ),
      errors,
    })
    await page.close()
  }

  const admin = await context.newPage()
  await admin.goto("http://127.0.0.1:3000/admin", { waitUntil: "networkidle" })
  const adminBlurTitles = await admin.locator("h1 > span[aria-label]").count()
  await admin.close()
  await context.close()
  return { results, adminBlurTitles }
}

const desktop = await inspect({ width: 1440, height: 900 })
const mobile = await inspect({ width: 390, height: 844 })
const reduced = await inspect({ width: 1440, height: 900 }, "reduce")

console.log(JSON.stringify({ desktop, mobile, reduced }, null, 2))
await browser.close()
