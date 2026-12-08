"use client"

// The live cover stack, minus the navigation: the only way in is the gate.
import { PointerDataFlow } from "@/PointerDataFlow"
import type { SiteContent } from "@/site-content"

import { HomeRevealHero } from "./HomeRevealHero"

export function LiveHome({ site }: { site: SiteContent }) {
  return (
    <div className="portfolio-site">
      <PointerDataFlow mode="ambient" />
      <main id="main-content">
        <HomeRevealHero site={site} />
      </main>
    </div>
  )
}
