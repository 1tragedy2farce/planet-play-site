var e=`import { plural } from '../../../shared/game'
import { Plate, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { SIDE, type Public, type Side } from './engine'
import { BRASS, Cube, Die, Inlay, MAPLE, Man, Marquetry, NIGHT, TEAL, WALNUT } from './pieces'

const W = 91
const [L, T, H] = [48, 144, 712]
const BAR = 84
/** Column 0 to 11 from the left, with the bar between 5 and 6. */
const colX = (c: number) => L + c * W + W / 2 + (c > 5 ? BAR : 0)
const top = (i: number) => i > 11
const xOf = (i: number) => colX(top(i) ? i - 12 : 11 - i)
const barX = L + 6 * W + BAR / 2
const trayX = L + 12 * W + BAR + 66
/** Where the k-th of n checkers lies on a point. Tall stacks are pushed together. */
const lie = (i: number, k: number, n: number) => { const step = Math.min(60, 246 / Math.max(1, n - 1)); return { x: xOf(i), y: top(i) ? T + 46 + k * step : T + H - 46 - k * step } }
const onBar = (side: Side, k = 0) => ({ x: barX, y: T + H / 2 + (side ? 1 : -1) * (112 + k * 34) })
const off = (side: Side) => ({ x: trayX, y: side ? T + 60 : T + H - 60 })

/** An inlaid board seen from above: White's home is at the lower right, Black's at the upper right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const hops = b.hops.length ? b.hops : b.phase === 'roll' || b.phase === 'offer' ? b.trail?.hops ?? [] : []
  const mover: Side = b.hops.length ? b.turn : b.trail?.side ?? 0
  const last = hops.at(-1)
  const count = (i: number) => Math.abs(b.board[i]!)
  const end = last && (last.to < 0 ? off(mover) : lie(last.to, count(last.to) - 1, count(last.to)))
  const from = last && (last.from < 0 ? onBar(mover) : lie(last.from, count(last.from), count(last.from) + 1))
  const names = b.sides.map((id) => findPlayer(players, id).name)
  const acting = b.phase === 'offer' ? 1 - b.turn : b.turn
  const said = b.phase === 'done' || b.phase === 'scored' ? \`\${names[b.won!.side]} wins \${b.won!.how === 'gammon' ? 'a gammon' : b.won!.how === 'backgammon' ? 'a backgammon' : 'the game'}: \${plural(b.won!.points, 'point')}\`
    : b.phase === 'offer' ? \`\${names[b.turn]} offers to double to \${b.cube * 2}\` : b.phase === 'roll' ? \`\${names[b.turn]} to throw\` : b.stuck ? \`\${names[b.turn]} cannot move\` : b.opening ? \`\${names[b.turn]} threw higher and starts\` : \`\${names[b.turn]} to move\`
  const plate = (s: Side) => {
    const p = findPlayer(players, b.sides[s])
    return <g key={s} transform={\`translate(230 \${s ? 58 : 940})\`}><Plate p={p} w={420} h={70} fill={NIGHT} ink="#F6EBD3" accent={BRASS} active={b.phase !== 'done' && acting === s} value={b.config.points > 1 ? plural(b.score[s], 'point') : \`\${b.off[s]} off\`} /><g transform="translate(262 0) scale(.62)"><Man side={s} /></g><text x="302" y="9" fontSize="27" fontWeight="600" fill="#cfe0dd">{SIDE[s]}</text></g>
  }
  const shown = b.dice.map((d, i) => ({ d, spent: b.phase === 'move' && (b.dice[0] === b.dice[1] ? b.left.length <= (i ? 0 : 2) : !b.left.includes(d)) }))
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={said}>
      <defs><Marquetry id="bg-band" /></defs>
      <rect x="6" y="104" width="1388" height="800" rx="20" fill="#000" opacity=".4" transform="translate(0 10)" /><rect x="6" y="104" width="1388" height="796" rx="20" fill={WALNUT} />
      <rect x="14" y="112" width="1372" height="780" rx="14" fill="url(#bg-band)" /><rect x={L - 8} y={T - 8} width={trayX + 66 - L} height={H + 16} fill={WALNUT} />
      {[0, 6].map((c) => <g key={c}><rect x={colX(c) - W / 2} y={T} width={W * 6} height={H} fill="#8e5732" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${colX(c) - W / 2} \${T + 30 + i * 80} q130 \${i % 2 ? 16 : -14} 270 0 t276 4\`} stroke="#7a4726" strokeWidth="4" fill="none" />)}<g transform={\`translate(\${colX(c) + 2.5 * W} \${T + H / 2}) scale(1.05)\`} opacity=".9"><Inlay a={MAPLE} b="#8e5732" /></g></g>)}
      {Array.from({ length: 24 }, (_, i) => { const x = xOf(i), y = top(i) ? T : T + H, d = top(i) ? 1 : -1, c = i % 2 ? TEAL : MAPLE; return <g key={i}><path d={\`M\${x - W / 2 + 5} \${y} L\${x} \${y + d * 300} L\${x + W / 2 - 5} \${y}Z\`} fill={c} stroke={WALNUT} strokeWidth="3" /><path d={\`M\${x} \${y + d * 262} L\${x - 8} \${y + d * 215} L\${x} \${y + d * 168} L\${x + 8} \${y + d * 215}Z\`} fill={i % 2 ? MAPLE : TEAL} /></g> })}
      <rect x={barX - BAR / 2} y={T} width={BAR} height={H} fill={WALNUT} stroke="#3b1f12" strokeWidth="4" />
      {[0, 1].map((s) => <rect key={s} x={trayX - 50} y={s ? T : T + H - 330} width="100" height="330" rx="6" fill="#3b1f12" />)}
      {b.board.map((n, i) => Array.from({ length: Math.abs(n) }, (_, k) => { const at = lie(i, k, Math.abs(n)); return last && i === last.to && k === Math.abs(n) - 1 ? null : <g key={\`\${i}-\${k}\`} transform={\`translate(\${at.x} \${at.y}) scale(.84)\`}><Man side={n > 0 ? 0 : 1} /></g> }))}
      {b.board.map((n, i) => Math.abs(n) > 5 && <g key={i} transform={\`translate(\${xOf(i)} \${top(i) ? T + 44 : T + H - 44})\`}><circle r="24" fill={NIGHT} stroke={BRASS} strokeWidth="3" /><text y="10" textAnchor="middle" fontSize="29" fontWeight="800" fill="#F6EBD3">{Math.abs(n)}</text></g>)}
      {([0, 1] as const).map((s) => Array.from({ length: b.bar[s] }, (_, k) => { const at = onBar(s, k); return <g key={\`\${s}\${k}\`} transform={\`translate(\${at.x} \${at.y}) scale(.8)\`} className="pop"><Man side={s} /></g> }))}
      {([0, 1] as const).map((s) => <g key={s}>{Array.from({ length: b.off[s] }, (_, k) => <rect key={k} x={trayX - 42} y={s ? T + 8 + k * 21 : T + H - 26 - k * 21} width="84" height="18" rx="5" fill={s ? '#2B2629' : '#F6EBD3'} stroke={s ? BRASS : '#A58B60'} strokeWidth="2.5" />)}<text x={trayX} y={T + H / 2 + (s ? -6 : 34)} textAnchor="middle" fontSize="28" fontWeight="700" fill="#F6EBD3">{b.off[s]} off</text></g>)}
      {last && last.to >= 0 && <Travel key={\`\${b.game}-\${b.turns}-\${b.hops.length}\`} path={[from!, end!]} ms={520}><g transform="scale(.84)"><Man side={mover} /></g></Travel>}
      {b.dice.length > 0 && (b.phase === 'move' || b.phase === 'roll') && <g opacity={b.phase === 'roll' ? 0.45 : 1}>{shown.map(({ d, spent }, i) => <g key={i} transform={\`translate(\${colX(((b.phase === 'roll' ? 1 - b.turn : b.turn) ? 2 : 8)) + W / 2 - 58 + i * 116} \${T + H / 2}) rotate(\${i ? 9 : -7})\`}><g key={\`\${b.turns}\${d}\`} className="pop"><Die face={d} side={(b.phase === 'roll' ? 1 - b.turn : b.turn) as Side} spent={spent} /></g></g>)}</g>}
      {b.config.cube && <g style={{ transform: \`translate(\${barX}px, \${b.holder === null ? T + H / 2 : b.holder ? T + 48 : T + H - 48}px)\`, transition: 'transform .6s' }}><g transform="scale(.82)"><Cube value={b.cube} /></g></g>}
      {plate(1)}{plate(0)}
      <Say x={690} y={14} w={700} h={84} size={42} colour="#F6EBD3" weight={700} font="var(--font-display)">{said}</Say>
      <Say x={690} y={906} w={700} h={80} size={30} colour="#cfe0dd" weight={600}>{b.config.points > 1 ? \`Game \${b.game}, playing to \${b.config.points}\${b.config.cube && b.cube > 1 ? \`. This game counts \${b.cube}\` : ''}\` : b.phase === 'move' && b.dice[0] === b.dice[1] ? 'Doubles are played four times' : ''}</Say>
    </svg>
  )
}
`;export{e as default};