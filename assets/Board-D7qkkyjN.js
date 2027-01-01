var e=`import { plural } from '../../../shared/game'
import { Plate, Say, Travel } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { next, type Public } from './engine'
import { Bird, lean, Rock, Splash, spot } from './pieces'

/** The sea stack from above. Marbles that were pushed off bob in the water beside their owner's name. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const name = (id: string) => findPlayer(players, id).name
  const l = b.last
  const end = b.ending
  const said = end ? (end.winner ? \`\${name(end.winner)} wins\` : 'A draw') : \`\${name(b.turn)} to move\`
  const foe = l && name(b.order.find((id) => id !== l.playerId)!)
  const what = !l ? 'Push the others over the edge' : l.off ? \`\${name(l.playerId)} pushed one off. Splash!\` : l.kind === 'sumito' ? \`Sumito! \${name(l.playerId)} pushed \${foe}, \${l.marbles.length} against \${l.pushed.length}\` : l.kind === 'side-step' ? \`\${name(l.playerId)} made a side-step\` : \`\${name(l.playerId)} moved \${l.marbles.length === 1 ? 'a marble' : \`\${l.marbles.length} marbles\`}\`
  const by = l && lean(l.dir)
  /** Where the marbles that just moved came from, by where they are now. */
  const from = new Map(l ? [...l.marbles, ...l.pushed].map((c) => [next(c, l.dir), c]) : [])
  const gone = l?.off ? l.pushed.find((c) => next(c, l.dir) === null) : undefined
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${b.order.map((id, i) => \`\${name(id)}: \${plural(b.lost[1 - i]!, 'marble')} pushed off\`).join('. ')}. \${said}\`}>
      <g transform="translate(492 488) scale(.95)">
        <Rock />
        {l && [...l.marbles].map((c) => <circle key={c} cx={spot(c).x} cy={spot(c).y} r="41" fill="none" stroke="#FFF3C9" strokeWidth="5" strokeDasharray="10 11" opacity=".8" />)}
        {b.cells.map((side, c) => { if (side === null) return null; const f = from.get(c); return f === undefined ? <g key={c} transform={\`translate(\${spot(c).x} \${spot(c).y})\`}><Bird side={side} /></g> : <Travel key={\`\${c}-\${b.turns}\`} path={[spot(f), spot(c)]} ms={520}><Bird side={side} /></Travel> })}
        {gone !== undefined && by && <Travel key={\`off-\${b.turns}\`} path={[spot(gone), { x: spot(gone).x + by.x, y: spot(gone).y + by.y }]} ms={620}><Splash /><Bird side={b.cells[l!.marbles[0]!] === 0 || b.order[0] === l!.playerId ? 1 : 0} /></Travel>}
      </g>
      <Say x={1056} y={24} w={336} h={130} size={44} colour="#fff" font="var(--font-display)" weight={600}>{said}</Say>
      <Say x={1056} y={160} w={336} h={104} size={28} colour="#E3F1F2" weight={600}>{end?.reason ?? what}</Say>
      {b.order.map((id, i) => {
        const them = (1 - i) as 0 | 1
        return (
          <g key={id} transform={\`translate(1228 \${360 + i * 320})\`}>
            <Plate p={findPlayer(players, id)} w={324} h={68} active={!end && id === b.turn} fill="#142730ee" ink="#fff" round={18} />
            <g transform="translate(-128 84) scale(.66)"><Bird side={i as 0 | 1} /></g><text x="-88" y="94" fontSize="27" fontWeight="600" fill="#fff">{i ? 'plays the gulls' : 'plays the puffins'}</text>
            <g transform="translate(0 158)">
              <rect x="-162" y="-32" width="324" height="64" rx="32" fill="#2f6d82" stroke="#9CC7D3" strokeWidth="3" />
              {Array.from({ length: b.config.goal }, (_, k) => <g key={k} transform={\`translate(\${(k - (b.config.goal - 1) / 2) * 51} 0)\`}>{k < b.lost[them]! ? <g className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="scale(.5)"><Bird side={them} /></g><path d="M-26 17 q9 -7 17 0 t17 0 t17 0" fill="none" stroke="#fff" strokeWidth="4" /></g> : <circle r="17" fill="none" stroke="#9CC7D3" strokeWidth="3" strokeDasharray="6 7" />}</g>)}
            </g>
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};