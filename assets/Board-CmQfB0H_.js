var e=`import { plural } from '../../../shared/game'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public, Who } from './engine'
import { FACES, QUESTIONS } from './people'
import { BROWN, CORAL, CREAM, Photo, SUN, TEAL } from './pieces'

export const wording = (q: string, who: Who) => (who === 'one' ? QUESTIONS[q]!.ask : who === 'both' ? \`Do both of them \${QUESTIONS[q]!.many}?\` : \`Does either of them \${QUESTIONS[q]!.many}?\`)

/** The booth's display wall with everybody's picture. What each player has flipped down stays on their phone; only the count shows. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const a = b.asked
  const over = b.mystery !== null
  const winner = b.guess && (b.guess.right ? b.guess.by : b.seats.find((id) => id !== b.guess!.by)!)
  const bubble = b.guess ? \`Is it \${b.guess.faces.map((f) => FACES[f]!.name).join(' and ')}?\` : a ? (a.q ? wording(a.q, a.who) : \`\${name(a.by)} asks out loud\`) : 'Ask a question, or make a guess'
  const from = b.guess ? b.guess.by : a ? a.by : b.turn
  const yes = b.guess ? b.guess.right : a?.yes
  const status = b.phase === 'done' ? \`\${name(winner!)} wins!\` : b.phase === 'reveal' ? \`\${name(winner!)} wins this one\` : b.phase === 'answer' ? \`\${name(b.seats.find((id) => id !== b.turn)!)} answers\` : b.phase === 'flip' ? \`\${name(b.turn)} flips faces down\` : \`\${name(b.turn)} to go\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${status}. \${b.seats.map((id) => \`\${name(id)} has \${b.up[id]} faces up\`).join(', ')}\`}>
      <rect x="6" y="16" width="954" height="980" rx="30" fill="#000" opacity=".35" /><rect x="6" y="6" width="954" height="980" rx="30" fill={CORAL} stroke={BROWN} strokeWidth="6" /><rect x="26" y="26" width="914" height="940" rx="18" fill={BROWN} />
      {Array.from({ length: 24 }, (_, i) => <circle key={i} className={i % 2 ? 'glow' : undefined} cx={40 + i * 38.5} cy="16" r="5.5" fill="#FFE9A8" />)}{Array.from({ length: 24 }, (_, i) => <circle key={i} className={i % 2 ? undefined : 'glow'} cx={40 + i * 38.5} cy="976" r="5.5" fill="#FFE9A8" />)}
      <g opacity={over ? 0.35 : 1}>{[0, 1, 2, 3].map((r) => <path key={r} d={\`M26 \${40 + r * 230} Q483 \${64 + r * 230} 940 \${40 + r * 230}\`} fill="none" stroke="#c79a6b" strokeWidth="4" />)}{FACES.map((_, i) => <g key={i} transform={\`translate(\${108 + (i % 6) * 150} \${150 + Math.floor(i / 6) * 230}) scale(1.1)\`}><Photo i={i} /><rect x="-6" y="-96" width="12" height="30" rx="3" fill={SUN} stroke={BROWN} strokeWidth="3" /></g>)}</g>
      {over && b.seats.map((id, i) => { const faces = b.mystery![id]!; return (
        <g key={id} transform={\`translate(\${254 + i * 458} 490)\`} className="pop"><rect x="-212" y="-300" width="424" height="600" rx="22" fill={CREAM} stroke={colourOf(findPlayer(players, id).colour).hex} strokeWidth="12" />
          <Say x={-196} y={-290} w={392} h={100} size={34} colour={BROWN}>{name(id)} had</Say>
          {faces.map((f, k) => <g key={f} transform={\`translate(\${faces.length === 1 ? 0 : k ? 102 : -102} 44) scale(\${faces.length === 1 ? 2.35 : 1.42})\`}><Photo i={f} /></g>)}
        </g>) })}
      <g transform="translate(1182 0)">
        <Say x={-206} y={10} w={412} h={118} size={41} colour={CREAM} font="var(--font-display)" weight={600}>{status}</Say>
        <g key={\`\${from}-\${bubble}\`} className="pop"><path d={\`M-190 140 H190 Q206 140 206 156 V384 Q206 400 190 400 H\${b.seats[0] === from ? -100 : 150} l-30 42 l-14 -42 H-190 Q-206 400 -206 384 V156 Q-206 140 -190 140Z\`} fill={CREAM} stroke={BROWN} strokeWidth="6" strokeLinejoin="round" />
          <Say x={-190} y={150} w={380} h={yes == null ? 240 : 140} size={bubble.length > 38 ? 34 : 40} colour={BROWN}>{bubble}</Say>
          {yes != null && <g className="pop"><rect x="-86" y="298" width="172" height="86" rx="43" fill={yes ? '#3C8D4B' : '#B9332A'} stroke={BROWN} strokeWidth="5" /><text y="357" textAnchor="middle" fontWeight="600" fontSize="36" fill="#fff" fontFamily="var(--font-display)">{yes ? 'Yes!' : 'No!'}</text></g>}
        </g>
        {b.seats.map((id, i) => { const p = findPlayer(players, id); const on = !over && id === b.turn; const col = colourOf(p.colour).hex; return (
          <g key={id} transform={\`translate(0 \${466 + i * 264})\`}>
            <rect x="-206" width="412" height="244" rx="22" fill={TEAL} stroke={on ? col : BROWN} strokeWidth={on ? 10 : 6} />
            <foreignObject x="-190" y="14" width="76" height="76"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
            <Say x={-104} y={12} w={296} h={80} size={p.name.length > 14 ? 28 : 34} colour={CREAM} align="left">{p.name}</Say>
            {Array.from({ length: 24 }, (_, k) => <rect key={k} x={-190 + (k % 12) * 32.2} y={102 + Math.floor(k / 12) * 37} width="26" height="31" rx="4" fill={k < b.up[id]! ? CREAM : '#0e2c33'} />)}
            <text x="-190" y="218" fontSize="30" fontWeight="700" fill={CREAM}>{plural(b.up[id]!, 'face')} up</text><text x="190" y="218" textAnchor="end" fontSize="27" fontWeight="700" fill={SUN}>{b.config.wins > 1 ? \`\${b.points[id]} of \${b.config.wins} won\` : plural(b.count[id]!, 'question')}</text>
          </g>) })}
      </g>
    </svg>
  )
}
`;export{e as default};