export const courses = {
  desert: { name: "Sunset Pass", length: 1500, seconds: 40, pace: 31 },
  miami: { name: "Miami • Neon Causeway", length: 1800, seconds: 46, pace: 33 },
}
export type Course = keyof typeof courses
export const controls = ["left", "right", "brake", "boost"] as const
export type Control = typeof controls[number]

export function createRace(course: Course = "desert") {
  return {
    course, distance: 0, speed: 0, x: 0, lean: 0, time: courses[course].seconds, energy: 1, shields: 3, invincible: 0,
    rivals: [-0.53, 0.45, 0, -0.58, 0.56, -0.24, 0.35].map((lane, i) => ({
      lane, x: lane, distance: 14 + i * 13, speed: courses[course].pace + i * 1.35, hue: [194, 48, 104, 290, 222, 155, 35][i],
    })),
  }
}
export type Race = ReturnType<typeof createRace>
export const place = (race: Race) => 1 + race.rivals.filter(rider => rider.distance > race.distance).length
export function bend({ course, distance }: Race) {
  return course === "miami"
    ? -0.72 * Math.sin(distance / 55) + 0.34 * Math.sin(distance / 24)
    : 0.75 * Math.sin(distance / 79) + 0.25 * Math.sin(distance / 39)
}

export function advance(race: Race, keys: Set<Control>, dt: number) {
  const steer = Number(keys.has("right")) - Number(keys.has("left"))
  const turbo = keys.has("boost") && race.energy > 0 && !keys.has("brake")
  const offRoad = Math.abs(race.x) > 0.97
  const target = keys.has("brake") ? 16 : offRoad ? 24 : turbo ? 62 : 47
  race.energy = Math.max(0, Math.min(1, race.energy + dt * (turbo ? -0.26 : keys.has("boost") ? 0 : 0.065)))
  race.speed += Math.max(-35 * dt, Math.min(17 * dt, target - race.speed))
  race.distance += race.speed * dt
  race.time = Math.max(0, race.time - dt)
  race.lean += (steer - race.lean) * Math.min(1, dt * 10)
  race.x += (race.lean * 1.9 - bend(race) * 0.57 * (race.speed / 47) ** 2) * dt
  race.x = Math.max(-1.22, Math.min(1.22, race.x))
  race.invincible = Math.max(0, race.invincible - dt)
  for (const rider of race.rivals) {
    rider.distance += rider.speed * dt
    rider.x = rider.lane + 0.14 * Math.sin(rider.distance / 38 + rider.hue)
    if (Math.abs(rider.distance - race.distance) < 2.3 && Math.abs(race.x - rider.x) < 0.23 && !race.invincible) {
      race.speed *= 0.6
      race.invincible = 1.6
      race.shields--
    }
  }
  if (race.distance >= courses[race.course].length) return "won"
  if (race.time <= 0 || race.shields <= 0) return "lost"
}
