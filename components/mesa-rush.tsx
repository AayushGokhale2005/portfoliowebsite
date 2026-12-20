"use client"

import { useEffect, useRef, useState } from "react"
import { advance, controls, courses, createRace, place, type Control, type Course } from "@/lib/mesa-race"
import { paint, type Art } from "./mesa-scene"

const keyMap: Record<string, Control> = {
  ArrowLeft: "left", ArrowRight: "right", ArrowDown: "brake", ArrowUp: "boost",
  KeyA: "left", KeyD: "right", KeyS: "brake", KeyW: "boost",
}
const labels = { left: "◀", right: "▶", brake: "Brake", boost: "Boost" }

export function MesaRush({ course, revived, finish, active = true }: {
  course: Course
  revived: boolean
  finish: (result: "won" | "lost") => void
  active?: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [race] = useState(() => createRace(course))
  const [keys] = useState(() => new Set<Control>())
  const [phase, setPhase] = useState<"loading" | "ready" | "running" | "paused" | "over" | "error">("loading")
  const art = useRef<Art | null>(null)

  useEffect(() => {
    let mounted = true
    const desert = new Image()
    const rider = new Image()
    const miami = new Image()
    if (course === "miami") miami.src = "/mesa/miami.png"
    desert.src = "/mesa/desert.png"
    rider.src = "/mesa/rider.png"
    Promise.all([desert.decode(), rider.decode(), course === "miami" && miami.decode()]).then(() => {
      if (!mounted) return
      art.current = { desert, rider, miami }
      paint(canvas.current!.getContext("2d")!, race, art.current)
      setPhase("ready")
    }).catch(() => { if (mounted) setPhase("error") })
    return () => { mounted = false }
  }, [race, course])

  useEffect(() => {
    if (!revived) return
    race.shields = 3
    race.time += 12
    race.invincible = 3
    race.energy = 1
    race.x = 0
    race.lean = 0
    paint(canvas.current!.getContext("2d")!, race, art.current!)
    setPhase("paused")
  }, [revived, race])

  useEffect(() => {
    if (phase !== "running") return
    const pause = () => setPhase("paused")
    const screen = canvas.current!
    if (!active || !screen.getClientRects().length) return pause()
    const ctx = screen.getContext("2d")!
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") return pause()
      const control = keyMap[e.code]
      if (!control || e.target instanceof HTMLSelectElement) return
      e.preventDefault()
      if (e.type === "keydown") keys.add(control)
      else keys.delete(control)
    }
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause() })
    observer.observe(screen)
    window.addEventListener("keydown", onKey)
    window.addEventListener("keyup", onKey)
    window.addEventListener("blur", pause)
    document.addEventListener("visibilitychange", pause)
    let last = performance.now()
    let frame = requestAnimationFrame(tick)
    function tick(now: number) {
      const result = advance(race, keys, Math.min(0.05, Math.max(0, (now - last) / 1000)))
      last = now
      paint(ctx, race, art.current!)
      if (result) {
        setPhase("over")
        finish(result)
      } else frame = requestAnimationFrame(tick)
    }
    return () => {
      keys.clear()
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("keyup", onKey)
      window.removeEventListener("blur", pause)
      document.removeEventListener("visibilitychange", pause)
    }
  }, [phase, active, race, keys, finish])

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <strong className="font-mono text-lg italic tracking-tight text-[#18387a]">{courses[course].name}</strong>
        {phase === "running" && <button className="xp-btn px-3 py-1" onClick={() => setPhase("paused")}>Pause</button>}
        {phase === "over" && <strong>{race.shields === 0 ? "Bike wrecked" : race.time === 0 ? "Time up" : `Finished #${place(race)} of 8`}</strong>}
      </div>
      <div className="relative border-2 border-[#1c2342] bg-[#141732]">
        <canvas width={320} height={224} ref={canvas} aria-label="Mesa Rush motorcycle race" className="block w-full [image-rendering:pixelated]" />
        {phase !== "running" && phase !== "over" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <strong className="bg-[#141732] px-3 py-1 font-mono text-white">
              {phase === "error" ? "Art unavailable. Try New game." : phase === "loading" ? "Loading…" : phase === "ready" ? `${courses[course].length / 1000} KM • ${courses[course].seconds} SEC` : "PAUSED"}
            </strong>
            {(phase === "paused" || phase === "ready") && (
              <button className="border-2 border-[#191b38] bg-[#ffdd61] px-5 py-2 font-mono font-bold shadow-md"
                onClick={() => setPhase("running")}>{phase === "ready" ? "Start race" : "Resume race"}</button>
            )}
          </div>
        )}
      </div>
      <div className="my-3 grid grid-cols-4 gap-2">
        {controls.map(key => (
          <button key={key} className="xp-btn h-12 touch-none select-none font-bold capitalize active:brightness-75"
            disabled={phase !== "running"} aria-label={key}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); keys.add(key) }}
            onLostPointerCapture={() => keys.delete(key)}
            onContextMenu={e => e.preventDefault()}>{labels[key]}</button>
        ))}
      </div>
      <p>Finish before time runs out. Pass seven riders for first place. Three collisions end your run. The shoulder slows you down.</p>
      <p className="mt-2">Auto throttle · ← → steer · ↓ brake · ↑ boost · Esc pause. You can also hold the buttons above.</p>
    </div>
  )
}
