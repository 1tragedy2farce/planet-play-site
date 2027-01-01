var e=`import { plural } from '../../../shared/game'
import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { opposite, type Public, type Side } from './engine'
import { BONE, Cloth, CLOTH, DEEP, Gem, lie, OCHRE, WOOD } from './pieces'

const [CX, CY] = [700, 500]
const GAP = 158
const place = (p: number) => (p === 6 ? { x: 1262, y: CY } : p === 13 ? { x: 138, y: CY } : p < 6 ? { x: CX + (p - 2.5) * GAP, y: CY + 118 } : { x: CX + (9.5 - p) * GAP, y: CY - 118 })

/** A carved board on mud cloth. The first player sits below, with the cala on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const l = b.last
  const names = b.sides.map((id) => findPlayer(players, id).name)
  const mover = l ? names[l.from > 6 ? 1 : 0] : ''
  const said = b.over ? (b.pits[6] === b.pits[13] ? 'Both have the same' : \`\${names[b.pits[6]! > b.pits[13]! ? 0 : 1]} has the most stones\`) : l?.again ? \`\${mover} goes again\` : l?.took ? \`\${mover} captured \${plural(l.took.n - 1, 'stone')}\` : \`\${names[b.turn]} to sow\`
  /** When each stone of the last move arrives, so that they drop in one after the other. */
  const late = (p: number, k: number, n: number) => { if (!l) return undefined; const drops = l.path.flatMap((q, i) => (q === p ? [i] : [])); const i = k - (n - drops.length); return i >= 0 && !l.took && !l.swept ? 120 + drops[i]! * 170 : undefined }
  const side = (s: Side) => {
    const p = findPlayer(players, b.sides[s])
    const active = !b.over && b.turn === s
    return (
      <g key={s} transform={\`translate(\${CX} \${s ? 92 : 908})\`}>
        <path d="M-330 -58 H330 L356 0 L330 58 H-330 L-356 0Z" fill={CLOTH} stroke={BONE} strokeWidth="4" />{active && <path className="glow" d="M-342 -72 H342 L374 0 L342 72 H-342 L-374 0Z" fill="none" stroke={colourOf(p.colour).hex} strokeWidth="9" />}
        <foreignObject x="-316" y="-44" width="88" height="88"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
        <text x="-206" y="11" fontSize="36" fontWeight="700" fill={BONE} textLength={p.name.length > 14 ? 270 : undefined} lengthAdjust="spacingAndGlyphs">{p.name}</text>
        <text x="306" y="12" textAnchor="end" fontSize="31" fontWeight="600" fill="#f0b26c">{active ? 'To sow' : ''}</text>
        <path d={s ? 'M-318 78 h-150 l18 -16 m-18 16 l18 16' : 'M318 -78 h150 l-18 -16 m18 16 l-18 16'} stroke={BONE} strokeWidth="8" fill="none" strokeLinecap="round" opacity=".8" />
      </g>
    )
  }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${names[0]} \${b.pits[6]}, \${names[1]} \${b.pits[13]}. \${said}\`}>
      <defs><Cloth id="mc-cloth" /><radialGradient id="mc-pit" cy=".36"><stop stopColor="#35190a" /><stop offset=".8" stopColor={DEEP} /><stop offset="1" stopColor="#8a4f24" /></radialGradient></defs>
      <rect x="0" y="170" width="1400" height="660" fill="url(#mc-cloth)" opacity=".55" />
      <path d="M150 226 H1250 Q1396 240 1396 500 Q1396 760 1250 774 H150 Q4 760 4 500 Q4 240 150 226Z" fill="#000" opacity=".45" transform="translate(4 16)" />
      <path d="M150 226 H1250 Q1396 240 1396 500 Q1396 760 1250 774 H150 Q4 760 4 500 Q4 240 150 226Z" fill={WOOD} stroke={DEEP} strokeWidth="8" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={\`M\${40 + (i % 3) * 14} \${286 + i * 72} q330 \${i % 2 ? 22 : -18} 660 0 t\${650 - (i % 3) * 20} 6\`} stroke="#8a4f24" strokeWidth="5" fill="none" />)}
      <path d={Array.from({ length: 41 }, (_, i) => \`\${i ? 'L' : 'M'}\${240 + i * 23} \${i % 2 ? 246 : 262}\`).join('')} stroke={DEEP} strokeWidth="6" fill="none" /><path d={Array.from({ length: 41 }, (_, i) => \`\${i ? 'L' : 'M'}\${240 + i * 23} \${i % 2 ? 738 : 754}\`).join('')} stroke={DEEP} strokeWidth="6" fill="none" />
      {b.pits.map((n, p) => {
        const { x, y } = place(p)
        const cala = p % 7 === 6
        const [w, h] = cala ? [66, 170] : [58, 56]
        const hot = l && !b.over && (l.from === p || l.path.at(-1) === p || l.took?.pit === p || (l.took && opposite(l.took.pit) === p))
        return (
          <g key={p} transform={\`translate(\${x} \${y})\`}>
            {cala ? <rect x="-92" y="-200" width="184" height="400" rx="92" fill="url(#mc-pit)" stroke="#c98a4d" strokeWidth="5" /> : <circle r="74" fill="url(#mc-pit)" stroke={hot ? OCHRE : '#c98a4d'} strokeWidth={hot ? 10 : 5} />}
            {hot && l!.from === p && <circle r="56" fill="none" stroke={BONE} strokeWidth="4" strokeDasharray="8 12" opacity=".6" />}
            {Array.from({ length: n }, (_, k) => { const at = lie(k, n, w, h, p); const wait = late(p, k, n); return <g key={\`\${k}-\${wait === undefined ? '' : b.moves}\`} transform={\`translate(\${at.x} \${at.y}) scale(\${cala ? 1.05 : n > 9 ? 0.92 : 1.08})\`}><g className={wait === undefined ? undefined : 'pop'} style={wait === undefined ? undefined : { animationDelay: \`\${wait}ms\`, animationFillMode: 'both' }}><Gem n={k * 5 + p * 3} /></g></g> })}
            <g transform={cala ? \`translate(0 \${p === 6 ? 238 : -238})\` : \`translate(0 \${p < 6 ? 112 : -112})\`}><rect x={cala ? -50 : -32} y={cala ? -34 : -24} width={cala ? 100 : 64} height={cala ? 68 : 48} rx={cala ? 14 : 24} fill={CLOTH} stroke={BONE} strokeWidth="3" /><text y={cala ? 18 : 11} textAnchor="middle" fontSize={cala ? 43 : 27} fontWeight="800" fill={BONE} style={cala ? { fontFamily: 'var(--font-display)', fontWeight: 600 } : undefined}>{n}</text></g>
          </g>
        )
      })}
      {side(1)}{side(0)}
      <Say x={1080} y={30} w={310} h={150} size={36} colour={BONE} font="var(--font-display)" weight={600}>{said}</Say>
    </svg>
  )
}
`;export{e as default};