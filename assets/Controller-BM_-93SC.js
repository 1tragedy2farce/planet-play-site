var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { EMPTY, offer, SIZE, SPECIAL, spots, type Action, type Public } from './engine'
import { FACES, laid, PATCHES } from './patches'
import { Bolts, Button, Clock, Cloth, Quilt, Scrap, size } from './pieces'

type Props = ControllerProps<Public, object, Action>
interface Hold { patch: number; x: number; y: number; turn: number; flip: boolean }
export function Controller(p: Props) { return <Turn key={\`\${p.board.last?.n ?? 0}-\${p.board.turn}\`} {...p} /> }
/** Choose a patch, then turn it and push it about. It always snaps to the nearest place where it fits. */
function Turn({ board: b, me, players, legal, myTurn, busy, act }: Props) {
  const [hold, setHold] = useState<Hold | null>(null)
  const [at, setAt] = useState<number | null>(null)
  const quilt = b.quilts[me.id] ?? [], can = myTurn && !busy
  const over = b.phase === 'done', loose = myTurn && b.loose > 0
  const other = findPlayer(players, b.order.find((id) => id !== me.id) ?? me.id)
  const next = offer(b.circle)
  const place = (patch: number, cx: number, cy: number, faces: { turn: number; flip: boolean }[]): Hold | null => {
    const all = spots(quilt, patch)
    for (const f of faces) {
      const l = all.filter((s) => s.turn === f.turn && s.flip === f.flip), { w, h } = size(laid(patch, f.turn, f.flip))
      if (l.length) return { patch, ...l.reduce((p, q) => (Math.hypot(q.x + w / 2 - cx, q.y + h / 2 - cy) < Math.hypot(p.x + w / 2 - cx, p.y + h / 2 - cy) ? q : p)) }
    }
    return null
  }
  const middle = (h: Hold) => { const s = size(laid(h.patch, h.turn, h.flip)); return [h.x + s.w / 2, h.y + s.h / 2] as const }
  const faces = hold ? FACES[hold.patch]! : [], now = hold ? faces.findIndex((f) => f.turn === hold.turn && f.flip === hold.flip) : -1
  const turned = hold && place(hold.patch, ...middle(hold), [...faces.slice(now + 1), ...faces.slice(0, now)])
  const pick = (patch: number) => setHold(hold?.patch === patch ? null : place(patch, SIZE / 2, SIZE / 2, FACES[patch]!))
  const tap = (i: number) => { if (loose) setAt(i); else if (hold) setHold(place(hold.patch, (i % SIZE) + 0.5, Math.floor(i / SIZE) + 0.5, [hold])) }
  const ahead = b.at[other.id]! - b.at[me.id]! + 1
  const price = hold && PATCHES[hold.patch]!
  const line = over ? (b.scores[me.id]!.total > b.scores[other.id]!.total ? 'A fine quilt!' : 'All done') : loose ? 'Tap an empty space for the special patch' : !myTurn ? 'Your quilt' : hold ? 'Tap the quilt to move the patch' : 'Choose a patch, or move ahead'
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2 rounded-xl bg-(--chip) px-3 py-1 font-bold"><span className="flex items-center gap-1.5 text-xl"><svg viewBox="-18 -18 36 37" className="h-7 w-7"><Button r={16} /></svg>{b.buttons[me.id]}</span><span className="text-sm text-(--soft)">Income {b.income[me.id]}</span><span className="text-sm text-(--soft)">{plural(quilt.filter((q) => q === EMPTY).length, 'empty space')}</span></div>
      <p className="text-center font-bold leading-tight" role="status">{line}</p>
      <div className="relative mx-auto w-full" style={{ maxWidth: 'min(330px, 43dvh)', aspectRatio: 1 }}>
        <svg viewBox="-2 -2 292 292" className="absolute inset-0 h-full w-full">
          <Bolts k="bbp" only={[...quilt, ...next]} /><Quilt k="bbp" quilt={quilt} />
          {hold && <g transform={\`translate(\${hold.x * 32} \${hold.y * 32})\`}><Cloth k="bbp" patch={hold.patch} cells={laid(hold.patch, hold.turn, hold.flip)} /><path d={laid(hold.patch, hold.turn, hold.flip).map(([x, y]) => \`M\${x * 32} \${y * 32}h32v32h-32z\`).join('')} fill="#fff" opacity=".22" /></g>}
          {at !== null && <g transform={\`translate(\${(at % SIZE) * 32} \${Math.floor(at / SIZE) * 32})\`}><Cloth k="bbp" patch={SPECIAL} cells={[[0, 0]]} /></g>}
        </svg>
        {can && (loose || hold) && <div className="absolute inset-0 grid grid-cols-9">{quilt.map((q, i) => (loose && q !== EMPTY ? <span key={i} /> : <button key={i} type="button" data-choice={loose || undefined} aria-label={\`Row \${Math.floor(i / SIZE) + 1}, column \${(i % SIZE) + 1}\`} aria-pressed={at === i} onClick={() => tap(i)} />))}</div>}
      </div>
      <div className="mt-auto grid gap-2">
        {!over && !loose && <div className="grid grid-cols-3 gap-1.5">{next.map((p) => {
          const q = PATCHES[p]!, poor = q.cost > b.buttons[me.id]!, open = can && legal.some((a) => a.type === 'sew' && a.patch === p), on = hold?.patch === p
          const body = <><svg viewBox="-60 -30 120 60" className="h-13 w-full"><Scrap k="bbp" patch={p} box={104} most={0.44} />{Array.from({ length: q.income }, (_, j) => <g key={j} transform={\`translate(\${50 - j * 17} -20)\`}><Button r={7.5} fill="#2F7F83" /></g>)}</svg><span className="flex items-center gap-1 text-sm font-bold"><svg viewBox="-10 -10 20 21" className="h-4 w-4"><Button r={9} /></svg>{q.cost}<svg viewBox="-10 -10 20 20" className="ml-1.5 h-4 w-4"><Clock r={8} /></svg>{q.time}</span></>
          return open ? <button key={p} type="button" data-choice aria-pressed={on} aria-label={\`Patch for \${plural(q.cost, 'button')} and \${q.time} time, income \${q.income}\`} onClick={() => pick(p)} className={\`grid justify-items-center rounded-xl border-2 p-1 \${on ? 'border-(--color-gold) bg-(--quiet)' : 'border-(--edge) bg-(--chip)'}\`}>{body}</button> : <div key={p} className="grid justify-items-center rounded-xl bg-(--row) p-1.5"><span className="contents opacity-60">{body}</span>{myTurn && <span className="text-[11px] leading-none text-(--color-gold)">{poor ? 'Too expensive' : 'No room'}</span>}</div>
        })}</div>}
        {over || !myTurn ? <Waiting>{over ? 'Look at the TV.' : \`\${other.name} is choosing.\`}</Waiting>
          : loose ? <button data-move className="btn btn-main w-full py-3" disabled={at === null || busy} onClick={() => at !== null && act({ type: 'special', at })}>{at === null ? 'Tap an empty space' : 'Sew it on here'}</button>
            : hold ? <div className="grid grid-cols-[auto_1fr] gap-2"><button type="button" className="btn btn-soft px-4 py-3" disabled={!turned} onClick={() => setHold(turned)}>{faces.some((f) => f.flip) ? 'Turn, flip' : 'Turn'}</button><button data-move className="btn btn-main min-w-0 !px-2 py-3" disabled={busy} onClick={() => act({ type: 'sew', ...hold })}>Sew it on for {plural(price!.cost, 'button')}</button></div>
              : <button data-move className="btn btn-main w-full py-3" disabled={busy || !legal.some((a) => a.type === 'advance')} onClick={() => act({ type: 'advance' })}>{b.at[me.id]! + ahead > 53 ? 'Move to the end' : 'Move ahead'} for {plural(Math.min(ahead, 53 - b.at[me.id]!), 'button')}</button>}
      </div>
    </div>
  )
}
`;export{e as default};