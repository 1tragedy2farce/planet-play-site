var e=`import { plural } from '../../../shared/game'
import { Counter, Glide, Plate, Say } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import { EMPTY, END, INCOME, offer, type Public } from './engine'
import { PATCHES } from './patches'
import { Bolts, Button, Clock, Cloth, DARK, MILK, Quilt, Scrap, TAPE, tapeAt, WALNUT } from './pieces'

const C = 55, X0 = 480, Y0 = 122
/** Both quilts, the time board between them, and the scraps along the counter. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const player = (id: string) => findPlayer(players, id)
  const name = (id: string) => player(id).name
  const over = b.phase === 'done', l = b.last, next = offer(b.circle), rest = b.circle.slice(3)
  const title = over ? 'Both quilts are finished' : b.loose ? \`\${name(b.turn)}: special patch\` : \`\${name(b.turn)} chooses\`
  const what = !l || over ? 'Whoever is behind on the time board plays' : l.type === 'advance' ? \`\${name(l.playerId)} moved ahead: +\${plural(l.gain, 'button')}\` : l.type === 'sew' ? \`\${name(l.playerId)} sewed on a patch\${l.gain ? \`, income \${l.gain}\` : ''}\` : \`\${name(l.playerId)} sewed on a special patch\`
  const k = 'bbt'
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={\`\${title}. \${b.order.map((id) => \`\${name(id)}: \${plural(b.buttons[id]!, 'button')}, \${plural(b.scores[id]!.empty, 'empty space')}\`).join('. ')}\`}>
      <Bolts k={k} only={PATCHES.map((_, i) => i)} />
      <Say x={450} y={2} w={500} h={62} size={title.length > 26 ? 26 : 34} colour="#fff" font="var(--font-display)" weight={800}>{title}</Say>
      <Say x={450} y={62} w={500} h={48} size={23} colour="#FBEFD6" weight={600}>{what}</Say>
      <g transform={\`translate(\${X0} \${Y0})\`}>
        <rect x="-12" y="-12" width={8 * C + 24} height={7 * C + 24} rx="14" fill={DARK} />
        {TAPE.map(([x, y], i) => <rect key={i} x={x * C + 1} y={y * C + 1} width={C - 2} height={C - 2} rx="3" fill={i >= END ? '#D9573F' : i % 2 ? '#F6E7C6' : '#EBD5A4'} />)}
        {TAPE.slice(0, END).map(([x, y], i) => (i % 5 === 0 ? <text key={i} x={x * C + 7} y={y * C + 19} fontSize="17" fontWeight="700" fill={WALNUT}>{i}</text> : null))}
        <text x={tapeAt(END).x * C + C / 2} y={tapeAt(END).y * C + C / 2 + 7} textAnchor="middle" fontSize="21" fontWeight="800" fill="#fff">End</text>
        {[...INCOME.map((i) => ['b', i] as const), ...b.leather.map((i) => ['l', i] as const)].map(([t, i]) => { const [ax, ay] = TAPE[i - 1]!, [bx, by] = TAPE[i]!, x = ((ax + bx) / 2) * C + C / 2, y = ((ay + by) / 2) * C + C / 2; return <g key={t + i} transform={\`translate(\${x} \${y})\`}>{t === 'b' ? <Button r={13} fill="#2F7F83" /> : <g transform="scale(.82) translate(-16 -16)"><Cloth k={k} patch={99} cells={[[0, 0]]} /></g>}</g> })}
        {b.order.map((id, i) => { const { x, y } = tapeAt(b.at[id]!), same = b.at[b.order[0]!] === b.at[b.order[1]!]; return <Glide key={id} x={x * C + C / 2 + (same ? (i ? 13 : -13) : 0)} y={y * C + C / 2 + (same ? (i ? 7 : -5) : 0)} ms={900}>{!over && id === b.turn && <circle r="29" className="glow" fill="none" stroke="#fff" strokeWidth="5" />}<Counter p={player(id)} r={21} fill={MILK} /></Glide> })}
      </g>
      {b.order.map((id, i) => {
        const x = i ? 956 : 12, sc = b.scores[id]!
        return (
          <g key={id} transform={\`translate(\${x} 0)\`}>
            <g transform="translate(216 42)"><Plate p={player(id)} w={428} h={62} round={12} active={!over && id === b.turn} fill="#2a1912ee" ink="#fff" accent="#F5C565" value={over ? plural(sc.total, 'point') : undefined} /></g>
            <rect x="0" y="86" width="432" height="432" rx="10" fill={DARK} /><g transform="translate(9 95) scale(1.4375)"><Quilt k={k} quilt={b.quilts[id]!} last={l?.playerId === id ? l.cells : []} /></g>
            <rect x="0" y="526" width="432" height="56" rx="12" fill="#2a1912dd" />
            <g transform="translate(32 554)"><Button r={18} /></g><text x="60" y="564" fontSize="29" fontWeight="800" fill="#fff">{b.buttons[id]}</text>
            <text x="126" y="563" fontSize="23" fontWeight="600" fill="#FBEFD6">{\`Income \${b.income[id]}\`}</text>
            <text x="416" y="563" textAnchor="end" fontSize="23" fontWeight="600" fill={b.bonus === id ? '#F5C565' : '#FBEFD6'}>{b.bonus === id ? '7 × 7: +7 points' : \`\${b.quilts[id]!.filter((q) => q === EMPTY).length} empty\`}</text>
          </g>
        )
      })}
      <rect x="12" y="596" width="1376" height="394" rx="16" fill="#2a1912b0" /><path d="M30 606 H1370" stroke="#a97a4d" strokeWidth="2" strokeDasharray="12 8" />
      {next.map((p, i) => { const q = PATCHES[p]!; return <g key={p} transform={\`translate(\${26 + i * 190} 618)\`}><rect width="180" height="222" rx="10" fill="#F6E7C6" /><rect x="7" y="7" width="166" height="208" rx="6" fill="none" stroke="#C6A873" strokeWidth="2" strokeDasharray="8 6" /><g transform="translate(90 86)"><Scrap k={k} patch={p} box={140} most={1.25} /></g><g transform="translate(34 191)"><Button r={16} /><text x="24" y="10" fontSize="30" fontWeight="800" fill={DARK}>{q.cost}</text></g><g transform="translate(116 191)"><Clock r={14} /><text x="24" y="10" fontSize="30" fontWeight="800" fill={DARK}>{q.time}</text></g>{Array.from({ length: q.income }, (_, j) => <g key={j} transform={\`translate(\${159 - j * 26} 21)\`}><Button r={11} fill="#2F7F83" /></g>)}</g> })}
      <Say x={26} y={846} w={560} h={134} size={24} colour="#FBEFD6" weight={600} align="left">{over ? '' : <span>{next.length ? 'One of these three is next. ' : 'All patches are sewn on. '}<span style={{ color: '#E2C9A0' }}>Red buttons and the clock are the price. Teal buttons are income.</span></span>}</Say>
      <g transform="translate(608 618)">{rest.map((p, i) => { const per = 10, s = 76; return <g key={p} transform={\`translate(\${(i % per) * s + s / 2} \${Math.floor(i / per) * 120 + 44})\`}><Scrap k={k} patch={p} box={66} most={0.5} /><text x="-12" y="58" textAnchor="middle" fontSize="19" fontWeight="700" fill="#F09070">{PATCHES[p]!.cost}</text><text x="13" y="58" textAnchor="middle" fontSize="19" fontWeight="700" fill="#FBEFD6">{PATCHES[p]!.time}</text></g> })}</g>
    </svg>
  )
}
`;export{e as default};