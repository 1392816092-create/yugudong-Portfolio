"use client"

// Direct-page glitch treatment adapted from Canvas UI's visual language.
// The real destination page stays visible; temporary inert clones create
// horizontal tears and RGB afterimages. See THIRD_PARTY_NOTICES.md.

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"

import { visualReadyEvent } from "../components/initial-sync-screen"
import type { PortfolioSectionKey } from "@/portfolio-sections"

export type PageGlitchKey =
  | "home"
  | "about"
  | "projects"
  | "experience"
  | "contact"
  | "project-detail"
  | PortfolioSectionKey

type PageGlitchTransitionProps = {
  pageKey: PageGlitchKey
  pageTitle: string
  accessibilityLabel: string
}

const stripPositions = [
  ["6%", "2px", "-20px"],
  ["15%", "8px", "27px"],
  ["28%", "3px", "-34px"],
  ["41%", "13px", "22px"],
  ["57%", "4px", "38px"],
  ["68%", "10px", "-25px"],
  ["81%", "5px", "30px"],
  ["92%", "2px", "-17px"],
] as const

const cloneVariants = ["tear-a", "tear-b", "rgb-cyan", "rgb-red"] as const

function preparePageClone(source: HTMLElement) {
  const clone = source.cloneNode(true) as HTMLElement
  const sourceTop = source.getBoundingClientRect().top

  clone.classList.add("page-glitch-cloned-page")
  clone.setAttribute("aria-hidden", "true")
  clone.setAttribute("inert", "")
  clone.style.top = `${Math.round(sourceTop)}px`

  clone.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"))
  clone.querySelectorAll(".skip-link, .ambient-field, iframe").forEach((element) => element.remove())
  clone
    .querySelectorAll("a, button, input, textarea, select, video, audio")
    .forEach((element) => element.setAttribute("tabindex", "-1"))

  clone.querySelectorAll("video, audio").forEach((element) => {
    element.removeAttribute("autoplay")
    element.removeAttribute("controls")
  })

  return clone
}

export function PageGlitchTransition({
  pageKey,
  pageTitle,
  accessibilityLabel,
}: PageGlitchTransitionProps) {
  const [visible, setVisible] = useState(false)
  const cloneHostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let timer = 0
    let started = false

    const begin = () => {
      if (started) return
      started = true
      setVisible(true)
      root.classList.add("route-glitch-active")

      timer = window.setTimeout(() => {
        setVisible(false)
        root.classList.remove("route-glitch-active")
      }, reducedMotion ? 220 : 720)
    }

    if (
      root.classList.contains("visual-sync-complete") ||
      !document.querySelector(".visual-sync-screen")
    ) {
      begin()
    } else {
      window.addEventListener(visualReadyEvent, begin, { once: true })
    }

    return () => {
      window.removeEventListener(visualReadyEvent, begin)
      window.clearTimeout(timer)
      root.classList.remove("route-glitch-active")
    }
  }, [pageKey])

  useLayoutEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const source = document.querySelector<HTMLElement>(
      ".page-glitch-live > .portfolio-site, .page-glitch-live > .project-page",
    )
    const host = cloneHostRef.current
    if (!source || !host) return

    host.replaceChildren()
    cloneVariants.forEach((variant) => {
      const layer = document.createElement("div")
      layer.className = `page-glitch-direct-clone page-glitch-direct-clone--${variant}`
      layer.append(preparePageClone(source))
      host.append(layer)
    })

    return () => host.replaceChildren()
  }, [pageKey, visible])

  if (!visible) return null

  return (
    <div
      className={`page-glitch page-glitch--direct page-glitch--${pageKey}`}
      role="status"
      aria-live="polite"
      aria-label={`${accessibilityLabel}：${pageTitle}`}
      data-page-title={pageTitle}
    >
      <div aria-hidden="true" className="page-glitch-direct-visual">
        <div className="page-glitch-direct-clones" ref={cloneHostRef} />
        <div className="page-glitch-direct-noise" />
        <div className="page-glitch-direct-scanlines" />
        <div className="page-glitch-direct-strips">
          {stripPositions.map(([top, height, shift], index) => (
            <span
              key={`${top}-${shift}`}
              style={
                {
                  "--glitch-strip-top": top,
                  "--glitch-strip-height": height,
                  "--glitch-strip-shift": shift,
                  "--glitch-strip-delay": `${index * 17}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  )
}
