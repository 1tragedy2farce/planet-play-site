var e=`import { plural } from '../../../shared/game'
import { Counter, Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { camelName, standings, type Camel, type Public } from './engine'
import { Desert, Die, Dromedary, INDIGO, INK, MADDER, PALE, Pyramid, SAND, STEP, Steps, Tag, Weave, WOOL } from './pieces'

const X0 = 34, Y0 = 134, TW = 956, TH = 832
const GRID: Record<number, [number, number]> = { 12: [5, 3], 16: [6, 4], 20: [8, 4] }
/** The middle of a space. The race runs clockwise from the top left, and the finish line lies above space 1. */
function place(n: number, spaces: number) {
  const [w, h] = GRID[spaces]!, cw = TW / w, ch = TH / h, i = (n - 1) % spaces
  const [c, r] = i < w ? [i, 0] : i < w + h - 1 ? [w - 1, i - w + 1] : i < 2 * w + h - 2 ? [2 * w + h - 3 - i, h - 1] : [0, spaces - i]
  return { x: X0 + (c + 0.5) * cw, y: Y0 + (r + 0.5) * ch, cw, ch, back: i >= w + h - 2 }
}
/** The whole table is one rug: the track is its border, and the betting happens in the middle. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const n = b.config.spaces, over = b.phase === 'done', l = b.last, [gw, gh] = GRID[n]!
  const cw = TW / gw, ch = TH / gh, ix = X0 + cw, iy = Y0 + ch, iw = TW - 2 * cw, ih = TH - 2 * ch, k = Math.min(iw / 640, ih / 300)
  const ended = !b.dice.length || over
  const order = standings(b.track)
  const title = over ? (b.final ? \`\${camelName(b.final.first)} wins the race!\` : 'The race is over') : \`\${name(b.turn)} to play\`
  const what = over ? (b.final ? \`\${camelName(b.final.last)} comes last\` : '') : ended && b.legs ? \`Leg \${b.leg - 1} goes to \${camelName(b.legs.first)}, \${camelName(b.legs.second)} is second\` : !l ? 'Five camels, one leg at a time' : l.type === 'roll' ? \`\${camelName(l.camel!)} moves \${l.n}\${l.via === undefined ? '' : \`, then \${b.desert[l.via]?.oasis ? 'on by 1' : 'back by 1'}\`}\` : l.type === 'tile' ? \`\${name(l.playerId)} backs \${camelName(l.camel!)} for this leg\` : l.type === 'desert' ? \`\${name(l.playerId)} put \${l.oasis ? 'an oasis' : 'a mirage'} on space \${l.to}\` : \`\${name(l.playerId)} bet on the overall \${l.deck}\`
  const gap = Math.min(116, 868 / b.order.length)
  const s = Math.min(cw / 150, 1.12)
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. Order: \${order.map(camelName).join(', ')}\`}>
      <Weave k="hddw" />
      <Say x={20} y={2} w={980} h={64} size={50} colour="#fff" font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={20} y={64} w={980} h={42} size={28} colour="#FBEBCB" weight={600}>{what}</Say>
      {Array.from({ length: 62 }, (_, i) => <path key={i} d={\`M4 \${118 + i * 14} h20 M1000 \${118 + i * 14} h20\`} stroke={SAND} strokeWidth="4" strokeLinecap="round" />)}
      <rect x={X0 - 16} y={Y0 - 22} width={TW + 32} height={TH + 44} fill={INDIGO} stroke={INK} strokeWidth="4" />
      <g transform={\`translate(\${X0 - 2} \${Y0 - 19}) scale(1 .7)\`}><Steps n={24} a={MADDER} b={SAND} /></g><g transform={\`translate(\${X0 - 2} \${Y0 + TH + 2}) scale(1 .7)\`}><Steps n={24} a={MADDER} b={SAND} /></g>
      {Array.from({ length: n }, (_, i) => { const { x, y } = place(i + 1, n); return <g key={i} transform={\`translate(\${x} \${y})\`}><rect x={-cw / 2 + 3} y={-ch / 2 + 3} width={cw - 6} height={ch - 6} fill={i % 2 ? '#EBCB92' : '#F6E3BA'} stroke={INK} strokeWidth="3" /><path d={\`M\${-cw / 2 + 12} \${ch / 2 - 12} H\${cw / 2 - 12}\`} stroke={i % 2 ? MADDER : INDIGO} strokeWidth="7" strokeDasharray="14 8" /><text x={-cw / 2 + 14} y={-ch / 2 + 34} fontSize="26" fontWeight="800" fill="#8a5a2c">{i + 1}</text></g> })}
      <g transform={\`translate(\${X0 + 3} \${Y0 + ch - 9})\`}>{Array.from({ length: Math.floor((cw - 6) / 14) }, (_, i) => <g key={i}><rect x={i * 14} width="14" height="9" fill={i % 2 ? '#fff' : INK} /><rect x={i * 14} y="9" width="14" height="9" fill={i % 2 ? INK : '#fff'} /></g>)}</g>
      {Object.entries(b.desert).map(([at, d]) => { const { x, y } = place(+at, n); return <g key={at} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${x} \${y + 8}) scale(\${Math.min(1.1, cw / 124)})\`}><Desert oasis={d.oasis} /><g transform="translate(-30 -40)"><Counter p={player(d.owner)} r={20} fill={PALE} /></g></g></g> })}
      <rect x={ix} y={iy} width={iw} height={ih} fill={MADDER} stroke={INK} strokeWidth="4" /><rect x={ix + 9} y={iy + 9} width={iw - 18} height={ih - 18} fill="none" stroke={SAND} strokeWidth="4" strokeDasharray="16 9" />
      <g transform={\`translate(\${ix + iw / 2} \${iy + ih / 2}) scale(\${k})\`}>
        {over && b.final && b.shown ? (['winner', 'loser'] as const).map((d, i) => {
          const c = i ? b.final!.last : b.final!.first, hits = b.shown![d].flatMap((x, j) => (x.camel === c ? [{ id: x.playerId, pays: b.final!.pays[d][j]! }] : []))
          return <g key={d} transform={\`translate(0 \${i ? 74 : -74})\`}><rect x="-300" y="-64" width="600" height="128" rx="8" fill={INDIGO} stroke={INK} strokeWidth="4" /><g transform="translate(-226 14) scale(1.05)"><Dromedary c={c} /></g><text x="-146" y="-28" fontSize="27" fontWeight="800" fill={SAND}>{i ? 'Overall loser' : 'Overall winner'}: {camelName(c)}</text>{hits.length ? hits.slice(0, 6).map((h, j) => <g key={j} transform={\`translate(\${-122 + j * 72} 14)\`}><Counter p={player(h.id)} r={25} fill={PALE} /><text y="47" textAnchor="middle" fontSize="21" fontWeight="800" fill="#fff">+{h.pays}</text></g>) : <text x="-146" y="20" fontSize="26" fontWeight="600" fill="#fff">Nobody saw that coming</text>}</g>
        }) : <>
          <g transform="translate(0 -72)">{b.tiles.map((t, c) => <g key={c} transform={\`translate(\${(c - 2) * 122} 0)\`}>{t.length ? <>{t.slice(1).map((_, j) => <g key={j} transform={\`translate(\${(t.length - 1 - j) * 5} \${(t.length - 1 - j) * 5})\`}><Tag c={c as Camel} value="" w={104} h={116} /></g>)}<Tag c={c as Camel} value={t[0]} w={104} h={116} /></> : <><rect x="-52" y="-58" width="104" height="116" fill="none" stroke={SAND} strokeWidth="3" strokeDasharray="8 8" /><text y="8" textAnchor="middle" fontSize="23" fontWeight="700" fill={SAND}>taken</text></>}</g>)}</g>
          <g transform="translate(-226 118) scale(.8)"><Pyramid left={ended ? undefined : b.dice} /></g>
          {[0, 1, 2, 3, 4].map((i) => { const r = b.rolled[i]; return <g key={i} transform={\`translate(\${-118 + i * 54} 106)\`}>{r ? <g key={b.leg + '-' + i} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Die c={r.camel} n={r.n} s={24} /></g> : <path d="M-22 20 L0 -24 L22 20Z" fill="none" stroke={SAND} strokeWidth="3" strokeDasharray="6 6" />}</g> })}
          <text x="-124" y="60" fontSize="20" fontWeight="700" fill={SAND} textAnchor="start" dx="-20">{ended ? 'A new leg begins' : \`Leg \${b.leg}\`}</text>
          {(['winner', 'loser'] as const).map((d, i) => <g key={d} transform={\`translate(\${172 + i * 92} 92)\`}><rect x="-40" y="-46" width="80" height="92" rx="7" fill={INDIGO} stroke={SAND} strokeWidth="4" /><path d={i ? 'M-16 -8 L0 10 L16 -8 M0 10 V-28' : 'M-16 -10 L0 -28 L16 -10 M0 -28 V10'} fill="none" stroke={SAND} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><text y="37" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff">{b.decks[d].length}</text><text y="-56" textAnchor="middle" fontSize="20" fontWeight="700" fill={SAND}>{i ? 'Loser' : 'Winner'}</text></g>)}
        </>}
      </g>
      {([0, 1, 2, 3, 4] as Camel[]).map((c) => { const at = b.track.findIndex((p) => p.includes(c)), h = b.track[at]!.indexOf(c), { x, y, back } = place(at, n); return { c, h, at, x, y, back } }).sort((a, z) => a.y - z.y || a.h - z.h).map(({ c, h, at, x, y, back }) => { const pile = b.track[at]!.length; return <Glide key={c} x={x + 2} y={y + ch * 0.27 - h * STEP * s * Math.min(1, (ch - 74 * s) / (STEP * s * Math.max(1, pile - 1)))} ms={900}><g transform={\`scale(\${s})\`}>{l?.type === 'roll' && l.camel === c && <ellipse cy="34" rx="58" ry="11" fill="#fff" opacity=".55" />}<Dromedary c={c} flip={back} /></g></Glide> })}
      <rect x={X0 - 16} y={Y0 - 22} width={TW + 32} height={TH + 44} fill="url(#hddw)" pointerEvents="none" />
      {b.order.map((id, i) => {
        const gain = ended ? b.legs?.gains[id] : undefined
        return (
          <g key={id} transform={\`translate(1212 \${128 + (i + 0.5) * gap})\`}>
            <g transform="translate(0 -24)"><Plate p={player(id)} w={352} h={52} round={8} active={!over && id === b.turn} fill="#2a1712ee" ink="#fff" accent="#FFD071" value={\`\${b.money[id]} EP\`} /></g>
            {gain ? <text x="-170" y="32" fontSize="23" fontWeight="700" fill={gain.total < 0 ? '#FFB199' : '#FFD071'}>{\`This leg \${gain.total < 0 ? '−' : gain.total ? '+' : ''}\${Math.abs(gain.total)}\`}</text>
              : <g transform="translate(-156 24)">{b.held[id]!.slice(0, 7).map((t, j) => <g key={j} transform={\`translate(\${j * 34} 0)\`}><rect x="-14" y="-17" width="28" height="34" rx="4" fill={WOOL[t.camel]} stroke={INK} strokeWidth="3" /><text y="8" textAnchor="middle" fontSize="22" fontWeight="900" fill={INK}>{t.value}</text></g>)}{b.pyramid[id]! > 0 && <g transform="translate(306 0)"><path d="M0 -17 L19 15 H-19Z" fill={SAND} stroke={INK} strokeWidth="3" /><text x="-26" y="10" textAnchor="end" fontSize="24" fontWeight="800" fill={SAND}>{b.pyramid[id]}</text></g>}</g>}
          </g>
        )
      })}
      <Say x={1030} y={14} w={360} h={98} size={24} colour="#FBEBCB" weight={600}>{over ? 'Egyptian Pounds at the end' : <span>{plural(b.dice.length || 5, 'die', 'dice')} in the Pyramid<br />In front: {camelName(order[0]!)}, then {camelName(order[1]!)}</span>}</Say>
    </svg>
  )
}
`;export{e as default};