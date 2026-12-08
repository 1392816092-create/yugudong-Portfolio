import { portfolioSectionMetadata } from "@/portfolio-sections"
import PortfolioShell from "../../components/portfolio-shell"

export const metadata = portfolioSectionMetadata("visuals")

export default function VisualsPage() {
  return <PortfolioShell page="visuals" />
}
