import {
  makeDeal,
  value,
  play,
  evening,
  options,
  pass,
  type State,
  type Move,
  type Deal,
  type Day,
} from '../src/engine/game.ts'
function hash(s: State) {
  let h = 0
  for (const v of s) {
    let code = 0
    for (const o of v.opinions) code = code * 3 + o + 1
    h = h * 1024 + code * 10 + (v.worker < 0 ? 0 : v.worker - 7) + 5 * v.receipts
  }
  return h
}
type Node = { s: State; route: Move[]; score: number }
export function choices(s: State, d: Day) {
  return [...d.hand.flatMap((c) => options(s, c)), pass]
}
export function search(deal: Deal, width = 64, mode = 'any') {
  let frontier: Node[] = [{ s: deal.initial, route: [], score: 0 }]
  for (const [step, d] of deal.calendar.entries()) {
    const unique = new Map<number, Node>()
    for (const { s, route } of frontier) {
      for (const m of choices(s, d)) {
        if (mode === 'paper' && m.card >= 8 && m.card <= 11) continue
        if (mode === 'plain' && m.card >= 12) continue
        const next = evening(play(s, m), d.event),
          key = hash(next)
        if (unique.has(key)) continue
        let score = value(next)
        if (width > 1 && step < deal.calendar.length - 1) {
          for (const [i, v] of next.entries()) {
            if (v.worker !== -1) {
              const future = deal.calendar
                .slice(step + 1)
                .some((t) => t.event.shop === i && t.event.kind === 'order')
              score += future ? 1.75 : 0.48
            }
            score -= 0.28 * v.opinions.filter((o) => o === -1).length
          }
        }
        unique.set(key, { s: next, route: [...route, m], score })
      }
    }
    frontier = [...unique.values()].sort((a, b) => b.score - a.score).slice(0, width)
  }
  return frontier[0]!
}
export function randomPlays(deal: Deal, count = 100) {
  let seed = deal.seed
  return Array.from({ length: count }, () => {
    let s = deal.initial
    for (const d of deal.calendar) {
      const legal = choices(s, d)
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      s = evening(
        play(s, legal[Math.floor((seed / 4294967296) * Math.max(1, legal.length - 1))]!),
        d.event,
      )
    }
    return value(s)
  })
}
if (import.meta.main) {
  const width = Number(process.argv[2]) || 64,
    count = Number(process.argv[3]) || 48
  for (let seed = 1; seed <= count; seed++) {
    const deal = makeDeal(seed),
      best = search(deal, width),
      greedy = search(deal, 1),
      plain = search(deal, width, 'plain'),
      paper = search(deal, width, 'paper'),
      random = randomPlays(deal)
    console.log(
      JSON.stringify({
        seed,
        best: best.score,
        greedy: greedy.score,
        plain: plain.score,
        paper: paper.score,
        random,
        route: best.route,
      }),
    )
  }
}
