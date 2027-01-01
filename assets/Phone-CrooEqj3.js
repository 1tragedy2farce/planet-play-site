var e=`import { useState, type CSSProperties, type ReactNode } from 'react'
import type { Clock } from '../../shared/protocol'
import { Icon } from '../../ui/icons'
import { useCountdown, useLastCall } from './clock'

/** The bar at the top of a phone while time is running. */
export function TimeBar({ clock }: { clock?: Clock | null | undefined }) {
  const t = useCountdown(clock)
  if (!t) return null
  const low = t.seconds <= 10
  return (
    <div className="mb-1 flex items-center gap-2.5" role="timer" aria-label={\`\${t.seconds} seconds left\`}>
      <div className="well h-2.5 flex-1 overflow-hidden !rounded-full"><div className="h-full rounded-full transition-[width] duration-300 ease-linear" style={{ width: \`\${t.part * 100}%\`, background: low ? '#ff736e' : 'var(--color-gold)' }} /></div>
      <span className={\`w-9 text-right font-bold tabular-nums \${low ? 'text-coral' : ''}\`}>{t.seconds}</span>
    </div>
  )
}

/** What this moment is about, in heading type. */
export const Ask = ({ over, children, small }: { over?: ReactNode; children: ReactNode; small?: boolean }) => (
  <div className="text-center">{over && <p className="text-(--soft)">{over}</p>}<h2 className={\`font-display font-semibold leading-tight \${small ? 'text-lg' : 'text-xl'}\`}>{children}</h2></div>
)

/** A line of text. What is typed is sent by itself when the time runs out. */
export function Write({ label, max, button, busy, clock, onSend, start = '', keep = false, under }: {
  label: string
  max: number
  button: string
  busy: boolean
  clock?: Clock | null | undefined
  onSend: (text: string) => void
  start?: string
  /** Empties the box after sending, for writing several in a row. */
  keep?: boolean
  under?: ReactNode
}) {
  const [text, setText] = useState(start)
  const clean = text.replace(/\\s+/g, ' ').trim()
  const send = () => { if (!clean || busy) return; onSend(clean); if (keep) setText('') }
  useLastCall(clock, send)
  return (
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); send() }}>
      <div className="relative">
        <textarea
          data-write className="field !rounded-2xl resize-none pb-7 text-xl leading-snug" rows={3} maxLength={max} aria-label={label} placeholder={label} value={text} autoComplete="off" enterKeyHint="send"
          onChange={(e) => setText(e.target.value.replace(/\\n/g, ' '))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); send() } }}
        />
        <span className={\`absolute bottom-3 right-4 text-sm \${text.length >= max ? 'text-gold' : 'text-haze'}\`}>{max - text.length}</span>
      </div>
      <button data-move type="submit" className="btn btn-main w-full py-4 text-xl" disabled={busy || !clean}>{button}</button>
      {under}
    </form>
  )
}

/** Big buttons that send at once. */
export function Pick<T extends string | number>({ options, onPick, busy }: { options: { value: T; text: ReactNode; off?: string | false | undefined }[]; onPick: (v: T) => void; busy: boolean }) {
  return (
    <div className="grid gap-2.5">
      {options.map((o) => (
        <button key={o.value} data-move className="btn btn-soft w-full !justify-start !rounded-2xl !whitespace-normal !px-4 py-3.5 !text-left text-lg" disabled={busy || !!o.off} onClick={() => onPick(o.value)}>
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{o.text}</span>{o.off && <span className="text-sm">{o.off}</span>}
        </button>
      ))}
    </div>
  )
}
export const Heart = ({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) => (
  <button className="grid h-12 w-12 shrink-0 place-items-center rounded-full" style={{ background: on ? '#ff736e' : 'var(--chip)' }} aria-pressed={on} aria-label={label} onClick={onClick}><Icon name="heart" className="h-6 w-6" /></button>
)
/** Nothing to do here: look up. */
export const LookUp = ({ title, children, style }: { title: ReactNode; children?: ReactNode; style?: CSSProperties }) => (
  <div className="my-auto grid justify-items-center gap-2 py-8 text-center" style={style} role="status"><p className="font-display text-2xl font-semibold leading-tight">{title}</p>{children && <div className="max-w-xs text-lg leading-relaxed text-(--soft)">{children}</div>}</div>
)
export const Skip = ({ busy, onClick, children = 'Skip this one' }: { busy: boolean; onClick: () => void; children?: ReactNode }) => <button type="button" className="btn btn-ghost justify-self-center !py-2 text-haze" disabled={busy} onClick={onClick}>{children}</button>
/** Keeps the button at the bottom in reach while a long list scrolls behind it. */
export const Foot = ({ children }: { children: ReactNode }) => <div className="sticky bottom-0 z-10 -mx-1 mt-auto rounded-t-2xl bg-(--ink) px-1 pb-2 pt-2">{children}</div>
`;export{e as default};