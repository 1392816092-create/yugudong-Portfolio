import PortfolioShell from "../../../components/portfolio-shell"

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <PortfolioShell page="project" slug={decodeURIComponent(slug)} />
}
