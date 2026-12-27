import {
  visitor,
  masters,
  witnesses,
  ids,
  open,
  value,
  signed,
  type Move,
  type State,
  type Event,
  type Round,
} from '../engine/game.ts'
export const person = (i: number) => visitor(i).name
export const master = (i: number) => masters[i]!.name
export function eventTitle(e: Event) {
  return e.kind === 'order'
    ? `${person(e.a)} orders ${masters[e.shop]!.order} from ${master(e.shop)}.`
    : `${person(e.a)} and ${person(e.b)} discuss ${master(e.shop)}.`
}
export function nightEffect(s: State, e: Event) {
  const d = s[e.shop]!
  if (e.kind === 'order') {
    if (d.worker >= 0) return `${person(d.worker)} delivers. ${person(e.a)} signs and pays 100 ₽.`
    if (open(d)) return `No apprentice. ${person(e.a)} will doubt ${master(e.shop)}.`
    return 'The order lapses unless you send an apprentice or open the shop.'
  }
  const a = d.opinions[e.a],
    b = d.opinions[e.b]
  if (a === b)
    return a === 0
      ? 'Both are undecided. One signature could bring two.'
      : 'They already agree. Nothing changes.'
  if (a === 0 || b === 0) {
    const who = person(a === 0 ? e.a : e.b)
    return `${who} will ${a === 1 || b === 1 ? 'sign the deed' : 'learn of the funeral'}.`
  }
  if (d.worker >= 0) return `${person(d.worker)} proves the shop is real. Both sign.`
  return 'Without an apprentice, the signer backs down. Both will doubt.'
}
export function label(m: Move) {
  if (m.card < 0) return 'Pass the day'
  const place = master(m.shop)
  if (m.card < 4) return `${person(m.card)} signs for ${place}`
  if (m.card <= 11) return `${person(m.card)} works for ${place}`
  if (m.card === 12) return `Copy the ${witnesses[m.a!]!.letter} seal to ${place}`
  if (m.card === 13) return `Trade the ${witnesses[m.a!]!.letter} seal on ${place}`
  if (m.card === 14) return `${person(m.a!)} and ${person(m.b!)} discuss ${place}`
  return `Exchange ${place} and ${master(m.a!)}’s papers`
}
export function choiceText(m: Move) {
  if (m.card === 12) return `Copy ${person(m.a!)}’s seal`
  if (m.card === 13) return `Give up ${person(m.a!)}’s seal`
  if (m.card === 14) return `${person(m.a!)} &amp; ${person(m.b!)}`
  return `Swap with ${master(m.a!)}`
}
export function changes(a: State, b: State) {
  const out: string[] = []
  for (const i of ids) {
    const x = a[i]!,
      y = b[i]!,
      notes: string[] = []
    for (const k of ids)
      if (x.opinions[k] !== y.opinions[k]) {
        const sign = y.opinions[k]
        notes.push(person(k) + (sign === 1 ? ' signs' : sign === -1 ? ' doubts' : ' is undecided'))
      }
    if (x.worker !== y.worker)
      notes.push(y.worker !== -1 ? person(y.worker) + ' joins' : person(x.worker) + ' leaves')
    if (x.receipts !== y.receipts) notes.push('100 ₽ received')
    if (notes.length) out.push(master(i) + ' · ' + notes.join(', ') + '.')
  }
  return out.join(' ') || 'No change.'
}
export function roundText(r: Round) {
  return `<p><b>${label(r.move)} · ${signed(value(r.midday) - value(r.before))}</b><br>${changes(r.before, r.midday)}</p>
    <p><b>${eventTitle(r.event)} ${signed(value(r.after) - value(r.midday))}</b><br>${changes(r.midday, r.after)}</p>`
}
export function blocked(s: State, card: number, shop: number) {
  const v = s[shop]!
  if (card < 4)
    return v.opinions[card] === 1
      ? 'Already signed. A guest can sign each deed once.'
      : 'This guest knows about the funeral. Try a different deed.'
  if (card < 12)
    return v.worker !== -1
      ? 'There’s already an apprentice in that shop.'
      : 'This apprentice has a different trade.'
  if (card === 12) return 'No new seal to copy onto this deed.'
  if (card === 13) return 'You need a seal and two other guests without one.'
  if (card === 14) return 'These guests already agree about this name.'
  return 'There are no different opinions to swap.'
}

// The evening's consequence reads differently after it has already happened.
export function report(r: Round) {
  const e = r.event,
    before = r.midday[e.shop]!,
    after = r.after[e.shop]!
  if (e.kind === 'order') {
    if (before.worker >= 0)
      return `${person(before.worker)} filled ${master(e.shop)}’s order for 100 ₽.`
    if (!open(before)) return `No order for ${master(e.shop)}. The workshop was closed.`
    return `${master(e.shop)} missed the order. ${person(e.a)} doubts him.`
  }
  const listeners = [e.a, e.b].filter((k) => before.opinions[k] !== after.opinions[k])
  if (!listeners.length) return `No one changed their mind about ${master(e.shop)}.`
  const k = listeners[0]!
  return `${person(k)} ${after.opinions[k] === 1 ? 'signed for' : 'heard about the death of'} ${master(e.shop)}.`
}
