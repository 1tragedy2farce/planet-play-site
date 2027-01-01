var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { clock, useSeconds, Waiting } from '../../kit/ui'
import type { ControllerProps } from '../../views'
import type { Action, Private, Public } from './engine'
import { nameOf, POWER_NAMES, provOf, type Loc, type Prov } from './europe'
import { MAP, SPOTS } from './map'
import { Europe, FLAG, Seal, Token } from './pieces'
import type { Order, Unit } from './resolve'

type Props = ControllerProps<Public, Private, Action>
const KINDS = ['move', 'support', 'convoy'] as const
/** An order in few words, for the list of your units. */
const short = (o: Order | undefined) => (!o ? 'no order, holds' : o.do === 'hold' ? 'holds' : o.do === 'move' ? \`to \${nameOf(o.to)}\${o.via ? ' via convoy' : ''}\` : o.do === 'convoy' ? \`convoys \${nameOf(o.from)} to \${nameOf(o.to)}\` : o.from === o.to ? \`supports \${nameOf(o.from)}\` : \`supports \${nameOf(o.from)} to \${nameOf(o.to)}\`)
const Icon = ({ u, size = 'w-9' }: { u: Unit; size?: string }) => <svg viewBox="-20 -18 40 41" className={\`\${size} shrink-0\`}><Token kind={u.kind} power={u.power} /></svg>
function Near({ b, at, marks, onPick, tall }: { b: Public; at: Loc; marks: readonly Prov[]; onPick?: (p: Prov) => void; tall?: boolean }) {
  const pts = [SPOTS[at], ...marks.map((m) => SPOTS[m])]
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const w = Math.min(MAP.w, Math.max(300, Math.max(...xs) - Math.min(...xs) + 110)), h = Math.max(w * (tall ? 0.75 : 0.56), Math.min(Math.max(...ys) - Math.min(...ys) + 110, w * 0.8))
  const x = Math.max(0, Math.min(MAP.w - w, (Math.max(...xs) + Math.min(...xs)) / 2 - w / 2)), y = Math.max(0, Math.min(MAP.h - h, (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2))
  return <svg viewBox={\`\${x} \${y} \${w} \${h}\`} className="w-full rounded-lg border border-(--edge)" style={{ maxHeight: tall ? '40dvh' : '30dvh' }} aria-hidden><Europe big owner={b.owner} units={b.units} focus={at} marks={marks} onPick={onPick} closed={b.closed} /></svg>
}

export function Controller(p: Props) { return <Turn key={\`\${p.board.n}\`} {...p} /> }
function Turn({ board: b, mine, me, myTurn, busy, act }: Props) {
  const left = useSeconds(b.left, \`\${b.n}\`)
  const [at, setAt] = useState<Prov | null>(null)
  const [tab, setTab] = useState<(typeof KINDS)[number]>('move')
  const [helped, setHelped] = useState<Prov | null>(null)
  const own = b.powers[me.id]!
  const units = b.units.filter((u) => own.includes(u.power))
  const unit = units.find((u) => provOf(u.at) === at)
  const list = mine.choices.find((c) => c.at === at)?.list ?? []
  const send = (order: Order) => { if (!at) return; act({ type: 'order', at, order }); setAt(null); setHelped(null) }
  const time = b.config.minutes > 0 && b.phase !== 'done' ? \` \${clock(left)} left.\` : ''
  const Head = ({ children }: { children: React.ReactNode }) => <p className="flex min-h-9 items-center justify-center text-center text-[15px] font-bold leading-tight" role="status">{children}</p>
  const flags = <div className="flex justify-center gap-1.5">{own.map((x) => <span key={x} className="rounded-md px-2 py-0.5 text-sm font-bold text-white" style={{ background: FLAG[x].hex }}>{POWER_NAMES[x]} {b.count[x]}★</span>)}</div>

  if (b.phase === 'done') return <div className="flex flex-1 flex-col gap-3">{flags}<Waiting>Look at the TV.</Waiting></div>
  if (b.phase === 'retreats' && myTurn) {
    const due = b.beaten.filter((x) => own.includes(x.unit.power) && !mine.retreats.some((r) => r.unit.at === x.unit.at))
    const x = due[0]!
    return <div className="flex flex-1 flex-col gap-2"><Head>Your {x.unit.kind === 'A' ? 'Army' : 'Fleet'} in {nameOf(x.unit.at)} is dislodged. Where does it retreat?{time}</Head><Near b={b} at={x.unit.at} marks={x.to.map(provOf)} /><div className="mt-auto grid max-h-[40dvh] grid-cols-2 gap-1.5 overflow-y-auto">{x.to.map((to) => <button key={to} data-move className="btn btn-main min-w-0 !whitespace-normal !px-1 py-2 text-sm leading-tight" disabled={busy} onClick={() => act({ type: 'retreat', at: provOf(x.unit.at), to })}>{nameOf(to)}</button>)}</div><button data-move className="btn btn-line w-full py-2 text-sm" disabled={busy} onClick={() => act({ type: 'retreat', at: provOf(x.unit.at), to: null })}>Disband it</button></div>
  }
  if (b.phase === 'units' && myTurn) {
    const c = mine.changes[0]!
    return (
      <div className="flex flex-1 flex-col gap-2">{flags}
        <Head>{c.n > 0 ? \`\${POWER_NAMES[c.power]} may build \${plural(c.n, 'unit')}.\` : \`\${POWER_NAMES[c.power]} must disband \${plural(-c.n, 'unit')}.\`}{time}</Head>
        <div className="grid max-h-[58dvh] gap-1.5 overflow-y-auto">{c.sites.map((s) => c.n < 0
          ? (() => { const u = b.units.find((v) => provOf(v.at) === s)!; return <button key={s} data-move className="btn btn-soft w-full !justify-start gap-2 !px-2 py-1.5 text-base" disabled={busy} onClick={() => act({ type: 'disband', at: s })}><Icon u={u} />Disband {nameOf(u.at)}</button> })()
          : <div key={s} className="grid gap-1 rounded-xl bg-(--row) p-1.5"><b className="px-1 text-sm">{nameOf(s)}</b><div className="flex gap-1.5">{[{ kind: 'A' as const, at: s as Loc }, ...BUILD_F(s)].map((x) => <button key={\`\${x.kind}\${x.at}\`} data-move className="btn btn-main min-w-0 flex-1 flex-col !gap-0.5 !px-1 py-1.5 text-sm leading-tight" disabled={busy} onClick={() => act({ type: 'build', power: c.power, kind: x.kind, at: x.at })}><Icon u={{ power: c.power, kind: x.kind, at: x.at }} size="w-7" />{x.kind === 'A' ? 'Army' : x.at.includes('/') ? \`Fleet \${x.at.slice(4).toUpperCase()}\` : 'Fleet'}</button>)}</div></div>)}</div>
        {c.n > 0 && <button data-move className="btn btn-line mt-auto w-full py-2 text-sm" disabled={busy} onClick={() => act({ type: 'waive', power: c.power })}>Build no more for {POWER_NAMES[c.power]}</button>}
      </div>
    )
  }
  if (!myTurn) {
    return (
      <div className="flex flex-1 flex-col gap-2">{flags}
        {b.phase === 'orders' && b.ready.includes(me.id) ? <><svg viewBox="-34 -34 68 68" className="mx-auto w-16"><Seal /></svg><Waiting>Sealed. Waiting for {plural(b.active.length, 'other player')}.</Waiting><ul className="grid gap-1 overflow-y-auto text-sm">{units.map((u) => <li key={u.at} className="flex items-center gap-2 rounded-lg bg-(--row) px-2 py-1"><Icon u={u} size="w-7" /><span><b>{nameOf(u.at)}</b> {short(mine.orders[provOf(u.at)])}</span></li>)}</ul></>
          : <Waiting>{units.length ? 'The others are choosing.' : 'You have no units left. Watch how it ends.'}</Waiting>}
      </div>
    )
  }
  const kinds = KINDS.filter((k) => list.some((o) => o.do === k))
  const kind = kinds.includes(tab) ? tab : (kinds[0] ?? 'move')
  const moves = list.filter((o) => o.do === 'move')
  const pairs = list.flatMap((o) => (o.do === kind && (o.do === 'support' || o.do === 'convoy') ? [o] : []))
  const helps = [...new Set(pairs.map((o) => o.from))]
  const chosen = helped && helps.includes(helped) ? helped : null
  const marks = kind === 'move' ? moves.map((o) => (o.do === 'move' ? provOf(o.to) : 'adr')) : chosen ? pairs.filter((o) => o.from === chosen).map((o) => o.to) : helps
  const free = units.filter((u) => !mine.orders[provOf(u.at)]).length
  return (
    <div className="flex flex-1 flex-col gap-2">
      {!unit ? <>
        {flags}<Head>Tap a unit to give it an order.{time}</Head>
        <div className="grid max-h-[56dvh] gap-1.5 overflow-y-auto">{units.map((u) => <button key={u.at} type="button" data-choice onClick={() => { setAt(provOf(u.at)); setTab('move') }} className="flex items-center gap-2 rounded-xl border-2 border-transparent bg-(--row) px-2 py-1 text-left"><Icon u={u} /><span className="min-w-0 flex-1 leading-tight"><b className="block truncate">{nameOf(u.at)}</b><span className={\`block text-sm leading-tight \${mine.orders[provOf(u.at)] ? 'text-(--color-gold)' : 'text-(--color-haze)'}\`}>{short(mine.orders[provOf(u.at)])}</span></span></button>)}</div>
      </> : <>
        <div className="flex items-center gap-2"><Icon u={unit} /><b className="min-w-0 flex-1 leading-tight">{unit.kind === 'A' ? 'Army' : 'Fleet'} {nameOf(unit.at)}</b><button type="button" onClick={() => { setAt(null); setHelped(null) }} className="rounded-lg bg-(--quiet) px-3 py-1.5 text-sm font-bold">Back</button></div>
        <Near b={b} at={unit.at} marks={[...new Set(marks)]} />
        <div className="grid auto-cols-fr grid-flow-col gap-1">{kinds.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setTab(k); setHelped(null) }} className={\`rounded-lg py-1.5 text-sm font-bold \${kind === k ? 'bg-(--color-gold) text-(--ink)' : 'bg-(--row)'}\`}>{k === 'move' ? 'Move' : k === 'support' ? 'Support' : 'Convoy'}</button>)}<button data-move className="rounded-lg bg-(--quiet) py-1.5 text-sm font-bold" disabled={busy} onClick={() => send({ do: 'hold' })}>Hold</button></div>
        <div className="grid max-h-[30dvh] grid-cols-2 gap-1.5 overflow-y-auto">
          {kind === 'move' ? moves.map((o) => o.do === 'move' && <button key={\`\${o.to}\${o.via ? 'v' : ''}\`} data-move className="btn btn-soft min-w-0 !whitespace-normal !px-1 py-2 text-sm leading-tight" disabled={busy} onClick={() => send(o)}>{nameOf(o.to)}{o.via ? ' via convoy' : ''}</button>)
            : chosen === null ? helps.map((f) => { const u = b.units.find((v) => provOf(v.at) === f)!; return <button key={f} type="button" data-choice onClick={() => setHelped(f)} className="flex min-w-0 items-center gap-1.5 rounded-xl bg-(--row) p-1.5 text-left text-sm font-bold leading-tight"><Icon u={u} size="w-7" />{nameOf(u.at)}</button> })
              : <>{pairs.filter((o) => o.from === chosen).map((o) => <button key={o.to} data-move className="btn btn-soft min-w-0 !whitespace-normal !px-1 py-2 text-sm leading-tight" disabled={busy} onClick={() => send(o)}>{o.from === o.to ? 'to stay there' : \`to \${nameOf(o.to)}\`}</button>)}<button type="button" onClick={() => setHelped(null)} className="rounded-xl bg-(--quiet) py-2 text-sm font-bold">Another unit</button></>}
        </div>
        {kind !== 'move' && <p className="text-center text-sm text-(--soft)">{chosen ? \`\${kind === 'support' ? 'Support' : 'Convoy'} \${nameOf(chosen)}\` : kind === 'support' ? 'Whom does it support?' : 'Which Army does it carry?'}</p>}
      </>}
      <div className="mt-auto grid gap-1.5">
        <button data-move className="btn btn-main w-full flex-col !gap-0 py-2" disabled={busy} onClick={() => act({ type: 'ready' })}>Seal my orders{free > 0 && <span className="text-xs font-semibold">{plural(free, 'unit')} without orders will hold</span>}</button>
        {!unit && <button data-move className="btn btn-line w-full py-1.5 text-sm" disabled={busy} onClick={() => act({ type: 'draw', want: !b.draw.includes(me.id) })}>{b.draw.includes(me.id) ? 'Take back your offer of a draw' : \`Offer a draw\${b.draw.length ? \` (\${b.draw.length} already do)\` : ''}\`}</button>}
      </div>
    </div>
  )
}
const BUILD_F = (p: Prov): { kind: 'F'; at: Loc }[] => (p === 'stp' ? [{ kind: 'F', at: 'stp/nc' }, { kind: 'F', at: 'stp/sc' }] : ['bud', 'vie', 'mos', 'war', 'par', 'mun'].includes(p) ? [] : [{ kind: 'F', at: p }])
`;export{e as default};