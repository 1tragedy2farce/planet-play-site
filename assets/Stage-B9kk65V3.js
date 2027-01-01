var e=`import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { colourOf, type Clock, type PlayerView } from '../../shared/protocol'
import { Avatar } from '../../ui/avatars'
import { findPlayer } from '../views'
import { useCountdown } from './clock'

/** The shared screen as a page of exactly 1400 x 1000 units, scaled to fit. Everything inside can use plain pixels. */
export function Stage({ children, label, style }: { children: ReactNode; label: string; style?: CSSProperties }) {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  useLayoutEffect(() => {
    const el = box.current!
    const fit = () => setK(Math.min(el.clientWidth / 1400, el.clientHeight / 1000))
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return (
    <div ref={box} className="relative h-full w-full" role="group" aria-label={label}>
      <div className="absolute left-1/2 top-1/2 h-[1000px] w-[1400px]" style={{ transform: \`translate(-50%, -50%) scale(\${k})\`, visibility: k ? undefined : 'hidden', fontSize: 32, lineHeight: 1.15, ...style }}>{children}</div>
    </div>
  )
}

/** Text as large as its box allows, never under 24 units. */
export function Fit({ children, max, min = 24, style, className = '' }: { children: string; max: number; min?: number; style?: CSSProperties; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    let live = true
    const fit = () => {
      const [b, t] = [box.current, text.current]
      if (!live || !b || !t) return
      let [low, high] = [min, max]
      // Shrink before breaking a word in two. Only a word too long at the smallest size is broken.
      t.style.overflowWrap = 'normal'
      const fits = (n: number) => { t.style.fontSize = \`\${n}px\`; return t.offsetHeight <= b.clientHeight && t.scrollWidth <= b.clientWidth }
      if (fits(high)) return
      while (high - low > 1) { const mid = (low + high) / 2; if (fits(mid)) low = mid; else high = mid }
      if (!fits(low)) t.style.overflowWrap = 'anywhere'
      if (!fits(low)) fits(min)
    }
    fit()
    // Lettering that arrives late, or a box that changes size, needs measuring again.
    const sized = new ResizeObserver(fit)
    sized.observe(box.current!)
    document.fonts.addEventListener('loadingdone', fit)
    return () => { live = false; sized.disconnect(); document.fonts.removeEventListener('loadingdone', fit) }
  }, [children, max, min])
  return <div ref={box} className={\`grid min-h-0 min-w-0 place-items-center overflow-hidden text-center \${className}\`} style={style}><span ref={text} style={{ maxWidth: '100%', textWrap: 'balance', lineHeight: 1.12 }}>{children}</span></div>
}

/** Seconds left. The look comes from \`style\`. */
export function Seconds({ clock, style, className }: { clock?: Clock | null | undefined; style?: CSSProperties; className?: string }) {
  const t = useCountdown(clock)
  return t && <div className={className} style={{ fontVariantNumeric: 'tabular-nums', ...style }} role="timer" aria-label={\`\${t.seconds} seconds left\`}>{t.seconds}</div>
}

/** Everybody taking part, with a tick for those who are done. */
export const Crowd = ({ ids, done, players, size = 92, style }: { ids: string[]; done: string[]; players: PlayerView[]; size?: number; style?: CSSProperties }) => (
  <div style={{ display: 'flex', justifyContent: 'center', gap: size * 0.22, ...style }}>
    {ids.map((id) => {
      const p = findPlayer(players, id)
      const ready = done.includes(id)
      return (
        <div key={id} style={{ width: size, position: 'relative', opacity: ready ? 1 : 0.5, transform: ready ? 'translateY(-8px)' : undefined, transition: 'all .3s' }} aria-label={\`\${p.name}\${ready ? ', done' : ''}\`}>
          <Avatar avatar={p.avatar} colour={p.colour} className="w-full" />
          {ready && <span className="pop" style={{ position: 'absolute', right: -6, top: -6, width: size * 0.36, height: size * 0.36, borderRadius: '50%', background: '#60e6b0', color: '#06281b', display: 'grid', placeItems: 'center', fontSize: size * 0.26, fontWeight: 900 }}>✓</span>}
        </div>
      )
    })}
  </div>
)
/** One player: face and name on a dark tag. */
export const Tag = ({ id, players, size = 56, extra, style }: { id: string; players: PlayerView[]; size?: number; extra?: ReactNode; style?: CSSProperties }) => {
  const p = findPlayer(players, id)
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.16, maxWidth: '100%', borderRadius: 99, background: '#0c0a12e0', color: '#fff', padding: \`\${size * 0.06}px \${size * 0.4}px \${size * 0.06}px \${size * 0.06}px\`, boxShadow: \`inset 0 0 0 \${size * 0.06}px \${colourOf(p.colour).hex}\`, font: \`700 \${Math.max(24, size * 0.5)}px/1.2 var(--font-body)\`, ...style }}>
      <span style={{ width: size, height: size, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="w-full" /></span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>{extra}
    </span>
  )
}
`;export{e as default};