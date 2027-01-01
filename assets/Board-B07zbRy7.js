var e=`import type { ReactNode } from 'react'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CARDS, CITIES, type Hue } from './cards'
import { FREE, stagesOf, TURNS, type Public, type Score } from './engine'
import { BRASS, Chip, Coin, Cost, HUE, INK, LINE, PAPER, Resource, Sheet, Shield, StageEffect, Token, Wonder } from './pieces'

const HUES: Hue[] = ['brown', 'grey', 'yellow', 'blue', 'green', 'red', 'purple']
const ROMAN = ['', 'I', 'II', 'III']
type Box = [x: number, y: number, w: number, h: number]
/** Where the cities lie, clockwise from the top left, and the place left over in the middle. */
function plan(n: number): { boxes: Box[]; mid: Box } {
  const W = 460, H = 327
  if (n === 7) return { boxes: [[0, 0, W, H], [470, 0, W, H], [940, 0, W, H], [940, 337, W, H], [705, 673, W, H], [235, 673, W, H], [0, 337, W, H]], mid: [470, 337, W, H] }
  const top = Math.ceil(n / 2), low = n - top, h = 430
  const row = (k: number, y: number, back: boolean): Box[] => { const w = Math.min(690, (1400 - 10 * (k - 1)) / k), x0 = (1400 - k * w - (k - 1) * 10) / 2; const all = Array.from({ length: k }, (_, i): Box => [x0 + i * (w + 10), y, w, h]); return back ? all.reverse() : all }
  return { boxes: [...row(top, 0, false), ...row(low, 570, true)], mid: [0, 440, 1400, 120] }
}
export function Board({ board: b, players }: BoardProps<Public>) {
  const { boxes, mid } = plan(b.ring.length)
  const title = (id: string) => (id === FREE ? 'The Free City' : findPlayer(players, id).name)
  const war = b.war && b.war.n === b.n ? b.war : null
  const news = (id: string): ReactNode => {
    const x = b.shown[id]
    if (!x) return null
    const paid = !war && x.left + x.right ? \`, paying \${x.left + x.right} to neighbours\` : ''
    if (x.card !== null) return \`\${CARDS[x.card]!.name}\${x.type === 'free' ? ', for free' : x.type === 'dig' ? ', from the discard pile' : paid}\`
    return x.type === 'wonder' ? \`Stage \${b.cities[id]!.stages} of the Wonder\${paid}\` : x.type === 'sell' ? 'Discards a card: 3 coins' : null
  }
  const fought = (id: string) => (war ? war.results.flatMap((r) => (r.a === id ? [[r.sa, r.sb]] : r.b === id ? [[r.sb, r.sa]] : [])).map(([mine, other]) => (mine! > other! ? [1, 3, 5][war.age - 1]! : mine! < other! ? -1 : 0)) : [])
  const wide = b.ring.length < 7
  const status = b.phase === 'done' ? 'Three Ages are over' : b.phase === 'city' ? 'Choose your cities' : b.phase === 'dig' ? \`\${title(b.digger!)} searches the discard pile\` : b.phase === 'extra' ? 'One more card for the Great Bath' : \`Turn \${b.turn} of \${TURNS}\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The cities">
      {b.ring.map((id, i) => {
        const [x, y, w, h] = boxes[i]!, c = b.cities[id], p = id === FREE ? null : findPlayer(players, id)
        const on = b.active.includes(id) && b.phase !== 'done', mark = p ? colourOf(p.colour).hex : LINE
        const st = c ? stagesOf(c) : [], low = h - (wide ? 122 : 98), said = news(id), score = b.scores?.[id]
        const col = (w - 20) / 7, big = Math.min(1.35, (col - 6) / 60), room = low - 66 - 34
        return (
          <g key={id} transform={\`translate(\${x} \${y})\`}>
            <Sheet w={w} h={h} on={on} mark={mark} />
            <foreignObject x="12" y="8" width={w - 150} height="52"><div style={{ display: 'flex', alignItems: 'center', gap: 9, height: '100%', color: '#fff' }}>{p && <span style={{ width: 46, height: 46, flexShrink: 0 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span>}<span style={{ minWidth: 0, flex: 1 }}><span style={{ display: 'block', font: '700 22px/1.2 var(--font-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title(id)}</span><span style={{ display: 'block', font: '600 16px/1.2 var(--font-body)', color: '#F2C968', whiteSpace: 'nowrap' }}>{c ? \`\${CITIES[c.city]!.city}, side \${c.side}\` : on ? 'choosing a city' : ''}</span></span></div></foreignObject>
            {c && <>
              <g transform={\`translate(\${w - 116} 24)\`}><Coin s={1.15} /><text x="18" y="8" fontSize="23" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{c.coins}</text></g><g transform={\`translate(\${w - 54} 24)\`}><Shield s={1.05} /><text x="16" y="8" fontSize="23" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{b.shields[id]}</text></g>
              <g transform={\`translate(\${w - 24} 53)\`}>{[...c.wins, ...Array.from({ length: c.defeats }, () => -1)].map((t, j) => <g key={j} transform={\`translate(\${-j * 22} 0) scale(.86)\`}><Token n={t} /></g>)}</g>
              {HUES.map((hue, j) => { const own = c.cards.filter((k) => CARDS[k]!.hue === hue), step = Math.min(33 * big, own.length > 1 ? (room - 34 * big) / (own.length - 1) : 33); return <g key={hue} transform={\`translate(\${10 + col * (j + 0.5)} \${69 + 15 * big})\`}><rect x={-col / 2 + 2} y={-15 * big - 2} width={col - 4} height={room} rx="5" fill="#ffffff0b" stroke={HUE[hue]} strokeWidth="1.4" strokeDasharray="4 5" />{own.map((k, q) => <g key={k + '-' + q} transform={\`translate(0 \${q * step}) scale(\${big})\`}><g className={b.shown[id]?.card === k ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Chip k={k} /></g></g>)}</g> })}
              {score ? <Tally s={score} w={w} y={low - 32} /> : <Say x={10} y={low - 33} w={w - 20} h={30} size={17} weight={700} colour="#FFE6AE">{war ? <span>War: {fought(id).map((v) => (v > 0 ? \`+\${v}\` : v < 0 ? '−1' : 'even')).join(' and ')}{said ? \`. \${said}\` : ''}</span> : said}</Say>}
              <g transform={\`translate(10 \${low})\`}>
                <g transform={\`translate(4 4) scale(\${wide ? 0.76 : 0.6})\`}><Wonder city={c.city} done={c.stages / st.length} id={\`ks-\${i}\`} /></g>
                <g transform={\`translate(\${wide ? 14 : 12} 14)\`}><Resource r={CITIES[c.city]!.makes} s={1.1} /></g>
                {st.map((x1, k) => { const x0 = wide ? 162 : 130, gap = 6, sw = (w - 26 - x0 - gap * (st.length - 1)) / st.length, sh = wide ? 106 : 84, built = k < c.stages; const cost = x1.cost.length, cs = Math.min(0.78, (sw - 8) / (cost * 19)); return (
                  <g key={k} transform={\`translate(\${x0 + k * (sw + gap)} 4)\`}><rect width={sw} height={sh} rx="5" fill={built ? '#8A6A3F' : 'none'} stroke={built ? BRASS : LINE} strokeWidth={built ? 3 : 1.6} strokeDasharray={built ? undefined : '6 5'} /><g transform={\`translate(\${sw / 2} \${sh * 0.36}) scale(\${Math.min(1.1, sw / 66)})\`}><StageEffect x={x1} /></g>{built ? <Say x={0} y={sh - 32} w={sw} h={28} size={15} weight={800} colour="#FFE9B8">built</Say> : <g transform={\`translate(\${sw / 2 - ((cost - 1) * 19 * cs) / 2} \${sh - 18})\`}><Cost cost={x1.cost} s={cs} gap={19 * cs} /></g>}</g>
                ) })}
              </g>
              {id !== FREE && b.phase === 'play' && b.chosen.includes(id) && <g transform={\`translate(\${w - 146} 26)\`}><rect x="-10" y="-14" width="20" height="28" rx="3" fill={PAPER} stroke={BRASS} strokeWidth="3" /><path d="M-5 0 L-1 5 L6 -5" stroke="#3B9152" strokeWidth="3.4" fill="none" /></g>}
            </>}
          </g>
        )
      })}
      <g transform={\`translate(\${mid[0]} \${mid[1]})\`}>
        {wide ? <>
          <Say x={330} y={6} w={740} h={64} size={42} weight={800} colour="#fff" font="var(--font-display)">{b.phase === 'city' ? 'Keystone' : \`Age \${ROMAN[b.age]}\`}</Say><Say x={330} y={70} w={740} h={40} size={24} colour="#F2C968">{status}</Say>
          {b.phase !== 'city' && b.phase !== 'done' && <><Pass x={250} right={b.age === 2} /><Pass x={1150} right={b.age === 2} /></>}
          <Pile x={90} n={b.discard} label="discarded" />{b.holder && <Say x={1210} y={10} w={184} h={100} size={18} colour={LINE}>{findPlayer(players, b.holder).name} plays for the Free City</Say>}
        </> : <>
          <circle cx="230" cy="163" r="150" fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray="9 8" opacity=".7" /><Say x={40} y={66} w={380} h={80} size={50} weight={800} colour="#fff" font="var(--font-display)">{b.phase === 'city' ? 'Keystone' : \`Age \${ROMAN[b.age]}\`}</Say><Say x={80} y={146} w={300} h={60} size={23} colour="#F2C968">{status}</Say>
          {b.phase !== 'city' && b.phase !== 'done' && <g transform="translate(230 246) scale(.8)"><Pass x={0} right={b.age === 2} y={0} /></g>}<g transform="translate(230 38) scale(.62)"><Pile x={0} n={b.discard} label="discarded" y={0} /></g>
        </>}
      </g>
    </svg>
  )
}
/** Which way the hands travel: clockwise to the left neighbour, or back. */
const Pass = ({ x, y = 60, right }: { x: number; y?: number; right: boolean }) => <g transform={\`translate(\${x} \${y}) scale(\${right ? -1 : 1} 1)\`}><path d="M-44 14 A48 48 0 0 1 44 14" stroke={BRASS} strokeWidth="8" fill="none" strokeLinecap="round" /><path d="M28 14 H60 L45 36Z" fill={BRASS} /><g transform="translate(0 4)">{[-16, 0, 16].map((d) => <rect key={d} x={d - 9} y="-4" width="18" height="26" rx="3" fill={PAPER} stroke={INK} transform={\`rotate(\${d * 0.7} \${d} 10)\`} />)}</g></g>
const Pile = ({ x, y = 50, n, label }: { x: number; y?: number; n: number; label: string }) => <g transform={\`translate(\${x} \${y})\`}>{n > 0 && [0, 4, 8].map((d) => <rect key={d} x={-24 + d} y={-30 - d / 2} width="42" height="56" rx="5" fill="#2A65B3" stroke={LINE} strokeWidth="2" />)}<text x="4" y="6" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{n}</text><Say x={-86} y={28} w={180} h={28} size={18} colour={LINE}>{label}</Say></g>
function Tally({ s, w, y }: { s: Score; w: number; y: number }) {
  const parts: [number, string][] = [[s.war, HUE.red], [s.coins, BRASS], [s.wonder, '#8A6A3F'], [s.blue, HUE.blue], [s.yellow, HUE.yellow], [s.green, HUE.green], [s.purple, HUE.purple]]
  const k = (w - 90) / 7
  return <g transform={\`translate(10 \${y})\`}>{parts.map(([n, c], i) => <g key={i} transform={\`translate(\${i * k} 0)\`}><rect width={k - 4} height="28" rx="5" fill={c} stroke="#fff" /><text x={k / 2 - 2} y="21" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff" fontFamily="var(--font-body)">{n}</text></g>)}<text x={w - 24} y="23" textAnchor="end" fontSize="28" fontWeight="800" fill="#F2C968" fontFamily="var(--font-body)">{s.total}</text></g>
}
`;export{e as default};