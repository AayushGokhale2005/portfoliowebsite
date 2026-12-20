"use client"

import { useState } from "react"
import { Bomb, Brain, Flag, Heart, RotateCcw } from "lucide-react"
import { type Course } from "@/lib/mesa-race"
import { MesaRush } from "./mesa-rush"
import "./games.css"

const games = ["Mine Meadow", "Memory Match", "Mesa Rush"] as const
type Game = typeof games[number]
type Result = "playing" | "lost" | "won"

export function Games({ active = true }: { active?: boolean }) {
  const [game, setGame] = useState<Game>(games[0])
  const [course, setCourse] = useState<Course>("desert")
  const [round, setRound] = useState(0)
  return (
    <div className="arcade" data-active={active}>
      <div className="flex flex-wrap gap-1 border-b border-[#aca899] p-2">
        {games.map((name, i) => (
          <button className="xp-btn flex items-center gap-1 px-1 py-1 text-xs" key={name}
            aria-pressed={game === name} onClick={() => setGame(name)}>
            {i === 0 ? <Bomb size={14} /> : i === 1 ? <Brain size={14} /> : <span aria-hidden="true">🏁</span>} {name}
          </button>
        ))}
      </div>
      {game === "Mesa Rush" && (
        <div className="flex justify-center gap-2 pt-2">
          <button className="xp-btn px-3 py-1" aria-pressed={course === "desert"} onClick={() => setCourse("desert")}>01 · Desert</button>
          <button className="xp-btn px-3 py-1" aria-pressed={course === "miami"} onClick={() => setCourse("miami")}>02 · Miami</button>
        </div>
      )}
      <Round course={course} active={active} key={game + course + round} game={game} restart={() => setRound(round + 1)} />
    </div>
  )
}

