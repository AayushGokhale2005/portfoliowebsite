import { bend, courses, place, type Race } from "@/lib/mesa-race"

export type Art = { miami: HTMLImageElement; desert: HTMLImageElement; rider: HTMLImageElement }

// Perspective projection in a 320 × 224 framebuffer. The player's tire meets the road at y=204.
export function paint(ctx: CanvasRenderingContext2D, race: Race, art: Art) {
  const { distance, x, speed } = race
  const curve = bend(race)
  const miami = race.course === "miami"
  const finishLine = courses[race.course].length
  const center = (scale: number) => 160 - x * scale * 58 + 85 * curve * (1 - scale) ** 2
  const rect = (color: string, left: number, top: number, width: number, height: number) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(left), Math.round(top), Math.ceil(width), Math.ceil(height))
  }
  ctx.imageSmoothingEnabled = false
  if (miami) {
    ctx.drawImage(art.miami, 90 + Math.round(curve * 78), 0, 1992, 724, 0, 0, 320, 99)
  } else {
    ctx.drawImage(art.desert, 104 + Math.round(curve * 92), 0, 1328, 463, 0, 0, 320, 99)
  }
  for (let y = 99; y < 224; y++) {
    const scale = (y - 98) / 106
    const z = distance + 13 / scale - 13
    const c = Math.round(center(scale))
    const w = Math.ceil(137 * scale)
    const band = Math.floor(z / 5) % 2
    if (miami) {
      ctx.drawImage(art.miami, 90 + Math.round(curve * 78), 636 + (y - 99) % 87, 1992, 1, 0, y, 320, 1)
      rect("#1b104e88", 0, y, 320, 1)
    } else rect(band ? "#db7843" : "#e48546", 0, y, 320, 1)
    const row = 520 + Math.floor(z * 9) % 490
    ctx.drawImage(art.desert, 0, row, 1536, 1, c - w, y, 2 * w, 1)
    if (miami) rect("#31146f66", c - w, y, 2 * w, 1)
    for (const dir of [-1, 1]) {
      if (miami) {
        rect("#241442", c + dir * w - 18 * scale, y, 36 * scale, 1)
        rect(dir < 0 ? "#ff47cd" : "#52f7ff", c + dir * 151 * scale, y, 4 * scale, 1)
      }
      rect(miami ? (band ? "#ac7ced" : "#fbe0ff") : band ? "#fff3cc" : "#d32b30", c + dir * w - 5 * scale, y, scale * 10, 1)
      rect("#ffce61", c + dir * w * 0.93, y, 2 * scale, 1)
      if (z % 14 < 6) rect("#fff5e9", c + dir * w / 3, y, scale * 3, 1)
    }
    if (z >= finishLine && z < finishLine + 2) {
      for (let k = 0; k < 18; k++) {
        rect((k + Math.floor(z * 2)) % 2 ? "#fff" : "#101026", c - w + k * w / 9, y, w / 9, 1)
      }
    }
  }

  // Place roadside markers and branching cacti in world space, far to near.
  for (let post = Math.ceil((distance + 175) / 12); post * 12 > distance - 2; post--) {
    const s = 13 / (post * 12 - distance + 13)
    const ground = 98 + 106 * s
    for (const dir of [-1, 1]) {
      const u = center(s) + dir * 158 * s
      if (miami) {
        const neon = dir < 0 ? "#ff49d9" : "#68fbff"
        const h = post % 3 === 0 ? 99 : 18
        rect("#251649", u, ground - h * s, 5 * s, h * s)
        rect(neon, u, ground - h * s, 5 * s, 10 * s)
        if (h === 99) {
          const left = dir < 0 ? u : u - 29 * s
          rect("#251649", left, ground - h * s, 34 * s, 5 * s)
          rect(neon, left, ground - (h - 5) * s, 34 * s, 4 * s)
        }
        continue
      }
      rect("#562f38", u, ground - 25 * s, 5 * s, 25 * s)
      rect("#ffde81", u, ground - 22 * s, 5 * s, 7 * s)
      if ((post + dir) % 3) continue
      const cactus = u + dir * 58 * s
      rect("#135852", cactus, ground - 76 * s, s * 12, s * 76)
      rect("#59a454", cactus, ground - 74 * s, s * 4, s * 72)
      for (const side of [-1, 1]) {
        const top = ground - (40 + 8 * side) * s
        rect("#135852", cactus + side * 19 * s, top - 18 * s, 9 * s, 24 * s)
        rect("#135852", cactus + (side < 0 ? -19 : 6) * s, top, 20 * s, 8 * s)
      }
    }
  }

  function bike(lane: number, gap: number, hue: number, tilt: number) {
    const s = 13 / (gap + 13)
    const u = center(s) + lane * 137 * s
    const v = 98 + s * 106
    ctx.save()
    ctx.translate(Math.round(u), Math.round(v))
    rect("#17172b", -20 * s, -2 * s, s * 40, s * 4)
    ctx.rotate(tilt * 0.25)
    if (hue) ctx.filter = `hue-rotate(${hue}deg)`
    if (!hue && race.invincible > 0 && Math.floor(race.invincible * 8) % 2) ctx.globalAlpha = 0.55
    if (!hue && speed > 49) {
      for (const side of [-1, 1]) rect("#4cefff", side * 12 - 2, -14, 4, 22 + Math.sin(distance) * 4)
    }
    ctx.drawImage(art.rider, -25 * s, -63 * s, 50 * s, 63 * s)
    ctx.restore()
  }
  for (const rival of [...race.rivals].reverse()) {
    const gap = rival.distance - distance
    if (gap > -5 && gap < 200) bike(rival.x, gap, rival.hue, curve * 0.32)
  }
  bike(x, 0, 0, race.lean)

  rect("#141732", 0, 0, 320, 21)
  ctx.font = "bold 12px monospace"
  ctx.fillStyle = "#ffde63"
  ctx.fillText(`POS ${place(race)}/8`, 6, 14)
  ctx.fillStyle = race.time < 8 ? "#ff655f" : "#fff"
  ctx.fillText(`${race.time.toFixed(1)} s`, 135, 14)
  ctx.fillStyle = "#77eeff"
  ctx.fillText(`${Math.round(speed * 3.6)} KM/H`, 251, 14)
  rect("#141732", 0, 208, 320, 16)
  ctx.font = "bold 10px monospace"
  ctx.fillStyle = "#fff"
  ctx.fillText("BOOST", 5, 219)
  rect("#344060", 40, 213, 60, 6)
  rect("#5ae8ff", 40, 213, 60 * race.energy, 6)
  ctx.fillText(`${Math.max(0, Math.ceil(finishLine - distance))} M LEFT`, 127, 219)
  ctx.fillText("BIKE", 235, 219)
  for (let k = 0; k < 3; k++) rect(k < race.shields ? "#ff5952" : "#464966", 265 + k * 17, 213, 14, 6)
}
