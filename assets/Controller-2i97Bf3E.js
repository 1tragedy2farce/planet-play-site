var e=`import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { findPlayer, type ControllerProps } from '../../views'
import type { Action, Private, Public } from './engine'
import { CENTER, face, HIGHEST, judge, put, SIZE, step, type Board, type Tile } from './layout'
import { Cake, lift, place, Tray } from './pieces'

/** A letter on the board that has not been played yet. \`slot\` is its place on the rack. */
interface Laid extends Tile { slot: number }
type P = ControllerProps<Public, Private, Action>
const lines = (words: { word: string }[]) => words.map((w) => w.word).join(', ')

/** Starts afresh with new letters, and whenever somebody changes the board you were planning on. */
export function Controller(p: P) { return <Rack key={\`\${p.mine.rack.join('')}/\${p.board.board.map((s) => s.length).join('')}\`} {...p} /> }
function Rack({ board: b, mine, me, players, myTurn, busy, act }: P) {
  const [laid, setLaid] = useState<Laid[]>([])
  const [cursor, setCursor] = useState<{ at: number; down: boolean } | null>(null)
  const [order, setOrder] = useState<number[]>(() => mine.rack.map((_, i) => i))
  const [swap, setSwap] = useState<number | 'choose' | null>(null)
  const first = b.board.every((s) => !s.length)
  const aim = cursor ?? (first ? { at: CENTER[0]!, down: false } : null)
  const all = put(b.board, laid)
  const blocked = (at: number, l: readonly Laid[]) => l.some((t) => t.at === at) || b.board[at]!.length >= HIGHEST

  const tapRack = (slot: number) => {
    if (swap !== null) return setSwap(slot)
    if (!aim || blocked(aim.at, laid)) return
    const next = [...laid, { at: aim.at, letter: mine.rack[slot]!, slot }]
    setLaid(next)
    let c: number | null = aim.at
    while (c !== null && blocked(c, next)) c = step(c, aim.down)
    setCursor({ at: c ?? aim.at, down: aim.down })
  }
  const undo = () => { const t = laid.at(-1); if (t) { setLaid(laid.slice(0, -1)); setCursor({ at: t.at, down: aim?.down ?? false }) } }
  const shuffle = () => setOrder((o) => { const x = [...o]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j]!, x[i]!] } return x })

  const turn = b.phase === 'turn' && myTurn
  const rival = findPlayer(players, b.phase === 'check' ? b.last?.playerId : b.turn).name
  const verdict = laid.length ? judge(b.board, laid) : null
  const main = 'btn btn-main w-full !px-3 py-3 text-lg !whitespace-normal'
  const side = 'btn btn-soft min-w-0 flex-1 !gap-1.5 !px-2 !py-2.5'
  const last = b.last
  const under = aim ? b.board[aim.at]! : []
  const status = b.phase === 'ruling' ? \`\${findPlayer(players, b.challenger!).name} challenged \${last ? lines(last.words) : 'the word'}. Look it up together.\`
    : b.phase === 'check' && last ? (last.playerId === me.id ? \`\${lines(last.words)} for \${last.score}. Waiting to see if anyone challenges.\` : \`\${rival} played \${lines(last.words)} for \${last.score}.\`)
    : swap !== null ? 'Tap one letter to exchange. It costs your turn.'
    : verdict ? (verdict.ok ? \`\${verdict.words.map((w) => \`\${w.word} \${w.score}\`).join(', ')}\${verdict.all ? ', all seven 20' : ''}\` : verdict.reason)
    : aim ? (under.length >= HIGHEST ? 'This stack is as high as it can be.' : under.length ? \`On top of \${face(under.at(-1)!)}, \${aim.down ? 'going down' : 'going across'}.\` : \`Tap letters to place them \${aim.down ? 'down' : 'across'}.\`) : myTurn ? 'Tap a square on the board to start your word.' : b.note.text
  return (
    <div className="flex flex-1 flex-col gap-2">
      <Map board={b.board} all={all} laid={laid} fresh={last?.tiles.map((t) => t.at) ?? []} aim={swap !== null ? null : aim}
        onAim={(at) => setCursor((c) => ({ at, down: c?.down ?? false }))}
        onTap={(at, same) => {
          const there = laid.find((t) => t.at === at)
          if (there) { setLaid(laid.filter((t) => t !== there)); setCursor({ at, down: aim?.down ?? false }) }
          else setCursor({ at, down: same ? !aim!.down : aim?.down ?? false })
        }} />
      <p className="mt-auto flex min-h-10 items-center justify-center text-center text-[.95rem] font-semibold leading-tight text-(--soft)" role="status">{status}</p>
      <div className="flex justify-center gap-1" role="group" aria-label="Your letters">
        {order.filter((i) => i < mine.rack.length).map((slot) => {
          const used = laid.some((t) => t.slot === slot)
          const l = mine.rack[slot]!
          return <button key={slot} data-choice={used ? undefined : true} data-letter={l} disabled={used || b.phase === 'ruling'} aria-pressed={swap !== null ? swap === slot : undefined} aria-label={face(l)} onClick={() => tapRack(slot)} className="min-w-0 max-w-14 flex-1 transition-transform" style={{ touchAction: 'manipulation', opacity: used ? 0.18 : 1, transform: swap === slot ? 'translateY(-.35rem)' : undefined }}><svg viewBox="-29 -29 58 58" className="block w-full"><Cake letter={l} ring={swap === slot ? '#5fd0a4' : undefined} /></svg></button>
        })}
      </div>
      <div className="grid gap-2 pt-1">
        {b.phase === 'ruling' ? <div className="flex gap-2"><button data-move className="btn btn-main flex-1 py-3 text-lg !whitespace-normal" disabled={busy} onClick={() => act({ type: 'rule', good: true })}>It is a word</button><button data-move className="btn btn-danger flex-1 py-3 text-lg !whitespace-normal" disabled={busy} onClick={() => act({ type: 'rule', good: false })}>Not a word</button></div>
          : b.phase === 'check' ? last?.playerId !== me.id && <>
            {b.next === me.id && <button data-move className={main} disabled={busy} onClick={() => act({ type: 'start' })}>No challenge, start my turn</button>}
            <button data-move className="btn btn-soft w-full !px-3 py-2.5 !whitespace-normal" disabled={busy} onClick={() => act({ type: 'challenge' })}>Challenge {last && last.words.length > 1 ? 'these words' : 'this word'}</button>
          </>
          : <>
            <div className="flex gap-2">
              {swap !== null ? <button className={side} onClick={() => setSwap(null)}>Back to the board</button>
                : laid.length ? <><button className={side} onClick={undo}>Undo</button><button data-choice className={side} onClick={() => { setLaid([]); setCursor({ at: laid[0]!.at, down: aim?.down ?? false }) }}>Clear</button></>
                : <><button className={side} onClick={shuffle}>Shuffle</button>{turn && <button data-choice className={\`\${side} !flex-[1.6] !whitespace-normal !leading-tight\`} disabled={busy} onClick={() => { setSwap('choose'); setLaid([]) }}>Exchange or pass</button>}</>}
              {swap === null && <button className={side} disabled={!aim} aria-label={\`Direction: \${aim?.down ? 'down' : 'across'}. Tap to change\`} onClick={() => aim && setCursor({ at: aim.at, down: !aim.down })}>{aim?.down ? 'Down ↓' : 'Across →'}</button>}
            </div>
            {swap === null ? <button data-move className={main} disabled={!turn || busy || !verdict?.ok} onClick={() => act({ type: 'play', tiles: laid.map(({ at, letter }) => ({ at, letter })) })}>{!turn ? \`Wait for \${rival}\` : verdict?.ok ? \`Play \${verdict.words[0]!.word} for \${verdict.score}\` : laid.length ? 'Not a play yet' : 'Place your letters'}</button>
              : swap === 'choose' ? <button data-move className={main} disabled={!turn || busy} onClick={() => { act({ type: 'pass' }); setSwap(null) }}>{b.lastPass ? 'Pass and end the game' : 'Pass'}</button>
                : <button data-move className={main} disabled={!turn || busy || !b.bag || b.exchangesLeft === 0} onClick={() => { act({ type: 'exchange', letter: mine.rack[swap]! }); setSwap(null) }}>{!b.bag ? 'No letters left to draw' : b.exchangesLeft === 0 ? 'No exchanges left' : \`Exchange \${face(mine.rack[swap]!)}\`}</button>}
          </>}
      </div>
    </div>
  )
}

/** Slide a finger over the board to aim. Tap the same square again to change direction. */
function Map({ board, all, laid, fresh, aim, onAim, onTap }: { board: Board; all: Board; laid: Laid[]; fresh: number[]; aim: { at: number; down: boolean } | null; onAim: (at: number) => void; onTap: (at: number, same: boolean) => void }) {
  const from = useRef<{ aim: number | null; first: number; moved: boolean } | null>(null)
  const cell = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const f = (x: number) => Math.max(0, Math.min(SIZE - 1, Math.floor(x * SIZE)))
    return f((e.clientY - r.top) / r.height) * SIZE + f((e.clientX - r.left) / r.width)
  }
  const key = (e: KeyboardEvent) => {
    const move = { ArrowUp: [true, -1], ArrowDown: [true, 1], ArrowLeft: [false, -1], ArrowRight: [false, 1] }[e.key] as [boolean, 1 | -1] | undefined
    if (!move && e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    const at = aim?.at ?? CENTER[0]!
    if (move) onAim(step(at, ...move) ?? at)
    else onTap(at, true)
  }
  const [r, c] = aim ? [Math.floor(aim.at / SIZE), aim.at % SIZE] : [0, 0]
  const covered = aim && laid.some((t) => t.at === aim.at)
  return (
    <svg viewBox="-12 -12 624 624" tabIndex={0} role="application" data-aim={aim?.at} aria-label={aim ? \`Board, row \${r + 1}, column \${c + 1}, \${board[aim.at]!.length ? \`letter \${face(board[aim.at]!.at(-1)!)}, \${board[aim.at]!.length} high\` : 'empty'}, \${aim.down ? 'down' : 'across'}. Arrow keys move, Enter changes direction.\` : 'Board. Tap a square.'}
      className="mx-auto block w-full select-none" style={{ touchAction: 'none', maxWidth: 'min(100%, max(15rem, calc(100dvh - 19rem)))' }} onKeyDown={key}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { aim: aim?.at ?? null, first: cell(e), moved: false } }}
      onPointerMove={(e) => { const f = from.current; if (!f) return; const at = cell(e); if (at !== f.first) f.moved = true; if (f.moved) onAim(at) }}
      onPointerUp={(e) => { const f = from.current; from.current = null; if (!f) return; const at = cell(e); if (f.moved) onAim(at); else onTap(at, at === f.aim) }}
      onPointerCancel={() => { from.current = null }}>
      <Tray board={all} center={CENTER} />
      {aim && <g fill="#D9657F" opacity=".22" pointerEvents="none"><rect x="0" y={r * 60} width="600" height="60" /><rect x={c * 60} y="0" width="60" height="600" /></g>}
      {all.map((s, i) => s.length > 0 && <g key={i} transform={place(i)}><Cake letter={s.at(-1)!} height={s.length} ring={laid.some((t) => t.at === i) ? '#2f9b78' : fresh.includes(i) ? '#fff' : undefined} /></g>)}
      {aim && <g transform={place(aim.at)} pointerEvents="none"><g transform={\`translate(0 \${lift(Math.max(1, all[aim.at]!.length)) - 1})\`}><rect x="-28" y="-28" width="56" height="56" rx="10" fill="none" stroke="#a3213f" strokeWidth="5.500" /></g>{!covered && <path transform={all[aim.at]!.length ? (aim.down ? 'translate(0 30) scale(.8)' : 'translate(32 0) scale(.8)') : undefined} d={aim.down ? 'M-13 -8 H13 L0 14Z' : 'M-8 -13 V13 L14 0Z'} fill="#a3213f" stroke="#fff" strokeWidth="4" paintOrder="stroke" />}</g>}
    </svg>
  )
}
`;export{e as default};