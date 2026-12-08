import { notFound } from "next/navigation"

import PortfolioShell from "../../../components/portfolio-shell"
import { projects } from "@/data"
import { defaultSiteContent } from "@/site-content"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === decodeURIComponent(slug))
  if (!project) return { title: `页面不存在｜${defaultSiteContent.seo.title}` }
  return {
    title: `${project.title}｜${defaultSiteContent.seo.title}`,
    description: project.synopsis.slice(0, 120),
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const decoded = decodeURIComponent(slug)
  if (!projects.some((item) => item.slug === decoded)) notFound()
  return <PortfolioShell page="project" slug={decoded} />
}
