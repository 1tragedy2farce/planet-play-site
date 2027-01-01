var e=`import { useState, type ReactNode } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { citySpaces, price, SPACES, works, type Action, type Private, type Public } from './engine'
import { BUILDINGS, GOOD, GOODS, ROLE, type Good } from './town'
import { Barrel, Chip, Colonist, Crop, Doubloon, Front, layCity, Plot, RoleSign, Sign } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Of<T extends Action['type']> = Extract<Action, { type: T }>
const tileName = (t: string) => (t === 'quarry' ? 'Quarry' : GOOD[t as Good].name)
export function Controller(p: Props) { const b = p.board; return <Turn key={\`\${b.round}-\${b.phase}-\${b.role}-\${b.phase === 'mayor' ? '' : \`\${b.queue[0]}-\${b.last?.count ?? 0}\`}\`} {...p} /> }
/** What the role asks of you, with your own island and city one tap away. */
function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [pick, setPick] = useState<number | null>(null)
  const [home, setHome] = useState(false)
  const e = b.estates[me.id]!, over = !!b.end, name = (id: string) => findPlayer(players, id).name, chief = b.picker === me.id
  const of = <T extends Action['type']>(type: T) => legal.filter((a): a is Of<T> => a.type === type), spot = (type: 'man' | 'lift') => legal.filter((a): a is Extract<Action, { where: 'island' | 'city' }> => a.type === type)
  const roles = of('role'), builds = of('build'), pass = of('pass')[0], mayor = myTurn && b.phase === 'mayor'
  const coins = (b1: number) => price(e, b1, chief)
  const main = (text: ReactNode, a: Action | undefined, key?: string, soft = false) => <button key={key} data-move className={\`btn \${soft ? 'btn-soft' : 'btn-main'} w-full !whitespace-normal !px-2 py-2.5 leading-tight\`} disabled={busy || !a} onClick={() => a && act(a)}>{text}</button>
  const skip = (text: string) => pass && <button data-move className="btn btn-line w-full py-2 text-sm" disabled={busy} onClick={() => act(pass)}>{text}</button>
  const line = over ? 'All points are counted' : !myTurn ? (b.phase === 'role' ? \`\${name(b.picker)} chooses a role\` : b.phase === 'mayor' ? 'The others place colonists' : \`\${b.role ? ROLE[b.role].name : ''}: \${name(b.queue[0]!)} is on\`)
    : b.phase === 'role' ? 'Choose a role' : b.phase === 'settler' ? (chief ? 'Settler: take a plantation or a quarry' : 'Settler: take a plantation') : b.phase === 'mayor' ? (e.quay ? \`\${plural(e.quay, 'colonist')} to place. Tap a circle\` : 'Tap a colonist to move them') : b.phase === 'builder' ? (pick !== null ? BUILDINGS[pick]!.text : \`Builder: you have \${plural(e.coins, 'doubloon')}\`) : b.phase === 'craftsman' ? 'Craftsman: one more barrel for you' : b.phase === 'trader' ? 'Trader: sell one barrel?' : b.phase === 'captain' ? 'Captain: load your goods' : 'What do you keep?'
  const TW = 48, TH = 50, CH = 62, spots = layCity(e.city), H = TH * 2 + CH * 2 + 14, mans = spot('man'), lifts = spot('lift')
  const estate = (
    <div className="relative mx-auto w-full" style={{ aspectRatio: \`\${TW * 6} / \${H}\`, maxWidth: 'min(100%, 52dvh)' }}>
      <svg viewBox={\`0 0 \${TW * 6} \${H}\`} className="absolute inset-0 h-full w-full">
        {Array.from({ length: SPACES }, (_, i) => { const t = e.island[i], x = (i % 6) * TW, y = Math.floor(i / 6) * (TH + 2); return <g key={i} transform={\`translate(\${x} \${y})\`}>{t ? <Plot tile={t.tile} on={t.on} w={TW - 2} h={TH} /> : <rect x="1" y="1" width={TW - 4} height={TH - 2} rx="6" fill="#ffffff12" />}</g> })}
        {Array.from({ length: SPACES }, (_, i) => <rect key={i} x={(i % 6) * TW + 1} y={TH * 2 + 9 + Math.floor(i / 6) * (CH + 3)} width={TW - 4} height={CH - 2} rx="6" fill="#ffffff12" />)}
        {e.city.map((c, i) => { const s = spots[i]!; return <g key={c.b} transform={\`translate(\${s.col * TW} \${TH * 2 + 8 + s.row * (CH + 3)})\`}><Front b={c.b} on={c.on} w={TW * s.span - 2} h={CH} /></g> })}
      </svg>
      {mayor && [...e.island.map((t, i) => ({ where: 'island' as const, i, on: t.on, text: tileName(t.tile), x: (i % 6) * TW, y: Math.floor(i / 6) * (TH + 2), w: TW, h: TH })), ...e.city.map((c, i) => ({ where: 'city' as const, i, on: c.on >= BUILDINGS[c.b]!.circles || !e.quay, text: BUILDINGS[c.b]!.name, x: spots[i]!.col * TW, y: TH * 2 + 8 + spots[i]!.row * (CH + 3), w: TW * spots[i]!.span, h: CH }))].map((s) => {
        const a = (s.on ? lifts : mans).find((m) => m.where === s.where && m.i === s.i)
        return a && <button key={\`\${s.where}\${s.i}\`} type="button" data-move aria-label={\`\${s.on ? 'Take a colonist from' : 'Send a colonist to'} \${s.text}\`} disabled={busy} onClick={() => act(a)} className="absolute rounded-md" style={{ left: \`\${(s.x / TW / 6) * 100}%\`, top: \`\${(s.y / H) * 100}%\`, width: \`\${(s.w / TW / 6) * 100}%\`, height: \`\${(s.h / H) * 100}%\` }} />
      })}
    </div>
  )
  const showHome = home || mayor || (!myTurn && !over)
  const b1 = pick !== null && builds.some((a) => a.b === pick) ? pick : null
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="flex min-h-9 items-center justify-center text-center text-[15px] font-bold leading-tight" role="status">{line}</p>
      {!over && <div className="flex items-center justify-between gap-1 rounded-lg bg-(--row) px-2 py-1 text-[15px] font-bold" aria-label="What you have">
        <span className="flex items-center gap-0.5"><svg viewBox="-17 -17 34 34" className="w-5"><Doubloon /></svg>{e.coins}</span><span className="flex items-center gap-0.5"><svg viewBox="-17 -17 34 34" className="w-5"><Chip /></svg>{mine.points}</span>
        {GOODS.map((g, i) => <span key={g} className={\`flex items-center \${e.goods[i] ? '' : 'opacity-35'}\`} aria-label={\`\${e.goods[i]} \${GOOD[g].name}\`}><svg viewBox="-20 -21 40 42" className="w-5"><Barrel of={g} /></svg>{e.goods[i]}</span>)}
        {myTurn && !mayor && <button type="button" onClick={() => setHome(!home)} className="rounded bg-(--quiet) px-1.5 py-0.5 text-xs">{home ? 'Back' : 'Island'}</button>}
      </div>}
      {showHome && estate}
      {myTurn && !home && b.phase === 'role' && <div className="grid grid-cols-2 gap-1.5">{b.roles.map((r, i) => { const ok = roles.some((a) => a.role === r.role); return <button key={r.role} type="button" {...(ok ? { 'data-choice': true } : {})} aria-pressed={pick === i} disabled={busy || !ok} onClick={() => setPick(pick === i ? null : i)} className={\`flex min-w-0 items-center gap-1.5 rounded-xl border-2 bg-(--row) p-1.5 text-left text-sm font-bold \${pick === i ? 'border-(--color-gold)' : 'border-transparent'} \${ok ? '' : 'opacity-40'}\`}><svg viewBox="-26 -26 52 52" className="w-9 shrink-0"><RoleSign role={r.role} /></svg><span className="min-w-0 flex-1 truncate">{ROLE[r.role].name}</span>{r.coins > 0 && ok && <svg viewBox="-17 -17 34 34" className="w-6 shrink-0"><Doubloon n={\`+\${r.coins}\`} /></svg>}</button> })}</div>}
      {myTurn && !home && b.phase === 'builder' && <div className="grid max-h-[40dvh] grid-cols-2 gap-1 overflow-y-auto">{[...builds.map((a) => a.b), ...BUILDINGS.map((_, i) => i).filter((i) => !builds.some((a) => a.b === i))].map((i) => { const ok = builds.some((a) => a.b === i), x = BUILDINGS[i]!, own = e.city.some((c) => c.b === i); return <button key={i} type="button" {...(ok ? { 'data-choice': true } : {})} aria-pressed={pick === i} onClick={() => setPick(pick === i ? null : i)} className={\`flex min-w-0 items-center gap-1 rounded-lg border-2 bg-(--row) p-1 text-left \${pick === i ? 'border-(--color-gold)' : 'border-transparent'} \${ok ? '' : 'opacity-45'}\`}><svg viewBox="-20 -20 40 40" className="w-7 shrink-0 rounded bg-[#FCE1B0]"><Sign b={i} /></svg><span className="min-w-0 flex-1 text-[12px] font-bold leading-[1.1]">{x.name}<span className="block text-[11px] font-semibold text-(--color-haze)">{own ? 'yours' : b.left[i] ? \`\${b.left[i]} left, \${plural(x.points, 'pt')}\` : 'sold out'}</span></span><b className="text-(--color-gold)">{coins(i)}</b></button> })}</div>}
      <div className="mt-auto grid gap-1.5">
        {over ? <Waiting>Look at the TV.</Waiting>
          : !myTurn ? <Waiting>{b.governor === me.id ? 'You are the governor this round.' : \`City \${citySpaces(e)} of \${SPACES}.\`}</Waiting>
            : home ? <p className="text-center text-sm text-(--soft)">City {citySpaces(e)} of {SPACES}. {e.quay ? \`\${plural(e.quay, 'colonist')} without work.\` : ''}</p>
              : b.phase === 'role' ? (pick === null ? <button className="btn btn-main w-full py-3" disabled>Tap a role</button> : <><p className="text-center text-sm leading-snug text-(--soft)">{ROLE[b.roles[pick]!.role].all} <b className="text-(--color-gold)">{ROLE[b.roles[pick]!.role].bonus}</b></p>{main(\`Be the \${ROLE[b.roles[pick]!.role].name}\${b.roles[pick]!.coins ? \`, take \${b.roles[pick]!.coins}\` : ''}\`, roles.find((a) => a.role === b.roles[pick]!.role))}</>)
                : mayor ? <>{of('fill')[0] ? main('Place them for me', of('fill')[0]) : main('Everybody is at work', of('done')[0])}</>
                  : b.phase === 'settler' ? <>
                    <div className="grid grid-cols-3 gap-1.5">{of('tile').map((a) => <button key={a.i} data-move className="btn btn-main min-w-0 flex-col !rounded-xl !px-1 py-1.5 text-sm" disabled={busy} onClick={() => act(a)}><svg viewBox="-22 -24 44 46" className="h-11"><Crop of={b.row[a.i]!} /></svg>{tileName(b.row[a.i]!)}</button>)}{of('quarry').map((a) => <button key="q" data-move className="btn btn-soft min-w-0 flex-col !rounded-xl !px-1 py-1.5 text-sm" disabled={busy} onClick={() => act(a)}><svg viewBox="-22 -24 44 46" className="h-11"><Crop of="quarry" /></svg>Quarry</button>)}</div>
                    {of('hidden')[0] && main('Homestead: draw one unseen first', of('hidden')[0], 'h', true)}{skip('Take nothing')}
                  </>
                    : b.phase === 'builder' ? <>{main(b1 === null ? (pick !== null ? (e.city.some((c) => c.b === pick) ? 'You have that already' : !b.left[pick] ? 'Sold out' : coins(pick) > e.coins ? \`Costs \${coins(pick)}, you have \${e.coins}\` : 'No room in your city') : 'Tap a building') : \`Build \${BUILDINGS[b1]!.name} for \${coins(b1)}\`, builds.find((a) => a.b === b1))}{skip('Build nothing')}</>
                      : b.phase === 'craftsman' ? <div className="grid grid-cols-2 gap-1.5">{of('bonus').map((a) => <button key={a.good} data-move className="btn btn-main flex-col !rounded-xl py-2" disabled={busy} onClick={() => act(a)}><svg viewBox="-20 -21 40 42" className="h-12"><Barrel of={a.good} /></svg>{GOOD[a.good].name}</button>)}</div>
                        : b.phase === 'trader' ? <><div className="grid grid-cols-2 gap-1.5">{of('sell').map((a) => <button key={a.good} data-move className="btn btn-main flex-col !rounded-xl py-2" disabled={busy} onClick={() => act(a)}><svg viewBox="-20 -21 40 42" className="h-12"><Barrel of={a.good} /></svg>{GOOD[a.good].name} for {GOOD[a.good].price + (chief ? 1 : 0) + (works(e, 'stall') ? 1 : 0) + (works(e, 'arcade') ? 2 : 0)}</button>)}</div>{skip('Sell nothing')}</>
                          : b.phase === 'captain' ? <><div className="grid gap-1.5">{GOODS.filter((g) => of('load').some((a) => a.good === g) || of('boat').some((a) => a.good === g)).map((g) => { const k = e.goods[GOODS.indexOf(g)]!; return <div key={g} className="flex items-center gap-1.5 rounded-xl bg-(--row) p-1"><span className="flex w-14 shrink-0 items-center gap-0.5 text-lg font-bold" aria-label={\`\${k} \${g}\`}><svg viewBox="-20 -21 40 42" className="h-9"><Barrel of={g} /></svg>{k}</span><span className="grid flex-1 grid-flow-col gap-1" style={{ gridAutoColumns: 'minmax(0, 1fr)' }}>{of('load').filter((a) => a.good === g).map((a) => { const s = b.ships[a.ship]!, fit = Math.min(k, s.size - s.n); return <button key={a.ship} data-move aria-label={\`Load \${fit} \${g} on the ship of \${s.size}\`} className="btn btn-main min-w-0 flex-col !gap-0 !rounded-lg !px-0.5 py-1 text-sm leading-tight" disabled={busy} onClick={() => act(a)}>Load {fit}<span className="text-[11px] font-semibold">ship of {s.size}</span></button> })}{of('boat').filter((a) => a.good === g).map((a) => <button key="boat" data-move aria-label={\`Ship all \${k} \${g} on your own boat\`} className="btn btn-soft min-w-0 flex-col !gap-0 !rounded-lg !px-0.5 py-1 text-sm leading-tight" disabled={busy} onClick={() => act(a)}>Load {k}<span className="text-[11px] font-semibold">own boat</span></button>)}</span></div> })}</div>{skip('Load nothing')}</>
                            : <div className={\`grid max-h-[50dvh] gap-1.5 overflow-y-auto \${of('keep').length > 6 ? 'grid-cols-2' : ''}\`}>{[...of('keep')].map((a) => ({ a, n: a.kinds.reduce((k, g) => k + e.goods[GOODS.indexOf(g)]!, 0) + (a.one ? 1 : 0) })).sort((x, y) => y.n - x.n).map(({ a, n }, i) => <button key={\`\${a.kinds.join()}-\${a.one}\`} data-move className={\`btn \${i ? 'btn-soft' : 'btn-main'} min-w-0 !whitespace-normal !px-2 py-2 text-[14px] leading-tight\`} disabled={busy} onClick={() => act(a)}>Keep {[...a.kinds.map((g) => \`\${e.goods[GOODS.indexOf(g)]} \${g}\`), ...(a.one ? [\`1 \${a.one}\`] : [])].join(' and ')}<span className="sr-only">, {plural(n, 'barrel')}</span></button>)}</div>}
        {!over && !myTurn && e.quay > 0 && <p className="flex items-center justify-center gap-1 text-sm text-(--color-haze)"><svg viewBox="-14 -15 28 28" className="w-5"><Colonist /></svg>{e.quay} at the quay</p>}
      </div>
    </div>
  )
}
`;export{e as default};