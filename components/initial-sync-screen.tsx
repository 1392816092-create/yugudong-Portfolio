"use client"

import { useEffect, useState } from "react"

import type { PortfolioPage } from "@/App"
import { defaultSiteContent, type SiteContent } from "@/site-content"

export const visualReadyEvent = "portfolio:visual-ready"
const visualSyncStorageKey = "portfolio-visual-sync-seen"

type SyncPhase = "loading" | "leaving"

function timeout(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds))
}

export function InitialSyncScreen({ page }: { page: PortfolioPage }) {
  const enabled = page !== "admin"
  const [visible, setVisible] = useState(enabled)
  const [phase, setPhase] = useState<SyncPhase>("loading")
  const [site, setSite] = useState<SiteContent>(defaultSiteContent)

  useEffect(() => {
    if (!enabled || !window.location.protocol.startsWith("http")) return
    try {
      if (sessionStorage.getItem(visualSyncStorageKey) === "1") return
    } catch {
      // Continue with the intro when session storage is unavailable.
    }
    const controller = new AbortController()
    void fetch("/api/site", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (result?.site?.transitions) setSite(result.site as SiteContent)
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        console.error("Unable to load visual sync copy:", error)
      })
    return () => controller.abort()
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    const root = document.documentElement
    // The intro belongs to the first entry only; later loads go straight in.
    try {
      if (sessionStorage.getItem(visualSyncStorageKey) === "1") {
        setVisible(false)
        root.classList.remove("visual-sync-active")
        root.classList.add("visual-sync-seen", "visual-sync-complete")
        window.dispatchEvent(new Event(visualReadyEvent))
        return
      }
    } catch {
      // Continue with the intro when session storage is unavailable.
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const startedAt = performance.now()
    let cancelled = false
    let finishing = false
    let leaveTimer = 0
    let hideTimer = 0
    let emergencyTimer = 0
    let visualPollTimer = 0

    setVisible(true)
    setPhase("loading")
    root.classList.remove("visual-sync-complete")
    root.classList.add("visual-sync-active")

    const waitForPageVisuals = () =>
      new Promise<void>((resolve) => {
        if (page !== "home") {
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
          return
        }

        const check = () => {
          const homeReady = document.querySelector('[data-home-visual-ready="true"]')
          const reachedLimit = performance.now() - startedAt >= 4800
          if (homeReady || reachedLimit) {
            resolve()
            return
          }
          visualPollTimer = window.setTimeout(check, 80)
        }
        check()
      })

    const finish = async () => {
      if (finishing || cancelled) return
      finishing = true

      const fontsReady = document.fonts?.ready
        ? Promise.race([document.fonts.ready.then(() => undefined), timeout(1200)])
        : Promise.resolve()
      await Promise.all([fontsReady, waitForPageVisuals()])
      if (cancelled) return

      // The portrait sequence is 2.4s of motion; always let it finish.
      const minimumDuration = reducedMotion ? 420 : 2400
      const remaining = Math.max(0, minimumDuration - (performance.now() - startedAt))
      leaveTimer = window.setTimeout(() => {
        setPhase("leaving")
        root.classList.remove("visual-sync-active")
        hideTimer = window.setTimeout(() => {
          if (cancelled) return
          setVisible(false)
          try {
            sessionStorage.setItem(visualSyncStorageKey, "1")
          } catch {
            // The intro still completes when storage is unavailable.
          }
          root.classList.add("visual-sync-seen", "visual-sync-complete")
          window.dispatchEvent(new Event(visualReadyEvent))
        }, reducedMotion ? 20 : 420)
      }, remaining)
    }

    const handleWindowLoad = () => void finish()
    if (document.readyState === "complete") void finish()
    else window.addEventListener("load", handleWindowLoad, { once: true })
    emergencyTimer = window.setTimeout(() => void finish(), 5000)

    return () => {
      cancelled = true
      window.removeEventListener("load", handleWindowLoad)
      window.clearTimeout(leaveTimer)
      window.clearTimeout(hideTimer)
      window.clearTimeout(emergencyTimer)
      window.clearTimeout(visualPollTimer)
      root.classList.remove("visual-sync-active")
    }
  }, [enabled, page])

  if (!enabled || !visible) return null

  return (
    <div
      className={`visual-sync-screen sync-portrait${phase === "leaving" ? " is-leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-busy={phase === "loading"}
    >
      <span className="sync-portrait__rail sync-portrait__rail--left" aria-hidden="true">{site.identity.role}</span>
      <span className="sync-portrait__rail sync-portrait__rail--right" aria-hidden="true">{site.identity.portfolioLabel} — {site.identity.year}</span>

      <div className="sync-portrait__stage">
        <p className="sync-portrait__ghost" aria-hidden="true">AIGC DIRECTOR</p>
        <span className="sync-portrait__horizon" aria-hidden="true" />
        <div className="sync-portrait__figure-wrap">
          <img className="sync-portrait__figure" src="/home-reference/media/creator-portrait-cutout.webp" alt="" />
          <img className="sync-portrait__outline" src="/home-reference/media/creator-portrait-outline.webp" alt="" aria-hidden="true" />
          <span className="sync-portrait__shadow" aria-hidden="true" />
          <span className="sync-portrait__dim sync-portrait__dim--left" aria-hidden="true"><b>1750</b></span>
          <span className="sync-portrait__dim sync-portrait__dim--top" aria-hidden="true"><b>620</b></span>
          <span className="sync-portrait__mark sync-portrait__mark--a" aria-hidden="true">+</span>
          <span className="sync-portrait__mark sync-portrait__mark--b" aria-hidden="true">+</span>
          <span className="sync-portrait__tag" aria-hidden="true">01 / SUBJECT</span>
        </div>
        <div className="sync-portrait__meta">
          <h1 className="sync-portrait__title">余国栋个人作品集网站</h1>
          <span className="sync-portrait__label">{site.identity.englishName}</span>
          <span className="sync-portrait__rule" aria-hidden="true" />
          <p className="sync-portrait__copy">
            <span>{site.transitions.loadingLabel}：</span>
            <strong>{site.transitions.loadingMessage}</strong>
          </p>
          <span className="sync-portrait__progress" aria-hidden="true"><i /></span>
        </div>
      </div>
    </div>
  )
}
