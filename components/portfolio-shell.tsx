"use client"

import { useEffect, useRef, useState } from "react"
import { Desktop } from "@/components/desktop"
import { XpPhone } from "@/components/xp-phone/xp-phone"
import { ProjectFinder, ProjectTip } from "@/components/project-finder"

export type ProjectLauncher = { openProject: (name: string) => void }
export type FinderProps = { onFind: () => void; launcher: React.Ref<ProjectLauncher> }

export function PortfolioShell() {
  const desktop = useRef<ProjectLauncher>(null)
  const phone = useRef<ProjectLauncher>(null)
  const [finder, setFinder] = useState<"initial" | "front" | "back" | "closed">("initial")
  const [muted, setMuted] = useState(false)

  function openProject(name: string) {
    setFinder("closed")
    const target = window.matchMedia("(min-width: 48rem)").matches ? desktop : phone
    target.current?.openProject(name)
  }

  useEffect(() => {
    const mobile = window.matchMedia("(width < 48rem)")
    function collapseOnPhone() {
      if (mobile.matches) setFinder("closed")
    }
    collapseOnPhone()
    mobile.addEventListener("change", collapseOnPhone)
    return () => mobile.removeEventListener("change", collapseOnPhone)
  }, [])

  return (
    <>
      <div className="hidden md:block h-dvh">
        <Desktop
          launcher={desktop}
          onFind={() => setFinder("front")}
          onWindowActivate={() => setFinder(current => current === "closed" ? current : "back")}
        />
      </div>
      <div className="md:hidden h-dvh">
        <XpPhone launcher={phone} onFind={() => setFinder("front")} />
      </div>
      <ProjectFinder
        state={finder}
        onActivate={() => setFinder("front")}
        onClose={() => setFinder("closed")}
        onSelect={openProject}
      />
      {(finder === "closed" || finder === "back") && !muted && <ProjectTip onSelect={openProject} onMute={() => setMuted(true)} />}
    </>
  )
}
