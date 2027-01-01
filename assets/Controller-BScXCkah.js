var e=`import { useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { camelName, standings, type Action, type Camel, type Private, type Public } from './engine'
import { Desert, Dromedary, INK, SAND, Tag, WOOL } from './pieces'

type Props = ControllerProps<Public, Private, Action>
type Pick = { on: 'tile'; camel: Camel } | { on: 'card'; camel: Camel } | { on: 'desert'; at: number } | null
export function Controller(p: Props) { return <Turn key={\`\${p.board.last?.k ?? 0}-\${p.board.turn}\`} {...p} /> }
/** One of four things a turn. Tap a tile, a space or a card, or simply roll. */
function Turn({ board: b, mine, me, players, legal, myTurn, busy, act }: Props) {
  const [pick, setPick] = useState<Pick>(null)
  const can = myTurn && !busy, over = b.phase === 'done'
  const same = (p: Pick) => JSON.stringify(p) === JSON.stringify(pick)
  const toggle = (p: Pick) => setPick(same(p) ? null : p)
  const rooms = new Set(legal.flatMap((a) => (a.type === 'desert' ? [a.at] : [])))
  const own = Object.entries(b.desert).find(([, d]) => d.owner === me.id)
  const box = (on: boolean) => \`rounded-lg border-2 \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`
  const order = standings(b.track)
  const all: Camel[] = [0, 1, 2, 3, 4]
  const title = (t: string, more = '') => <p className="mb-1 flex justify-between text-xs font-bold leading-none"><span>{t}</span><span className="text-(--color-haze)">{more}</span></p>
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2 rounded-xl bg-(--chip) px-3 py-1.5">
        <b className="text-xl">{b.money[me.id]} EP</b>
        <span className="flex items-center gap-1">{b.held[me.id]?.map((t, i) => <span key={i} className="grid h-7 w-6 place-items-center rounded text-sm font-black" style={{ background: WOOL[t.camel], color: INK }}>{t.value}</span>)}{b.pyramid[me.id]! > 0 && <span className="ml-1 flex items-center text-sm font-bold text-(--soft)">{b.pyramid[me.id]}<svg viewBox="-12 -12 24 22" className="h-5 w-5"><path d="M0 -10 L11 8 H-11Z" fill={SAND} stroke={INK} strokeWidth="2" /></svg></span>}</span>
      </div>
      <p className="text-center font-bold leading-tight" role="status">{over ? 'The race is over' : myTurn ? 'Do one of these, or roll' : 'Who is ahead'}</p>
      {!myTurn && <div className="grid gap-1">{order.map((c, i) => <div key={c} className="flex items-center gap-3 rounded-lg bg-(--chip) px-3 py-0.5"><b className="w-4 text-lg">{i + 1}</b><svg viewBox="-56 -62 126 100" className="h-10 w-13"><Dromedary c={c} /></svg><span className="font-bold">{camelName(c)}</span><span className="ml-auto text-sm text-(--soft)">{over && b.track.findIndex((p) => p.includes(c)) > b.config.spaces ? 'Finished' : \`Space \${b.track.findIndex((p) => p.includes(c))}\`}</span></div>)}</div>}
      {myTurn && !over && <>
        <section>{title('Leg Betting tiles', 'for this leg only')}<div className="grid grid-cols-5 gap-1.5">{all.map((c) => (b.tiles[c]!.length ? <button key={c} type="button" data-choice aria-pressed={same({ on: 'tile', camel: c })} aria-label={\`Leg Betting tile, \${camelName(c)}, \${b.tiles[c]![0]} pounds\`} onClick={() => toggle({ on: 'tile', camel: c })} className={\`\${box(same({ on: 'tile', camel: c }))} p-0.5\`}><svg viewBox="-54 -60 108 122" className="w-full"><Tag c={c} value={b.tiles[c]![0]} w={104} h={116} /></svg></button> : <span key={c} className="grid place-items-center rounded-lg border-2 border-dashed border-(--edge) text-xs text-(--color-haze)">taken</span>))}</div></section>
        <section>{title('Desert tile', own ? \`now on space \${own[0]}\` : '')}<div className="grid gap-1" style={{ gridTemplateColumns: \`repeat(\${b.config.spaces / 2}, minmax(0, 1fr))\` }}>{Array.from({ length: b.config.spaces }, (_, i) => i + 1).map((n) => { const pile = b.track[n]!, d = b.desert[n]; return rooms.has(n) ? <button key={n} type="button" data-choice aria-pressed={same({ on: 'desert', at: n })} aria-label={\`Space \${n}\`} onClick={() => toggle({ on: 'desert', at: n })} className={\`\${box(same({ on: 'desert', at: n }))} h-8 text-xs font-bold\`}>{n}</button> : <span key={n} className="flex h-8 flex-col-reverse items-center justify-center gap-px rounded-lg bg-(--row) text-xs text-(--color-haze)">{pile.length ? pile.map((c) => <i key={c} className="block h-1 w-5 rounded-sm" style={{ background: WOOL[c] }} />) : d ? (d.oasis ? '+1' : '−1') : n}</span> })}</div></section>
        <section>{title('Race Betting cards', 'for the whole race')}<div className="grid grid-cols-5 gap-1.5">{all.map((c) => { const bet = mine.bets.find((x) => x.camel === c); return mine.cards.includes(c) ? <button key={c} type="button" data-choice aria-pressed={same({ on: 'card', camel: c })} aria-label={\`Race Betting card, \${camelName(c)}\`} onClick={() => toggle({ on: 'card', camel: c })} className={\`\${box(same({ on: 'card', camel: c }))} py-1\`}><svg viewBox="-56 -62 126 100" className="mx-auto h-9"><Dromedary c={c} /></svg></button> : <span key={c} className="grid place-items-center rounded-lg bg-(--row) text-center text-[11px] leading-tight text-(--soft)"><svg viewBox="-56 -62 126 100" className="h-5 opacity-60"><Dromedary c={c} /></svg>{bet?.deck === 'winner' ? 'to win' : 'to lose'}</span> })}</div></section>
      </>}
      <div className="mt-auto grid gap-2">
        {!myTurn && mine.bets.length > 0 && <p className="text-center text-sm text-(--soft)">Your bets: {mine.bets.map((x) => \`\${camelName(x.camel)} to \${x.deck === 'winner' ? 'win' : 'lose'}\`).join(', ')}</p>}
        {over || !myTurn ? <Waiting>{over ? 'Look at the TV.' : \`\${findPlayer(players, b.turn).name} is thinking.\`}</Waiting>
          : !pick ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled={!can} onClick={() => act({ type: 'roll' })}>Take a Pyramid tile and roll</button>
            : pick.on === 'tile' ? <button data-move className="btn btn-main w-full py-3" disabled={!can} onClick={() => act({ type: 'tile', camel: pick.camel })}>Back {camelName(pick.camel)} to lead this leg</button>
              : pick.on === 'card' ? <div className="grid grid-cols-2 gap-2">{(['winner', 'loser'] as const).map((d) => <button key={d} data-move className={\`btn \${d === 'winner' ? 'btn-main' : 'btn-soft'} !px-2 py-2 !whitespace-normal leading-tight\`} disabled={!can} onClick={() => act({ type: 'bet', deck: d, camel: pick.camel })}>{camelName(pick.camel)} {d === 'winner' ? 'wins the race' : 'comes last'}</button>)}</div>
                : <div className="grid grid-cols-2 gap-2">{[true, false].map((o) => <button key={String(o)} data-move className={\`btn \${o ? 'btn-main' : 'btn-soft'} flex items-center justify-center gap-2 !px-2 py-1.5\`} disabled={!can} onClick={() => act({ type: 'desert', at: pick.at, oasis: o })}><svg viewBox="-50 -38 100 76" className="h-9"><Desert oasis={o} /></svg>{o ? 'Oasis' : 'Mirage'}</button>)}</div>}
        {myTurn && !over && pick && <button data-move className="btn btn-line w-full py-2" disabled={!can} onClick={() => act({ type: 'roll' })}>Roll instead</button>}
      </div>
    </div>
  )
}
`;export{e as default};