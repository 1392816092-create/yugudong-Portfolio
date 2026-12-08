import type { Metadata } from "next"
import type { ReactNode } from "react"

import "@fontsource/inter/400.css"
import "@fontsource/inter/500.css"
import "../public/portfolio-palette.css"
import "../public/portfolio-ascii.css"
import "@/index.css"
import "@/portfolio-edition.css"
import "../public/portfolio-navigation.css"

export const metadata: Metadata = {
  title: "余国栋｜AIGC执行导演作品集",
  description: "余国栋的 AIGC 叙事短剧、视觉生成、角色设定与场景设计作品集。",
}

const visualSyncBootstrap = `
try {
  if (sessionStorage.getItem("portfolio-visual-sync-seen") === "1") {
    document.documentElement.classList.add("visual-sync-seen", "visual-sync-complete");
  }
} catch (_) {}
`

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        <script dangerouslySetInnerHTML={{ __html: visualSyncBootstrap }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
