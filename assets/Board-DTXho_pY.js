var e=`import { Avatar } from '../../../ui/avatars'
import { colourOf } from '../../../shared/protocol'
import { Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { Cake, COCOA, CREAM, place, ROSE, SAGE, Tray } from './pieces'
import { ALL_SEVEN, CENTER, LEFT_OVER } from './layout'

/** The pastry counter with every stack, the scores, and the words of the last play. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const fresh = new Set(b.last?.tiles.map((t) => t.at))
  const first = b.board.every((s) => !s.length)
  const alone = b.order.length === 1
  const now = b.phase === 'done' ? b.ending!.why
    : b.phase === 'ruling' ? \`\${name(b.challenger!)} challenges! Is it a word?\`
    : b.phase === 'check' ? \`\${name(b.next)}: start your turn, or challenge\`
    : \`\${name(b.turn)} makes a word\`
  const row = b.order.length < 3 ? 150 : 118
  const lastTop = 210 + b.order.length * row + 6
  const words = b.last?.words ?? []
  const shown = words.slice(0, Math.max(2, Math.floor((936 - lastTop - 100) / 44)))
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id) => \`\${name(id)} \${b.scores[id]}\`).join(', ')}. \${now}. \${b.note.text}\`}>
      <g transform="translate(28 28) scale(1.572)">
        <Tray board={b.board} center={CENTER} />
        {b.board.map((stack, i) => stack.length > 0 && <g key={i} transform={place(i)}><g key={stack.length} className={fresh.has(i) ? 'pop' : ''}><Cake letter={stack.at(-1)!} height={stack.length} ring={fresh.has(i) ? '#2f9b78' : undefined} /></g></g>)}
      </g>
      <g transform="translate(1002 10)">
        <path d="M10 0 H378 Q388 0 388 10 V166 q-16 16 -32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 t-32.300 0 V10 Q0 0 10 0Z" fill={CREAM} stroke={ROSE} strokeWidth="6" />
        <Say x={14} y={6} w={360} h={156} size={now.length + b.note.text.length > 80 ? 25 : 29} colour={COCOA}><span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{now}</span><span style={{ fontSize: 23, marginTop: 6, fontWeight: 600 }}>{b.note.text || (first ? 'Cover one of the four pink squares' : '')}</span></Say>
      </g>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id)
        const on = b.phase === 'turn' && b.turn === id
        return (
          <g key={id} transform={\`translate(1002 \${206 + i * row})\`}>
            {on && <rect className="glow" x="-6" y="-6" width="400" height={row} rx="22" fill="none" stroke={colourOf(p.colour).hex} strokeWidth="9" />}
            <rect width="388" height={row - 12} rx="18" fill={COCOA} stroke={colourOf(p.colour).hex} strokeWidth="5" />
            <foreignObject x="10" y="4" width="368" height={row - 20}><div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', alignItems: 'center', gap: 10, height: '100%', color: '#fff', font: '700 28px/1.15 var(--font-body)' }}><span style={{ width: 68, height: 68 }}><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></span><span style={{ minWidth: 0 }}><span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 2 }}>{p.name}</span><span style={{ display: 'block', fontSize: 22, fontWeight: 500, color: '#f7d9cf' }}>{b.ending ? \`−\${b.ending.left[id]!.length * LEFT_OVER} for letters left\` : \`\${b.held[id]} \${b.held[id] === 1 ? 'letter' : 'letters'}\`}</span></span><span style={{ fontSize: 37, fontFamily: 'var(--font-display)', fontWeight: 600, color: '#ffd9a0', lineHeight: 1.2 }}>{b.scores[id]}</span></div></foreignObject>
          </g>
        )
      })}
      <g transform={\`translate(1002 \${lastTop})\`}>
        <rect width="388" height={990 - lastTop} rx="18" fill={CREAM} stroke={SAGE} strokeWidth="6" />
        <foreignObject x="18" y="10" width="352" height={970 - lastTop}><div style={{ height: '100%', display: 'flex', flexDirection: 'column', color: COCOA, font: '700 27px/1.25 var(--font-body)' }}>
          {b.last ? <><span style={{ color: '#8a3348', fontSize: 23, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}>{name(b.last.playerId)}: {b.last.score} points</span>{shown.map((w, i) => <span key={i} style={{ display: 'flex', justifyContent: 'space-between', height: 44, alignItems: 'center', fontSize: 31 }}><span>{w.word}</span><span>{w.score}</span></span>)}{words.length > shown.length && <span style={{ fontSize: 22 }}>and {words.length - shown.length} more</span>}{b.last.all && <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 25 }}><span>All seven</span><span>{ALL_SEVEN}</span></span>}</>
            : first && b.draw.length > 1 ? <><span style={{ color: '#8a3348', fontSize: 23 }}>Nearest to A goes first</span>{b.draw.map((d) => <span key={d.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, height: 44, alignItems: 'center' }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name(d.id)}</span><span>{d.letters.join(' ')}</span></span>)}</>
              : <span style={{ margin: 'auto 0', textAlign: 'center' }}>Flat words score double. Tall words score every layer.</span>}
          <span style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', borderTop: \`3px dashed \${SAGE}\`, paddingTop: 8, fontSize: 25 }}><span>{alone && b.exchangesLeft !== null ? \`\${b.exchangesLeft} exchanges\` : 'Letters to draw'}</span><span>{alone ? \`\${b.bag} to draw\` : b.bag}</span></span>
        </div></foreignObject>
      </g>
    </svg>
  )
}
`;export{e as default};