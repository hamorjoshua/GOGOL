// A deed keeps a separate opinion for each witness. All public projections,
// previews, computer searches and committed plays use these same rules.
export const masters = [
  {
    name: 'Mikheyev',
    trade: 'Wheelwright',
    order: 'a carriage',
    power:
      'When the Postmaster signs here, each other open shop with his seal adds 100 ₽ to this deed.',
  },
  {
    name: 'Stepan',
    trade: 'Carpenter',
    order: 'a cupboard',
    power:
      'When Stepan has an apprentice, each other open shop with an apprentice adds 100 ₽ to this deed.',
  },
  {
    name: 'Milushkin',
    trade: 'Bricklayer',
    order: 'a chimney',
    power: 'Each other open workshop adds 100 ₽ to this deed.',
  },
  {
    name: 'Yakov',
    trade: 'Tailor',
    order: 'a greatcoat',
    power: 'An open shop with no doubters is worth an extra 200 ₽.',
  },
] as const
export const witnesses = [
  {
    name: 'Postmaster',
    letter: 'P',
    role: 'Postmaster',
    text: 'Signs. A worker brings a second seal.',
    detail:
      'He signs a deed he has no opinion on. If the shop has an apprentice, the first undecided guest in P, A, K, S order signs too.',
  },
  {
    name: 'Alexei',
    letter: 'A',
    role: 'Parish priest',
    text: 'Signs even if he doubts.',
    detail: 'The parish priest has the register. He can sign even after learning about a funeral.',
  },
  {
    name: 'Korobochka',
    letter: 'K',
    role: 'Landowner',
    text: 'Signs. Clears one doubt.',
    detail:
      'She signs a deed she has no opinion on. The first doubter in P, A, K, S order becomes undecided.',
  },
  {
    name: 'Sobakevich',
    letter: 'S',
    role: 'Landowner',
    text: 'First to sign? Brings Alexei.',
    detail:
      'He signs a deed he has no opinion on. If this is the first signature, an undecided Alexei signs with him.',
  },
] as const
export const workers = [
  { name: 'Fedya', trades: [0, 1] },
  { name: 'Dunya', trades: [1, 3] },
  { name: 'Pyotr', trades: [2, 0] },
  { name: 'Anya', trades: [3, 2] },
] as const
export const plots = [
  {
    name: 'Ivan',
    role: 'Clerk',
    text: 'Copy a seal from another deed.',
    detail:
      'Choose a deed. Copy a guest’s seal from another deed, even if that guest doubts this one. Copy their signature. Their special ability does not repeat.',
  },
  {
    name: 'Plyushkin',
    role: 'Landowner',
    text: 'Trade one seal for two others.',
    detail:
      'Choose a deed with a signer and at least two guests who have yet to sign. Return one signer to neutral. The first two previously unsigned guests in P, A, K, S order sign instead, even if they doubt.',
  },
  {
    name: 'Nozdryov',
    role: 'Dinner invitation',
    text: 'Two guests compare notes now.',
    detail:
      'Choose a deed and invite two of its witnesses to dinner. They settle their disagreement or share their opinion immediately. The scheduled evening still happens.',
  },
  {
    name: 'Chichikov',
    role: 'Paper exchange',
    text: 'Swap two sets of opinions.',
    detail:
      'Choose two deeds. Switch the four witnesses’ opinions, including doubts. Workers and receipts stay with the shop.',
  },
] as const
export const ids = [0, 1, 2, 3] as const
export const days = 10
export const levels = ['Gentle', 'Standard', 'Expert'] as const
export type Level = 0 | 1 | 2
export type Mark = -1 | 0 | 1
export type Shop = { opinions: Mark[]; worker: number; receipts: number }
export type State = Shop[]
export type Event =
  | { kind: 'dinner'; shop: number; a: number; b: number }
  | { kind: 'order'; shop: number; a: number }
