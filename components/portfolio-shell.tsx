"use client"

import { useRef, useState } from "react"
import { Desktop } from "@/components/desktop"
import { XpPhone } from "@/components/xp-phone/xp-phone"
import { ProjectFinder, ProjectTip } from "@/components/project-finder"

export type ProjectLauncher = { openProject: (name: string) => void }
export type FinderProps = { onFind: () => void; launcher: React.Ref<ProjectLauncher> }

export function PortfolioShell() {
  const desktop = useRef<ProjectLauncher>(null)
  const phone = useRef<ProjectLauncher>(null)
  const [finding, setFinding] = useState(true)
  const [muted, setMuted] = useState(false)

  function openProject(name: string) {
    setFinding(false)
    const target = window.matchMedia("(min-width: 48rem)").matches ? desktop : phone
    target.current?.openProject(name)
  }

  return (
    <>
      <div className="hidden md:block h-dvh">
        <Desktop launcher={desktop} onFind={() => setFinding(true)} />
      </div>
      <div className="md:hidden h-dvh">
        <XpPhone launcher={phone} onFind={() => setFinding(true)} />
      </div>
      <ProjectFinder open={finding} onClose={() => setFinding(false)} onSelect={openProject} />
      {!finding && !muted && <ProjectTip onSelect={openProject} onMute={() => setMuted(true)} />}
    </>
  )
}
