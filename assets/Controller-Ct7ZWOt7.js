var e=`import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { plural } from '../../../shared/game'
import { clock, useSeconds, Waiting } from '../../kit/ui'
import type { ControllerProps } from '../../views'
import { beside, MIN, spell, type Action, type Private, type Public } from './engine'
import { Block, INK, PAPER, RED } from './pieces'

/** Slide across the letters or tap them one by one. Sliding sends the word when the finger lifts. */
export function Controller({ board: b, mine, me, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [path, setPath] = useState<number[]>([])
  const [note, setNote] = useState('')
  const drag = useRef<{ from: number; moved: boolean } | null>(null)
  const tray = useRef<HTMLDivElement>(null)
  const seconds = useSeconds(b.phase === 'play' ? b.left : 0, b.round)
  useEffect(() => { setPath([]); setNote('') }, [b.round, b.phase])
  const open = myTurn && b.phase === 'play'
  const word = spell(b.grid, path)
  const have = (w: string) => mine.found.some((f) => f.word === w)
  const send = (p: number[]) => {
    const w = spell(b.grid, p)
    setPath([])
    if (w.length < MIN) return setNote('Three letters or more')
    if (have(w)) return setNote(\`You already have \${w}\`)
    setNote('')
    act({ type: 'word', path: p })
  }
  /** Going back to the letter before the last one takes the last one off. */
  const grow = (p: number[], c: number) => (p.length > 1 && p.at(-2) === c ? p.slice(0, -1) : p.includes(c) ? p : !p.length || beside(p.at(-1)!, c) ? [...p, c] : p)
  const tap = (c: number) => { setNote(''); setPath((p) => (p.at(-1) === c ? p.slice(0, -1) : p.includes(c) ? p.slice(0, p.indexOf(c) + 1) : !p.length || beside(p.at(-1)!, c) ? [...p, c] : [c])) }
  const under = (e: PointerEvent) => {
    const r = tray.current!.getBoundingClientRect()
    const [x, y] = [((e.clientX - r.left) / r.width) * 4, ((e.clientY - r.top) / r.height) * 4]
    const [cx, cy] = [Math.floor(x), Math.floor(y)]
    // Only the middle of a block counts, so that sliding diagonally does not catch its neighbours.
    return cx < 0 || cy < 0 || cx > 3 || cy > 3 || Math.hypot(x - cx - 0.5, y - cy - 0.5) > 0.38 ? -1 : cy * 4 + cx
  }
  const move = (e: PointerEvent) => {
    if (!drag.current || !open) return
    const c = under(e)
    if (c < 0 || (c === drag.current.from && !drag.current.moved)) return
    if (!drag.current.moved) { drag.current.moved = true; setNote(''); setPath(grow([drag.current.from], c)) } else setPath((p) => (p.at(-1) === c ? p : grow(p, c)))
  }
  const up = () => { const d = drag.current; drag.current = null; if (d?.moved && open) send(path) }
  const sorted = [...mine.found].reverse()

  if (b.phase !== 'play') {
    const got = b.results[me.id] ?? []
    const points = got.reduce((n, r) => n + r.points, 0)
    return (
      <div className="flex flex-1 flex-col gap-3">
        <div className="text-center"><p className="font-display font-semibold text-3xl" style={{ color: '#ff9d86' }}>{points ? \`+\${plural(points, 'point')}\` : 'No points'}</p><p className="text-sm text-(--soft)">{plural(b.scores[me.id] ?? 0, 'point')} in all</p></div>
        <div className="min-h-0 flex-1 overflow-y-auto rounded-lg p-3" style={{ background: PAPER, color: INK, maxHeight: '18rem' }}>{got.length ? got.map((r) => <p key={r.word} className="flex justify-between font-bold leading-7" style={r.points ? {} : { color: '#7d725e' }}><span className={r.shared ? 'line-through' : ''}>{r.word}{r.bonus ? ' ★' : ''}</span><span>{r.points || (r.shared ? 'shared' : 0)}</span></p>) : <p className="text-center font-bold">You found no words.</p>}</div>
        <div className="mt-auto">{b.phase === 'done' ? <Waiting>That was the final edition.</Waiting> : !b.waiting.includes(me.id) ? <Waiting>Waiting for {plural(b.waiting.length, 'player')}.</Waiting> : <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy} onClick={() => act({ type: 'next' })}>Next round</button>}</div>
      </div>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-baseline justify-between"><span className="font-display font-semibold text-2xl" style={{ color: seconds <= 20 ? '#ff8d74' : PAPER }} role="timer">{clock(seconds)}</span><span className="text-sm font-bold text-(--soft)">{plural(mine.found.length, 'word')}</span></div>
      <div className="grid h-11 place-items-center rounded-lg px-2" style={{ background: PAPER, color: INK }} aria-live="polite">{path.length ? <span className="font-display font-semibold text-2xl" style={{ letterSpacing: '.06em', color: have(word) ? '#7d725e' : INK }}>{word}</span> : <span className="text-sm font-bold" style={{ color: note ? '#a92c16' : '#5f5542' }}>{!open ? 'Your list is in' : note || 'Slide or tap to spell a word'}</span>}</div>
      <div ref={tray} className="relative mx-auto aspect-square w-full max-w-[21rem] touch-none select-none rounded-xl p-1" style={{ background: '#2a1c13' }} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; setPath([]) }}>
        <div className="grid h-full w-full grid-cols-4 grid-rows-4">{b.grid.map((l, i) => <button key={i} type="button" data-choice disabled={!open} aria-label={l === 'Q' ? 'Qu' : l} aria-pressed={path.includes(i)} className="touch-none" onPointerDown={(e) => { drag.current = { from: i, moved: false }; if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId) }} onClick={() => tap(i)}><svg viewBox="-53 -53 106 112" className="pointer-events-none h-full w-full"><Block letter={l} on={path.includes(i)} special={b.special === i} /></svg></button>)}</div>
        <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-1"><polyline points={path.map((c) => \`\${(c % 4) * 100 + 50},\${(c >> 2) * 100 + 50}\`).join(' ')} fill="none" stroke="#fff6e4" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" opacity=".5" /></svg>
      </div>
      <div className="flex h-8 items-center gap-1.5 overflow-hidden" aria-label="Your words">{sorted.map((f) => <span key={f.word} className="shrink-0 rounded px-2 py-0.5 text-sm font-bold" style={{ background: '#ffffff1c' }}>{f.word}</span>)}</div>
      <div className="mt-auto grid grid-cols-[auto_1fr] gap-2">
        {open ? <><button data-move className="btn btn-soft px-3 py-3 text-sm" disabled={busy} onClick={() => act({ type: 'done' })}>Hand in list</button><button data-move className="btn btn-main py-3 text-lg" disabled={busy || word.length < MIN || have(word)} style={{ color: '#fff6e4', background: RED }} onClick={() => send(path)}>{have(word) ? 'Already found' : 'Enter word'}</button></> : <div className="col-span-2"><Waiting>Waiting for the others to finish.</Waiting></div>}
      </div>
    </div>
  )
}
`;export{e as default};