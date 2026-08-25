import { mkdir } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { chromium } from "file:///C:/Users/13928/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const output = path.join(root, "ui-qa")
const baseUrl = "http://127.0.0.1:3000"
const routes = [
  ["home", "/"],
  ["about", "/about"],
  ["projects", "/projects"],
  ["experience", "/experience"],
  ["contact", "/contact"],
  ["project", "/projects/dayin"],
  ["admin-login", "/admin"],
]
const glitchRoutes = new Set(["home", "about", "projects", "experience", "contact", "project"])
const viewports = [
  ["desktop", { width: 1440, height: 1000 }],
  ["mobile", { width: 390, height: 844 }],
]

await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  headless: true,
})
const results = []

for (const [viewportName, viewport] of viewports) {
  const context = await browser.newContext({ viewport })
  for (const [routeName, route] of routes) {
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded" })
    let glitchSeen = false
    let glitchTitle = null
    if (glitchRoutes.has(routeName)) {
      const transition = page.locator(".page-glitch")
      glitchSeen = await transition
        .waitFor({ state: "visible", timeout: 2000 })
        .then(() => true)
        .catch(() => false)
      if (glitchSeen) {
        await page.waitForTimeout(120)
        glitchTitle = await transition.getAttribute("data-page-title")
        await page.screenshot({
          path: path.join(output, `${viewportName}-${routeName}-glitch.png`),
        })
      }
    }
    await page.waitForLoadState("networkidle")
    if (glitchSeen) {
      await page.locator(".page-glitch").waitFor({ state: "hidden", timeout: 2000 })
    }
    if (routeName === "home" && viewportName === "desktop") {
      await page.locator(".home-reveal-image").evaluateAll((images) =>
        Promise.all(
          images.map((image) =>
            image instanceof HTMLImageElement && !image.complete ? image.decode() : Promise.resolve(),
          ),
        ),
      )
      await page.waitForTimeout(500)
      await page.locator(".home-reveal").screenshot({
        path: path.join(output, "desktop-home-before-reveal.png"),
      })
    }
    if (viewportName === "desktop") {
      await page.mouse.move(viewport.width * 0.78, viewport.height * 0.32)
      await page.waitForTimeout(250)
    }
    await page.evaluate(async () => {
      const step = Math.max(window.innerHeight * 0.72, 480)
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo({ top: y })
        await new Promise((resolve) => setTimeout(resolve, 70))
      }
      window.scrollTo({ top: 0 })
    })
    await page.waitForTimeout(850)
    await page.screenshot({
      path: path.join(output, `${viewportName}-${routeName}.png`),
      fullPage: routeName.startsWith("admin"),
    })
    if (routeName === "home") {
      await page.locator(".home-reveal").screenshot({
        path: path.join(output, `${viewportName}-home-reveal.png`),
      })
    }
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      innerWidth: window.innerWidth,
      title: document.title,
      homeName: (() => {
        const heading = document.querySelector(".home-reveal h1")
        if (!heading) return null
        const style = window.getComputedStyle(heading)
        const rect = heading.getBoundingClientRect()
        return {
          text: heading.textContent?.trim(),
          visible:
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            Number(style.opacity) > 0 &&
            rect.width > 0 &&
            rect.height > 0,
        }
      })(),
      homeMedia: (() => {
        const base = document.querySelector(".home-reveal-image--base")
        const reveal = document.querySelector(".home-reveal-layer .home-reveal-image")
        const layer = document.querySelector(".home-reveal-layer")
        if (!(base instanceof HTMLImageElement) || !(reveal instanceof HTMLImageElement) || !layer) return null
        const style = window.getComputedStyle(layer)
        const rect = layer.getBoundingClientRect()
        return {
          baseNaturalSize: `${base.naturalWidth}x${base.naturalHeight}`,
          revealNaturalSize: `${reveal.naturalWidth}x${reveal.naturalHeight}`,
          maskImage: style.webkitMaskImage || style.maskImage,
          clipPath: style.clipPath,
          revealSize: `${Math.round(rect.width)}x${Math.round(rect.height)}`,
        }
      })(),
      offenders: Array.from(document.querySelectorAll<HTMLElement>("body *"))
        .map((element) => {
          const rect = element.getBoundingClientRect()
          return {
            tag: element.tagName,
            className: element.className,
            left: Math.round(rect.left),
            right: Math.round(rect.right),
          }
        })
        .filter((item) => item.left < -1 || item.right > document.documentElement.clientWidth + 1)
        .slice(0, 8),
    }))
    results.push({
      viewport: viewportName,
      route,
      horizontalOverflow: dimensions.scrollWidth > dimensions.innerWidth + 1,
      title: dimensions.title,
      homeName: dimensions.homeName,
      homeMedia: dimensions.homeMedia,
      glitchSeen,
      glitchTitle: glitchTitle?.trim() || null,
      glitchGone: (await page.locator(".page-glitch").count()) === 0,
      offenders: dimensions.offenders,
      errors,
    })
    if (routeName === "admin-login" && process.env.QA_ADMIN_PASSWORD) {
      await page.getByLabel("管理密码").fill(process.env.QA_ADMIN_PASSWORD)
      await page.getByRole("button", { name: "登录", exact: true }).click()
      await page.getByRole("heading", { name: "内容管理" }).waitFor()
      await page.screenshot({
        path: path.join(output, `${viewportName}-admin-dashboard.png`),
        fullPage: true,
      })
    }
    await page.close()
  }
  await context.close()
}

await browser.close()
console.log(JSON.stringify(results, null, 2))
