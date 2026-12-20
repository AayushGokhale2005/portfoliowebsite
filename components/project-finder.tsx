"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronRight, Info, Search, X } from "lucide-react"
import { domains, projects, recommend, roles, skills, type Preferences } from "@/lib/project-matching"
import { FolderIcon } from "./xp-icons"

type SelectProject = { onSelect: (name: string) => void }

const questions = [
  { key: "role", label: "What role are you hiring for?", options: roles },
  { key: "skill", label: "Which skill matters most?", options: skills },
  { key: "domain", label: "What kind of work interests you?", options: domains },
] as const

type FinderWindowProps = SelectProject & {
  state: "initial" | "front" | "back" | "closed"
  onClose: () => void
  onActivate: () => void
}

export function ProjectFinder({ state, onClose, onActivate, onSelect }: FinderWindowProps) {
  const panel = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  const [answers, setAnswers] = useState<Preferences>({ role: "", skill: "", domain: "" })
  const [results, setResults] = useState(false)

  function fitPosition(element: HTMLElement, x: number, y: number) {
    const bottom = window.matchMedia("(min-width: 48rem)").matches ? 48 : 72
    return {
      x: Math.max(4, Math.min(x, window.innerWidth - element.offsetWidth - 4)),
      y: Math.max(4, Math.min(y, window.innerHeight - element.offsetHeight - bottom)),
    }
  }

  useEffect(() => {
    const element = panel.current
    if (!element) return
    const fit = () => setPosition(current => current && fitPosition(element, current.x, current.y))
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    window.addEventListener("resize", fit)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", fit)
    }
  }, [state])

  if (state === "closed") return null

  return (
    <section ref={panel} role="dialog" aria-labelledby="finder-title"
      onPointerDown={onActivate} onFocus={onActivate}
      onKeyDown={event => { if (event.key === "Escape") onClose() }}
      style={{ zIndex: state === "back" ? 10 : 9996, left: position?.x, top: position?.y }}
      className={`xp-window fixed top-3 right-3 flex max-h-[calc(100dvh-90px)] w-[350px] max-w-[94vw] flex-col overflow-hidden font-tahoma text-[13px] text-black md:top-[min(96px,12dvh)] md:right-4 md:max-h-[calc(88dvh-52px)] ${state === "initial" ? "max-md:hidden" : ""}`}>
      <div
        className={`xp-titlebar flex shrink-0 cursor-move touch-none items-center gap-2 px-2 py-1 text-white select-none ${state === "back" ? "xp-titlebar-inactive" : ""}`}
        onPointerDown={event => {
          if (event.button !== 0 || !event.isPrimary || (event.target as Element).closest("button")) return
          const rect = panel.current!.getBoundingClientRect()
          drag.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          if (drag.current && event.currentTarget.hasPointerCapture(event.pointerId)) {
            setPosition(fitPosition(panel.current!, event.clientX - drag.current.x, event.clientY - drag.current.y))
          }
        }}
        onLostPointerCapture={() => { drag.current = null }}
      >
        <Search size={16} />
        <h2 id="finder-title" className="flex-1 font-bold">Project Finder</h2>
        <button className="xp-titlebtn grid size-6 place-items-center bg-[#d24f3f]" aria-label="Close Project Finder" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <div className="xp-scrollbar overflow-y-auto">
        <div className="flex items-center gap-3 border-b border-[#aca899] bg-white px-4 py-3">
          <FolderIcon size={38} />
          <div>
            <h3 className="font-bold text-[#003399]">{results ? "Your project matches" : "Hiring for your team?"}</h3>
            <p>{results ? "Open a project to explore it." : "Answer one or more questions to find relevant projects."}</p>
          </div>
        </div>
        {results ? (
          <div className="space-y-2 p-3">
            {recommend(answers).map(({ repo, title, reasons }) => (
              <button key={repo.name} onClick={() => onSelect(repo.name)}
                className="flex w-full items-center gap-2 border border-[#7f9db9] bg-white p-2 text-left hover:bg-[#edf5ff]">
                <div className="flex-1">
                  <strong className="text-[#003399]">{title}</strong>
                  <p className="line-clamp-2 text-xs">{repo.description}</p>
                  <p className="mt-1 text-xs text-[#28612a]">{reasons.join(" · ")}</p>
                </div>
                <ChevronRight size={16} />
              </button>
            ))}
            <div className="flex justify-end gap-2 pt-1">
              <button className="xp-btn px-3 py-1" onClick={() => setResults(false)}>Edit answers</button>
              <button className="xp-btn px-3 py-1" onClick={onClose}>Close</button>
            </div>
          </div>
        ) : (
          <form className="space-y-3 p-4" onSubmit={e => { e.preventDefault(); setResults(true) }}>
            {questions.map(({ key, label, options }) => (
              <label key={key} className="block">
                {label}
                <select className="mt-1 block w-full border border-[#7f9db9] bg-white px-1 py-1 text-base md:text-[13px]"
                  value={answers[key]} onChange={e => setAnswers({ ...answers, [key]: e.target.value })}>
                  <option value="">No preference</option>
                  {options.map(option => <option key={option}>{option}</option>)}
                </select>
              </label>
            ))}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={onClose} className="xp-btn px-3 py-1">Skip</button>
              <button className="xp-btn px-3 py-1 font-bold text-[#003399] disabled:text-gray-500"
                disabled={!Object.values(answers).some(Boolean)}>Find projects →</button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

export function ProjectTip({ onSelect, onMute }: SelectProject & { onMute: () => void }) {
  const [tip, setTip] = useState<typeof projects[number] | null>(null)
  const [paused, setPaused] = useState(false)
  const remaining = useRef<typeof projects>([])
  const first = useRef(true)

  useEffect(() => {
    if (paused) return
    if (tip) {
      const timer = setTimeout(() => setTip(null), 12000)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(() => {
      first.current = false
      if (!remaining.current.length) remaining.current = [...projects]
      const index = Math.floor(Math.random() * remaining.current.length)
      setTip(remaining.current.splice(index, 1)[0])
    }, first.current ? 10000 : 35000 + Math.random() * 25000)
    return () => clearTimeout(timer)
  }, [tip, paused])

  if (!tip) return null
  function dismiss() {
    setPaused(false)
    setTip(null)
  }

  return (
    <aside aria-label="Project spotlight" aria-live="polite"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      className="project-tip fixed right-3 bottom-20 z-[9997] w-[310px] max-w-[94vw] rounded-lg border border-[#373737] bg-[#ffffe1] p-3 font-tahoma text-[13px] text-black shadow-lg after:absolute after:-bottom-[9px] after:right-8 after:size-4 after:rotate-45 after:border-r after:border-b after:bg-[#ffffe1] md:bottom-14">
      <div className="flex items-center gap-2">
        <Info size={18} fill="#2265cf" color="white" />
        <strong className="flex-1">Project spotlight</strong>
        <button className="xp-btn p-1" onClick={dismiss} aria-label="Dismiss spotlight"><X size={13} /></button>
      </div>
      <button className="my-1 block w-full text-left hover:underline" onClick={() => { dismiss(); onSelect(tip.repo.name) }}>
        <strong className="text-[#003399]">{tip.title} →</strong>
        <span className="line-clamp-2">{tip.repo.description}</span>
      </button>
      <button className="text-xs text-[#555] underline" onClick={onMute}>Mute for this visit</button>
    </aside>
  )
}
