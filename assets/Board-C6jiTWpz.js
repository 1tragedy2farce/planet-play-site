var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { LETTERS, SIDE, stars, type Public, type Side } from './engine'
import { CLAY, Garden, INK, KAYA, MIST, Stone } from './pieces'

const S = 964
const [BX, BY] = [18, 18]

/** A thick wooden board on raked gravel. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const n = b.config.size
  const cell = (S - 96) / (n - 1 + 0.9)
  const x0 = BX + 58 + cell * 0.45, y0 = BY + 38 + cell * 0.45
  const at = (q: number) => ({ x: x0 + (q % n) * cell, y: y0 + Math.floor(q / n) * cell })
  const size = cell / 104
  const names = b.sides.map((id) => findPlayer(players, id).name)
  const lead = b.score ? b.score[0] - b.score[1] : 0
  const said = b.resigned !== null ? \`\${names[b.resigned]} resigns\` : b.phase === 'done' ? (lead ? \`\${names[lead > 0 ? 0 : 1]} wins by \${Math.abs(lead)}\` : 'A draw') : b.phase === 'mark' ? 'Which stones are captured?' : b.passes ? \`\${names[1 - b.turn]} passed\` : \`\${SIDE[b.turn]} to play\`
  const panel = (s: Side) => {
    const p = findPlayer(players, b.sides[s])
    const active = b.phase === 'play' ? b.turn === s : b.phase === 'mark' && !b.agreed.includes(p.id)
    return (
      <g key={s} transform={\`translate(1010 \${s ? 664 : 26})\`}>
        <path d="M10 0 H362 L356 306 H4 L0 12Z" fill={s ? '#ECE9DC' : '#2E3230'} /><path d="M10 0 H362 L356 306 H4 L0 12Z" fill="none" stroke={active ? CLAY : '#8b927f'} strokeWidth={active ? 9 : 3} className={active ? 'glow' : undefined} />
        <foreignObject x="24" y="22" width="92" height="92"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
        <text x="132" y="62" fontSize="32" fontWeight="700" fill={s ? INK : '#F4F1E6'} textLength={p.name.length > 12 ? 210 : undefined} lengthAdjust="spacingAndGlyphs">{p.name}</text><rect x="132" y="78" width="110" height="5" fill={colourOf(p.colour).hex} />
        <g transform="translate(150 112) scale(.32)"><Stone side={s} /></g><text x="176" y="122" fontSize="28" fill={s ? '#5b5a4c' : '#c9cdbd'}>{SIDE[s]}</text>
        <text x="30" y="222" fontWeight="600" fontSize="56" textLength={String(b.score && b.resigned === null ? b.score[s] : b.taken[s]).length > 3 ? 140 : undefined} lengthAdjust="spacingAndGlyphs" fill={s ? INK : '#F4F1E6'} style={{ fontFamily: 'var(--font-display)' }}>{b.score && b.resigned === null ? b.score[s] : b.taken[s]}</text>
        <Say x={184} y={146} w={172} h={100} size={b.score && s && b.config.komi ? 24 : 27} colour={s ? '#5b5a4c' : '#c9cdbd'} align="left" weight={600}>{b.score && b.resigned === null ? \`places in all\${s && b.config.komi ? \`, with \${b.config.komi} for moving second\` : ''}\` : 'stones captured'}</Say>
        <Say x={16} y={246} w={330} h={50} size={28} colour={s ? '#a2452c' : '#f0a184'}>{b.phase === 'mark' ? (active ? 'Looking it over' : 'Agrees') : active ? 'To play' : ''}</Say>
      </g>
    )
  }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Go. \${said}\`}>
      <rect x={BX + 10} y={BY + 16} width={S} height={S} rx="6" fill="#1a1c12" opacity=".5" /><rect x={BX} y={BY} width={S} height={S} rx="6" fill="#a87b3d" /><rect x={BX} y={BY} width={S - 6} height={S - 10} rx="6" fill={KAYA} />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={\`M\${BX + 14 + i * 32} \${BY + 6} q\${i % 2 ? 9 : -9} 240 0 480 t\${i % 3 ? 5 : -6} 460\`} stroke="#c69750" strokeWidth={i % 4 ? 2.5 : 5} fill="none" opacity=".7" />)}
      <g stroke={INK} strokeLinecap="square">{Array.from({ length: n }, (_, k) => { const e = k === 0 || k === n - 1; return <g key={k} strokeWidth={e ? 6 : 3}><path d={\`M\${x0 + k * cell} \${y0} v\${(n - 1) * cell}\`} /><path d={\`M\${x0} \${y0 + k * cell} h\${(n - 1) * cell}\`} /></g> })}</g>
      {stars(n).slice(0, n > 9 ? 9 : 9).map((q) => <circle key={q} cx={at(q).x} cy={at(q).y} r="8" fill={INK} />)}
      {Array.from({ length: n }, (_, k) => <g key={k} fontSize="24" fontWeight="600" fill="#5c3f17" textAnchor="middle"><text x={x0 + k * cell} y={BY + S - 22}>{LETTERS[k]}</text><text x={BX + 26} y={y0 + k * cell + 8}>{n - k}</text></g>)}
      {b.cells.map((c, q) => c ? <g key={q} transform={\`translate(\${at(q).x} \${at(q).y}) scale(\${size})\`} opacity={b.dead.includes(q) ? 0.42 : 1}><g className="pop"><Stone side={(c - 1) as Side} n={q} /></g>{b.last?.at === q && <circle r="17" fill="none" stroke={CLAY} strokeWidth="9" />}{b.dead.includes(q) && <path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke={CLAY} strokeWidth="13" strokeLinecap="round" />}</g> : null)}
      {b.last?.took.map((q) => <g key={\`\${b.moves}-\${q}\`} transform={\`translate(\${at(q).x} \${at(q).y}) scale(\${size})\`}><circle r="40" fill="none" stroke={CLAY} strokeWidth="6" strokeDasharray="10 12" opacity=".8" /></g>)}
      {b.land && b.resigned === null && b.land.map((c, q) => c && (!b.cells[q] || b.dead.includes(q)) ? <rect key={q} x={at(q).x - cell * 0.16} y={at(q).y - cell * 0.16} width={cell * 0.32} height={cell * 0.32} fill={c === 1 ? '#1d1f20' : '#fbfaf4'} stroke="#7a5a28" strokeWidth="2" /> : null)}
      {panel(0)}{panel(1)}
      <g transform="translate(1194 498)"><rect x="-184" y="-148" width="368" height="292" fill={MIST} opacity=".96" /><g transform="translate(110 78) scale(.62)"><Garden /></g><g transform="translate(-126 92) scale(.4)"><Garden /></g>
        <Say x={-174} y={-138} w={348} h={120} size={38} colour={INK} font="var(--font-display)" weight={600}>{said}</Say><Say x={-174} y={-14} w={348} h={40} size={26} colour="#5b5a4c" weight={600}>{b.phase === 'play' ? \`Stones played: \${b.moves}\` : b.phase === 'mark' ? 'Mark them on your phones' : ''}</Say></g>
    </svg>
  )
}
`;export{e as default};