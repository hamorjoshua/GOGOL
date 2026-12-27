import { makeDeal, replay, days, value, type Move, type Level } from '../engine/game.ts'
import { eligible, goals } from '../engine/catalog.ts'
type Save = { level: Level; seed: number; moves: Move[]; best: Record<string, number> }
const key = 'dead-souls:v1'
export const fresh = (seed: number, level: Level, best: Save['best'] = {}): Save => ({
  level,
  seed,
  moves: [],
  best,
})
export function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null') as Save | null
    if (
      data &&
      [0, 1, 2].includes(data.level) &&
      eligible(data.level).includes(data.seed) &&
      Array.isArray(data.moves) &&
      data.moves.length <= days &&
      data.best &&
      typeof data.best === 'object' &&
      !Array.isArray(data.best) &&
      Object.entries(data.best).every(
        ([id, v]) => /^[012]-[0-9]{1,3}$/.test(id) && Number.isSafeInteger(v) && v >= 0,
      )
    ) {
      replay(makeDeal(data.seed), data.moves)
      return data
    }
  } catch {
    /* A damaged old game must not prevent play. */
  }
  return fresh(1, 1)
}
export const bestKey = (g: Save) => g.level + '-' + g.seed
export function write(g: Save) {
  if (g.moves.length === days) {
    const final = value(replay(makeDeal(g.seed), g.moves).state)
    const k = bestKey(g)
    g.best[k] = Math.max(final, g.best[k] ?? 0)
  }
  try {
    localStorage.setItem(key, JSON.stringify(g))
    return true
  } catch {
    return false
  }
}
export function won(g: Save, level: Level) {
  return eligible(level).filter((seed) => (g.best[level + '-' + seed] ?? 0) >= goals[level])
}
export function another(g: Save, level: Level) {
  const all = eligible(level).filter((n) => n !== g.seed),
    done = won(g, level)
  const pool = all.filter((seed) => !done.includes(seed))
  const choices = pool.length ? pool : all
  return fresh(choices[Math.floor(Math.random() * choices.length)]!, level, g.best)
}
