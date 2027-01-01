var e=`import { useEffect, useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { BLANK, COLOURS, SLOTS, type Action, type Private, type Public } from './engine'
import { AMBER, DARK, Hole, Indicators, Lamp, PAPER } from './pieces'

const Light = ({ colour, on, size }: { colour: number; on?: boolean; size: string }) => <svg viewBox="-104 -104 208 212" className={size} aria-hidden="true">{colour < 0 ? <Hole on={!!on} /> : <><Lamp colour={colour} />{on && <circle r="99" fill="none" stroke="#fff" strokeWidth="9" />}</>}</svg>

export function Controller({ board: b, mine, me, players, myTurn, busy, act }: ControllerProps<Public, Private, Action>) {
  const [slot, setSlot] = useState(0)
  const row = mine.row
  const maker = b.maker === me.id
  const step = \`\${b.game}-\${b.phase}-\${b.guesses.length}\`
  useEffect(() => { setSlot(0) }, [step])
  const other = findPlayer(players, maker ? b.decoder : b.maker)
  const name = (c: number) => (c < 0 ? 'empty' : COLOURS[c]!)
  const put = (colour: number) => {
    act({ type: 'set', slot, colour })
    // Go on to the next hole that is still empty, if there is one.
    const next = [1, 2, 3].map((k) => (slot + k) % SLOTS).find((k) => row[k] === BLANK)
    if (colour !== BLANK && next !== undefined) setSlot(next)
  }
  const ready = b.config.blanks || !row.includes(BLANK)
  const past = (
    <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 rounded-lg px-2.5 py-1.5" style={{ background: PAPER, color: DARK }} aria-label="Guesses so far">
      {Array.from({ length: Math.max(b.guesses.length, 2) }, (_, i) => { const g = b.guesses[i]; return <div key={i} className="flex h-7 items-center gap-0.5 text-sm font-bold"><span className="w-5">{i + 1}</span>{g && <>{g.pegs.map((c, k) => <Light key={k} colour={c} size="h-6 w-6" />)}<svg viewBox="-54 -54 108 108" className="ml-auto h-6 w-6" role="img" aria-label={\`\${g.red} red, \${g.white} white\`}><Indicators red={g.red} white={g.white} /></svg></>}</div> })}
    </div>
  )
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="text-center"><p className="font-display font-semibold text-xl" style={{ color: AMBER }}>{maker ? 'Codemaker' : 'Decoder'}</p>{myTurn && <p className="text-sm text-(--soft)">{maker ? \`Set a code for \${other.name} to break\` : \`Guess \${b.guesses.length + 1} of \${b.config.rows}\`}</p>}</div>
      {b.guesses.length > 0 && past}
      {!myTurn ? <div className="my-auto grid justify-items-center gap-4">
        {mine.code && <div className="grid justify-items-center gap-1"><p className="text-sm text-(--soft)">Your secret code</p><div className="flex gap-2">{mine.code.map((c, i) => <Light key={i} colour={c} size="h-14 w-14" />)}</div></div>}
        <Waiting>{b.phase === 'code' ? \`\${other.name} is setting a code. Keep your eyes off their phone.\` : b.phase === 'guess' ? \`\${other.name} is working on it. Keep a straight face.\` : b.last?.broken ? 'The code is broken.' : 'The code held.'}</Waiting>
      </div> : <>
        <div className="mt-auto flex justify-center gap-2">{row.map((c, i) => <button key={i} type="button" data-choice aria-pressed={slot === i} aria-label={\`Hole \${i + 1}, \${name(c)}\`} onClick={() => setSlot(i)} className="rounded-2xl p-1" style={{ background: slot === i ? '#ffffff2e' : 'transparent' }}><Light colour={c} on={slot === i} size="h-15 w-15" /></button>)}</div>
        <div className="mx-auto grid grid-cols-6 gap-1.5">{COLOURS.map((c, i) => <button key={c} type="button" data-move aria-label={c} disabled={busy || row[slot] === i} onClick={() => put(i)} className="rounded-full disabled:opacity-40"><Light colour={i} size="h-11 w-11" /></button>)}</div>
        <div className={\`grid gap-2 \${b.config.blanks ? 'grid-cols-[auto_1fr]' : ''}\`}>
          {b.config.blanks && <button data-move className="btn btn-soft px-4 py-3" disabled={busy || row[slot] === BLANK} onClick={() => put(BLANK)}>Leave blank</button>}
          <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy || !ready} onClick={() => act({ type: 'submit' })}>{ready ? (maker ? 'Lock this code' : 'Send guess') : 'Fill all four holes'}</button>
        </div>
      </>}
    </div>
  )
}
`;export{e as default};