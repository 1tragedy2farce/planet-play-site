var e=`import type { ReactNode } from 'react'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Counter, Glide, Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { money, spaceOf, type Public } from './engine'
import { Badge, Bag, Burst, CH, Coin, CREAM, CW, DEEP, Fist, Gains, Hat, Heart, IH, INK, innerAt, Mask, middle, MUSTARD, ORANGE, outerAt, Raise, Sign, Star, TEAL, TONE, Umbrella } from './pieces'
import { CARDS, COLLEGE, EXIT, OUTER, PATHS, UNEMPLOYMENT, HOSPITAL, type Space } from './town'

const arrow = (dy: number, colour: string) => <path d={dy > 0 ? 'M0 -9 V7 M-8 0 L0 9 L8 0' : 'M0 9 V-7 M-8 0 L0 -9 L8 0'} stroke={colour} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
function Outer({ x, i }: { x: Space; i: number }) {
  const [px, py] = outerAt(i), career = x.kind === 'entry' || x.kind === 'knock'
  const fill = x.kind === 'entry' ? TONE[x.path]! : x.kind === 'payday' ? MUSTARD : x.kind === 'hospital' ? '#CFE6EC' : x.kind === 'unemployment' ? '#D5CFC0' : x.kind === 'spree' ? '#CDE7DC' : x.kind === 'knock' ? '#FCE3C2' : x.kind === 'dice' ? '#FBE3A0' : x.kind === 'rest' ? '#DCE8C2' : CREAM
  const label = x.kind === 'knock' ? 'Opportunity knocks' : x.kind === 'dice' ? 'Roll for cash' : x.kind === 'rest' ? 'Park bench' : x.text
  return (
    <g transform={\`translate(\${px} \${py})\`}>
      <rect x="1.5" y="1.5" width={CW - 3} height={CH - 3} rx="7" fill={fill} stroke="#0b2c30" strokeWidth="1" />
      {x.kind === 'entry' && <><g transform="translate(50 34)"><Badge path={x.path} r={27} ring={false} /></g><g transform={\`translate(\${CW - 14} 17) scale(.85)\`}>{arrow(i < 14 ? 1 : -1, '#fff')}</g></>}
      {x.kind === 'knock' && <><g transform="translate(33 27) scale(1.05)"><Fist /></g><g transform="translate(69 27)"><Badge path={x.path} r={18} ring={false} /></g></>}
      {!career && 'gain' in x && x.kind === 'gain' && <g transform="translate(50 23)"><Gains g={x.gain} s={Object.keys(x.gain).length > 1 ? 0.95 : 1.05} /></g>}
      {x.kind === 'spree' && (Object.keys(x.gain).length > 1 ? <g transform="translate(50 22)"><Gains g={x.gain} s={0.95} /></g> : <><g transform="translate(22 22) scale(.8)"><Bag /></g><g transform="translate(66 21)"><Gains g={x.gain} /></g></>)}
      {!career && !('gain' in x) && <g transform="translate(50 30)"><Sign x={x} /></g>}
      <Say x={3} y={x.kind === 'entry' ? 60 : 40} w={CW - 6} h={x.kind === 'entry' ? 30 : 50} size={x.kind === 'entry' ? 14 : 13.5} weight={x.kind === 'entry' ? 800 : 700} colour={x.kind === 'entry' ? '#fff' : INK}>{label}{x.kind === 'spree' && <b style={{ color: '#0F5C5A' }}>{money(x.cost)}</b>}</Say>
    </g>
  )
}
function Inner({ x, path, at }: { x: Space; path: number; at: number }) {
  const [px, py] = innerAt(path, at), act = x.kind === 'perform'
  return (
    <g transform={\`translate(\${px} \${py})\`}>
      <rect x="1.5" y="1.5" width={CW - 3} height={IH - 3} rx="7" fill={act ? '#BDE08F' : x.kind === 'fall' ? '#3B4650' : '#FFFAEC'} stroke={TONE[path]} strokeWidth="3" />
      {act ? <><g transform={\`translate(\${'gain' in x && x.gain.star && x.gain.heart || 'gain' in x && x.gain.star && x.gain.cash ? 50 : 24} \${'gain' in x && Object.keys(x.gain).length > 1 ? 20 : IH / 2}) scale(.8)\`}><Mask /></g><g transform={Object.keys((x as { gain: object }).gain).length > 1 ? 'translate(50 51)' : \`translate(66 \${IH / 2})\`}><Gains g={(x as { gain: object }).gain} s={0.92} /></g></>
        : 'gain' in x ? <g transform={\`translate(50 \${IH / 2})\`}><Gains g={x.gain} s={Object.keys(x.gain).length > 2 ? 0.68 : Object.keys(x.gain).length > 1 ? 0.96 : 1.35} /></g>
          : x.kind === 'dice' ? <g transform={\`translate(50 \${IH / 2})\`}><Sign x={x} /></g>
            : x.kind === 'fall' ? <><g transform="translate(50 25) scale(.8)"><Sign x={OUTER[x.to === 'hospital' ? HOSPITAL : UNEMPLOYMENT]!} /></g><Say x={2} y={44} w={96} h={20} size={13} colour="#fff" weight={800}>{x.to === 'hospital' ? 'Hospital' : 'Unemployed'}</Say></> : null}
    </g>
  )
}
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const n = b.order.length, w = Math.min(330, (1400 - 10 * (n - 1)) / n), total = n * w + (n - 1) * 10
  const on = b.phase === 'enter' || b.phase === 'spree' || b.phase === 'perform' ? spaceOf(b.place[b.turn]!) : null
  const m = b.moved, landed = m ? spaceOf(m.to) : null
  const drawn = b.card && b.moved && b.card.n >= b.moved.n - 1 && b.phase !== 'done' && b.phase !== 'perform' ? CARDS[b.card.card]! : null
  const line = b.phase === 'done' ? \`\${name(b.turn)} did it! See who wanted what.\` : b.phase === 'formula' ? 'Everybody writes down in secret what success is' : on ? '' : b.phase === 'degree' ? \`\${name(b.turn)} picks a degree\` : \`\${name(b.turn)} to roll\`
  const news: ReactNode = !m || !landed ? null : b.verdict && b.verdict.n >= m.n ? (b.verdict.good ? \`The audience loved \${name(b.verdict.id)}\` : \`The audience was not convinced by \${name(b.verdict.id)}\`) : \`\${name(m.id)}: \${landed.kind === 'entry' ? \`at the door of \${landed.text}\` : landed.kind === 'unemployment' ? 'in Unemployment' : landed.kind === 'hospital' ? 'in the Hospital' : landed.text}\`
  const crowd = (at: number) => b.order.filter((id) => b.place[id]!.path === null && b.place[id]!.at === at)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The town">
      <rect width="1400" height="736" rx="14" fill={DEEP} />
      {PATHS.map((p, k) => { const top = k < 3, [x] = innerAt(k, top ? 0 : 9), y = top ? CH : 4 * CH; const cx = x + 200, cy = top ? y + IH * 1.5 : y + IH * 2.5
        return <g key={p.name}><rect x={x + 2} y={y + 2} width="396" height={CH * 3 - 4} rx="10" fill={TONE[k]} opacity=".32" /><g opacity=".22" transform={\`translate(\${cx} \${cy})\`}><Burst r={86} fill="#fff" /></g><g transform={\`translate(\${cx} \${cy - 40})\`}><Badge path={k} r={44} /></g><Say x={cx - 98} y={cy + 6} w={196} h={42} size={k === 1 || k === 0 ? 20 : 19} weight={800} colour="#fff" font="var(--font-display)">{p.name}</Say><Say x={cx - 98} y={cy + 48} w={196} h={44} size={16} weight={600} colour="#F5EBD3"><span>Entrance {money(p.fee)}</span><span>{k === COLLEGE ? 'Earn a degree here' : \`or \${p.degree}\`}</span></Say>
          {p.spaces.map((s, i) => <Inner key={i} x={s} path={k} at={i} />)}</g> })}
      {OUTER.map((x, i) => <Outer key={i} x={x} i={i} />)}
      {EXIT.map((i, k) => { const [x, y] = outerAt(i); return <g key={i} transform={\`translate(\${x + 86} \${k < 3 ? y + CH - 13 : y + 13}) scale(.8)\`}>{arrow(k < 3 ? -1 : 1, TONE[k]!)}</g> })}
      {b.order.map((id) => {
        const q = b.place[id]!, [x, y] = middle(q), here = q.path === null ? crowd(q.at) : [id], k = here.indexOf(id)
        const off = here.length > 1 ? (k - (here.length - 1) / 2) * Math.min(30, 74 / (here.length - 1)) : 0
        return <Glide key={id} x={x + off} y={y + (q.path === null ? 14 : 0)}><g>{b.active.includes(id) && b.phase !== 'perform' && <circle className="glow" r="33" fill="none" stroke={colourOf(findPlayer(players, id).colour).hex} strokeWidth="7" />}<Counter p={findPlayer(players, id)} r={24} /></g></Glide>
      })}
      <g transform="translate(0 746)"><rect width="1400" height="58" rx="14" fill={CREAM} />
        {m && m.dice.map((d, i) => <g key={\`\${m.n}-\${i}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${36 + i * 50} 29) scale(.42)\`}><rect x="-50" y="-50" width="100" height="100" rx="18" fill={ORANGE} /><Spots face={d} fill="#fff" /></g></g>)}
        <Say x={m ? 14 + m.dice.length * 50 : 20} y={3} w={line ? 860 : 1300 - (m?.dice.length ?? 0) * 50} h={52} size={23} colour={INK} align="left">{news}</Say>
        {line && <Say x={890} y={3} w={496} h={52} size={24} colour={TEAL} weight={800}>{line}</Say>}
      </g>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id), l = b.life[id]!, f = b.formulas?.[id], act = b.active.includes(id), big = w > 250
        const stat = (icon: ReactNode, v: string, goal: string | null, x: number) => <g transform={\`translate(\${x} 78)\`}>{icon}<Say x={-w / 6 + 2} y={18} w={w / 3 - 4} h={30} size={big ? 25 : v.length > 6 ? 18 : 21} weight={800} colour="#fff">{v}</Say>{goal && <Say x={-w / 6 + 2} y={42} w={w / 3 - 4} h={22} size={15} colour="#FFD45E">of {goal}</Say>}</g>
        return (
          <g key={id} transform={\`translate(\${(1400 - total) / 2 + i * (w + 10)} 816)\`}>
            <rect width={w} height="180" rx="14" fill="#06262ad9" stroke={act ? colourOf(p.colour).hex : '#ffffff33'} strokeWidth={act ? 6 : 2} />
            <foreignObject x="8" y="6" width={w - 14} height="46"><div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', color: '#fff', font: '700 21px/1 var(--font-body)' }}><span style={{ width: 42, height: 42, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 4 }}>{p.name}</span>{b.phase === 'formula' && b.ready.includes(id) && <span style={{ paddingRight: 6, color: '#FFD45E' }}>ready</span>}</div></foreignObject>
            {stat(<Star r={14} />, \`\${l.star}\`, f ? \`\${f.star}\` : null, w * 0.15)}{stat(<Heart r={14} />, \`\${l.heart}\`, f ? \`\${f.heart}\` : null, w * 0.45)}{stat(<Coin r={14} />, money(l.cash), f ? money(f.cash) : null, w * 0.8)}
            <g transform="translate(20 158)"><Raise r={13} /><text x="19" y="6" fontSize="17" fontWeight="700" fill="#DCE8C2" fontFamily="var(--font-body)">{money(l.salary)}</text></g>
            <g transform={\`translate(\${w - 16} 158)\`}>{[...l.done.map((d) => <Badge key={\`d\${d}\`} path={d} r={13} ring={false} />), ...(l.degree !== null ? [<g key="hat" transform="scale(.62)"><Hat path={l.degree} /></g>] : []), ...(l.insurance ? [<g key="ins"><g transform="scale(.75)"><circle r="19" fill={CREAM} /><Umbrella /></g>{l.insurance > 1 && <text x="-12" y="-8" fontSize="15" fontWeight="800" fill="#FFD45E" fontFamily="var(--font-body)">{l.insurance}</text>}</g>] : [])].map((e, j, all) => <g key={j} transform={\`translate(\${-j * Math.min(28, (w - 140) / Math.max(1, all.length - 1))} 0)\`}>{e}</g>)}</g>
          </g>
        )
      })}
      {(on || b.phase === 'formula' || drawn) && <g key={\`\${b.phase}-\${b.n}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x="372" y="222" width="656" height="292" rx="22" fill="#00000055" /><rect x="366" y="212" width="656" height="292" rx="22" fill={CREAM} stroke={MUSTARD} strokeWidth="8" />
        {b.phase === 'formula' ? <><Say x={390} y={226} w={608} h={70} size={34} weight={800} colour={ORANGE} font="var(--font-display)">The Success Formula</Say><g transform="translate(554 366)"><Star r={48} /></g><g transform="translate(694 366)"><Heart r={48} /></g><g transform="translate(834 366)"><Coin r={48} /></g><Say x={390} y={428} w={608} h={58} size={25} colour={INK}>Fame + happiness + money = {b.config.points}</Say></>
          : on?.kind === 'perform' ? <><g transform="translate(424 262) scale(1.6)"><Mask /></g><Say x={466} y={226} w={480} h={64} size={31} weight={800} colour={ORANGE} font="var(--font-display)">{name(b.turn)}, on stage!</Say><Say x={396} y={290} w={596} h={130} size={31} weight={700} colour={INK}>{b.prompt}</Say><g transform="translate(560 456)"><Gains g={on.gain} s={1.6} /></g><Say x={680} y={430} w={310} h={54} size={21} colour={TEAL}>{b.voted.length} of {b.order.length - 1} have voted</Say></>
            : on?.kind === 'entry' ? <><g transform="translate(694 296)"><Badge path={on.path} r={62} /></g><Say x={390} y={366} w={608} h={62} size={33} weight={800} colour={TONE[on.path]!} font="var(--font-display)">{PATHS[on.path]!.name}</Say><Say x={390} y={426} w={608} h={60} size={23} colour={INK}>{name(b.turn)} may go in{b.free ? ' for free' : ''}. {PATHS[on.path]!.about}.</Say></>
              : on?.kind === 'spree' ? <><g transform="translate(694 272) scale(2)"><Bag /></g><Say x={390} y={320} w={608} h={56} size={32} weight={800} colour={TEAL} font="var(--font-display)">{on.text}</Say><g transform="translate(694 408)"><Gains g={on.gain} s={1.7} /></g><Say x={390} y={440} w={608} h={48} size={23} colour={INK}>{name(b.turn)} may buy it for {money(on.cost)}</Say></>
                : drawn ? <><Say x={390} y={228} w={608} h={52} size={26} weight={800} colour={ORANGE} font="var(--font-display)">Experience card</Say><Say x={410} y={290} w={568} h={112} size={33} weight={700} colour={INK}>{drawn.text}</Say><g transform="translate(694 448)">{drawn.kind === 'bonus' ? <Gains g={drawn.gain} s={1.7} /> : drawn.kind === 'insurance' ? <g transform="scale(1.7)"><Umbrella /></g> : typeof drawn.to === 'number' ? <Badge path={drawn.to} r={42} /> : <g transform="scale(1.4)"><Sign x={OUTER[drawn.to === 'payday' ? 0 : HOSPITAL]!} /></g>}</g></> : null}
      </g>}
    </svg>
  )
}
`;export{e as default};