export type Day = { hand: number[]; event: Event }
export type Deal = { seed: number; initial: State; calendar: Day[] }
// cards 0..3 sign, 8..11 staff a shop, 12..15 alter paperwork
export type Move = { card: number; shop: number; a?: number; b?: number }
export const pass: Move = { card: -1, shop: -1 }
export type Round = { before: State; midday: State; after: State; event: Event; move: Move }
export function visitor(id: number) {
  if (id < 4) return witnesses[id]!
  if (id >= 12) return plots[id - 12]!
  const w = workers[id - 8]!
  return {
    name: w.name,
    role: 'Apprentice',
    text: w.trades.map((i) => masters[i].trade).join(' or ') + '.',
    detail:
      'Works for a ' +
      w.trades.map((i) => masters[i].trade.toLowerCase()).join(' or ') +
      '. A living hand delivers orders and wins disputes. Moving this apprentice leaves the old shop empty.',
  }
}
export const seals = (v: Shop) => v.opinions.reduce<number>((n, o) => n + Number(o === 1), 0)
export const open = (v: Shop) => v.opinions.includes(1)
export function bonus(s: State, i: number): number {
  const d = s[i]!
  if (!open(d)) return 0
  switch (i) {
    case 0:
      return d.opinions[0] === 1 ? s.filter((v) => v.opinions[0] === 1).length - 1 : 0
    case 1:
      return d.worker !== -1 ? s.filter((v) => v.worker !== -1 && open(v)).length - 1 : 0
    case 2:
      return s.filter(open).length - 1
    case 3:
      return d.opinions.includes(-1) ? 0 : 2
    default:
      return 0
  }
}
export function worth(s: State, i: number) {
  const d = s[i]!
  return (open(d) ? 3 + seals(d) + bonus(s, i) - Number(d.worker !== -1) : 0) + d.receipts
}
export const value = (s: State) => worth(s, 0) + worth(s, 1) + worth(s, 2) + worth(s, 3)
export const money = (n: number) => n * 100 + ' ₽'
export const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + money(Math.abs(n))
function random(seed: number) {
  let x = seed >>> 0
  return (len: number) => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0
    return Math.floor((x * len) / 4294967296)
  }
}
export function makeDeal(seed: number): Deal {
  const rand = random(seed)
  function shuffled(t: number[]) {
    const y = t.slice()
    for (let i = y.length - 1; i > 0; i--) {
      const j = rand(i + 1)
      ;[y[i], y[j]] = [y[j]!, y[i]!]
    }
    return y
  }
  const initial: State = ids.map(() => ({ opinions: [0, 0, 0, 0], worker: -1, receipts: 0 }))
  const first = rand(4)
  for (const i of ids) initial[i]!.opinions[rand(4)] = -1
  initial[first]!.opinions[initial[first]!.opinions.indexOf(0)] = 1
  const calendar: Day[] = []
  // One real commission per trade. All four guests visit in every pair of days.
  const orders = shuffled([...ids])
  const dinners = shuffled([...ids, rand(4), rand(4)])
  let guests: number[] = [],
    staff: number[] = [],
    tricks: number[] = []
  for (let i = 0; i < days; i++) {
    if (!guests.length) guests = shuffled([...ids])
    if (!staff.length) staff = shuffled([8, 9, 10, 11])
    if (!tricks.length) tricks = shuffled([12, 13, 14, 15])
    const hand = [guests.pop()!, guests.pop()!, staff.pop()!, tricks.pop()!]
    const a = rand(4)
    const event: Event = [1, 4, 6, 8].includes(i)
      ? { kind: 'order', shop: orders.pop()!, a }
      : { kind: 'dinner', shop: dinners.pop()!, a, b: (a + 1 + rand(3)) % 4 }
    calendar.push({ hand, event })
  }
  if (seed === 1) {
    // A teaching deal. The first two evenings let a real apprentice turn
    // a fictitious wheelwright's story into an actual delivery.
    initial[0]!.opinions = [0, -1, 0, 0]
    initial[1]!.opinions = [0, 0, -1, 0]
    initial[2]!.opinions = [0, 1, 0, -1]
    initial[3]!.opinions = [-1, 0, 0, 0]
    calendar[0] = { hand: [0, 1, 9, 14], event: { kind: 'dinner', shop: 0, a: 0, b: 2 } }
    calendar[1] = { hand: [2, 3, 8, 12], event: { kind: 'order', shop: 0, a: 0 } }
    calendar[2] = { hand: [1, 3, 11, 15], event: { kind: 'dinner', shop: 1, a: 1, b: 2 } }
    calendar[3] = { hand: [0, 2, 10, 13], event: { kind: 'dinner', shop: 3, a: 2, b: 3 } }
    calendar[4]!.event = { kind: 'order', shop: 3, a: 2 }
    calendar[5]!.event = { kind: 'dinner', shop: 0, a: 0, b: 1 }
    calendar[6]!.event = { kind: 'order', shop: 1, a: 1 }
    calendar[7]!.event = { kind: 'dinner', shop: 2, a: 0, b: 3 }
    calendar[8]!.event = { kind: 'order', shop: 2, a: 3 }
    calendar[9]!.event = { kind: 'dinner', shop: 3, a: 0, b: 2 }
  }
  return { seed, initial, calendar }
}
// Enumerating legal targets once keeps touch, keyboard, previews and tests in sync.
export function options(s: State, card: number): Move[] {
  const out: Move[] = []
  if (card === -1) return [pass]
  for (const shop of ids) {
    const d = s[shop]!,
      op = d.opinions
    if (card >= 0 && card <= 3) {
      if (op[card] === 0 || (card === 1 && op[card] === -1)) out.push({ card, shop })
    } else if (card >= 8 && card <= 11) {
      if (workers[card - 8]!.trades.some((t) => t === shop) && d.worker === -1)
        out.push({ card, shop })
    } else if (card === 12) {
      for (const a of ids)
        if (op[a] !== 1 && s.some((v) => v.opinions[a] === 1)) out.push({ card, shop, a })
    } else if (card === 13) {
      if (op.filter((o) => o !== 1).length >= 2)
        for (const a of ids) if (op[a] === 1) out.push({ card, shop, a })
    } else if (card === 14) {
      for (const a of ids)
        for (const b of ids) if (a < b && op[a] !== op[b]) out.push({ card, shop, a, b })
    } else if (card === 15) {
      for (const a of ids)
        if (a !== shop && s[a]!.opinions.some((o, k) => o !== op[k])) out.push({ card, shop, a })
    }
  }
  return out
}
export function sameMove(x: Move, y: Move) {
  return x.card === y.card && x.shop === y.shop && x.a === y.a && x.b === y.b
}
function copy(v: Shop): Shop {
  return { ...v, opinions: v.opinions.slice() }
}
function compare(d: Shop, a: number, b: number) {
  const av = d.opinions[a]!,
    bv = d.opinions[b]!
  const result = av === 0 ? bv : bv === 0 || av === bv ? av : d.worker >= 0 ? 1 : -1
  d.opinions[a] = d.opinions[b] = result
}
export function play(s: State, m: Move): State {
  const { card, shop, a, b } = m
  if (card === -1) return s
  const next = s.slice()
  const d = (next[shop] = copy(s[shop]!)),
    o = d.opinions
  if (card < 4) {
    const first = !open(d)
    o[card] = 1
    if (card === 0 && d.worker !== -1 && o.includes(0)) o[o.indexOf(0)] = 1
    if (card === 2 && o.includes(-1)) o[o.indexOf(-1)] = 0
    if (card === 3 && first && o[1] === 0) o[1] = 1
  } else if (card < 12) {
    const old = next.findIndex((v) => v.worker === card)
    if (old >= 0) next[old] = { ...next[old]!, worker: -1 }
    d.worker = card
  } else if (card === 12) o[a!] = 1
  else if (card === 13) {
    o[o.findIndex((k) => k !== 1)] = 1
    o[o.findIndex((k) => k !== 1)] = 1
    o[a!] = 0
  } else if (card === 14) compare(d, a!, b!)
  else if (card === 15) {
    next[a!] = { ...s[a!]!, opinions: o }
    d.opinions = s[a!]!.opinions.slice()
  }
  return next
}
export function evening(s: State, e: Event): State {
  const next = s.slice(),
    d = (next[e.shop] = copy(s[e.shop]!))
  if (e.kind === 'dinner') compare(d, e.a, e.b)
  else if (d.worker !== -1) {
    d.receipts++
    d.opinions[e.a] = 1
  } else if (open(d)) d.opinions[e.a] = -1
  return next
}
export function resolve(s: State, day: Day, move: Move): Round {
  if (
    (move.card !== -1 && !day.hand.includes(move.card)) ||
    !options(s, move.card).some((m) => sameMove(m, move))
  )
    throw new Error('Invalid play')
  const midday = play(s, move)
  return { before: s, midday, after: evening(midday, day.event), event: day.event, move }
}
export function replay(deal: Deal, moves: Move[]) {
  let state = deal.initial
  const rounds: Round[] = []
  for (const [i, m] of moves.entries()) {
    const r = resolve(state, deal.calendar[i]!, m)
    rounds.push(r)
    state = r.after
  }
  return { rounds, state }
}
