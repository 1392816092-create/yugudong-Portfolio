"use client"

import dynamic from "next/dynamic"
import type { PortfolioPage } from "@/App"

const PortfolioApp = dynamic(() => import("@/App"), {
  ssr: false,
  loading: () => <div className="route-loading">正在加载作品集……</div>,
})

export default function PortfolioShell({ page, slug }: { page: PortfolioPage; slug?: string }) {
  return <PortfolioApp page={page} slug={slug} />
}
