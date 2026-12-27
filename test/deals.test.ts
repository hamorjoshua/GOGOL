import test from 'node:test'
import assert from 'node:assert/strict'
import { makeDeal, value, replay, workers, days } from '../src/engine/game.ts'
import { goals, eligible, allSeeds } from '../src/engine/catalog.ts'
import { search } from '../scripts/routes.ts'
test('a legal winning line replays for every offered deal at each target', () => {
  const expert: number[] = []
  for (const seed of allSeeds) {
    const d = makeDeal(seed)
    assert.equal(d.calendar.length, days)
    assert.deepEqual(
      d.calendar
        .filter((t) => t.event.kind === 'order')
        .map((t) => t.event.shop)
        .sort(),
      [0, 1, 2, 3],
    )
    for (const t of d.calendar) assert.equal(new Set(t.hand).size, 4)
    const { route, score } = search(d, 96)
    const { rounds, state } = replay(d, route)
    assert.equal(rounds.length, days)
    assert.equal(value(state), score)
    assert.ok(
      score >= goals[1] && score >= goals[0],
      'Failed to witness a Standard win on deal ' + seed,
    )
    if (score >= goals[2]) expert.push(seed)
    for (const turn of rounds) {
      const hired = turn.after.map((v) => v.worker).filter((n) => n !== -1)
      assert.equal(new Set(hired).size, hired.length)
      turn.after.forEach((v, i) => {
        if (v.worker !== -1) assert.ok(workers[v.worker - 8]!.trades.some((t) => t === i))
      })
    }
  }
  assert.deepEqual(expert, eligible(2))
  assert.equal(eligible(2).length, 84)
})
