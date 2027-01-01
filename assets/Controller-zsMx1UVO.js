var e=`import { useEffect, useState } from 'react'
import { colourOf } from '../../shared/protocol'
import { Icon } from '../../ui/icons'
import { findPlayer, type ControllerProps } from '../views'
import { cellName, type StellarAction, type StellarState } from './engine'
import { Mark } from './marks'

/** Pick a spot, see your mark hover there, then launch it. Two taps, so a slip of the thumb costs nothing. */
export function StellarController({ board: b, legal, me, players, myTurn, busy, act }: ControllerProps<StellarState, { seat: number }, StellarAction>) {
  const [pick, setPick] = useState<number | null>(null)
  const n = b.config.boardSize
  const seat = b.order.indexOf(me.id)
  const open = new Set(legal.map((a) => a.cell))
  useEffect(() => { if (pick !== null && !open.has(pick)) setPick(null) }, [b, myTurn])
  const colours = b.order.map((p) => colourOf(findPlayer(players, p).colour).hex)
  const mine = colours[seat] ?? '#fff'
  const choose = (i: number) => {
    if (!b.config.gravity) return setPick(i)
    setPick([...open].find((c) => c % n === i % n) ?? null)
  }
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="mx-auto grid w-full max-w-[26rem] rounded-3xl bg-[#050817cc] p-1.5" style={{ gridTemplateColumns: \`repeat(\${n}, 1fr)\`, gap: n > 6 ? 2 : 5 }} role="group" aria-label="Star chart">
        {b.cells.map((v, i) => {
          const can = b.config.gravity ? myTurn && [...open].some((c) => c % n === i % n) : open.has(i)
          const picked = pick === i
          return (
            <button
              key={i} data-choice disabled={!can || busy} onClick={() => choose(i)} aria-pressed={picked}
              aria-label={\`\${cellName(i, n)}, \${v === -1 ? 'empty' : (findPlayer(players, b.order[v]).name + '’s mark')}\`}
              className="relative aspect-square transition-colors" style={{ borderRadius: n > 6 ? 8 : 16, background: picked ? \`\${mine}44\` : b.line.includes(i) ? '#ffffff38' : can && !b.config.gravity ? '#21407f' : '#13224d', boxShadow: picked ? \`inset 0 0 0 3px \${mine}\` : i === b.lastCell ? 'inset 0 0 0 2px #fff' : 'inset 0 0 0 1px #45d9ff33' }}
            >
              {(v !== -1 || picked) && <svg viewBox="-50 -50 100 100" className={\`absolute inset-[6%] \${picked ? 'glow' : ''}\`}><Mark seat={v === -1 ? seat : v} colour={v === -1 ? mine : colours[v] ?? '#7480bd'} /></svg>}
            </button>
          )
        })}
      </div>
      <div className="mt-auto grid gap-2">
        <button data-move className="btn btn-main w-full py-5 text-xl" disabled={pick === null || !myTurn || busy} onClick={() => pick !== null && act({ type: 'place', cell: pick })}>
          <Icon name="spark" />{pick === null ? (b.config.gravity ? 'Choose a column' : 'Choose a space') : \`Place at \${cellName(pick, n)}\`}
        </button>
        {b.config.bestOf > 1 && <p className="text-center text-haze">Round {b.round} of {b.config.bestOf}. You have won {b.wins[seat] ?? 0}.</p>}
      </div>
    </div>
  )
}
`;export{e as default};