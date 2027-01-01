var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { findPlayer, type BoardProps } from '../../views'
import { BLANK, CENTER, PREMIUM_NAMES, PREMIUMS, SIZE, type Premium } from './layout'
import type { CrosscutPublic } from './engine'
import { Gem, Stone } from './pieces'

const CELL = 64
const EDGE = 20
const [PX, PW] = [1022, 378]
const at = (i: number) => \`translate(\${EDGE + (i % SIZE) * CELL + CELL / 2} \${EDGE + Math.floor(i / SIZE) * CELL + CELL / 2}) scale(\${CELL / 60})\`
/** The panel's height. The key to the premium squares sits below it. */
const H = 620
const DISPLAY = { fontFamily: 'var(--font-display)', fontWeight: 600 }

/** The slab with everybody's words, and beside it the play that was just made. */
export function Board({ board: b, players }: BoardProps<CrosscutPublic>) {
  const last = b.last
  const fresh = new Set(last?.tiles.map((t) => t.at))
  const who = last ? findPlayer(players, last.playerId) : null
  const opening = !last && !Object.keys(b.board).length && b.phase !== 'done'
  const name = (id: string) => findPlayer(players, id).name
  const hint = b.phase === 'check' ? \`Anyone may challenge before \${name(b.next)} starts.\`
    : b.phase === 'ruling' ? \`\${name(b.challenger!)} challenges. Look it up, then tap the verdict.\`
    : b.phase === 'level' ? 'Everyone picks a level on their phone.' : b.note
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={b.note}>
      <defs>
        <linearGradient id="cc-slab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#30343d" /><stop offset=".45" stopColor="#1b1e24" /><stop offset="1" stopColor="#101216" /></linearGradient>
        <linearGradient id="cc-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0d49a" /><stop offset=".5" stopColor="#b98f45" /><stop offset="1" stopColor="#7d5f2a" /></linearGradient>
      </defs>
      <rect width="1000" height="1000" rx="18" fill="url(#cc-brass)" /><rect x="9" y="9" width="982" height="982" rx="12" fill="url(#cc-slab)" />
      <path d="M9 620 Q300 520 470 640 T991 470 M9 250 Q260 330 520 190 T991 160" stroke="#fff" strokeWidth="3" fill="none" opacity=".05" />
      {PREMIUMS.map((p, i) => <g key={i} transform={at(i)}><rect x="-28.500" y="-28.500" width="57" height="57" rx="4" fill="#0b0c10" opacity=".55" stroke="#ffffff" strokeOpacity=".13" />{p && !b.board[i] && <Gem kind={p} label star={i === CENTER} />}</g>)}
      {Object.entries(b.board).map(([i, l]) => <g key={\`\${i}\${l}\`} transform={at(Number(i))}><g className={fresh.has(Number(i)) ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Stone tile={l} ring={fresh.has(Number(i)) ? colourOf(who!.colour).hex : undefined} /></g></g>)}

      <g transform={\`translate(\${PX} 0)\`}>
        <rect width={PW} height={H} rx="18" fill="#0d0f13" opacity=".72" /><rect x="1.500" y="1.500" width={PW - 3} height={H - 3} rx="17" fill="none" stroke="#d2a95a" strokeOpacity=".55" strokeWidth="3" />
        {last && who ? <g key={last.n} className="rise">
          <foreignObject x="20" y="18" width={PW - 40} height="70"><div style={{ display: 'flex', alignItems: 'center', gap: 14, height: '100%', color: '#fff', font: '700 32px/1.2 var(--font-body)' }}><Avatar avatar={who.avatar} colour={who.colour} className="h-[64px] w-[64px] shrink-0" /><span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{who.name}</span></div></foreignObject>
          {last.words.slice(0, 5).map((w, i) => <g key={i} transform={\`translate(0 \${138 + i * 44})\`} fontWeight="700" fill="#efe6d6"><text x="24" fontSize={w.word.length > 11 ? 24 : i ? 30 : 34} letterSpacing="1">{w.word}</text><text x={PW - 24} textAnchor="end" fontSize="32">{w.score}</text></g>)}
          {last.words.length > 5 && <text x="24" y="358" fontSize="26" fill="#a9b0b4">and {last.words.length - 5} more</text>}
          {last.bingo && <g transform="translate(0 402)" fontWeight="700" fill="#e2bd72"><text x="24" fontSize="26" style={DISPLAY}>Bingo!</text><text x={PW - 24} textAnchor="end" fontSize="32">50</text></g>}
          <path d={\`M24 424 H\${PW - 24}\`} stroke="#d2a95a" strokeWidth="3" />
          <text x="24" y="480" fontSize="34" fill="#e9e2d6">Score</text><text x={PW - 24} y="492" textAnchor="end" fontSize="66" fontWeight="800" fill="#e2bd72">{last.score}</text>
        </g> : opening ? <g>
          <text x={PW / 2} y="56" textAnchor="middle" fontSize="26" fill="#e2bd72" style={DISPLAY}>Draw for first play</text>
          {b.order.map((id, i) => {
            const p = findPlayer(players, id)
            const d = b.draw[id]!.slice(-3)
            return <g key={id} transform={\`translate(0 \${84 + i * 92})\`}>
              <foreignObject x="20" width={PW - 40 - d.length * 66} height="72"><div style={{ display: 'flex', alignItems: 'center', gap: 12, height: '100%', color: '#fff', font: '700 28px/1.2 var(--font-body)' }}><Avatar avatar={p.avatar} colour={p.colour} className="h-[56px] w-[56px] shrink-0" /><span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span></div></foreignObject>
              {d.map((l, k) => <g key={k} transform={\`translate(\${PW - 48 - (d.length - 1 - k) * 62} 36)\`}><Stone tile={l} /></g>)}
            </g>
          })}
          <text x={PW / 2} y="488" textAnchor="middle" fontSize="26" fill="#a9b0b4">Closest to A plays first.</text><text x={PW / 2} y="522" textAnchor="middle" fontSize="26" fill="#a9b0b4">{Object.values(b.draw).flat().includes(BLANK) ? 'A blank beats any letter.' : \`\${name(b.turn)} starts.\`}</text>
        </g> : null}
        {!opening && <foreignObject x="16" y={last ? 506 : 20} width={PW - 32} height={last ? 104 : 580}><div style={{ height: '100%', display: 'grid', placeItems: 'center', textAlign: 'center', color: '#e9e2d6', font: \`600 \${last ? 26 : 34}px/1.2 var(--font-body)\` }}>{hint}</div></foreignObject>}
        {(Object.keys(PREMIUM_NAMES) as Premium[]).map((p, i) => <g key={p} transform={\`translate(34 \${H + 62 + i * 90})\`}><g transform="scale(1.25)"><Gem kind={p} label /></g><text x="50" y="10" fontSize="30" fill="#e9e2d6">{PREMIUM_NAMES[p]}</text></g>)}
      </g>
    </svg>
  )
}
`;export{e as default};