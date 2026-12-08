"use client"

import Script from "next/script"

import PortfolioApp, { type PortfolioPage } from "@/App"
import { InitialSyncScreen } from "./initial-sync-screen"

export default function PortfolioShell({ page, slug }: { page: PortfolioPage; slug?: string }) {
  const hasAsciiField = page !== "home" && page !== "admin" && page !== "prompts"

  return (
    <div
      className="portfolio-edition"
      data-page={page}
      data-ascii-surface={hasAsciiField ? "viewport" : undefined}
    >
      {hasAsciiField && (
        <canvas className="ascii-field ascii-viewport-field" aria-hidden="true" />
      )}
      <InitialSyncScreen page={page} />
      <PortfolioApp page={page} slug={slug} />
      {hasAsciiField && (
        <Script src="/home-reference/js/portfolio-ascii.js" type="module" strategy="afterInteractive" />
      )}
    </div>
  )
}
