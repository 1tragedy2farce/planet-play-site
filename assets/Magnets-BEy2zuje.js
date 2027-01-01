var e=`import type { CSSProperties } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { findPlayer } from '../../views'

const tilt = (i: number) => ((i * 37) % 7) - 3
/** Words stuck on a fridge. With \`players\`, each has the colour of the person who first wrote it. */
export function Magnets({ tiles, size, players, style }: { tiles: { text: string; mark?: boolean; by: string | null }[]; size: number; players?: PlayerView[] | undefined; style?: CSSProperties }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: \`\${size * 0.26}px \${size * 0.2}px\`, ...style }}>
      {tiles.map((t, i) => {
        const c = t.by && players ? colourOf(findPlayer(players, t.by).colour).hex : null
        return <span key={i} style={{ background: c ? \`color-mix(in srgb, \${c} 48%, #fffef8)\` : '#fffef8', color: '#20282c', font: \`700 \${size}px/1.1 var(--font-body)\`, padding: \`\${size * 0.14}px \${size * (t.mark ? 0.24 : 0.3)}px\`, borderRadius: size * 0.12, boxShadow: \`0 \${size * 0.08}px 0 #b9bdb6, 0 \${size * 0.16}px \${size * 0.2}px #0005\`, transform: \`rotate(\${tilt(i) * 0.8}deg)\`, overflowWrap: 'anywhere', maxWidth: '100%' }}>{t.text}</span>
      })}
    </div>
  )
}
/** Letters as large as the words in a box of this size allow. */
export const sizeFor = (tiles: { text: string }[], width: number, height: number, max: number) => {
  for (let n = max; n > 24; n -= 2) {
    let [rows, x] = [1, 0]
    for (const t of tiles) { const w = Math.min(width, t.text.length * n * 0.6 + n * 0.85); if (x + w > width) { rows++; x = 0 } x += w }
    if (rows * n * 1.66 <= height) return n
  }
  return 24
}
`;export{e as default};