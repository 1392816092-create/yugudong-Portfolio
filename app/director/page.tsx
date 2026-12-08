import { portfolioSectionMetadata } from "@/portfolio-sections"
import PortfolioShell from "../../components/portfolio-shell"

export const metadata = portfolioSectionMetadata("director")

export default function DirectorPage() {
  return <PortfolioShell page="director" />
}
