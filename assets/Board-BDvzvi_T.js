var e=`import { memo, useEffect, useRef, useState } from 'react'
import { Counter, Glide, Say, Spots, useSeconds } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { CARDS, type Public } from './engine'
import { BALLS, ROUTES, SPOTS } from './island'
import { Boat, Boulder, CardFace, CREAM, Gem, Grumble, Island, IslandDefs, NIGHT, SUN } from './pieces'

const Ground = memo(Island)
export const LETTERS = 'ABCDEFGHIJKLMNOP'
const spot = (i: number) => SPOTS[i]!

/** Where a piece is drawn: it walks over every space of its move, and waits for a Fireball to arrive before it falls. */
function useWalk(at: number, path: readonly number[], n: number, wait: number): number {
  const [now, setNow] = useState(at), seen = useRef({ n: -1, i: 0 }), first = useRef(true)
  const length = path.length
  useEffect(() => {
    if (first.current) { first.current = false; seen.current = { n, i: length - 1 }; return }
    if (path.at(-1) !== at || (seen.current.n === n && seen.current.i >= length - 1)) { const t = setTimeout(() => setNow(at), wait); return () => clearTimeout(t) }
    if (seen.current.n !== n) seen.current = { n, i: 0 }
    const t = setInterval(() => { const i = Math.min(length - 1, ++seen.current.i); setNow(path[i]!); if (i === length - 1) clearInterval(t) }, 260)
    return () => clearInterval(t)
    // The path is named by its number and length.
  }, [at, n, length]) // eslint-disable-line react-hooks/exhaustive-deps
  return now
}
function Rolling({ route }: { route: number }) {
  const r = ROUTES[route]!, path = [...r.lead, ...r.spots.map((i) => [spot(i).x, spot(i).y] as const)]
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((x) => x + 1), 110); return () => clearInterval(t) }, [])
  const [x, y] = path[Math.min(i, path.length - 1)]!
  return <g style={{ transform: \`translate(\${x}px, \${y}px)\`, transition: 'transform 130ms linear, opacity 500ms', opacity: i > path.length + 4 ? 0 : 1 }}><g transform={\`rotate(\${i * 50})\`}><Boulder r={30} hot={false} /></g><g opacity=".9"><Boulder r={30} /></g></g>
}

function Piece({ b, id, p }: { b: Public; id: string; p: ReturnType<typeof findPlayer> }) {
  const hit = b.last.hit.includes(id)
  const now = useWalk(b.at[id]!, b.hop.id === id ? b.hop.spots : [], b.hop.n, hit ? 700 : 0)
  const s = spot(now), same = b.order.filter((o) => b.at[o] === now), k = same.indexOf(id)
  const off = same.length > 1 && k >= 0 ? (k - (same.length - 1) / 2) * 46 : 0
  const on = b.active.includes(id)
  return (
    <Glide x={s.x + off} y={s.y - (s.kind === 'trail' ? 8 : 4)} ms={240}>
      {on && <circle r="36" className="glow" fill="none" stroke={CREAM} strokeWidth="7" />}
      <g transform={b.down[id] ? 'rotate(90)' : undefined}><Counter p={p} r={26} /></g>
      {b.jewel.by === id && <g transform="translate(20 -26)"><Gem r={17} /></g>}
    </Glide>
  )
}

export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const c = b.chance, left = useSeconds(c?.left ?? 0, \`\${b.turns}-\${c?.n}\`)
  const aim = c?.kind === 'ball' ? c.route : null
  const lost = b.jewel.spot !== null ? spot(b.jewel.spot) : null
  const title = c ? (c.kind === 'ball' ? \`\${ROUTES[c.route!]!.name}!\` : c.kind === 'steal' ? 'Is the jewel real?' : 'Any answer?') : b.phase === 'done' ? 'The boat sails' : b.phase === 'ball' ? \`\${name(b.active[0] ?? b.turn)} aims\` : b.phase === 'rolled' ? \`\${name(b.turn)} moves\` : \`\${name(b.turn)} to roll\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label="The island of Old Grumble">
      <defs><IslandDefs /><clipPath id="hr-sea"><rect width="1400" height="1000" rx="26" /></clipPath></defs>
      <g clipPath="url(#hr-sea)"><Ground /></g>
      <g transform="translate(758 512)"><Grumble awake={!b.asleep} /></g>
      <g transform="translate(1352 704) scale(.8)"><Boat /></g>
      {aim !== null && <polyline points={[...ROUTES[aim]!.lead, ...ROUTES[aim]!.spots.map((i) => [spot(i).x, spot(i).y])].map((p) => p.join(',')).join(' ')} fill="none" stroke="#FF3D1F" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 30" className="glow" />}
      {BALLS.map((x, i) => <g key={i} transform={\`translate(\${x.x} \${x.y})\`}><Boulder r={i ? 24 : 27} /></g>)}
      {lost && <g transform={\`translate(\${lost.x} \${lost.y - 20})\`}><Gem r={24} /></g>}
      {b.order.map((id) => <Piece key={id} b={b} id={id} p={findPlayer(players, id)} />)}
      {b.last.route !== null && <Rolling key={b.last.n} route={b.last.route} />}
      {b.paths.map((p, i) => <g key={\`\${b.turns}-\${i}\`} transform={\`translate(\${spot(p.to).x + (b.paths.slice(0, i).filter((q) => q.to === p.to).length * 40)} \${spot(p.to).y})\`}><g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><circle r="25" fill={NIGHT} stroke={SUN} strokeWidth="5" /><text y="10" textAnchor="middle" fontSize="28" fontWeight="800" fill={SUN} fontFamily="var(--font-display)">{LETTERS[i]}</text></g></g>)}
      <g>
        <rect x="8" y="8" width="312" height="150" rx="16" fill={NIGHT} opacity=".93" stroke={SUN} strokeWidth="3" />
        <Say x={18} y={12} w={292} h={46} size={27} colour={SUN} weight={800}>{title}</Say>
        <Say x={20} y={60} w={288} h={c && b.config.react ? 76 : 92} size={24} colour={CREAM} weight={600}>{b.last.text}</Say>
        {c && b.config.react > 0 && <><rect x="26" y="140" width="276" height="9" rx="4" fill="#ffffff22" /><rect x="26" y="140" width={276 * Math.min(1, left / b.config.react)} height="9" rx="4" fill={SUN} /></>}
      </g>
      {b.roll && <g key={\`\${b.turns}-\${b.last.die}-\${b.roll.value}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="translate(78 922)">{b.roll.card ? <g transform="scale(1.15)"><CardFace card={\`ahead\${b.roll.value}\` as 'ahead4'} /></g> : <g transform="rotate(-8) scale(1.1)"><rect x="-50" y="-50" width="100" height="100" rx="20" fill={CREAM} stroke={NIGHT} strokeWidth="3" /><Spots face={b.roll.die} fill={b.roll.die === 1 ? '#D8331A' : NIGHT} /></g>}</g>{b.roll.value !== b.roll.die && <Say x={136} y={930} w={80} h={60} size={38} colour={CREAM} weight={800} font="var(--font-display)">x2</Say>}</g>}
      {c?.card && <g key={c.n} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="translate(168 330) scale(2.1)"><CardFace card={c.card} /></g><g transform="translate(168 462)"><rect x="-120" y="-20" width="240" height="44" rx="22" fill={NIGHT} /><Say x={-116} y={-20} w={232} h={44} size={23} colour={CREAM}>{CARDS[c.card].name}</Say></g></g>}
    </svg>
  )
}
`;export{e as default};