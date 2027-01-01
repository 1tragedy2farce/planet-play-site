var e=`import { plural } from '../../../shared/game'
import { colourOf } from '../../../shared/protocol'
import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { line, type Public } from './engine'
import { BRASS, CarCard, CREAM, LAMP, Network, NIGHT, SKY, STEEL } from './pieces'

/** The network on the left; the passengers, the open cards and the deck in a column on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const who = (id: string) => findPlayer(players, id)
  const name = (id: string) => who(id).name
  const l = b.last, over = !!b.end, n = b.order.length
  const title = over ? 'End of the line' : b.phase === 'start' ? 'Choose your Destination Tickets' : b.finals !== null ? \`Final turn: \${name(b.turn)}\` : \`\${name(b.turn)} is on\`
  const what = over ? (b.end!.longest.length ? \`Longest Continuous Path: \${b.end!.longest.map(name).join(' and ')}, \${plural(b.end!.path[b.end!.longest[0]!]!, 'train')}\` : 'All tickets are in')
    : b.phase === 'start' ? \`Still choosing: \${b.choosing.map(name).join(', ')}\` : !l ? 'Draw cards, claim a route or draw tickets' : l.type === 'claim' ? \`\${name(l.playerId)} claimed \${line(l.route!)}\` : l.type === 'tickets' ? \`\${name(l.playerId)} kept \${plural(l.count!, 'new ticket')}\` : l.type === 'pass' ? \`\${name(l.playerId)} passed\` : l.type === 'open' ? \`\${name(l.playerId)} took \${l.card === 'loco' ? 'a Locomotive' : \`a \${l.card} card\`}\` : \`\${name(l.playerId)} drew from the deck\`
  const h = n > 4 ? 104 : 120
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. \${b.order.map((id) => \`\${name(id)}: \${b.score[id]} points, \${b.trains[id]} trains left\`).join('. ')}\`}>
      <Say x={10} y={0} w={1080} h={62} size={title.length > 26 ? 34 : 42} colour={CREAM} font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={10} y={60} w={1080} h={40} size={26} colour="#D5DAF5" weight={600}>{what}</Say>
      <g transform="translate(16 122) scale(.97)"><Network owner={b.owner} who={who} fresh={l?.type === 'claim' ? { route: l.route!, track: l.track!, n: l.n } : null} /></g>
      {b.order.map((id, i) => {
        const left = b.trains[id]!, share = left / b.config.trains, { hex } = colourOf(who(id).colour)
        return <g key={id} transform={\`translate(1100 \${12 + i * h})\`}>
          <rect y="26" width="290" height={h - 36} rx="12" fill="#0b1026cc" /><g transform="translate(145 28)"><Plate p={who(id)} w={290} h={52} round={12} active={!over && (b.phase === 'start' ? b.choosing.includes(id) : id === b.turn)} fill={SKY} ink="#fff" accent={LAMP} value={b.score[id]} /></g>
          <g transform={\`translate(14 \${h > 110 ? 80 : 74})\`} fontSize="21" fontWeight="700" fill={CREAM}>
            <g transform="translate(0 -8)"><rect width="30" height="15" rx="4" fill={hex} stroke="#fff" strokeWidth="1.500" /><rect x="6" y="4" width="6" height="6" fill={NIGHT} /><rect x="18" y="4" width="6" height="6" fill={NIGHT} /></g><text x="38" y="7" fill={left <= 5 ? LAMP : CREAM}>{left}</text>
            <g transform="translate(94 0) scale(.26)"><CarCard c={null} /></g><text x="118" y="7">{b.cards[id]}</text>
            <g transform="translate(180 0)"><path d="M-17 -11 h34 v7 a4 4 0 0 0 0 8 v7 h-34 v-7 a4 4 0 0 0 0 -8Z" fill={CREAM} /></g><text x="204" y="7">{over ? \`\${b.end!.done[id]!.length}/\${b.held[id]}\` : b.held[id]}</text>
          </g>
          {h > 110 && <><rect x="14" y="96" width="262" height="7" rx="3.500" fill="#ffffff1c" /><rect x="14" y="96" width={262 * share} height="7" rx="3.500" fill={hex} style={{ transition: 'width 700ms ease' }} /></>}
        </g>
      })}
      {over ? <g transform={\`translate(1100 \${20 + n * h})\`}>
        <text x="145" y="26" textAnchor="middle" fontSize="23" fontWeight="700" fill={BRASS}>Destination Tickets</text>
        {b.order.map((id, i) => <g key={id} transform={\`translate(0 \${40 + i * 62})\`}><rect width="290" height="54" rx="10" fill="#0b1026cc" /><circle cx="26" cy="27" r="11" fill={colourOf(who(id).colour).hex} /><text x="48" y="35" fontSize="22" fontWeight="700" fill="#fff">{b.end!.tickets[id]! < 0 ? \`−\${-b.end!.tickets[id]!}\` : \`+\${b.end!.tickets[id]}\`} points</text><text x="278" y="35" textAnchor="end" fontSize="20" fontWeight="600" fill={STEEL}>path {b.end!.path[id]}</text></g>)}
      </g> : <g transform={\`translate(1100 \${n > 4 ? 548 : 520})\`}>
        <text x="145" y="22" textAnchor="middle" fontSize="23" fontWeight="700" fill={BRASS}>Train Car cards</text>
        {Array.from({ length: 5 }, (_, i) => { const c = b.open[i]; return <Glide key={i} x={72 + (i % 2) * 146} y={84 + Math.floor(i / 2) * 104}>{c ? <g key={\`\${c}-\${l?.type === 'open' || l?.type === 'claim' ? b.turns : 0}\`} transform="scale(1.03)"><CarCard c={c} /></g> : <rect x="-66" y="-42" width="132" height="84" rx="10" fill="none" stroke={STEEL} strokeWidth="2" strokeDasharray="7 7" />}</Glide> })}
        <g transform="translate(218 292)">{b.deck > 0 && <><g transform="translate(5 5)"><CarCard c={null} /></g><g><CarCard c={null} /></g></>}<rect x="-30" y="24" width="60" height="30" rx="8" fill={NIGHT} stroke={BRASS} strokeWidth="2" /><text y="46" textAnchor="middle" fontSize="21" fontWeight="700" fill="#fff">{b.deck}</text></g>
        <g transform="translate(145 386)"><rect x="-139" y="-26" width="278" height="52" rx="10" fill="#0b1026cc" /><path d="M-124 -14 h44 v9 a5 5 0 0 0 0 10 v9 h-44 v-9 a5 5 0 0 0 0 -10Z" fill={CREAM} /><text x="-66" y="7" fontSize="21" fontWeight="700" fill={CREAM}>{plural(b.tickets, 'ticket')} to draw</text></g>
      </g>}
    </svg>
  )
}
`;export{e as default};