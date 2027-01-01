var e=`import { plural } from '../../../shared/game'
import { Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { DO, SKY, type Public } from './engine'
import { COLOURS, DECKS, describe, IMPROVEMENTS, OBJECTIVES, POND } from './garden'
import { Cane, Channel, Chip, Field, frame, Gardener, GOLD, Goal, hexagon, INK, Panda, Pond, R, RICE, Scales, Sign, Sky, spot } from './pieces'

const VERB: Record<string, string> = { plots: 'drew plots', lay: 'laid a plot', irrigation: 'took a channel', gardener: 'sent the gardener', panda: 'moved the panda', objective: 'drew an objective', channel: 'laid a channel', improve: 'improved a plot', chip: 'took an Improvement', rain: 'made it rain', storm: 'scared the panda', roll: 'rolled the die', weather: 'chose the weather' }
/** The garden from above, as a print on a folding screen. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const over = b.phase === 'done', l = b.last, keys = Object.keys(b.garden)
  const f = frame(keys, 0.2), W = 826, H = 846, k = Math.min(W / f.w, H / f.h, 1.7)
  const title = over ? 'The Emperor is here' : b.phase === 'weather' || b.phase === 'choose' ? \`What weather for \${name(b.turn)}?\` : \`\${name(b.turn)}’s turn\`
  const done = l?.type === 'claim' && l.card !== undefined ? OBJECTIVES[l.card]! : null
  const what = over ? 'All objectives are counted' : done ? \`\${name(l!.playerId)}: \${describe(done)}\` : l && VERB[l.type] ? \`\${name(l.playerId)} \${VERB[l.type]}\` : 'Grow bamboo, and mind the panda'
  const rowH = b.order.length > 3 ? 244 : 300
  const walker = (at: string, dx: number) => { const p = spot(at); return { x: p.x + dx, y: p.y + (b.garden[at]?.height ? 46 : 40) } }
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${what}. \${b.order.map((id) => \`\${name(id)}: \${b.done[id]!.length} of \${b.goal} objectives\`).join('. ')}\`}>
      <Scales k="bfbt" a="#223a5c" b="#35547c" />
      <Say x={344} y={4} w={832} h={62} size={42} colour="#fff" font="var(--font-display)" weight={600}>{title}</Say>
      <Say x={344} y={66} w={832} h={42} size={27} colour="#FAF0D9" weight={600}>{what}</Say>
      <rect x="342" y="116" width="838" height="872" rx="8" fill="url(#bfbt)" stroke={GOLD} strokeWidth="6" />
      <g style={{ transform: \`translate(\${761 - (f.x + f.w / 2) * k}px, \${556 - (f.y + f.h / 2) * k}px) scale(\${k})\`, transition: 'transform 700ms ease' }}>
        <Pond />
        {keys.map((c) => { const p = spot(c), fresh = !!l?.grew.includes(c), now = l?.type === 'lay' && l.at === c; return <g key={c} transform={\`translate(\${p.x} \${p.y})\`}><g className={now ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Field plot={b.garden[c]!} dry={b.dry.includes(c)} fresh={fresh} /></g>{fresh && !over && <path className="glow" d={hexagon(R - 5)} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />}</g> })}
        {b.channels.map((e) => <Channel key={e} e={e} />)}
        <Glide {...walker(b.gardener, 26)} ms={900}><g transform="scale(.92)"><Gardener /></g></Glide><Glide {...walker(b.panda, b.panda === POND ? -24 : -27)} ms={900}><g transform="scale(.92)"><Panda /></g></Glide>
      </g>
      {b.order.map((id, i) => {
        const s = b.stock[id]!, h = b.hands[id]!, king = b.emperor === id
        return (
          <g key={id} transform={\`translate(10 \${14 + i * rowH})\`}>
            <rect y="26" width="316" height={rowH - 40} rx="10" fill="#0f1826cc" /><g transform="translate(158 30)"><Plate p={player(id)} w={316} h={58} round={8} active={!over && id === b.turn} fill="#0f1826f0" ink="#fff" accent="#F3C667" value={plural(b.points[id]!, 'point')} /></g>
            <g transform="translate(26 118)">{COLOURS.map((c, j) => <g key={c} transform={\`translate(\${j * 62} 0)\`} opacity={s.eaten[c] ? 1 : 0.4}><g transform="translate(0 12) scale(.95)"><Cane c={c} n={1} h={32} /></g><text x="13" y="8" fontSize="26" fontWeight="800" fill="#fff">{s.eaten[c]}</text></g>)}<g transform="translate(196 -2)" opacity={s.water ? 1 : 0.4}><g transform="scale(.42)"><Sign d="irrigation" /></g><text x="17" y="10" fontSize="26" fontWeight="800" fill="#fff">{s.water}</text></g>{s.chips.slice(0, 3).map((c, j) => <g key={j} transform={\`translate(\${248 + j * 17} -2) scale(.9)\`}><Chip kind={c} /></g>)}</g>
            <g transform="translate(30 176)">{DECKS.map((d, j) => <g key={d.kind} transform={\`translate(\${j * 58} 0)\`} opacity={h[d.kind] ? 1 : 0.35}><rect x="-19" y="-24" width="38" height="50" rx="5" fill={RICE} stroke={INK} strokeWidth="3" /><g transform="translate(0 0) scale(.36)"><Sign d={d.kind === 'plot' ? 'plots' : d.kind} /></g><circle cx="17" cy="-20" r="13" fill={INK} /><text x="17" y="-13" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff">{h[d.kind]}</text></g>)}
              <text x="270" y="0" textAnchor="end" fontSize="25" fontWeight="800" fill="#fff">{\`\${b.done[id]!.length} of \${b.goal}\`}</text><text x="270" y="24" textAnchor="end" fontSize="20" fontWeight="600" fill={king ? '#F3C667' : '#B9CFD0'}>{king ? 'Emperor +2' : 'completed'}</text></g>
            {rowH > 250 && b.done[id]!.length > 0 && <g transform="translate(30 250)">{b.done[id]!.slice(-6).map((c, j) => <g key={c} transform={\`translate(\${j * 50} 0)\`}><rect x="-22" y="-24" width="44" height="48" rx="5" fill={RICE} stroke={INK} strokeWidth="3" /><g transform="scale(.42)"><Goal o={OBJECTIVES[c]!} /></g></g>)}</g>}
          </g>
        )
      })}
      <g transform="translate(1192 116)">
        <rect width="198" height="218" rx="10" fill={RICE} stroke={GOLD} strokeWidth="6" />
        <text x="99" y="34" textAnchor="middle" fontSize="23" fontWeight="700" fill={INK}>{b.config.weather ? 'Weather' : \`Round \${b.round}\`}</text>
        <g key={\`\${b.sky}\${b.turns}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform="translate(99 104) scale(1.350)">{b.config.weather && (b.sky || b.phase === 'weather' || b.phase === 'choose') ? <Sky w={b.sky} /> : <g transform="translate(0 26) scale(.9)"><Panda /></g>}</g></g>
        <text x="99" y="196" textAnchor="middle" fontSize="23" fontWeight="700" fill={INK}>{!b.config.weather ? '' : b.sky ? SKY[b.sky].name : b.round === 1 ? 'From round 2' : 'Roll the die'}</text>
        <rect y="234" width="198" height="328" rx="10" fill="#0f1826cc" />
        <text x="99" y="266" textAnchor="middle" fontSize="22" fontWeight="700" fill="#FAF0D9">{over ? 'Actions' : plural(b.left, 'action') + ' left'}</text>
        {DO.map((d, i) => { const n = b.used.filter((x) => x === d).length; return <g key={d} transform={\`translate(\${i < 4 ? 54 + (i % 2) * 90 : 99} \${316 + Math.floor(i / 2) * 88})\`}><rect x="-38" y="-36" width="76" height="76" rx="10" fill={n ? GOLD : '#35547c'} stroke={INK} strokeWidth="3" /><g transform="translate(0 2) scale(.8)"><Sign d={d} /></g>{n > 1 && <text x="30" y="-18" textAnchor="middle" fontSize="24" fontWeight="800" fill="#fff" stroke={INK} strokeWidth="5" paintOrder="stroke">2</text>}</g> })}
        <rect y="578" width="198" height="294" rx="10" fill="#0f1826cc" />
        <g fontSize="24" fontWeight="700" fill="#FAF0D9"><g transform="translate(42 620)"><g transform="scale(.62)"><Sign d="plots" /></g><text x="40" y="9">{plural(b.pile, 'plot')}</text></g><g transform="translate(42 676)"><g transform="scale(.62)"><Sign d="irrigation" /></g><text x="40" y="9">{b.water} left</text></g>{IMPROVEMENTS.map((c, i) => <g key={c} transform={\`translate(42 \${732 + i * 48})\`}><g transform="scale(1.200)"><Chip kind={c} /></g><text x="40" y="9">{b.chips[c]} left</text></g>)}</g>
      </g>
    </svg>
  )
}
`;export{e as default};