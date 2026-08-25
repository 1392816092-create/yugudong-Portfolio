"use client"

import PortfolioApp, { type PortfolioPage } from "@/App"
import { InitialSyncScreen } from "./initial-sync-screen"

export default function PortfolioShell({ page, slug }: { page: PortfolioPage; slug?: string }) {
  return (
    <>
      <InitialSyncScreen page={page} />
      <PortfolioApp page={page} slug={slug} />
    </>
  )
}
