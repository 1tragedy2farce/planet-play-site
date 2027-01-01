var e=`import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { findPlayer, type ControllerProps } from '../../views'
import { BLANK, CENTER, judge, PREMIUM_NAMES, PREMIUMS, SIZE, step, type Board, type Tile } from './layout'
import { FINISH_LINE, LEVELS, type CrosscutAction, type CrosscutPrivate, type CrosscutPublic } from './engine'
import { Gem, Stone } from './pieces'

/** A letter on the board that has not been played yet. \`slot\` is its place on the rack. */
interface Laid extends Tile { slot: number }
const place = (at: number) => \`translate(\${(at % SIZE) * 60 + 30} \${Math.floor(at / SIZE) * 60 + 30})\`
const lines = (words: { word: string }[]) => words.map((w) => w.word).join(', ')

/** Your secret rack, and a small map of the board to aim with. Tap a square, then your letters in order. */
export function Controller({ board: b, mine, me, players, myTurn, busy, act }: ControllerProps<CrosscutPublic, CrosscutPrivate, CrosscutAction>) {
  const rackKey = mine.rack.join('')
  const [laid, setLaid] = useState<Laid[]>([])
  const [cursor, setCursor] = useState<{ at: number; down: boolean } | null>(null)
  const [order, setOrder] = useState<number[]>(() => mine.rack.map((_, i) => i))
  const [swap, setSwap] = useState<number[] | null>(null)
  const [blank, setBlank] = useState<number | null>(null)
  const empty = !Object.keys(b.board).length
  // New letters: start afresh.
  useEffect(() => { setLaid([]); setOrder(mine.rack.map((_, i) => i)); setSwap(null); setBlank(null) }, [rackKey])
  // Someone played where you were planning to: those letters come back to your rack.
  useEffect(() => { setLaid((l) => (l.some((t) => b.board[t.at]) ? [] : l)); setCursor((c) => (c && b.board[c.at] ? null : c)) }, [b.board])
  useEffect(() => { if (!myTurn) setSwap(null) }, [myTurn])
  const aim = cursor ?? (empty ? { at: CENTER, down: false } : null)
  const taken = (at: number, l = laid) => !!b.board[at] || l.some((t) => t.at === at)

  /** The next free square in the direction of play. */
  const onward = (at: number, down: boolean, l: Laid[]) => {
    let c: number | null = at
    while (c !== null && taken(c, l)) c = step(c, down)
    return c
  }
  const put = (slot: number, letter: string, isBlank: boolean) => {
    if (!aim) return
    const next = [...laid, { at: aim.at, letter, blank: isBlank, slot }]
    setLaid(next)
    const c = onward(aim.at, aim.down, next)
    setCursor({ at: c ?? aim.at, down: aim.down })
  }
  const tapRack = (slot: number) => {
    if (swap) return setSwap(swap.includes(slot) ? swap.filter((x) => x !== slot) : [...swap, slot])
    if (!aim || taken(aim.at)) return
    if (mine.rack[slot] === BLANK) setBlank(slot)
    else put(slot, mine.rack[slot]!, false)
  }
  const undo = () => { const t = laid.at(-1); if (t) { setLaid(laid.slice(0, -1)); setCursor({ at: t.at, down: aim?.down ?? false }) } }
  const shuffle = () => setOrder((o) => { const x = [...o]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j]!, x[i]!] } return x })

  const turn = b.phase === 'turn' && myTurn
  const rival = findPlayer(players, b.phase === 'check' ? b.last?.playerId : b.turn).name
  const verdict = laid.length ? judge(b.board, laid) : null
  const main = 'btn btn-main w-full !px-3 py-3 text-lg !whitespace-normal'
  const side = 'btn btn-soft min-w-0 flex-1 !gap-1.5 !px-2 !py-2.5'

  if (b.phase === 'level') {
    const mineSet = b.targets?.[me.id]
    return (
      <div className="flex flex-1 flex-col justify-center gap-3 text-center">
        <h2 className="font-display font-semibold text-3xl">{mineSet ? \`First to \${mineSet}\` : 'Pick your level'}</h2>
        <p className="text-(--soft)">{mineSet ? 'Waiting for the others to choose.' : 'This is the score you need to win.'}</p>
        {!mineSet && LEVELS.map((l) => <button key={l} data-move className="btn btn-soft w-full py-4 text-xl" disabled={busy} onClick={() => act({ type: 'level', level: l })}>{l[0]!.toUpperCase() + l.slice(1)}, {FINISH_LINE[b.order.length]![l]} points</button>)}
      </div>
    )
  }

  const last = b.last
  const status = b.phase === 'ruling' ? \`\${findPlayer(players, b.challenger!).name} challenged \${last ? lines(last.words) : 'the play'}. Look it up together.\`
    : b.phase === 'check' && last ? (last.playerId === me.id ? \`\${lines(last.words)} for \${last.score}. Waiting to see if anyone challenges.\` : \`\${rival} played \${lines(last.words)} for \${last.score}.\`)
    : swap ? 'Tap the letters to exchange, or none to pass.'
    : verdict ? (verdict.ok ? \`\${verdict.words.map((w) => \`\${w.word} \${w.score}\`).join(', ')}\${verdict.bingo ? ', Bingo 50' : ''}\` : verdict.reason)
    : aim ? \`\${PREMIUMS[aim.at] ? \`\${PREMIUM_NAMES[PREMIUMS[aim.at]!]} square. \` : ''}Tap letters to place them \${aim.down ? 'down' : 'across'}.\` : myTurn ? 'Tap a square on the board to start your word.' : b.note

  return (
    <div className="flex flex-1 flex-col gap-2">
      <Map board={b.board} laid={laid} fresh={last?.tiles.map((t) => t.at) ?? []} aim={swap ? null : aim}
        onAim={(at) => setCursor((c) => ({ at, down: c?.down ?? false }))}
        onTap={(at, same) => {
          const mineThere = laid.find((t) => t.at === at)
          if (mineThere) { setLaid(laid.filter((t) => t !== mineThere)); setCursor({ at, down: aim?.down ?? false }) }
          else if (!b.board[at]) setCursor({ at, down: same ? !aim!.down : aim?.down ?? false })
          else if (cursor && b.board[cursor.at]) setCursor(null)
        }} />
      <p className="mt-auto flex min-h-10 items-center justify-center text-center text-[.95rem] font-semibold leading-tight text-(--soft)" role="status">{status}</p>
      <div className="flex justify-center gap-1" role="group" aria-label="Your letters">
        {order.filter((i) => i < mine.rack.length).map((slot) => {
          const used = laid.some((t) => t.slot === slot)
          const l = mine.rack[slot]!
          return <button key={slot} data-choice={used ? undefined : true} data-letter={l} disabled={used || b.phase === 'ruling'} aria-pressed={swap ? swap.includes(slot) : undefined} aria-label={l === BLANK ? 'Blank' : l} onClick={() => tapRack(slot)} className="min-w-0 max-w-14 flex-1 transition-transform" style={{ touchAction: 'manipulation', opacity: used ? 0.18 : 1, transform: swap?.includes(slot) ? 'translateY(-.35rem)' : undefined }}><svg viewBox="-29 -30 58 61" className="block w-full"><Stone tile={l} ring={swap?.includes(slot) ? '#2f9b78' : undefined} /></svg></button>
        })}
      </div>
      <div className="grid gap-2 pt-1">
        {b.phase === 'ruling' ? <div className="flex gap-2"><button data-move className="btn btn-main flex-1 py-3 text-lg !whitespace-normal" disabled={busy} onClick={() => act({ type: 'rule', good: true })}>Words are good</button><button data-move className="btn btn-danger flex-1 py-3 text-lg !whitespace-normal" disabled={busy} onClick={() => act({ type: 'rule', good: false })}>Not allowed</button></div>
          : b.phase === 'check' ? last?.playerId !== me.id && <>
            {b.next === me.id && <button data-move className={main} disabled={busy} onClick={() => act({ type: 'start' })}>{b.pouch === 0 && b.racks[last!.playerId] === 0 ? 'No challenge, finish the game' : b.misses[me.id] ? 'No challenge' : 'Start my turn'}</button>}
            <button data-move className="btn btn-soft w-full !px-3 py-2.5 !whitespace-normal" disabled={busy} onClick={() => act({ type: 'challenge' })}>Challenge (miss a turn if it is good)</button>
          </>
          : <>
            <div className="flex gap-2">
              {swap ? <button className={side} onClick={() => setSwap(null)}>Back to the board</button>
                : laid.length ? <><button className={side} onClick={undo}>Undo</button><button data-choice className={side} onClick={() => { setLaid([]); setCursor({ at: laid[0]!.at, down: aim?.down ?? false }) }}>Clear</button></>
                : <><button className={side} onClick={shuffle}>Shuffle</button>{turn && <button data-choice className={\`\${side} !flex-[1.6] !whitespace-normal !leading-tight\`} disabled={busy} onClick={() => { setSwap([]); setLaid([]) }}>Exchange or pass</button>}</>}
              {!swap && <button className={side} disabled={!aim} aria-label={\`Direction: \${aim?.down ? 'down' : 'across'}. Tap to change\`} onClick={() => aim && setCursor({ at: aim.at, down: !aim.down })}>{aim?.down ? 'Down ↓' : 'Across →'}</button>}
            </div>
            {swap ? <button data-move className={main} disabled={!turn || busy || swap.length > b.pouch} onClick={() => act(swap.length ? { type: 'exchange', letters: swap.map((i) => mine.rack[i]!) } : { type: 'pass' })}>{swap.length > b.pouch ? \`Only \${b.pouch} left in the pouch\` : swap.length ? \`Exchange \${swap.length} \${swap.length === 1 ? 'letter' : 'letters'}\` : b.lastPass ? 'Pass and end the game' : 'Pass'}</button>
              : <button data-move className={main} disabled={!turn || busy || !verdict?.ok} onClick={() => act({ type: 'play', tiles: laid.map(({ at, letter, blank: x }) => ({ at, letter, blank: x })) })}>{!turn ? \`Wait for \${rival}\` : verdict?.ok ? \`Play \${verdict.words[0]!.word} for \${verdict.score}\` : laid.length ? 'Not a play yet' : 'Place your letters'}</button>}
          </>}
      </div>
      {blank !== null && <div role="dialog" aria-label="Choose a letter for the blank" className="fade fixed inset-0 z-30 grid place-content-center gap-3 bg-[color-mix(in_srgb,var(--ink)_90%,transparent)] p-4" onClick={() => setBlank(null)}>
        <h2 className="text-center font-display font-semibold text-2xl">What is your blank?</h2>
        <div className="grid grid-cols-6 gap-1.5">{[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l) => <button key={l} data-choice aria-label={\`Blank as \${l}\`} onClick={(e) => { e.stopPropagation(); put(blank, l, true); setBlank(null) }}><svg viewBox="-29 -30 58 61" className="block w-12"><Stone tile={l.toLowerCase()} /></svg></button>)}</div>
      </div>}
    </div>
  )
}

/** Slide a finger over the board to aim: the cross-hair follows it. Tap the same square again to change direction. */
function Map({ board, laid, fresh, aim, onAim, onTap }: { board: Board; laid: Laid[]; fresh: number[]; aim: { at: number; down: boolean } | null; onAim: (at: number) => void; onTap: (at: number, same: boolean) => void }) {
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
    const at = aim?.at ?? CENTER
    if (move) onAim(step(at, ...move) ?? at)
    else onTap(at, true)
  }
  const r = aim ? Math.floor(aim.at / SIZE) : 0
  const c = aim ? aim.at % SIZE : 0
  const square = aim ? \`\${String.fromCharCode(65 + c)}\${r + 1}\` : ''
  return (
    <svg viewBox="-6 -6 912 912" tabIndex={0} role="application" data-aim={aim?.at} aria-label={aim ? \`Board, square \${square}, \${board[aim.at] ? \`letter \${board[aim.at]}\` : 'empty'}, \${aim.down ? 'down' : 'across'}. Arrow keys move, Enter changes direction.\` : 'Board. Tap a square.'}
      className="mx-auto block w-full select-none" style={{ touchAction: 'none', maxWidth: 'min(100%, max(15rem, calc(100dvh - 18.6rem)))' }} onKeyDown={key}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const at = cell(e); from.current = { aim: aim?.at ?? null, first: at, moved: false } }}
      onPointerMove={(e) => { const f = from.current; if (!f) return; const at = cell(e); if (at !== f.first) f.moved = true; if (f.moved) onAim(at) }}
      onPointerUp={(e) => { const f = from.current; from.current = null; if (!f) return; const at = cell(e); if (f.moved) onAim(at); else onTap(at, at === f.aim) }}
      onPointerCancel={() => { from.current = null }}>
      <rect x="-6" y="-6" width="912" height="912" rx="14" fill="#b98f45" /><rect width="900" height="900" rx="8" fill="#191b21" />
      {PREMIUMS.map((p, i) => <g key={i} transform={place(i)}><rect x="-28.500" y="-28.500" width="57" height="57" rx="4" fill="#0b0c10" stroke="#ffffff" strokeOpacity=".16" />{p && !board[i] && <Gem kind={p} star={i === CENTER} />}</g>)}
      {aim && <g fill="#e2bd72" opacity=".2" pointerEvents="none"><rect x="0" y={r * 60} width="900" height="60" /><rect x={c * 60} y="0" width="60" height="900" /></g>}
      {Object.entries(board).map(([i, l]) => <g key={i} transform={place(Number(i))}><Stone tile={l} ring={fresh.includes(Number(i)) ? '#2f9b78' : undefined} /></g>)}
      {laid.map((t) => <g key={t.at} transform={place(t.at)}><Stone tile={t.blank ? t.letter.toLowerCase() : t.letter} ring="#d98e1f" /></g>)}
      {aim && <g transform={place(aim.at)} pointerEvents="none"><rect x="-29" y="-29" width="58" height="58" rx="6" fill="none" stroke="#ffd98a" strokeWidth="7" />{!board[aim.at] && !laid.some((t) => t.at === aim.at) && <path d={aim.down ? 'M-13 -8 H13 L0 14Z' : 'M-8 -13 V13 L14 0Z'} fill="#ffd98a" stroke="#191b21" strokeWidth="4" paintOrder="stroke" />}</g>}
    </svg>
  )
}
`;export{e as default};