function Round({ game, restart, active, course }: { course: Course; active: boolean; game: Game; restart: () => void }) {
  const [result, setResult] = useState<Result>("playing")
  const [used, setUsed] = useState(false)
  const [viewing, setViewing] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const Board = game === games[0] ? Meadow : game === games[1] ? Memory : MesaRush

  return (
    <>
      <div hidden={viewing} className={game === games[2] ? "mx-auto max-w-[750px] p-3" : "mx-auto max-w-[390px] p-3"}>
        <div className="mb-3 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Heart size={16} fill={used ? "none" : "#dc2828"} color="#a31616" />
            {used ? "Extra life used" : "1 extra life available"}
          </span>
          <button className="xp-btn flex items-center gap-1 px-2 py-1" onClick={restart}>
            <RotateCcw size={14} /> New game
          </button>
        </div>
        {result !== "playing" && (
          <div role="status" className="mb-3 rounded border border-[#769ad2] bg-white p-3 text-center">
            <strong>{result === "won" ? (game === "Mesa Rush" ? "Race complete!" : "You won!") : game === games[0] ? "You hit a mine!" : game === games[1] ? "No guesses left!" : "Race over!"}</strong>
            {result === "lost" && !used ? (
              <>
                <p className="my-2">View Aayush’s resume to keep your progress and get another chance.</p>
                <button className="xp-btn px-3 py-1 font-bold" onClick={() => setViewing(true)}>View resume</button>
              </>
            ) : <button className="xp-btn ml-3 px-3 py-1" onClick={restart}>Play again</button>}
          </div>
        )}
        <fieldset disabled={result !== "playing"}>
          <Board course={course} active={active} revived={used} finish={setResult} />
        </fieldset>
      </div>
      {viewing && (
        <div className="flex flex-col p-2">
          <div className="mb-2 flex items-center justify-between gap-2">
            <a className="text-blue-800 underline" href="/resume.pdf" target="_blank" rel="noopener noreferrer"
              onClick={() => { if (failed) setLoaded(true) }}>Open PDF ↗</a>
            <button className="xp-btn px-3 py-1 font-bold" disabled={!loaded} onClick={() => {
              setUsed(true)
              setViewing(false)
              setResult("playing")
            }}>Continue game +1 ♥</button>
            <button className="xp-btn px-2 py-1" onClick={() => setViewing(false)}>Back</button>
          </div>
          {failed ? <p>Open the PDF to view the resume and continue.</p> :
            <img src="/resume.png" alt="Aayush Gokhale’s software engineering resume" className="w-full border border-gray-400"
              onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
        </div>
      )}
    </>
  )
}

type BoardProps = { revived: boolean; finish: (result: Result) => void }

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

const cells = Array.from({ length: 64 }, (_, i) => i)
const neighbors = cells.map(i => cells.filter(j =>
  i !== j && Math.abs(i % 8 - j % 8) <= 1 && Math.abs((i >> 3) - (j >> 3)) <= 1
))
const colors = ["", "#153dc8", "#087535", "#bd2017", "#532590", "#783c00"]

function Meadow({ finish }: BoardProps) {
  const [mines, setMines] = useState<number[]>([])
  const [open, setOpen] = useState(new Set<number>())
  const [flags, setFlags] = useState(new Set<number>())
  const [hit, setHit] = useState(new Set<number>())
  const [mark, setMark] = useState(false)

  function flag(i: number) {
    if (open.has(i) || hit.has(i)) return
    const next = new Set(flags)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    setFlags(next)
  }

  function reveal(i: number) {
    if (flags.has(i) || open.has(i) || hit.has(i)) return
    const bombs = mines.length ? mines : shuffle(cells.filter(j => j !== i && !neighbors[i].includes(j))).slice(0, 9)
    if (!mines.length) setMines(bombs)
    if (bombs.includes(i)) {
      setHit(new Set(hit).add(i))
      finish("lost")
      return
    }
    const next = new Set(open)
    function expand(j: number) {
      if (next.has(j) || flags.has(j)) return
      next.add(j)
      if (!neighbors[j].some(n => bombs.includes(n))) neighbors[j].forEach(expand)
    }
    expand(i)
    setOpen(next)
    if (next.size === cells.length - bombs.length) finish("won")
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <strong>9 mines · {open.size}/55 safe</strong>
        <button className="xp-btn flex items-center gap-1 px-2 py-1" aria-pressed={mark} onClick={() => setMark(!mark)}>
          <Flag size={14} /> Flag mode {mark ? "on" : "off"}
        </button>
      </div>
      <div className="game-board grid-cols-8">
        {cells.map(i => {
          const count = neighbors[i].filter(n => mines.includes(n)).length
          const label = hit.has(i) ? "Mine" : flags.has(i) ? "Flag" : open.has(i) ? count + " nearby" : "Covered"
          return (
            <button key={i} data-open={open.has(i)} aria-label={label + " square " + (i + 1)}
              style={{ color: colors[count] || "#21243a" }}
              onContextMenu={e => { e.preventDefault(); if (!e.currentTarget.matches(":disabled")) flag(i) }}
              onClick={() => mark ? flag(i) : reveal(i)}>
              {hit.has(i) ? <Bomb size={21} color="#921111" /> : flags.has(i) ? <Flag size={18} color="#aa1010" fill="red" /> : open.has(i) && count || ""}
            </button>
          )
        })}
      </div>
      <p>Clear every safe square. Numbers count adjacent mines. Right-click or use flag mode to mark a mine.</p>
    </>
  )
}

const faces = ["🍓", "🍊", "🍋", "🍇", "🍏", "🍒", "🥝", "🍉"]

function Memory({ revived, finish }: BoardProps) {
  const [deck] = useState(() => shuffle([...faces, ...faces]))
  const [matched, setMatched] = useState<number[]>([])
  const [turned, setTurned] = useState<number[]>([])
  const [misses, setMisses] = useState(0)
  const limit = revived ? 13 : 10

  function flip(i: number) {
    if (matched.includes(i)) return
    if (turned.length !== 1) return setTurned([i])
    const first = turned[0]
    if (first === i) return
    if (deck[i] === deck[first]) {
      const next = [...matched, first, i]
      setMatched(next)
      setTurned([])
      if (next.length === deck.length) finish("won")
    } else {
      setTurned([first, i])
      setMisses(misses + 1)
      if (misses + 1 === limit) finish("lost")
    }
  }

  return (
    <>
      <strong>{matched.length / 2}/8 pairs · {limit - misses} misses left</strong>
      <div className="game-board grid-cols-4">
        {deck.map((face, i) => {
          const shown = matched.includes(i) || turned.includes(i)
          return (
            <button data-open={shown} key={i} aria-label={`Card ${i + 1} ${shown ? face : "hidden"}`} onClick={() => flip(i)}>
              {shown ? face : "?"}
            </button>
          )
        })}
      </div>
      <p>Find all eight pairs. After a mismatch, pick a card to begin the next turn. An extra life gives you three more misses.</p>
    </>
  )
}
