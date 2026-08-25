import type { Metadata } from "next"
import type { ReactNode } from "react"

import "@fontsource/inter/400.css"
import "@fontsource/inter/500.css"
import "@/index.css"

export const metadata: Metadata = {
  title: "余国栋｜AIGC执行导演作品集",
  description: "余国栋的 AIGC 叙事短剧、视觉生成、角色设定与场景设计作品集。",
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
