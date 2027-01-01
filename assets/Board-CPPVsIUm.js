var e=`import { plural } from '../../../shared/game'
import { Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { SLOTS, type Public } from './engine'
import { AMBER, BAKELITE, CASE, DARK, Hole, Indicators, Lamp, PAPER, RED, Screw, Strip } from './pieces'

/** The receiver: every guess is a row of lamps on the paper strip, from the bottom up, with the secret code behind the shutter at the top. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const [top, floor] = [196, 958]
  const h = (floor - top) / b.config.rows
  const lamp = Math.min(0.34, h / 236)
  const x = (slot: number) => 190 + slot * 84
  const open = b.code
  const desk = (id: string, role: 'Codemaker' | 'Decoder', left: number) => {
    const p = findPlayer(players, id)
    const active = role === 'Codemaker' ? b.phase === 'code' : b.phase === 'guess'
    return (
      <g transform={\`translate(\${left} 40)\`}>
        <text x="165" y="26" textAnchor="middle" fontWeight="600" fontSize="30" fill={AMBER} style={{ fontFamily: 'var(--font-display)' }}>{role}</text>
        <g transform="translate(165 84)"><Plate p={p} w={320} h={70} fill={DARK} ink="#fff6e2" active={active} round={14} /></g>
        <g transform="translate(75 148)"><rect width="180" height="112" rx="14" fill={DARK} stroke="#b98d4a" strokeWidth="5" />{String(b.scores[id] ?? 0).padStart(2, '0').split('').map((d, i) => <g key={i} transform={\`translate(\${50 + i * 80} 56)\`}><rect x="-33" y="-42" width="66" height="84" rx="8" fill={PAPER} /><path d="M-33 0 H33" stroke="#b8a67c" strokeWidth="2" /><text key={\`\${i}\${d}\`} className="pop" y="24" textAnchor="middle" fontWeight="600" fontSize="56" fill={DARK} style={{ fontFamily: 'var(--font-display)' }}>{d}</text></g>)}</g>
        <text x="165" y="294" textAnchor="middle" fontSize="25" fontWeight="700" fill={PAPER}>points</text>
      </g>
    )
  }
  const message = b.phase === 'code' ? \`\${findPlayer(players, b.maker).name} is setting a secret code\` : open && b.last ? (b.last.broken ? \`Broken in \${plural(b.last.rows, 'guess', 'guesses')}. \${plural(b.last.points, 'point')} for \${findPlayer(players, b.last.maker).name}\` : \`The code held. \${plural(b.last.points, 'point')} for \${findPlayer(players, b.last.maker).name}\`) : b.guesses.length ? \`\${plural(b.config.rows - b.guesses.length, 'guess', 'guesses')} left\` : 'The code is set. Start guessing'
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={message}>
      <rect x="8" y="12" width="1384" height="980" rx="56" fill="#000" opacity=".4" /><rect x="4" y="4" width="1392" height="984" rx="56" fill={BAKELITE} /><path d="M40 40 Q700 4 1360 40" stroke="#a9673f" strokeWidth="7" fill="none" /><rect x="20" y="20" width="1360" height="952" rx="44" fill={CASE} stroke="#1f1409" strokeWidth="5" />
      {[[50, 50], [1350, 50], [50, 942], [1350, 942]].map(([a, c]) => <Screw key={\`\${a}\${c}\`} x={a!} y={c!} />)}
      {desk(b.maker, 'Codemaker', 46)}{desk(b.decoder, 'Decoder', 1024)}
      {/* The speaker, and what the indicators mean. */}
      <g transform="translate(212 560)"><circle r="142" fill={DARK} stroke="#b98d4a" strokeWidth="6" />{Array.from({ length: 7 }, (_, i) => { const y = -96 + i * 32; const w = Math.sqrt(118 * 118 - y * y); return <rect key={i} x={-w} y={y - 7} width={w * 2} height="14" rx="7" fill="#6b5130" /> })}</g>
      <g transform="translate(56 726)"><Strip w={312} h={190}><Say x={34} y={8} w={244} h={174} size={29} colour={DARK} font="var(--font-display)" weight={600}><span key={message} className="rise">{message}</span></Say></Strip></g>
      <g transform="translate(1034 392)"><rect width="310" height="308" rx="20" fill={DARK} stroke="#b98d4a" strokeWidth="5" /><text x="155" y="46" textAnchor="middle" fontWeight="600" fontSize="24" fill={AMBER} style={{ fontFamily: 'var(--font-display)' }}>Indicators</text>
        <g transform="translate(52 108)"><circle r="23" fill="#ee4433" /><circle r="8" fill="#5b0c04" /></g><Say x={92} y={66} w={210} h={84} size={26} colour={PAPER} align="left">Right colour, right place</Say>
        <g transform="translate(52 194)"><circle r="23" fill="#fffbee" /></g><Say x={92} y={152} w={210} h={84} size={26} colour={PAPER} align="left">Right colour, wrong place</Say>
        <Say x={14} y={236} w={282} h={64} size={24} colour="#cbb995" weight={600}>They never say which lamp</Say></g>
      <g transform="translate(1189 834)"><text y="-46" textAnchor="middle" fontWeight="600" fontSize="25" fill={AMBER} style={{ fontFamily: 'var(--font-display)' }}>Game {b.game} of {b.config.games}</text>{Array.from({ length: b.config.games }, (_, i) => <circle key={i} cx={(i - (b.config.games - 1) / 2) * 46} cy="4" r="15" fill={i < b.game ? AMBER : DARK} stroke="#b98d4a" strokeWidth="4" />)}<Say x={-150} y={30} w={300} h={70} size={25} colour="#e3d3ae">{b.game < b.config.games ? 'Then the chairs swap' : 'The last game'}</Say></g>
      {/* The strip of guesses. */}
      <g transform="translate(396 0)">
        <rect x="-8" y="30" width="624" height="942" rx="14" fill="#0d0906" /><g transform="translate(14 36)"><Strip w={580} h={930} /></g>
        <g transform="translate(26 44)">
          <rect width="556" height="136" rx="16" fill={DARK} stroke="#b98d4a" strokeWidth="6" />
          {Array.from({ length: SLOTS }, (_, i) => <g key={i} transform={\`translate(\${88 + i * 126} 68) scale(.5)\`}>{open ? <g className="pop" style={{ animationDelay: \`\${i * 0.18}s\` }}><Lamp colour={open[i]!} /></g> : <Hole />}</g>)}
          {!open && <g><rect x="8" y="8" width="540" height="120" rx="10" fill={BAKELITE} />{Array.from({ length: 6 }, (_, i) => <path key={i} d={\`M12 \${24 + i * 19} H544\`} stroke="#4f2812" strokeWidth="5" />)}<rect x="118" y="38" width="320" height="60" rx="10" fill={DARK} /><text x="278" y="80" textAnchor="middle" fontWeight="600" fontSize="29" fill={b.phase === 'code' ? AMBER : '#ff7b66'} style={{ fontFamily: 'var(--font-display)' }}>{b.phase === 'code' ? 'Setting code' : 'Top secret'}</text></g>}
        </g>
        {Array.from({ length: b.config.rows }, (_, i) => {
          const y = floor - (i + 0.5) * h
          const g = b.guesses[i]
          const now = i === b.guesses.length && b.phase === 'guess'
          const pegs = g ? g.pegs : now ? b.row : null
          return (
            <g key={i}>
              {i > 0 && <path d={\`M60 \${y + h / 2} H548\`} stroke="#c6b283" strokeWidth="2.500" />}
              {now && <rect className="glow" x="52" y={y - h / 2 + 3} width="504" height={h - 6} rx="12" fill="none" stroke={RED} strokeWidth="5" />}
              <text x="92" y={y + 13} textAnchor="middle" fontWeight="600" fontSize="29" fill={g || now ? DARK : '#a8946a'} style={{ fontFamily: 'var(--font-display)' }}>{i + 1}</text>
              {Array.from({ length: SLOTS }, (_, k) => <g key={k} transform={\`translate(\${x(k) - 14} \${y}) scale(\${lamp})\`}>{pegs && pegs[k]! >= 0 ? <g className={now ? 'pop' : undefined}><Lamp colour={pegs[k]!} /></g> : g || now ? <Hole /> : <circle r="26" fill="#c6b283" />}</g>)}
              {g && <g transform={\`translate(512 \${y}) scale(\${Math.min(0.72, (h - 10) / 104)})\`}><g className="pop"><Indicators red={g.red} white={g.white} /></g></g>}
            </g>
          )
        })}
      </g>
    </svg>
  )
}
`;export{e as default};