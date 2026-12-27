import test from 'node:test'
import assert from 'node:assert/strict'
import {
  bonus,
  evening,
  makeDeal,
  open,
  options,
  pass,
  play,
  replay,
  resolve,
  value,
  worth,
  type Event,
  type Move,
} from '../src/engine/game.ts'
import { fresh, write, read, won } from '../src/ui/session.ts'

const dayOne = makeDeal(1)
const proof: Move[] = [
  { card: 0, shop: 0 },
  { card: 8, shop: 0 },
  { card: 3, shop: 1 },
  { card: 10, shop: 2 },
  { card: 11, shop: 3 },
  { card: 0, shop: 2 },
  { card: 9, shop: 1 },
  { card: 13, shop: 3, a: 2 },
  { card: 13, shop: 1, a: 1 },
  { card: 1, shop: 1 },
]
test('one signature spreads at dinner and adds value to another workshop', () => {
  const r = resolve(dayOne.initial, dayOne.calendar[0]!, proof[0]!)
  assert.deepEqual(r.before[0]?.opinions, [0, -1, 0, 0])
  assert.deepEqual(r.midday[0]?.opinions, [1, -1, 0, 0])
  assert.deepEqual(r.after[0]?.opinions, [1, -1, 1, 0])
  assert.deepEqual([value(r.before), value(r.midday), value(r.after)], [4, 9, 10])
  assert.equal(bonus(r.after, 2), 1)
  assert.deepEqual(dayOne, makeDeal(1))
})
test('a signer meets a doubter and a living worker reverses the outcome', () => {
  const e: Event = { kind: 'dinner', shop: 0, a: 0, b: 1 }
  const s = play(dayOne.initial, proof[0]!)
  const empty = evening(s, e)
  assert.deepEqual(empty[0]!.opinions, [-1, -1, 0, 0])
  assert.equal(open(empty[0]!), false)
  const staffed = play(s, proof[1]!)
  assert.deepEqual(evening(staffed, e)[0]?.opinions, [1, 1, 0, 0])
  assert.deepEqual(play(staffed, { card: 14, shop: 0, a: 0, b: 1 }), evening(staffed, e))
  assert.equal(staffed[0]!.opinions[1], -1)
})
test('an order can open a closed workshop or withdraw its last seal', () => {
  const e: Event = { kind: 'order', shop: 0, a: 0 }
  assert.deepEqual(evening(dayOne.initial, e), dayOne.initial)
  const empty = evening(play(dayOne.initial, proof[0]!), e)
  assert.equal(open(empty[0]!), false)
  const staffed = evening(play(dayOne.initial, proof[1]!), e)
  assert.equal(staffed[0]!.receipts, 1)
  assert.equal(worth(staffed, 0), 4)
  const moved = play(staffed, { card: 8, shop: 1 })
  assert.deepEqual(
    moved.map((v) => v.worker),
    [-1, 8, -1, -1],
  )
  assert.equal(worth(moved, 0), 5)
  const switched = play(moved, { card: 15, shop: 0, a: 1 })
  assert.equal(worth(switched, 0), 1)
  assert.equal(switched[1]!.worker, 8)
  assert.equal(switched[1]!.receipts, 0)
})
test('two-site intrigue, parish exception, clerk, widow and landlord follow the printed rules', () => {
  const initial = dayOne.initial
  assert.ok(!options(initial, 0).some((m) => m.shop === 3))
  assert.deepEqual(play(initial, { card: 1, shop: 0 })[0]?.opinions, [0, 1, 0, 0])
  assert.deepEqual(play(initial, { card: 2, shop: 0 })[0]?.opinions, [0, 0, 1, 0])
  assert.deepEqual(play(initial, { card: 3, shop: 1 })[1]?.opinions, [0, 1, -1, 1])
  assert.deepEqual(play(initial, { card: 3, shop: 0 })[0]?.opinions, [0, -1, 0, 1])
  const copy = play(initial, { card: 12, shop: 0, a: 1 })
  assert.deepEqual(copy[0]?.opinions, [0, 1, 0, 0])
  assert.deepEqual(copy[2], initial[2])
  const post = play(play(initial, { card: 8, shop: 0 }), proof[0]!)
  assert.deepEqual(post[0]!.opinions, [1, -1, 1, 0])
  const exchange = play(initial, { card: 13, shop: 2, a: 1 })
  assert.deepEqual(exchange[2]!.opinions, [1, 0, 1, -1])
})
test('illegal plays are rejected at the game boundary', () => {
  for (const move of [
    { card: 8, shop: 0 },
    { card: 0, shop: 3 },
    { card: 9, shop: 2 },
    { card: 14, shop: 0, a: 0, b: 2 },
    { card: 16, shop: 1 },
  ]) {
    assert.throws(() => resolve(dayOne.initial, dayOne.calendar[0]!, move), /Invalid play/)
  }
  assert.equal(replay(dayOne, Array(10).fill(pass)).rounds.length, 10)
  assert.ok(value(replay(dayOne, Array(10).fill(pass)).state) < 28)
})
test('same day-nine appraisal, different day-ten options. The browser win and its alternate replay', () => {
  const other = [...proof.slice(0, 8), { card: 13, shop: 1, a: 3 }, pass]
  const win = replay(dayOne, proof),
    alt = replay(dayOne, other)
  assert.equal(value(win.rounds[8]!.after), 35)
  assert.equal(value(alt.rounds[8]!.after), 35)
  assert.equal(value(win.state), 37)
  assert.equal(value(alt.state), 36)
  assert.equal(win.state.filter((v) => v.receipts > 0).length, 4)
  assert.throws(() => replay(dayOne, [...other.slice(0, 9), proof[9]!]))
})
test('a lower replay preserves the best win and a damaged game is ignored', (t) => {
  let raw: string | null = null
  const key = 'dead-souls:v1'
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => (k === key ? raw : null),
      setItem: (k: string, v: string) => {
        assert.equal(k, key)
        raw = v
      },
    },
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else Reflect.deleteProperty(globalThis, 'localStorage')
  })
  const g = fresh(1, 1)
  g.moves = proof.slice(0, 4)
  write(g)
  assert.deepEqual(g, read())
  g.moves = proof
  write(g)
  g.moves = Array(10).fill(pass)
  write(g)
  assert.equal(read().best['1-1'], 37)
  assert.deepEqual(won(read(), 1), [1])
  raw = '{'
  assert.deepEqual(read(), fresh(1, 1))
})
