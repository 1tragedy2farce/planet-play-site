var e=`import { plural } from '../../../shared/game'
import { Plate, Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { NEUTRAL, type Public } from './engine'
import { Bonuses, BRASS, CENTRE, DARK, hexOf, MADDER, Rug, RUG, WALNUT, WOOL } from './rug'
import { LANDS } from './world'

const Die = ({ face, hot }: { face: number; hot?: boolean }) => <g><rect x="-46" y="-42" width="98" height="98" rx="18" fill="#000" opacity=".35" /><rect x="-48" y="-48" width="96" height="96" rx="18" fill={hot ? MADDER : WOOL} stroke={DARK} strokeWidth="6" /><Spots face={face} fill={hot ? WOOL : DARK} /></g>

export function Board({ board: b, players }: BoardProps<Public>) {
  const n = b.order.length
  const w = 1372 / n
  const p = findPlayer(players, b.turn)
  const f = b.battle
  const fighting = f && ['attack', 'occupy', 'forced', 'defend'].includes(b.phase)
  const target = b.pending ?? (fighting ? f : null)
  const waits = b.phase === 'muster' ? b.order.filter((id) => b.pool[id]) : []
  const text = b.phase === 'done' ? \`\${findPlayer(players, b.winner ?? undefined).name} wins\` : b.last?.text ?? ''
  const step = { claim: 'claims a territory', place: 'places armies', muster: '', capital: '', deploy: \`places \${plural(b.pool[b.turn] ?? 0, 'new army', 'new armies')}\`, attack: 'is attacking', defend: 'is attacking', occupy: 'moves armies in', forced: 'trades cards', fortify: 'may fortify', done: '' }[b.phase]
  const doing = b.phase === 'muster' ? \`\${plural(waits.length, 'player')} still placing armies\` : b.phase === 'capital' ? 'Everyone is choosing a secret Headquarters' : b.phase === 'done' ? 'The war is over' : \`\${p.name} \${step}\`
  const arrow = () => {
    if (!target) return null
    const [[ax, ay], [bx, by]] = [CENTRE[target.from]!, CENTRE[target.to]!]
    if (Math.abs(ax - bx) > 700) return <path d={ax < bx ? \`M\${ax} \${ay + 16} H-20 M\${RUG.w + 20} \${by + 16} H\${bx + 46}\` : \`M\${ax} \${ay + 16} H\${RUG.w + 20} M-20 \${by + 16} H\${bx - 46}\`} stroke={MADDER} strokeWidth="13" fill="none" markerEnd="url(#tin-arrow)" />
    const d = Math.hypot(bx - ax, by - ay)
    const at = (k: number) => \`\${ax + ((bx - ax) * k) / d} \${ay + 16 + ((by - ay) * k) / d}\`
    return <path d={\`M\${at(34)} L\${at(Math.max(38, d - 50))}\`} stroke={MADDER} strokeWidth="13" fill="none" markerEnd="url(#tin-arrow)" />
  }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={text}>
      <defs><marker id="tin-arrow" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.200" markerHeight="3.200" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill={MADDER} /></marker><clipPath id="tin-edge"><rect x="0" y="0" width="1400" height="806" rx="8" /></clipPath></defs>
      {/* Fringe at both ends of the rug. */}
      <path d={Array.from({ length: 50 }, (_, i) => \`M-6 \${10 + i * 16} h-12 M1406 \${10 + i * 16} h12\`).join(' ')} stroke={WOOL} strokeWidth="5" />
      <rect width="1400" height="806" rx="8" fill="#23464f" /><rect width="1400" height="806" rx="8" fill="none" stroke={BRASS} strokeWidth="8" /><rect x="9" y="9" width="1382" height="788" fill="none" stroke={MADDER} strokeWidth="6" strokeDasharray="16 8" />
      <g clipPath="url(#tin-edge)"><Bonuses held={b.held} players={players} /><Rug b={b} players={players} glow={target ? [target.from, target.to] : []}>{arrow()}</Rug></g>
      {/* The battle, laid out in the empty Pacific. */}
      <g transform="translate(22 520)">
        <rect width="280" height="268" rx="14" fill={DARK} opacity=".92" stroke={BRASS} strokeWidth="4" />
        {fighting && f ? <g key={f.n}><Say x={8} y={6} w={264} h={62} size={24} colour={WOOL}>{LANDS[f.from]} to {LANDS[f.to]}</Say>{f.attack.map((d, i) => <g key={i} transform={\`translate(\${62 + i * 78} 112) scale(.68)\`}><g className="tumble"><Die face={d} hot /></g></g>)}{f.defend.map((d, i) => <g key={i} transform={\`translate(\${62 + i * 78} 188) scale(.68)\`}><g className="tumble"><Die face={d} /></g></g>)}<text x="140" y="254" textAnchor="middle" fontSize="24" fontWeight="700" fill={BRASS}>Lost: {f.lost[0]} and {f.lost[1]}</text></g>
          : <g><text x="140" y="44" textAnchor="middle" fontWeight="600" fontSize="24" fill={BRASS} style={{ fontFamily: 'var(--font-display)' }}>{b.config.rounds ? \`Round \${b.round} of \${b.config.rounds}\` : \`Round \${b.round}\`}</text>{b.income && b.phase === 'deploy' ? <Say x={12} y={58} w={256} h={200} size={25} colour={WOOL}>{p.name} gets {b.income.lands} for territories{b.income.continents.length ? <><br />{\`and \${b.income.continents.length > 1 ? 'bonuses for continents' : 'a continent bonus'}\`}</> : null}{b.income.sets ? <><br />{\`and \${b.income.sets} for cards\`}</> : null}</Say> : <Say x={12} y={58} w={256} h={200} size={25} colour={WOOL}>Next set of cards<br />is worth {plural(b.nextSet, 'army', 'armies')}</Say>}</g>}
      </g>
      <g transform="translate(0 818)"><rect width="1400" height="54" rx="12" fill={DARK} opacity=".92" /><text x="24" y="37" fontSize="28" fontWeight="700" fill={BRASS}>{doing}</text><foreignObject x="620" y="2" width="760" height="50"><div key={text} className="rise" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', font: '600 25px/1.1 var(--font-body)', color: WOOL }}>{text}</div></foreignObject></g>
      {b.order.map((id, i) => {
        const out = b.out.includes(id)
        const on = b.phase === 'muster' ? waits.includes(id) : b.phase !== 'done' && b.phase !== 'capital' && b.turn === id
        return (
          <g key={id} transform={\`translate(\${14 + i * w} 884)\`} opacity={out ? 0.5 : 1}>
            <rect width={w - 10} height="106" rx="16" fill={WALNUT} stroke={hexOf(players, id)} strokeWidth="4" />
            <g transform={\`translate(\${(w - 10) / 2} 32)\`}><Plate p={findPlayer(players, id)} w={w - 18} h={56} fill={DARK} ink={WOOL} active={on} round={12} /></g>
            <text x={(w - 10) / 2} y="91" textAnchor="middle" fontSize="25" fontWeight="700" fill={WOOL}>{out ? 'Out of the war' : n > 4 ? \`\${b.lands[id]} lands, \${plural(b.counts[id]!, 'card')}\` : \`\${plural(b.lands[id]!, 'territory', 'territories')}, \${plural(b.counts[id]!, 'card')}\`}</text>
          </g>
        )
      })}
      {b.neutral && n === 2 && <text x="1376" y="788" textAnchor="end" fontSize="24" fontWeight="700" fill={WOOL}>Grey: neutral, {plural(b.owner.filter((o) => o === NEUTRAL).length, 'territory', 'territories')}</text>}
    </svg>
  )
}
`;export{e as default};