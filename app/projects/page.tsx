import PortfolioShell from "../../components/portfolio-shell"
import { defaultSiteContent } from "@/site-content"

export const metadata = {
  title: `项目作品｜${defaultSiteContent.seo.title}`,
  description: "AIGC 漫剧、品牌短片与视觉项目的完整档案。",
}

export default function ProjectsPage() {
  return <PortfolioShell page="projects" />
}
