import PortfolioShell from "../../components/portfolio-shell"
import { defaultSiteContent } from "@/site-content"

export const metadata = {
  title: `关于我｜${defaultSiteContent.seo.title}`,
  description: "余国栋的创作经历、工作方法与联系方式。",
}

export default function AboutPage() {
  return <PortfolioShell page="about" />
}
