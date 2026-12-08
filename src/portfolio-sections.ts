import type { Metadata } from "next"

import { defaultSiteContent } from "@/site-content"

export const portfolioSections = {
  director: {
    path: "/director",
    title: "导演影像",
    description: "个人影像作品与导演创作笔记。",
    emptyMessage: "暂无个人视频。",
  },
  visuals: {
    path: "/visuals",
    title: "视觉作品",
    description: "按系列展示人物、场景与风格探索。",
    emptyMessage: "暂无图片系列。",
  },
  prompts: {
    path: "/prompts",
    title: "提示词库",
    description: "记录提示词的使用场景、生成效果与调整思路。",
    emptyMessage: "暂无提示词案例。",
  },
} as const

export type PortfolioSectionKey = keyof typeof portfolioSections

export function isPortfolioSection(key: string): key is PortfolioSectionKey {
  return Object.hasOwn(portfolioSections, key)
}

export function portfolioSectionMetadata(key: PortfolioSectionKey): Metadata {
  const { title, description } = portfolioSections[key]
  return { title: `${title}｜${defaultSiteContent.seo.title}`, description }
}
