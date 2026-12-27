import '../frame/frame.css'
import './style.css'
import './responsive.css'
import { start } from '../frame/start.ts'
import {
  days,
  ids,
  masters,
  witnesses,
  visitor,
  value,
  worth,
  money,
  signed,
  bonus,
  open,
  seals,
  options,
  levels,
  pass,
  resolve,
  replay,
  makeDeal,
  type State,
  type Level,
  type Move,
  type Mark,
  type Event,
  type Round,
} from '../engine/game.ts'
import { goals, eligible } from '../engine/catalog.ts'
import { icon } from './icons.ts'
import { read, write, fresh, another, won, bestKey } from './session.ts'
import {
  person,
  master,
  eventTitle,
  nightEffect,
  report,
  roundText,
  choiceText,
  label,
  blocked,
} from './text.ts'
import seal from './art/seal.svg'

const page = document.querySelector('main')!
const header = document.querySelector('.mast')!
const modal = document.querySelector('dialog')!
const article = modal.querySelector('article')!
const announce = document.querySelector<HTMLElement>('.announce')!
const toast = document.querySelector<HTMLElement>('#toast')!
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let game = read(),
  deal = makeDeal(game.seed)
let selected: number | null = null,
  pending: Move | null = null,
  component: Move[] = []
let pick: Level = game.level
let tipTimer = 0
let round = replay(deal, game.moves)

