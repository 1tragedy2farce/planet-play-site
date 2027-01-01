var e=`import { useState } from 'react'
import { plural } from '../../../shared/game'
import { Waiting } from '../../kit/ui'
import { findPlayer, type ControllerProps } from '../../views'
import { POWER, RACE } from './beasts'
import { cost, held, regionsOf, type Action, type Private, type Public, type State } from './engine'
import { Coin, LandMap, Shield, TERRAIN } from './pieces'

type Props = ControllerProps<Public, Private, Action>
export function Controller(p: Props) { return <Turn key={\`\${p.board.turn}-\${p.board.waiting}-\${p.board.phase}-\${p.board.march}\`} {...p} /> }
/** Tap a Region to see what you can do there. The numbers on the land are what a Region costs. */
function Turn({ board: b, mine, legal, me, players, myTurn, busy, act }: Props) {
  const [chosen, setAt] = useState<number | null>(null)
  const [combo, setCombo] = useState(0)
  const [about, setAbout] = useState(false)
  const name = (id: string) => findPlayer(players, id).name, map = regionsOf(b), side = b.sides[me.id]!, over = !!b.end
  const at = chosen !== null && legal.some((a) => 'at' in a && a.at === chosen) ? chosen : null
  const here = at === null ? [] : legal.filter((a): a is Extract<Action, { at: number }> => 'at' in a && a.at === at)
  const of = (type: Action['type']) => legal.find((a) => a.type === type)
  const spare = b.march === 'old' ? side.oldHand : side.hand, can = new Set(legal.flatMap((a) => ('at' in a && a.type !== 'abandon' ? [a.at] : [])))
  const price = (i: number) => Math.max(1, cost(b as unknown as State, me.id, i, b.march) - (b.die ?? 0))
  const costs = myTurn && b.phase === 'conquer' ? new Map([...can].map((i) => [i, { n: price(i), ok: price(i) <= spare }])) : undefined
  const force = b.march === 'old' ? 'Snails In Decline' : side.race ? \`\${POWER[side.power!].name} \${RACE[side.race].name}\` : ''
  const tap = (e: { currentTarget: HTMLElement; clientX: number; clientY: number; detail: number }) => {
    const spots = [...new Set(legal.flatMap((a) => ('at' in a ? [a.at] : [])))]
    if (!spots.length) return
    if (!e.detail) return setAt(spots[(spots.indexOf(at ?? -1) + 1) % spots.length]!)
    const r = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 1000, y = ((e.clientY - r.top) / r.height) * 760
    const near = spots.map((i) => ({ i, d: Math.hypot(map[i]!.x - x, map[i]!.y - y) })).reduce((a, c) => (c.d < a.d ? c : a)).i
    setAt(near === at ? null : near)
  }
  const label = (a: Extract<Action, { at: number }>): string => {
    const p = b.plots[a.at]!, whom = p.owner && p.owner !== me.id ? \` from \${name(p.owner)}\` : ''
    switch (a.type) {
      case 'conquer': return \`Conquer\${whom} with \${price(a.at)}\`
      case 'roll': return \`Last try: roll the die, need \${price(a.at) - spare}\`
      case 'dragon': return 'Send the Dragon with 1'
      case 'charm': return \`Charm the lone token\${whom}\`
      case 'abandon': return 'Abandon this Region'
      case 'station': return a.n === 1 ? 'Add 1' : \`Add all \${a.n}\`
      case 'recall': return a.n === 1 ? 'Take 1 back' : \`Take \${a.n} back\`
      case 'camp': return 'Add an Encampment'
      case 'fort': return 'Build a Fortress'
      case 'hero': return 'Place a Hero'
    }
  }
  const buttons = here.filter((a) => (a.type === 'station' ? a.n === 1 || a.n === spare : a.type === 'recall' ? a.n === 1 : true))
  const place = at === null ? '' : \`\${TERRAIN[map[at]!.terrain]}\${map[at]!.sign ? \`, \${map[at]!.sign === 'mine' ? 'Mine' : map[at]!.sign === 'magic' ? 'Magic' : 'Cavern'}\` : ''}\`
  const line = over ? 'The coins are counted' : !myTurn ? (b.phase === 'retreat' ? \`\${name(b.waiting)} regroups\` : \`\${name(b.turn)}: \${b.phase === 'pick' ? 'picks a race' : b.phase === 'conquer' ? 'conquers' : b.phase === 'deploy' ? 'redeploys' : 'thinks'}\`)
    : at !== null ? place : b.phase === 'start' ? 'March on, or start afresh next turn?' : b.phase === 'pick' ? 'Pick a race and a power' : b.phase === 'conquer' ? \`\${force}: \${plural(spare, 'token')} in hand\${b.die !== null ? \`, die \${b.die}\` : ''}\` : b.phase === 'stout' ? 'Stout: go In Decline now?' : b.phase === 'retreat' ? \`You lost a Region. Place \${plural(spare, 'token')}\` : !spare ? 'Tap a Region to move tokens' : legal.some((a) => a.type === 'station') ? \`Redeploy: \${plural(spare, 'token')} to place\` : \`No Region: \${plural(spare, 'token')} \${spare === 1 ? 'waits' : 'wait'} in hand\`
  const c = b.combos[combo], picking = myTurn && b.phase === 'pick', pickable = legal.some((a) => a.type === 'pick' && a.combo === combo)
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between gap-2"><p className="flex min-h-9 flex-1 items-center text-[15px] font-bold leading-tight" role="status">{line}</p><span className="flex shrink-0 items-center gap-1 rounded-full bg-(--row) px-2.5 py-1 font-bold" aria-label={\`You have \${plural(mine.coins, 'coin')}\`}><svg viewBox="-16 -16 32 32" className="w-5"><Coin /></svg>{mine.coins}</span></div>
      {picking ? <div className="grid gap-1">{b.combos.map((x, i) => <button key={\`\${x.race}-\${x.power}\`} type="button" data-choice aria-pressed={combo === i} onClick={() => setCombo(i)} className={\`flex min-w-0 items-center gap-2 rounded-lg border-2 bg-(--row) px-2 py-0.5 text-left \${combo === i ? 'border-(--color-gold)' : 'border-transparent'} \${i > mine.coins ? 'opacity-45' : ''}\`}><svg viewBox="-34 -34 68 74" className="w-8 shrink-0"><Shield race={x.race} /></svg><span className="min-w-0 flex-1 truncate text-sm font-bold">{POWER[x.power].name} {RACE[x.race].name}</span><b>{POWER[x.power].tokens + RACE[x.race].tokens}</b><span className="flex w-9 items-center justify-end gap-0.5 text-sm font-bold text-(--color-gold)">{x.coins > 0 && <>+{x.coins}<svg viewBox="-16 -16 32 32" className="w-4"><Coin /></svg></>}</span></button>)}</div>
        : <div className="relative mx-auto w-full overflow-hidden rounded-xl border-2 border-(--edge)" style={{ aspectRatio: '1000 / 760', maxWidth: 'min(100%, 50dvh)' }}>
          <svg viewBox="0 0 1000 760" className="absolute inset-0 h-full w-full"><LandMap land={b.land} plots={b.plots} who={(id) => findPlayer(players, id)} pick={at} can={myTurn && b.phase !== 'start' && b.phase !== 'stout' && !over ? new Set([...can, ...held(b, me.id, b.march)]) : null} costs={costs} /></svg>
          {myTurn && legal.some((a) => 'at' in a) && <button type="button" data-choice aria-label={at === null ? 'Choose a Region' : \`\${place} is chosen. Tap another\`} onClick={tap} className="absolute inset-0" />}
        </div>}
      {picking && c ? <p className="text-[13px] leading-snug text-(--soft)"><b className="text-(--color-gold)">{POWER[c.power].name}:</b> {POWER[c.power].text} <b className="text-(--color-gold)">{RACE[c.race].name}:</b> {RACE[c.race].text}</p>
        : side.race && !over && (!myTurn || about) ? <p className="text-[13px] leading-snug text-(--soft)"><b className="text-(--color-gold)">{POWER[side.power!].name}:</b> {POWER[side.power!].text} <b className="text-(--color-gold)">{RACE[side.race].name}:</b> {RACE[side.race].text}</p>
          : side.race && !over ? <button type="button" onClick={() => setAbout(true)} className="text-left text-[13px] font-semibold text-(--color-haze) underline">What can the {POWER[side.power!].name} {RACE[side.race].name} do?</button> : null}
      <div className="mt-auto grid gap-1.5">
        {buttons.length > 0 && <div className="grid grid-cols-2 gap-1.5">{buttons.map((a, i) => <button key={\`\${a.type}-\${'n' in a ? a.n : 0}\`} data-move className={\`btn \${a.type === 'abandon' || a.type === 'recall' ? 'btn-line' : i ? 'btn-soft' : 'btn-main'} min-w-0 !whitespace-normal !px-2 py-2 text-sm leading-tight \${i === buttons.length - 1 && !(i % 2) ? 'col-span-2' : ''}\`} disabled={busy} onClick={() => act(a)}>{label(a)}</button>)}</div>}
        {over ? <Waiting>Look at the TV.</Waiting>
          : !myTurn ? <Waiting>{side.race ? \`You lead the \${POWER[side.power!].name} \${RACE[side.race].name}.\` : 'You pick a new race next turn.'}</Waiting>
            : b.phase === 'pick' ? <button data-move className="btn btn-main w-full py-3" disabled={busy || !pickable} onClick={() => act({ type: 'pick', combo })}>{!pickable ? \`You need \${plural(combo, 'coin')}\` : combo ? \`Take them for \${plural(combo, 'coin')}\` : 'Take them for free'}</button>
              : b.phase === 'start' ? <><button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'ready' })}>Go on conquering</button><button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act({ type: 'decline' })}>Go In Decline</button></>
                : b.phase === 'stout' ? <><button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'end' })}>Stay Active, end the turn</button><button data-move className="btn btn-line w-full py-2" disabled={busy} onClick={() => act({ type: 'decline' })}>Go In Decline</button></>
                  : b.phase === 'conquer' ? <div className="grid grid-flow-col gap-1.5">{of('die') && <button data-move className="btn btn-soft !px-2 py-2.5 text-sm" disabled={busy} onClick={() => act({ type: 'die' })}>Roll the die</button>}<button data-move className={\`btn \${buttons.length ? 'btn-line' : 'btn-main'} py-2.5\`} disabled={busy} onClick={() => act({ type: 'halt' })}>Stop conquering</button></div>
                    : <>
                      {legal.filter((a) => a.type === 'peace' && a.who).map((a) => <button key={(a as { who: string }).who} data-move className="btn btn-soft w-full py-1.5 text-sm" disabled={busy} onClick={() => act(a)}>Peace with {name((a as { who: string }).who)}</button>)}
                      {of('spread') ? <button data-move className="btn btn-main w-full py-3" disabled={busy} onClick={() => act({ type: 'spread' })}>Spread them for me</button> : <button data-move className="btn btn-main w-full py-3" disabled={busy || !of('done')} onClick={() => act({ type: 'done' })}>{b.march === 'old' ? 'Done with the Snails' : 'Done, count my coins'}</button>}
                    </>}
      </div>
    </div>
  )
}
`;export{e as default};