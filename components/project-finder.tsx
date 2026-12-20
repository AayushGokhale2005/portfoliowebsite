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

export function ProjectFinder({ open, onClose, onSelect }: SelectProject & { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [answers, setAnswers] = useState<Preferences>({ role: "", skill: "", domain: "" })
  const [results, setResults] = useState(false)
  useEffect(() => {
    const element = dialog.current!
    if (open) element.showModal()
    else element.close()
  }, [open])

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="finder-title"
      className="xp-window xp-scrollbar fixed inset-0 m-auto max-h-[90dvh] w-[370px] max-w-[94vw] overflow-y-auto font-tahoma text-[13px] text-black backdrop:bg-[#122040]/20">
      <div className="xp-titlebar flex items-center gap-2 px-2 py-1 text-white">
        <Search size={16} />
        <h2 id="finder-title" className="flex-1 font-bold">Project Finder</h2>
        <button className="xp-titlebtn grid size-6 place-items-center bg-[#d24f3f]" aria-label="Close Project Finder" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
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
    </dialog>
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
      className="fixed right-3 bottom-20 z-[9997] w-[310px] max-w-[94vw] rounded-lg border border-[#373737] bg-[#ffffe1] p-3 font-tahoma text-[13px] text-black shadow-lg after:absolute after:-bottom-[9px] after:right-8 after:size-4 after:rotate-45 after:border-r after:border-b after:bg-[#ffffe1] md:bottom-14">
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
