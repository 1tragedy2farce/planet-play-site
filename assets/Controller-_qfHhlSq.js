var e=`import { colourOf } from '../../shared/protocol'
import { HoleShape, RocketShape } from '../art'
import { Avatar } from '../../ui/avatars'
import { darken } from '../../ui/colour'
import { findPlayer, type ControllerProps } from '../views'
import { Die, RollingDie } from './Dice'
import type { ClimbAction, ClimbState } from './engine'

interface Mine { position: number; toGo: number; rockets: number; hazards: number }

/** A cockpit: a scanner of what lies ahead, and one enormous button. */
export function ClimbController({ board: b, mine, me, players, myTurn, busy, act, theme }: ControllerProps<ClimbState, Mine, ClimbAction>) {
  const ahead = Array.from({ length: 12 }, (_, i) => mine.position + i + 1).filter((n) => n <= b.config.boardLength)
  const links = new Map(b.links.map((l) => [l.from, l]))
  const last = b.last
  const yours = last?.playerId === me.id
  const ranked = [...b.order].sort((x, y) => b.positions[y]! - b.positions[x]!)
  return (
    <div className="flex flex-1 flex-col gap-4">
      <section className="panel p-4" style={{ background: \`linear-gradient(160deg, \${darken(theme.ground, 0.2)}, \${darken(theme.sky, 0.35)})\` }}>
        <div className="flex items-end justify-between">
          <div><div className="text-sm font-semibold text-[#ffd9cf]">You are on</div><div className="font-display text-4xl font-extrabold leading-none">{mine.position || 'Start'}</div></div>
          <div className="text-right"><div className="text-sm font-semibold text-[#ffd9cf]">To go</div><div className="font-display text-2xl font-bold leading-none">{mine.toGo}</div></div>
        </div>
        <div className="mt-4 text-sm font-semibold text-[#ffd9cf]">The next {ahead.length} spaces</div>
        <ol className="mt-1.5 grid grid-cols-6 gap-1.5">
          {ahead.map((n) => {
            const l = links.get(n)
            const up = l && l.to > n
            const end = n === b.config.boardLength
            return (
              <li key={n} className="relative grid h-[3.4rem] place-items-center rounded-xl text-center" style={{ background: end ? theme.accent : l ? (up ? '#0f5a43' : '#33206e') : '#ffffff1c', color: end ? '#0A1024' : '#fff' }}>
                {l && <svg viewBox="-50 -62 100 124" className="absolute right-0.5 top-0.5 h-6 w-6" aria-hidden="true">{up ? <RocketShape body="#fff" trim="#22B87E" /> : <HoleShape rim="#C9B5FF" />}</svg>}
                <span className="font-display text-[0.95rem] font-bold leading-none">{n}</span>
                {l && <span className="-mt-2 text-xs font-bold">{up ? 'up' : 'down'} to {l.to}</span>}
                {end && <span className="-mt-2 text-xs font-extrabold">Finish</span>}
              </li>
            )
          })}
        </ol>
      </section>

      <button
        data-move className="btn btn-main relative flex-1 flex-col !rounded-[2.4rem] py-6" style={{ minHeight: '11rem', maxHeight: '19rem' }} disabled={!myTurn || busy} onClick={() => act({ type: 'roll' })}
      >
        <span className="flex gap-3">{yours && last && b.phase !== 'roll' ? last.dice.map((f, i) => <RollingDie key={i} face={f} rollId={last.id} className="w-20" />) : Array.from({ length: b.config.dice === 2 && mine.toGo > 6 ? 2 : 1 }, (_, i) => <Die key={i} face={i ? 3 : 5} className="w-20 -rotate-6" />)}</span>
        <span className="font-display text-2xl font-extrabold">{myTurn ? 'Roll the dice' : yours && b.phase === 'moving' ? \`You rolled \${last!.dice.reduce((x, y) => x + y, 0)}\` : 'Not yet'}</span>
      </button>

      <ol className="flex gap-2 overflow-x-auto no-bar" aria-label="Standings">
        {ranked.map((id) => {
          const p = findPlayer(players, id)
          return <li key={id} className="flex shrink-0 items-center gap-2 rounded-full bg-[#0b1024b8] py-1 pl-1 pr-3.5" style={{ boxShadow: \`inset 0 0 0 2px \${colourOf(p.colour).hex}\` }}><Avatar avatar={p.avatar} colour={p.colour} className="h-8 w-8" /><span className="font-bold">{b.positions[id]}</span></li>
        })}
      </ol>
    </div>
  )
}
`;export{e as default};