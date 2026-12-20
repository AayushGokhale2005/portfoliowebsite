import { PortfolioShell } from "@/components/portfolio-shell"
import { structuredData } from "@/lib/site"

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <PortfolioShell />
    </>
  )
}
