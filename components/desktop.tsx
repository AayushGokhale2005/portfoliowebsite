"use client"

import { Gamepad2 } from "lucide-react"

import type { FinderProps } from "@/components/portfolio-shell"
import { useImperativeHandle, useState } from "react"
import { projects } from "@/lib/project-matching"
import { repos } from "@/lib/portfolio-data"
import { Games } from "./games"
import { XpWindowShell } from "./xp-window-shell"
import { DesktopIcon } from "@/components/desktop-icon"
import {
  FolderIcon,
  NotepadIcon,
  BriefcaseIcon,
  RecycleBinIcon,
} from "@/components/xp-icons"
import { IeWindow } from "@/components/ie-window"
import { AboutWindow } from "@/components/about-window"
import { ExperienceWindow } from "@/components/experience-window"
import { Taskbar } from "@/components/taskbar"
import { StartMenu } from "@/components/start-menu"

type WindowType = "about" | "experience" | "games" | "repo"

type OpenWindow = {
  id: string
  type: WindowType
  repoName?: string
  z: number
  offset: number
}

const ABOUT_WINDOW_ID = "about-default"

const DESKTOP_ITEMS = [
  { id: "about", label: "About Me", type: "about" as const, icon: NotepadIcon },
  { id: "games", label: "Games", type: "games" as const, icon: Gamepad2 },
  { id: "experience", label: "Work Experience", type: "experience" as const, icon: BriefcaseIcon },
]

export function Desktop({ launcher, onFind, onWindowActivate }: FinderProps & { onWindowActivate: () => void }) {
  useImperativeHandle(launcher, () => ({
    openProject(name) {
      setStartOpen(false)
      openWindow("repo", name)
    },
  }))

  const [selected, setSelected] = useState<string | null>("about")
  const [windows, setWindows] = useState<OpenWindow[]>([
    { id: ABOUT_WINDOW_ID, type: "about", z: 11, offset: 0 },
  ])
  const [topZ, setTopZ] = useState(11)
  const [activeId, setActiveId] = useState<string | null>(ABOUT_WINDOW_ID)
  const [startOpen, setStartOpen] = useState(false)
  const [openCount, setOpenCount] = useState(1)

  function openWindow(type: WindowType, repoName?: string) {
    onWindowActivate()
    const windowKey = type === "repo" ? repoName! : type
    const existing = windows.find((w) =>
      w.type === "repo" ? w.repoName === repoName : w.type === type,
    )
    if (existing) {
      focusWindow(existing.id)
      return
    }
    const id = `${windowKey}-${Date.now()}`
    const z = topZ + 1
    setTopZ(z)
    setWindows((w) => [
      ...w,
      { id, type, repoName, z, offset: (openCount % 6) * 26 },
    ])
    setOpenCount((c) => c + 1)
    setActiveId(id)
  }

  function focusWindow(id: string) {
    onWindowActivate()
    const z = topZ + 1
    setTopZ(z)
    setWindows((w) => w.map((win) => (win.id === id ? { ...win, z } : win)))
    setActiveId(id)
  }

  function closeWindow(id: string) {
    setWindows((w) => w.filter((win) => win.id !== id))
    if (activeId === id) setActiveId(null)
  }

  function getTaskTitle(win: OpenWindow) {
    if (win.type === "about") return "About Me"
    if (win.type === "experience") return "Work Experience"
    if (win.type === "games") return "Games"
    return win.repoName ?? "Project"
  }

  return (
    <main
      className="xp-desktop relative h-dvh w-full overflow-hidden select-none"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setSelected(null)
          setStartOpen(false)
        }
      }}
    >
      {/* Fill each column above the taskbar before starting the next. */}
      <div className="xp-folder-grid absolute grid grid-flow-col items-start justify-start overflow-auto">
        {DESKTOP_ITEMS.map((item) => (
          <DesktopIcon
            key={item.id}
            label={item.label}
            selected={selected === item.id}
            onSelect={() => setSelected(item.id)}
            onOpen={() => openWindow(item.type)}
            icon={item.type === "games" ? <Gamepad2 size={42} color="#162f70" fill="#f0f4ff" /> : <item.icon size={42} />}
          />
        ))}
        {projects.map(({ repo, title }) => (
          <DesktopIcon
            key={repo.name}
            label={title}
            selected={selected === repo.name}
            onSelect={() => setSelected(repo.name)}
            onOpen={() => openWindow("repo", repo.name)}
            icon={<FolderIcon size={42} />}
          />
        ))}
      </div>

      {/* Recycle Bin - bottom-right like XP */}
      <div className="absolute bottom-12 right-3">
        <DesktopIcon
          label="Recycle Bin"
          selected={selected === "recycle-bin"}
          onSelect={() => setSelected("recycle-bin")}
          onOpen={() => setSelected("recycle-bin")}
          icon={<RecycleBinIcon size={42} />}
        />
      </div>

      {/* Open windows */}
      {windows.map((win) => {
        if (win.type === "about") {
          return (
            <AboutWindow
              key={win.id}
              zIndex={win.z}
              initialOffset={win.offset}
              active={activeId === win.id}
              onFocus={() => focusWindow(win.id)}
              onClose={() => closeWindow(win.id)}
            />
          )
        }
        if (win.type === "experience") {
          return (
            <ExperienceWindow
              key={win.id}
              zIndex={win.z}
              initialOffset={win.offset}
              active={activeId === win.id}
              onFocus={() => focusWindow(win.id)}
              onClose={() => closeWindow(win.id)}
            />
          )
        }
        if (win.type === "games") {
          return (
            <XpWindowShell
              key={win.id}
              title="Games"
              icon={<Gamepad2 size={16} />}
              zIndex={win.z}
              initialOffset={0}
              active={activeId === win.id}
              onFocus={() => focusWindow(win.id)}
              onClose={() => closeWindow(win.id)}
              defaultWidth="min(510px, 92vw)"
              defaultHeight="min(680px, calc(100dvh - 100px))"
              statusLeft="Games"
              statusRight="One extra life per round"
            >
              <Games active={activeId === win.id} />
            </XpWindowShell>
          )
        }
        const repo = repos.find((r) => r.name === win.repoName)!
        return (
          <IeWindow
            key={win.id}
            repo={repo}
            zIndex={win.z}
            initialOffset={win.offset}
            active={activeId === win.id}
            onFocus={() => focusWindow(win.id)}
            onClose={() => closeWindow(win.id)}
          />
        )
      })}

      <StartMenu
        open={startOpen}
        onClose={() => setStartOpen(false)}
        onOpenAbout={() => openWindow("about")}
        onOpenExperience={() => openWindow("experience")}
      />

      <Taskbar
        onFind={onFind}
        tasks={windows.map((w) => ({ id: w.id, title: getTaskTitle(w), type: w.type }))}
        activeId={activeId}
        onTaskClick={focusWindow}
        startOpen={startOpen}
        onStartClick={() => setStartOpen((s) => !s)}
      />
    </main>
  )
}
