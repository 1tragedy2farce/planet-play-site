var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { mix } from '../../../ui/colour'
import { findPlayer, type BoardProps } from '../../views'
import { CupArt, DieArt } from './Die'
import { faceName, matches, type LiarsPublic } from './engine'

const FONT = { fontFamily: 'var(--font-display)' }

export function Board({ board: b, players }: BoardProps<LiarsPublic>) {
  const n = b.order.length
  const show = b.showdown
  const bid = show?.bid ?? b.bid
  const name = (id: string) => findPlayer(players, id).name
  const line = show
    ? show.call === 'liar'
      ? show.found < show.bid.count ? \`\${name(show.bid.playerId)} was lying and loses a die\` : \`The bid was good. \${name(show.callerId)} loses a die\`
      : show.change === -1 ? \`Not exact. \${name(show.callerId)} loses a die\` : show.change === 1 ? \`Exactly right! \${name(show.callerId)} wins back a die\` : \`Exactly right! \${name(show.callerId)} already has every die\`
    : b.phase === 'done' ? 'The game is over' : bid ? \`Bid by \${name(bid.playerId)}\` : \`\${name(b.turn)} opens the bidding\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={bid ? \`Current bid: \${bid.count} \${faceName(bid.face, bid.count)}. \${line}\` : line}>
      <defs>
        <radialGradient id="ld-felt"><stop offset="0" stopColor="#7C2A25" /><stop offset="1" stopColor="#451512" /></radialGradient>
        <linearGradient id="ld-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B87439" /><stop offset="1" stopColor="#5E3215" /></linearGradient>
      </defs>
      <ellipse cx="700" cy="522" rx="694" ry="474" fill="#000" opacity=".4" />
      <ellipse cx="700" cy="500" rx="692" ry="490" fill="url(#ld-rim)" />
      <ellipse cx="700" cy="500" rx="652" ry="452" fill="url(#ld-felt)" stroke="#D9A441" strokeWidth="5" />

      {/* the bid */}
      <g transform="translate(700 500)">
        <rect x="-222" y="-134" width="444" height="268" rx="20" fill="#1C0E08" opacity=".5" transform="translate(5 9)" />
        <rect x="-222" y="-134" width="444" height="268" rx="20" fill="#F1E0B9" stroke="#8A5D1A" strokeWidth="7" />
        <rect x="-207" y="-119" width="414" height="238" rx="11" fill="none" stroke="#B98B45" strokeWidth="2.500" />
        <g key={bid ? \`\${bid.count}-\${bid.face}-\${show ? 1 : 0}\` : 'none'} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          {bid ? (
            <>
              <text x="-24" y="36" textAnchor="end" fontSize="132" fontWeight="800" fill="#3A1C0B">{bid.count}</text>
              <text x="0" y="18" textAnchor="middle" fontSize="52" fill="#8A5D1A" style={FONT}>×</text>
              <g transform="translate(36 -70) scale(1.12)"><DieArt face={bid.face} /></g>
            </>
          ) : <text y="6" textAnchor="middle" fontSize="60" fill="#3A1C0B" style={FONT}>{b.phase === 'done' ? 'Last cup standing' : \`Round \${b.round}\`}</text>}
        </g>
        {show && <text y="-84" textAnchor="middle" fontSize="34" fontWeight="700" fill="#8E2F2B">{show.found} on the table</text>}
        <foreignObject x="-200" y="56" width="400" height="66"><div style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', font: '700 26px/1.08 var(--font-body)', color: '#3A1C0B' }}>{line}</div></foreignObject>
      </g>
      {b.phase === 'bid' && <text x="700" y="682" textAnchor="middle" fontSize="28" fontWeight="600" fill="#F3D9A4">{b.totalDice} dice under the cups{b.config.wildOnes ? ', ones are wild' : ''}</text>}

      {b.order.map((id, i) => {
        const a = Math.PI / 2 + (i / n) * Math.PI * 2
        const [x, y] = [700 + 480 * Math.cos(a), 494 + 336 * Math.sin(a)]
        const p = findPlayer(players, id)
        const hex = colourOf(p.colour).hex
        const count = b.diceLeft[id]!
        const mine = b.phase === 'bid' && b.turn === id
        const dice = b.revealed?.[id]
        const size = 54
        return (
          <g key={id} transform={\`translate(\${x} \${y})\`} opacity={count ? 1 : 0.5}>
            {mine && <ellipse className="glow" cy="-6" rx="176" ry="112" fill="none" stroke={hex} strokeWidth="9" />}
            {dice && count ? (
              <g className="rise" key="dice">
                {dice.map((d, k) => {
                  const hit = !!bid && matches(d, bid.face, b.config.wildOnes)
                  return <g key={k} transform={\`translate(\${(k - count / 2) * size + 3} -54) scale(\${(size - 8) / 100})\`}><DieArt face={d} lit={hit} dim={!!bid && !hit} /></g>
                })}
              </g>
            ) : count ? (
              <g key="cup" transform="translate(0 -40) scale(.92)"><CupArt tint={mix(hex, '#5A3218', 0.62)} /></g>
            ) : <text y="-16" textAnchor="middle" fontSize="34" fill="#F3D9A4" style={FONT}>Out</text>}
            <g transform="translate(0 58)">
              <rect x="-160" y="-30" width="320" height="62" rx="31" fill="#160B06" stroke={hex} strokeWidth="4" />
              <foreignObject x="-156" y="-27" width="312" height="56">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: '100%', color: '#F5F7FF', font: '700 27px/1 var(--font-body)' }}>
                  <Avatar avatar={p.avatar} colour={p.colour} className="h-[54px] w-[54px] shrink-0" />
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingBlock: 5 }}>{p.name}</span>
                  <span style={{ paddingRight: 18, color: '#F0BD58' }}>{count || ''}</span>
                </div>
              </foreignObject>
            </g>
          </g>
        )
      })}
    </svg>
  )
}
`;export{e as default};