const current = () => deal.calendar[game.moves.length]
const currentGoal = () => goals[game.level]
const status = (o: Mark) => (o === 1 ? 'Signed' : o === -1 ? 'Doubts' : 'Undecided')
function face(id: number) {
  return `<span class="face" aria-hidden="true" style="--x:${((id % 4) * 100) / 3}%;--y:${(Math.floor(id / 4) * 100) / 3}%"></span>`
}
function coin(id: number) {
  return `<span class="coin">${face(id)}</span>`
}
function opinion(o: Mark, k: number, changed = false) {
  return `<span class="mark m${o}${changed ? ' changed' : ''}" title="${person(k)} · ${status(o)}">${witnesses[k]!.letter}</span>`
}
function btn(act: string, svg: Parameters<typeof icon>[0], name: string, style = '') {
  return `<button type="button" class="tool ${style}" data-act="${act}" title="${name}" aria-label="${name}">${icon(svg)}<span>${name}</span></button>`
}
header.innerHTML = `<div class="brand"><img src="${seal}" alt=""><h1>Dead Souls</h1></div>
<nav aria-label="Game">${btn('ledger', 'book', 'Ledger') + btn('rules', 'help', 'How to play') + btn('new', 'new', 'New deal')}</nav>`
function show(title: string, html: string) {
  modal.querySelector('h2')!.textContent = title
  article.innerHTML = html
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  modal.querySelector('button')!.focus({ preventScroll: true })
}
function notify(message: string) {
  announce.textContent = toast.textContent = message
  toast.hidden = false
  clearTimeout(tipTimer)
  tipTimer = window.setTimeout(() => (toast.hidden = true), 2800)
}
function rating(i: number, s: State) {
  const d = s[i]!
  return `<div class="entry"><b>${master(i)} · ${masters[i]!.trade}</b><b>${money(worth(s, i))}</b></div>
    <p>${open(d) ? `300 ₽ base + ${money(seals(d))} in seals + ${money(bonus(s, i))} in trade bonuses${d.worker >= 0 ? ' − 100 ₽ in wages' : ''}.` : 'Closed until someone signs.'}${d.receipts ? ' Receipts add ' + money(d.receipts) + '.' : ''}</p>`
}
function inspect(i: number) {
  const s = round.state,
    v = s[i]!,
    m = masters[i]!
  show(
    m.name,
    `<div class="intro">${coin(4 + i)}<div><b>${m.trade} · Deceased</b><p>${m.power}</p></div></div>
  ${rating(i, s)}
  <h3>Witnesses</h3>${ids.map((k) => `<div class="guest">${coin(k)}<b>${person(k)}</b><span>${status(v.opinions[k]!)}</span>${opinion(v.opinions[k]!, k)}</div>`).join('')}
  <h3>Workshop</h3><p>${v.worker === -1 ? 'No apprentice. An unstaffed shop cannot fill an order or defend a signature against a doubter.' : person(v.worker) + ' can fill orders and settle disputes in the shop’s favor.'}</p>
  <h3>Still to come</h3>${deal.calendar.map(({ event }, n) => (n >= game.moves.length && event.shop === i ? `<p>Day ${n + 1} · ${eventTitle(event)}</p>` : '')).join('') || '<p>No more visits.</p>'}`,
  )
}
function inspectVisitor(i: number) {
  const v = visitor(i)
  show(
    v.name,
    `<div class="intro">${coin(i)}<div><b>${v.role}</b><p>${v.detail}</p></div></div>` +
      (i < 4
        ? ids
            .map(
              (k) =>
                `<div class="guest">${coin(k + 4)}<b>${master(k)}</b>${status(round.state[k]!.opinions[i]!)}${opinion(round.state[k]!.opinions[i]!, i)}</div>`,
            )
            .join('')
        : '') +
      `<button class="primary" data-act="choose" data-id="${i}" ${options(round.state, i).length ? '' : 'disabled'}>${options(round.state, i).length ? 'Choose ' + v.name : 'No legal play'}</button>`,
  )
}
function summary(s: State) {
  return `<div class="tally">${ids.map((i) => rating(i, s)).join('')}</div>`
}
function rules() {
  show(
    'How to play',
    `<div class="intro">${coin(15)}<div><b>You are Chichikov.</b><p>You bought the names of four dead craftsmen still on the census. The bank will lend against their workshops if the town believes in them.</p></div></div>
  <h3>Reach ${money(currentGoal())} after night ten</h3>
  <p>Each morning, tap a visitor in your hand and then a village deed. You can also drag the visitor onto the deed. Review the outcome, then end the day. A new hand arrives tomorrow.</p>
  <p>For a first move on deal 1, play the Postmaster on Mikheyev. At supper, Korobochka will follow his lead. Send Fedya to fill the carriage order on day two.</p>
  <h3>Read a deed</h3>
  <p>Tap any deed before choosing a visitor to see the trade bonus, witnesses and upcoming orders. Hold a card or press I for details.</p>
  <div class="legendfull">${opinion(1, 0)} Signed ${opinion(0, 1)} Undecided ${opinion(-1, 2)} Doubts</div>
  <p>The letters are P for the Postmaster, A for Alexei, K for Korobochka and S for Sobakevich. Each keeps a separate opinion about each man. A doubter remembers the funeral.</p>
  <h3>Three kinds of visitors</h3>
  <p><b>Witnesses</b> sign deeds. Guests usually sign only if undecided. Their special abilities apply when played from your hand.</p>
  <p><b>Apprentices</b> work in either of the two trades printed on their card. One per shop. A returning worker can move to an empty shop, leaving the first unstaffed.</p>
  <p><b>Intrigues</b> let you copy or trade seals, invite two guests to dinner or exchange two sets of papers. Choose a deed to see all the options.</p>
  <h3>Every evening</h3>
  <p><b>Dinner.</b> An undecided guest adopts the other’s view. If a signer meets a doubter, both sign when a worker is present. Otherwise both doubt. Guests who agree stay that way.</p>
  <p><b>Order.</b> An apprentice delivers, earns a permanent 100 ₽ and wins the customer’s seal, even if the shop was closed. At an open but empty shop, the customer becomes a doubter. A closed and empty shop is ignored.</p>
  <h3>What the bank counts</h3>
  <p>One seal opens a shop. It is worth 300 ₽ plus 100 ₽ per seal and its trade bonus, less 100 ₽ in wages if staffed. Closing a shop removes this value. Delivery receipts always count. Only the final total matters.</p>
  <p>Open the ledger for past turns and all future visitors. Undo works even after a verdict. Games and best results are saved on this device when storage is available.</p>
  <button class="primary" data-act="close">Back to the village</button>`,
  )
}
function newDialog() {
  show(
    'New deal',
    `<p>Choose the bank’s terms. Your present game stays until you start another.</p>
    <div class="levels">${levels.map((l, i) => `<button data-act="level" data-id="${i}" aria-pressed="${i === pick}"><b>${l}</b><span>${money(goals[i]!)}</span><small>${won(game, i as Level).length} / ${eligible(i as Level).length} won</small></button>`).join('')}</div>
    <p>${['Learn which signatures to protect.', 'Plan for dinners and commissions.', 'A narrow margin. Every seal counts.'][pick]}</p>
    <button class="primary" data-act="shuffle">Deal a new village</button>
    <button class="secondary" data-act="retry" ${eligible(pick).includes(deal.seed) ? '' : 'disabled'}>Replay deal ${deal.seed} · ${levels[pick]}</button>
    <button class="secondary" data-act="first">Play the opening deal</button>
    <p class="dim">Best result on this deal · ${game.best[bestKey(game)] == null ? 'Unfinished' : money(game.best[bestKey(game)]!)}</p>`,
  )
}
function ledger(now = false) {
  const n = game.moves.length
  show(
    'The ledger',
    `<div class="entry"><b>Deal ${deal.seed} · ${levels[game.level]}</b><b>${money(value(round.state))} / ${money(currentGoal())}</b></div>
    <details><summary>How the bank values your village</summary>${summary(round.state)}</details>
    ${deal.calendar
      .map(({ hand, event }, i) => {
        const r = round.rounds[i]
        return `<section class="record ${i === n ? 'today' : ''}" id="record${i}"><h3>Day ${i + 1}${i === n ? ' · Today' : ''} ${r ? '<span>' + money(value(r.after)) + '</span>' : ''}</h3>
        ${r ? roundText(r) : `<p><b>${eventTitle(event)}</b></p><p class="visitors">${hand.map((c) => person(c)).join(' · ')}</p>`}</section>`
      })
      .join('')}
    <button class="secondary" data-act="close">Back to the village</button>`,
  )
  if (now) article.querySelector('.today')?.scrollIntoView({ block: 'start' })
}
function verdict() {
  pick = game.level
  const s = round.state,
    total = value(s),
    win = total >= currentGoal()
  const receipts = s.reduce((sum, d) => sum + d.receipts, 0)
  const quote = !win
    ? 'The bank would like to meet the proprietors. My carriage leaves at dawn.'
    : receipts >= 3
      ? 'I invented a village to raise a mortgage. Now the village wants a school.'
      : receipts === 0
        ? 'A model village. No noise, no wages, not a single complaint from a proprietor.'
        : 'The workshops do a fine trade. The masters themselves are seldom seen.'
  show(
    win ? 'Mortgage granted' : 'Mortgage refused',
    `<div class="intro">${coin(15)}<div><b>${money(total)} of ${money(currentGoal())}</b><p>“${quote}”</p></div></div>
  <p>${s.filter(open).length} workshops open · ${receipts} orders delivered</p>
  <div class="choices"><button data-act="undo">Undo</button><button data-act="ledger">Ledger</button><button data-act="retry">Replay</button></div>
  <button class="primary" data-act="new">New deal</button>${summary(s)}`,
  )
}
function deed(i: number, s: State, legal: Move[], r: Round | null) {
  const m = masters[i]!,
    d = s[i]!,
    worker = d.worker,
    base = round.state[i]!
  const pick = selected !== null && selected >= 0,
    can = legal.some((x) => x.shop === i)
  const chosen = pending && (pending.shop === i || (pending.card === 15 && pending.a === i))
  const price = worth(s, i),
    change = price - worth(round.state, i)
  const cls = chosen ? 'chosen' : pick ? (can ? 'available' : 'unavailable') : ''
  const marks = ids
    .map((k) => opinion(d.opinions[k]!, k, d.opinions[k] !== base.opinions[k]))
    .join('')
  const description = ids.map((k) => person(k) + ' ' + status(d.opinions[k]!)).join(', ')
  return `<button data-act="deed" data-id="${i}" style="--n:${i}" class="card deed ${cls}" aria-label="${m.name}, ${m.trade}, ${money(price)}. ${description}. ${worker >= 0 ? person(worker) : 'No apprentice'}. ${pick && can ? 'Play here' : 'View deed'}">
    <span class="portrait">${face(i + 4)}
    <span class="price ${price > 0 ? 'active' : ''} ${r && change ? 'change' : ''}">${money(price)}</span>
    ${worker !== -1 ? `<span class="staff" title="${person(worker)} works here">${coin(worker)}</span>` : ''}</span>
    <span class="cardname">${m.name}</span><span class="trade">${m.trade}</span>
    <span class="stamps">${marks}</span></button>`
}
function visitorCard(id: number, n: number) {
  const v = visitor(id),
    chosen = selected === id,
    legal = options(round.state, id).length
  return `<button class="card visitor ${chosen ? 'chosen' : ''} ${legal ? '' : 'unavailable'}" style="--n:${n};--tilt:${[-2.2, -0.8, 0.8, 2.2][n]}deg" data-act="visitor" data-id="${id}" aria-pressed="${chosen}" aria-label="${v.name}. ${v.detail}${legal ? '' : ' No legal play.'}">
    <span class="portrait">${face(id)}<span class="type t${id < 4 ? 'w' : id < 12 ? 'h' : 'i'}">${id < 4 ? witnesses[id]!.letter : icon(id < 12 ? 'hammer' : 'intrigue')}</span></span>
    <span class="cardname">${v.name}</span><span class="effect">${v.text}</span></button>`
}
function night(e: Event, s: State) {
  return `<button class="night" data-act="calendar" aria-label="Tonight. ${eventTitle(e)} Open calendar">
    <span class="pair">${coin(e.a)}${e.kind === 'dinner' ? coin(e.b) : coin(e.shop + 4)}</span>
    <span class="eventtext"><span class="kicker">${icon('moon')} Tonight · ${e.kind === 'dinner' ? 'Dinner' : 'Order'}</span>
    <strong>${eventTitle(e)}</strong><span class="effectNight">${nightEffect(s, e)}</span></span>
    <span class="calendar">${icon('day')}</span>
  </button>`
}
function action(r: Round | null) {
  if (!current())
    return `<h3>${value(round.state) >= currentGoal() ? 'Mortgage granted' : 'Mortgage refused'}</h3><button class="primary" data-act="verdict">Read the verdict</button>`
  if (r) {
    const delta = value(r.after) - value(r.before)
    return `<div class="actiontext"><div class="kicker">Day’s outcome · ${signed(delta)}</div>
    <b>${label(r.move)}</b><p class="result">${nightEffect(r.midday, r.event)}</p><p class="breakdown">Play ${signed(value(r.midday) - value(r.before))} · Evening ${signed(value(r.after) - value(r.midday))}</p></div>
    <div class="twobuttons"><button class="cancel" data-act="cancel">Cancel</button><button class="primary" data-act="end">${game.moves.length === 9 ? 'Face the bank' : 'End day'}</button></div>`
  }
  if (selected !== null) {
    const v = visitor(selected)
    return `<div class="actiontext"><div class="kicker">${v.role}</div><b>${v.name} · Choose a deed</b><p>${v.detail}</p></div>
    <button class="cancel" data-act="cancel">Cancel</button>`
  }
  const last = round.rounds.at(-1)
  return `<div class="actiontext">${last ? `<div class="kicker">Yesterday · ${signed(value(last.after) - value(last.before))}</div><p>${report(last)}</p>` : `<div class="kicker">Chichikov’s plan</div><p>The craftsmen are dead. Convince the bank their workshops are thriving.</p>`}
    <b>Play a card from your hand on a deed.</b></div>
    ${game.seed === 1 && !last ? '<button class="advice" data-act="advice">Preview a first move</button>' : ''}`
}
function render(motion: 'all' | 'hand' | 'none' = 'none') {
  round = replay(deal, game.moves)
  const d = current(),
    over = !d,
    legal = selected === null ? [] : options(round.state, selected)
  const r = pending && d ? resolve(round.state, d, pending) : null
  const s = r ? r.after : round.state,
    total = value(s)
  const focus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const fid = focus?.dataset.id,
    fa = focus?.dataset.act
  page.className =
    (motion === 'all' ? 'deal-all ' : motion === 'hand' ? 'deal-hand ' : '') +
    (selected !== null ? 'selecting ' : '') +
    (r ? 'previewing ' : '') +
    (over ? 'finished' : '')
  page.innerHTML = `<section class="score">
    <div class="bank">${icon('bank')}<span>${r ? 'After tonight' : 'Mortgage'}</span><button class="timetag" data-act="calendar">${icon('day')} Day ${Math.min(days, game.moves.length + 1)} of 10</button></div>
    <div class="figures"><strong>${money(total)}</strong><span> / ${money(currentGoal())}</span></div>
    <div class="bar" aria-hidden="true"><span style="width:${Math.min(100, (total / currentGoal()) * 100)}%"></span></div>
    <div class="byline">${levels[game.level]} · Deal ${deal.seed}<b>${total >= currentGoal() ? 'Target met' : money(currentGoal() - total) + ' to go'}</b></div>
    </section>
    <section class="village"><div class="heading"><h2>${r ? 'After tonight' : 'Village deeds'}</h2>
    <button class="key" data-act="rules"><span class="dot solid">✓</span> Signed <span class="dot slash"></span> Doubts ${icon('info')}</button></div>
    <div class="row">${ids.map((i) => deed(i, s, legal, r)).join('')}</div></section>
    ${d ? night(d.event, r?.midday ?? round.state) : ''}
    <section class="players"><div class="heading"><h2>${d ? 'Your hand' : 'The final register'}</h2>
    <div class="turntools"><button data-act="undo" ${game.moves.length || selected !== null ? '' : 'disabled'}>${icon('undo')} Undo</button>
    ${d ? '<button data-act="pass">' + icon('next') + ' Pass</button>' : ''}</div></div>
    ${d ? `<div class="row">${d.hand.map(visitorCard).join('')}</div>` : `<div class="final">${coin(15)}<div><h2>${total >= currentGoal() ? 'Mortgage granted' : 'Mortgage refused'}</h2><p>${money(total)} of ${money(currentGoal())}</p></div><button class="primary" data-act="new">New deal</button></div>`}</section>
    <section class="action">${action(r)}</section>`
  if (fa && focus && !focus.isConnected) {
    const sel = '[data-act="' + fa + '"]' + (fid ? '[data-id="' + fid + '"]' : '')
    page.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true })
  }
  if (r)
    announce.textContent =
      label(r.move) + '. ' + money(total) + ' after tonight. ' + nightEffect(r.midday, r.event)
  else if (selected !== null) announce.textContent = person(selected) + '. Choose a deed.'
  else
    announce.textContent =
      'Day ' +
      Math.min(days, game.moves.length + 1) +
      '. ' +
      money(total) +
      '. ' +
      (d ? eventTitle(d.event) : 'The game is over.')
}

