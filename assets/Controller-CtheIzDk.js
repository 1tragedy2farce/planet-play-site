var e=`import { useEffect, useState } from 'react'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { BOX_NAME, LOWER, UPPER, type Action, type Box, type Public } from './engine'
import { CREAM, INKY, Ivory } from './pieces'

const SHORT: Partial<Record<Box, string>> = { small: 'Sm. Straight', large: 'Lg. Straight' }

/** Your dice, and your score card with what the dice are worth in every open box. */
export function Controller({ board: b, me, players, myTurn, busy, act }: ControllerProps<Public, object, Action>) {
  const [keep, setKeep] = useState<boolean[]>(b.kept)
  const [box, setBox] = useState<Box | null>(null)
  useEffect(() => { setKeep(b.kept); setBox(null) }, [b.rolls, b.turn, b.done]) // eslint-disable-line
  const card = b.cards[me.id] ?? {}
  const t = b.totals[me.id]
  const rolling = myTurn && b.rolls > 0
  const again = keep.filter((k) => !k).length
  const cell = (x: Box) => {
    const have = card[x]
    const worth = rolling ? b.worth[x] : undefined
    const open = worth !== undefined
    return (
      <button key={x} type="button" {...(open ? { 'data-choice': '' } : {})} disabled={!open || busy} aria-pressed={box === x} onClick={() => setBox(box === x ? null : x)} className="flex min-h-9 items-center justify-between gap-1 rounded-lg px-2 text-left text-[0.95rem] font-bold leading-none"
        style={box === x ? { background: '#e2a93b', color: '#2a1806' } : open ? { background: CREAM, color: INKY } : { background: '#ffffff12', color: have === undefined ? '#a9b9b8' : CREAM }}>
        <span className="whitespace-nowrap">{SHORT[x] ?? BOX_NAME[x]}</span><span className="tabular-nums" style={{ opacity: open && !worth ? 0.55 : 1 }}>{have ?? worth ?? ''}</span>
      </button>
    )
  }
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <div className="well grid min-h-[4.6rem] place-items-center px-2 py-1.5">
        {rolling ? <div className="grid w-full grid-cols-5 gap-1.5">{b.dice.map((d, i) => (
          <button key={i} type="button" {...(b.rolls < 3 ? { 'data-choice': '' } : {})} disabled={b.rolls >= 3 || busy} aria-pressed={keep[i]} aria-label={\`\${d}\${keep[i] ? ', kept' : ''}\`} onClick={() => setKeep(keep.map((k, j) => (i === j ? !k : k)))} className="grid justify-items-center">
            <svg viewBox="-54 -54 110 114" className="w-full max-w-14"><Ivory face={d} held={keep[i]} /></svg><span className="h-4 text-xs font-bold" style={{ color: '#ffd98a' }}>{keep[i] ? 'Keep' : ''}</span>
          </button>
        ))}</div> : <Waiting>{b.done ? 'Every card is full.' : myTurn ? 'Your turn. Roll all five dice.' : \`\${findPlayer(players, b.turn).name} is rolling.\`}</Waiting>}
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1"><div className="grid content-start gap-1">{UPPER.map(cell)}<p className="flex min-h-9 items-center justify-between px-2 text-sm text-haze"><span>Bonus</span><span>{t?.bonus ? '35' : \`\${t?.upper ?? 0} of 63\`}</span></p></div><div className="grid content-start gap-1">{LOWER.map(cell)}</div></div>
      <p className="flex items-baseline justify-between px-1"><span className="text-haze">Total{t?.chips ? \`, with \${t.chips} in chips\` : ''}</span><span className="text-2xl font-extrabold tabular-nums">{t?.total ?? 0}</span></p>
      <div className="mt-auto grid min-h-14 content-end">
        {!myTurn ? null : box ? <button data-move className="btn btn-main w-full py-3 text-lg !whitespace-normal" disabled={busy} onClick={() => act({ type: 'score', box })}>{b.worth[box] ? \`Score \${b.worth[box]} in \${BOX_NAME[box]}\` : \`Take a zero in \${BOX_NAME[box]}\`}</button>
          : b.rolls >= 3 ? <button data-move className="btn btn-main w-full py-3 text-lg" disabled>Choose a box to fill</button>
          : <button data-move className="btn btn-main w-full py-3 text-lg" disabled={busy || !again} onClick={() => act({ type: 'roll', keep: b.rolls ? keep : [false, false, false, false, false] })}>{!b.rolls ? 'Roll the dice' : again ? \`Roll \${again === 5 ? 'all five' : again} again\` : 'Choose a box to fill'}</button>}
      </div>
    </div>
  )
}
`;export{e as default};