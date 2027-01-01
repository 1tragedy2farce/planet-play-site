var e=`import { plural } from '../../../shared/game'
import { clock, Plate, useSeconds } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public, Scored } from './engine'
import { Block, INK, PAPER, RED, TRAY } from './pieces'

const display = { fontFamily: 'var(--font-display)', fontWeight: 600 }

/** While the clock runs: the tray of type and who has found how many. Afterwards: the front page. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const seconds = useSeconds(b.phase === 'play' ? b.left : 0, b.round)
  const total = b.config.minutes * 60
  const hurry = b.phase === 'play' && seconds <= 20
  const tray = (
    <g>
      <rect x="10" y="14" width="780" height="780" rx="18" fill="#000" opacity=".35" /><rect width="780" height="780" rx="18" fill={TRAY} /><rect x="22" y="22" width="736" height="736" rx="8" fill="#2a1c13" />
      {b.grid.map((l, i) => <g key={\`\${b.round}-\${i}\`} transform={\`translate(\${115 + (i % 4) * 183} \${115 + (i >> 2) * 183}) scale(1.72)\`}><g className="pop" style={{ animationDelay: \`\${i * 0.03}s\` }}><Block letter={l} special={b.special === i} /></g></g>)}
    </g>
  )
  if (b.phase === 'play') {
    const n = b.order.length
    const step = Math.min(112, 640 / n)
    return (
      <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Round \${b.round}. Find words on your phone\`}>
        <g transform="translate(30 110)">{tray}</g>
        <text x="420" y="74" textAnchor="middle" fontSize="42" fill={PAPER} style={display}>Find words on your phone</text>
        <text x="420" y="960" textAnchor="middle" fontSize="28" fontWeight="600" fill="#e4d6ba">{b.config.challenge ? 'Three letters or more. The brass block earns 5 extra' : 'Three letters or more. Shared words do not count'}</text>
        <g transform="translate(860 40)">
          <rect x="8" y="10" width="510" height="210" rx="10" fill="#000" opacity=".35" /><rect width="510" height="210" rx="10" fill={PAPER} /><rect x="12" y="12" width="486" height="186" rx="4" fill="none" stroke={INK} strokeWidth="3" />
          <text x="255" y="52" textAnchor="middle" fontSize="28" fontWeight="700" fill={INK}>{hurry ? 'Stop the press soon' : 'Time to press'}</text>
          <text x="255" y="146" textAnchor="middle" fontSize="88" fill={hurry ? RED : INK} style={display}>{clock(seconds)}</text>
          <rect x="34" y="166" width="442" height="14" rx="7" fill="#d9ccb0" /><rect x="34" y="166" width={442 * Math.min(1, seconds / total)} height="14" rx="7" fill={RED} style={{ transition: 'width .3s linear' }} />
        </g>
        {b.order.map((id, i) => <g key={id} transform={\`translate(1115 \${326 + i * step})\`}><Plate p={findPlayer(players, id)} w={510} h={Math.min(84, step - 12)} fill={INK} ink="#fff6e4" accent="#f4c98b" round={12} active={b.waiting.includes(id)} value={b.waiting.includes(id) ? plural(b.counts[id]!, 'word') : \`\${plural(b.counts[id]!, 'word')}, done\`} /></g>)}
      </svg>
    )
  }
  const all = b.order.flatMap((id) => (b.results[id] ?? []).map((r) => ({ ...r, id })))
  const top = all.filter((r) => r.points).sort((x, y) => y.points - x.points || y.word.length - x.word.length)[0]
  const cols = Math.min(4, b.order.length)
  const rows = Math.ceil(b.order.length / 4)
  const [w, h] = [1300 / cols, (rows > 1 ? 330 : 640) - 10]
  const list = (id: string) => [...(b.results[id] ?? [])].sort((x, y) => y.points - x.points || y.word.length - x.word.length)
  const line = (r: Scored) => \`\${r.word}\${r.bonus ? ' ★' : ''}\`
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`Round \${b.round} results\`}>
      <g transform="translate(24 16)">
        <rect x="10" y="14" width="1352" height="966" fill="#000" opacity=".4" /><rect width="1352" height="966" fill={PAPER} />
        <text x="676" y="92" textAnchor="middle" fontSize="68" fill={INK} style={display}>The Daily Riot</text>
        <path d="M26 112 H1326 M26 158 H1326" stroke={INK} strokeWidth="4" /><text x="40" y="146" fontSize="27" fontWeight="700" fill={INK}>Round {b.round}</text><text x="676" y="146" textAnchor="middle" fontSize="27" fontWeight="700" fill={INK}>{top ? \`Best word: \${top.word}, \${plural(top.points, 'point')} for \${findPlayer(players, top.id).name}\` : 'No words made the front page'}</text><text x="1312" y="146" textAnchor="end" fontSize="27" fontWeight="700" fill={INK}>{b.config.target ? \`First to \${b.config.target}\` : 'One round'}</text>
        {b.order.map((id, i) => {
          const words = list(id)
          const x = 26 + (i % 4) * w, y = 176 + Math.floor(i / 4) * (h + 18)
          const got = words.reduce((n, r) => n + r.points, 0)
          const two = w > 600 ? 2 : 1
          const fit = Math.floor((h - 150) / 36)
          const room = fit * two
          const shown = words.length > room ? words.slice(0, room - 1) : words
          return (
            <g key={id} transform={\`translate(\${x} \${y})\`}>
              {i % 4 > 0 && <path d={\`M0 6 V\${h - 6}\`} stroke={INK} strokeWidth="2" />}
              <g transform={\`translate(\${w / 2} 38)\`}><Plate p={findPlayer(players, id)} w={w - 24} h={62} fill={INK} ink="#fff6e4" round={8} accent="#f4c98b" value={b.scores[id]} /></g>
              <text x={w / 2} y="104" textAnchor="middle" fontSize="28" fontWeight="800" fill={RED}>{got ? \`+\${plural(got, 'point')}\` : 'No points'}</text>
              {shown.map((r, k) => <g key={r.word} transform={\`translate(\${16 + Math.floor(k / fit) * (w / two)} \${142 + (k % fit) * 36})\`} className="rise" style={{ animationDelay: \`\${Math.min(k, 14) * 0.05}s\` }}><text fontSize="27" fontWeight="700" fill={r.points ? INK : '#8d816b'} textDecoration={r.shared ? 'line-through' : undefined}>{line(r)}</text><text x={w / two - 32} textAnchor="end" fontSize="27" fontWeight="800" fill={r.points ? RED : '#8d816b'}>{r.points || '–'}</text></g>)}
              {words.length > room && <text x={16 + (two - 1) * (w / two)} y={142 + (fit - 1) * 36} fontSize="26" fontWeight="700" fill="#6b614e">and {words.length - shown.length} more</text>}
              {!words.length && <text x={w / 2} y="150" textAnchor="middle" fontSize="26" fontWeight="600" fill="#6b614e">No words</text>}
            </g>
          )
        })}
        <path d="M26 896 H1326" stroke={INK} strokeWidth="4" /><text x="676" y="938" textAnchor="middle" fontSize="27" fontWeight="700" fill={INK}>{b.phase === 'done' ? 'Final edition' : \`Struck out: found by more than one player. \${b.order.length - b.waiting.length} of \${b.order.length} ready for the next round\`}</text>
      </g>
    </svg>
  )
}
`;export{e as default};