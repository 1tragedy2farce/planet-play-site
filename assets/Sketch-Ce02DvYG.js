var e=`import { memo, useEffect, useState } from 'react'
import { pathOf, SHEET, type Drawing } from './drawing'

/** The strokes of a drawing, for use inside another SVG. */
export const Ink = memo(({ drawing, pens }: { drawing: Drawing; pens: readonly string[] }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">{drawing.map((s, i) => <path key={i} d={pathOf(s.p)} stroke={pens[s.c] ?? pens[0]} strokeWidth={s.w} />)}</g>
))
/** A finished drawing. Transparent, so it can lie on paper, canvas or cloth. */
export const Sketch = ({ drawing, pens, className, label = 'A drawing' }: { drawing: Drawing | null | undefined; pens: readonly string[]; className?: string; label?: string }) => (
  <svg viewBox={\`0 0 \${SHEET} \${SHEET}\`} className={className} role="img" aria-label={label}>{drawing && <Ink drawing={drawing} pens={pens} />}</svg>
)
/** Two pictures taking turns, for the simplest kind of cartoon. */
export function Flip({ frames, every, ...rest }: { frames: Drawing[]; every: number; pens: readonly string[]; className?: string; label?: string }) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (frames.length < 2) return
    const t = setInterval(() => setAt((n) => n + 1), every)
    return () => clearInterval(t)
  }, [frames.length, every])
  return <Sketch drawing={frames[at % frames.length]} {...rest} />
}
`;export{e as default};