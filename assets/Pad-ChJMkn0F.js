var e=`import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { Clock } from '../../shared/protocol'
import { useLastCall } from './clock'
import { encode, inkLeft, pathOf, SHEET, simplify, type Drawing, type Point, type Stroke } from './drawing'
import { Ink } from './Sketch'

const WIDTHS = [12, 30]

/** A sheet to draw on with a finger. What is on it is sent by itself when the time runs out. */
export function Pad({ pens, paper = '#fffdf6', button, busy, clock, onSend, undo = false, children, under, base, faint, start, ink, onStroke }: {
  pens: readonly string[]
  /** CSS background of the sheet. */
  paper?: string
  button: string
  busy: boolean
  clock?: Clock | null | undefined
  onSend: (d: Drawing) => void
  undo?: boolean
  /** Shown above the sheet. */
  children?: ReactNode
  /** Extra buttons beside the send button. */
  under?: ReactNode
  /** A picture already on the sheet, which is added to and not sent again. */
  base?: Drawing | null | undefined
  /** A picture that shows through the paper, to trace or to follow. */
  faint?: Drawing | null | undefined
  /** What is on the sheet to begin with. Give the pad another \`key\` to begin again. */
  start?: Drawing | undefined
  /** Points allowed on the sheet, when that is less than usual. */
  ink?: number | undefined
  /** Called with every line as it is finished, for drawing live. */
  onStroke?: ((s: Stroke) => void) | undefined
}) {
  const [drawing, setDrawing] = useState<Drawing>(start ?? [])
  const [pen, setPen] = useState(0)
  const [width, setWidth] = useState(WIDTHS[0]!)
  const [live, setLive] = useState<Point[] | null>(null)
  const box = useRef<SVGSVGElement>(null)
  const points = useRef<Point[] | null>(null)
  const sent = useRef(false)
  const send = (d: Drawing) => { if (d.length && !sent.current) { sent.current = true; onSend(d); setTimeout(() => { sent.current = false }, 2500) } }
  useLastCall(clock, () => send(finishStroke() ?? drawing))

  const place = (e: { clientX: number; clientY: number }): Point => {
    const r = box.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * SHEET, ((e.clientY - r.top) / r.height) * SHEET]
  }
  const down = (e: PointerEvent) => {
    if (!e.isPrimary || inkLeft(drawing, ink) < 4) return
    e.preventDefault()
    try { box.current!.setPointerCapture(e.pointerId) } catch { /* a pointer that is already gone */ }
    points.current = [place(e)]
    setLive(points.current)
  }
  const move = (e: PointerEvent) => {
    if (!points.current || !e.isPrimary) return
    const all = e.nativeEvent.getCoalescedEvents?.() ?? []
    points.current = [...points.current, ...(all.length ? all : [e]).map(place)]
    setLive(points.current)
  }
  function finishStroke(): Drawing | null {
    const raw = points.current
    points.current = null
    setLive(null)
    if (!raw) return null
    const stroke = { c: pen, w: width, p: encode(simplify(raw).slice(0, inkLeft(drawing, ink))) }
    const next = [...drawing, stroke]
    setDrawing(next)
    onStroke?.(stroke)
    return next
  }
  const dry = inkLeft(drawing, ink) < 4
  return (
    <div className="flex flex-1 flex-col items-center gap-2.5">
      {children}
      <svg
        ref={box} data-draw viewBox={\`0 0 \${SHEET} \${SHEET}\`} role="img" aria-label="Drawing sheet" className="aspect-square w-full max-w-[max(15rem,calc(100dvh-19.5rem))] touch-none select-none rounded-2xl shadow-lg" style={{ background: paper }}
        onPointerDown={down} onPointerMove={move} onPointerUp={() => finishStroke()} onPointerCancel={() => finishStroke()}
      >
        {faint && <g opacity=".22"><Ink drawing={faint} pens={pens} /></g>}
        {base && <Ink drawing={base} pens={pens} />}
        <Ink drawing={drawing} pens={pens} />
        {live && <path d={pathOf(encode(live))} fill="none" stroke={pens[pen]} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {pens.length > 1 && <div className="flex gap-1.5" role="radiogroup" aria-label="Pen">{pens.map((c, i) => <button key={c} data-choice role="radio" aria-checked={pen === i} aria-label={\`Pen \${i + 1}\`} onClick={() => setPen(i)} className="h-10 w-10 rounded-full border-2 border-white/70" style={{ background: c, boxShadow: pen === i ? '0 0 0 3px var(--ink), 0 0 0 6px var(--color-gold)' : undefined }} />)}</div>}
        <div className="ml-1 flex gap-1.5" role="radiogroup" aria-label="Line width">{WIDTHS.map((w) => <button key={w} data-choice role="radio" aria-checked={width === w} aria-label={w === WIDTHS[0] ? 'Thin' : 'Thick'} onClick={() => setWidth(w)} className="grid h-10 w-10 place-items-center rounded-full" style={{ background: width === w ? 'var(--color-gold)' : 'var(--chip)' }}><span className="rounded-full" style={{ width: w * 0.65, height: w * 0.65, background: width === w ? 'var(--ink)' : '#fff' }} /></button>)}</div>
        {undo && <button className="btn btn-ghost !px-2" disabled={!drawing.length} onClick={() => setDrawing(drawing.slice(0, -1))}>Undo</button>}
      </div>
      {dry && <p className="text-(--soft)">You are out of ink.</p>}
      <div className="mt-auto flex w-full items-center gap-2">{under}<button data-move className="btn btn-main min-w-0 flex-1 !px-3 py-3.5 text-lg" disabled={busy || !drawing.length} onClick={() => send(drawing)}>{button}</button></div>
    </div>
  )
}
`;export{e as default};