import PortfolioShell from "../components/portfolio-shell"
import { defaultSiteContent } from "@/site-content"

export const metadata = {
  title: `页面不存在｜${defaultSiteContent.seo.title}`,
}

export default function NotFound() {
  return <PortfolioShell page="notfound" />
}
