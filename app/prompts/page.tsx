import { portfolioSectionMetadata } from "@/portfolio-sections"
import PortfolioShell from "../../components/portfolio-shell"

export const metadata = portfolioSectionMetadata("prompts")

export default function PromptsPage() {
  return <PortfolioShell page="prompts" />
}