function reset() {
  pending = null
  selected = null
}
function save() {
  if (!write(game)) notify('Storage unavailable. This session is temporary.')
}
function restart(g: ReturnType<typeof fresh>) {
  modal.close()
  game = g
  deal = makeDeal(game.seed)
  reset()
  save()
  render('all')
  page.scrollTop = 0
  window.scrollTo(0, 0)
}
function select(id: number) {
  if (!current()?.hand.includes(id)) return
  if (!options(round.state, id).length) return inspectVisitor(id)
  pending = null
  selected = selected === id ? null : id
  render()
}
function target(i: number) {
  if (selected === null || selected === -1) return inspect(i)
  const valid = options(round.state, selected).filter((m) => m.shop === i)
  if (!valid.length) {
    notify(blocked(round.state, selected, i))
    return
  }
  if (valid.length > 1 || selected >= 12) {
    component = valid
    const d = current()!
    show(
      person(selected) + ' · ' + master(i),
      `<p>${visitor(selected).detail}</p>
      <p class="dim">Totals include tonight’s visit.</p>
      <div class="opts">${valid
        .map((m, n) => {
          const r = resolve(round.state, d, m)
          return `<button data-act="option" data-id="${n}"><span>${choiceText(m)}</span><b>${money(value(r.after))}</b></button>`
        })
        .join('')}</div>`,
    )
  } else {
    pending = valid[0]!
    render()
  }
}
function commit() {
  if (!pending || !current()) return
  const m = pending
  const r = resolve(round.state, current()!, m)
  const src = page.querySelector<HTMLElement>('[data-act="visitor"][data-id="' + m.card + '"]')
  const dest = page.querySelector<HTMLElement>('[data-act="deed"][data-id="' + m.shop + '"]')
  if (src && dest && !reduce.matches) {
    const a = src.getBoundingClientRect(),
      b = dest.getBoundingClientRect()
    const clone = src.cloneNode(true) as HTMLElement
    clone.inert = true
    clone.removeAttribute('data-act')
    clone.classList.add('flying')
    clone.style.cssText = `position:fixed;top:${a.top}px;left:${a.left}px;width:${a.width}px;height:${a.height}px;--tilt:0deg`
    document.body.append(clone)
    clone.animate(
      [
        { transform: 'translate(0,0) rotate(-3deg)' },
        { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(.74)`, opacity: 0 },
      ],
      { duration: 370, easing: 'ease-out' },
    ).onfinish = () => clone.remove()
  }
  game.moves.push(m)
  reset()
  save()
  render('hand')
  if (!current()) verdict()
  else {
    const delta = value(r.after) - value(r.before)
    announce.textContent = `${label(m)}. ${signed(delta)}. Day ${game.moves.length + 1}. ${eventTitle(current()!.event)}`
    if (!reduce.matches)
      page.querySelectorAll<HTMLElement>('.deed').forEach((el, i) => {
        if (worth(r.after, i) !== worth(r.before, i) || r.after[i] !== r.before[i])
          el.animate([{ filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], {
            duration: 640,
          })
      })
  }
}
function activate(act: string, id: number) {
  switch (act) {
    case 'end':
      commit()
      break
    case 'pass':
      selected = -1
      pending = pass
      render()
      break
    case 'cancel':
      reset()
      render()
      break
    case 'undo':
      modal.close()
      if (selected !== null) reset()
      else game.moves.pop()
      save()
      render()
      break
    case 'visitor':
      select(id)
      break
    case 'choose':
      modal.close()
      selected = null
      select(id)
      break
    case 'deed':
      target(id)
      break
    case 'option':
      pending = component[id]!
      modal.close()
      render()
      break
    case 'ledger':
      ledger()
      break
    case 'calendar':
      ledger(true)
      break
    case 'rules':
      rules()
      break
    case 'new':
      pick = game.level
      newDialog()
      break
    case 'close':
      modal.close()
      break
    case 'level':
      pick = id as Level
      newDialog()
      break
    case 'retry':
      restart(fresh(game.seed, pick, game.best))
      break
    case 'first':
      restart(fresh(1, 1, game.best))
      break
    case 'shuffle':
      restart(another(game, pick))
      break
    case 'verdict':
      verdict()
      break
    case 'advice':
      select(0)
      target(0)
      break
  }
}
// Touch, mouse and pen all use the same hit test. A tap never ends a turn.
let ignoreClickUntil = 0
document.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  if (el === modal) {
    const b = modal.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      modal.close()
    return
  }
  const button = el.closest<HTMLElement>('[data-act]')
  if (!button || button.closest('.flying')) return
  if (e.detail && performance.now() < ignoreClickUntil) {
    e.preventDefault()
    return
  }
  toast.hidden = true
  activate(button.dataset.act!, Number(button.dataset.id))
})
function inspectCard(el: HTMLElement) {
  const id = Number(el.dataset.id)
  if (el.dataset.act === 'deed') inspect(id)
  else inspectVisitor(id)
}
document.addEventListener('keydown', (e) => {
  if (modal.open) return
  if (e.key === 'Escape') {
    reset()
    render()
  }
  const card = (e.target as HTMLElement)?.closest<HTMLElement>('.card')
  if (e.key.toLowerCase() === 'i' && card) inspectCard(card)
})
page.addEventListener('contextmenu', (e) => {
  if ((e.target as HTMLElement).closest('.card')) e.preventDefault()
})
page.addEventListener('pointerdown', (e) => {
  const source = (e.target as HTMLElement).closest<HTMLElement>('button.card')
  if (!source || e.button !== 0 || !e.isPrimary) return
  ignoreClickUntil = 0
  const canDrag = source.dataset.act === 'visitor',
    card = Number(source.dataset.id)
  const startX = e.clientX,
    startY = e.clientY,
    rect = source.getBoundingClientRect()
  let clone: HTMLElement | null = null,
    held = false,
    landing: HTMLElement | null = null
  const hold = setTimeout(() => {
    held = true
    inspectCard(source)
    ignoreClickUntil = performance.now() + 450
  }, 490)
  function move(ev: PointerEvent) {
    if (ev.pointerId !== e.pointerId || held) return
    const x = ev.clientX - startX,
      y = ev.clientY - startY
    if (!clone && Math.hypot(x, y) < 9) return
    clearTimeout(hold)
    if (!canDrag) return
    if (!clone) {
      clone = source!.cloneNode(true) as HTMLElement
      clone.inert = true
      clone.removeAttribute('data-act')
      clone.className = 'card visitor flying chosen'
      clone.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;--tilt:0deg`
      document.body.append(clone)
      source!.classList.add('dragging')
      const moves = options(round.state, card)
      for (const el of page.querySelectorAll<HTMLElement>('.deed')) {
        if (moves.some((m) => m.shop === Number(el.dataset.id))) el.classList.add('target')
      }
    }
    clone.style.transform = `translate(${x}px,${y - 12}px) rotate(-4deg) scale(.95)`
    landing?.classList.remove('over')
    landing =
      document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('.deed') ?? null
    landing?.classList.add('over')
  }
  function finish(ev: PointerEvent) {
    if (e.pointerId !== ev.pointerId) return
    clearTimeout(hold)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', finish)
    window.removeEventListener('pointercancel', finish)
    if (held || clone) ignoreClickUntil = performance.now() + 100
    if (!clone) return
    clone.remove()
    source!.classList.remove('dragging')
    for (const el of page.querySelectorAll('.target,.over')) el.classList.remove('target', 'over')
    if (ev.type === 'pointerup' && landing) {
      selected = null
      select(card)
      if (!modal.open) target(Number(landing.dataset.id))
    }
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', finish)
  window.addEventListener('pointercancel', finish)
})
pick = game.level
render(game.moves.length ? 'none' : 'all')
start()
