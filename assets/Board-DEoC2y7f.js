var e=`import { colourOf } from '../../../shared/protocol'
import { Avatar } from '../../../ui/avatars'
import { Glide, Say, Spots } from '../../kit/ui'
import { findPlayer, type BoardProps } from '../../views'
import type { Public } from './engine'
import { cardName, CENTRE, DOORS, H, HALLWAY, reach, ROOMS, roomOf, SUSPECTS, suspectOf, W, WEAPONS, xy, type Spot, type SuspectId } from './mansion'
import { Arm, Cameo, CardFace, DAMASK, Envelope, Fitting, GILT, INK, PAPER, Picture, WINE, WOOD } from './pieces'

const C = 38.4
const X = 22
const Y = 20
const CARPET: Record<string, string> = { kitchen: '#5b5648', ballroom: '#6a4a2c', conservatory: '#2f5a4b', dining: '#6b2430', billiard: '#1f5a3f', library: '#4b2f22', lounge: '#5d2a4a', hall: '#4a4038', study: '#28425a' }
/** Tokens the current player has to walk around. */
export const others = (b: Public, id: string) => new Set(SUSPECTS.filter((x) => x.id !== b.tokens[id]).flatMap((x) => { const p = b.spots[x.id]; return 'cell' in p ? [p.cell] : [] }))

/** The floor plan by candlelight. \`tap\` marks where the player may go; the phone uses the same drawing. */
export function Plan({ b, goal, small, picked }: { b: Public; goal?: { cells: number[]; rooms: string[] }; small?: boolean; picked?: Spot | null }) {
  const people = (room: string) => SUSPECTS.filter((x) => { const p = b.spots[x.id]; return 'room' in p && p.room === room })
  const arms = (room: string) => WEAPONS.filter((w) => b.weapons[w.id] === room)
  const place = (id: SuspectId) => {
    const p = b.spots[id]
    if ('cell' in p) { const { x, y } = xy(p.cell); return { x: (x + 0.5) * C, y: (y + 0.5) * C } }
    const r = roomOf(p.room)
    const list = people(r.id)
    const step = Math.min(50, (r.w * C - 34) / list.length)
    return { x: (r.x + r.w / 2) * C + (list.findIndex((x) => x.id === id) - (list.length - 1) / 2) * step, y: (r.y + r.h) * C - (r.h < 5 ? 82 : 96) }
  }
  return (
    <g>
      <rect x="-10" y="-10" width={W * C + 20} height={H * C + 20} rx="4" fill={WOOD} /><rect width={W * C} height={H * C} fill={DAMASK} />
      {HALLWAY.map((c) => { const { x, y } = xy(c); return <rect key={c} x={x * C + 0.7} y={y * C + 0.7} width={C - 1.4} height={C - 1.4} fill={(x + y) % 2 ? '#d3bd8d' : '#c4ab77'} /> })}
      {goal?.cells.map((c) => { const { x, y } = xy(c); return <rect key={c} x={x * C + 3} y={y * C + 3} width={C - 6} height={C - 6} rx="6" fill="#fff3c4" stroke={WINE} strokeWidth={small ? 6 : 4} /> })}
      {ROOMS.map((r) => {
        const on = goal?.rooms.includes(r.id)
        const [x, y, w, h] = [r.x * C, r.y * C, r.w * C, r.h * C]
        const list = arms(r.id)
        const step = Math.min(48, (w - 34) / Math.max(1, list.length))
        return (
          <g key={r.id}>
            <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill={CARPET[r.id]} stroke={WOOD} strokeWidth="9" /><rect x={x + 15} y={y + 15} width={w - 30} height={h - 30} fill="none" stroke={GILT} strokeWidth="1.500" opacity=".55" />
            {on && <rect className={small ? undefined : 'glow'} x={x + 4} y={y + 4} width={w - 8} height={h - 8} fill="#fff3c4" fillOpacity=".14" stroke="#ffe08a" strokeWidth={small ? 12 : 8} />}
            <g transform={\`translate(\${x + w / 2} \${y + h * (r.h < 5 ? 0.55 : 0.5)}) scale(\${Math.min(w, h) / 150})\`} color="#fff" opacity=".1"><Fitting id={r.id} /></g>
            <text x={x + w / 2} y={y + (r.h < 5 ? 40 : 46)} textAnchor="middle" fontWeight="600" fontSize={small ? 28 : 24} {...(r.name.length > 11 && r.w < 7 ? { textLength: w - (small ? 34 : 46), lengthAdjust: 'spacingAndGlyphs' as const } : {})} fill={PAPER} style={{ fontFamily: 'var(--font-display)' }}>{r.name}</text>
            {!small && r.passage && r.h > 5 && <g transform={\`translate(\${x + w / 2} \${y + 72})\`}><text textAnchor="middle" fontSize="24" fill={GILT} {...(r.passage === 'conservatory' ? { textLength: w - 40, lengthAdjust: 'spacingAndGlyphs' as const } : {})}>Passage: {roomOf(r.passage).name}</text></g>}
            {!small && list.map((a, i) => <g key={a.id} transform={\`translate(\${x + w / 2 + (i - (list.length - 1) / 2) * step} \${y + h - 38}) scale(.46)\`}><Arm id={a.id} /></g>)}
          </g>
        )
      })}
      {DOORS.map((d) => {
        const [a, o] = [xy(d.inside), xy(d.outside)]
        const flat = a.x === o.x
        const [x, y] = [((a.x + o.x + 1) / 2) * C, ((a.y + o.y + 1) / 2) * C]
        return <g key={d.inside} transform={\`translate(\${x} \${y}) rotate(\${flat ? 0 : 90})\`}><rect x={-C / 2 + 3} y="-11" width={C - 6} height="22" fill="#e8c983" /><path d={\`M\${-C / 2 + 3} -12 V12 M\${C / 2 - 3} -12 V12\`} stroke={WOOD} strokeWidth="5" /></g>
      })}
      <g transform={\`translate(\${CENTRE.x * C} \${CENTRE.y * C})\`}><rect x="4" y="4" width={CENTRE.w * C - 8} height={CENTRE.h * C - 8} fill={WOOD} stroke={GILT} strokeWidth="3" />{Array.from({ length: 6 }, (_, i) => <path key={i} d={\`M14 \${24 + i * 13} H\${CENTRE.w * C - 14}\`} stroke="#5d3a29" strokeWidth="5" />)}<g transform={\`translate(\${(CENTRE.w * C) / 2} \${(CENTRE.h * C) / 2 - 4})\`}><Envelope /></g>{!small && <text x={(CENTRE.w * C) / 2} y={CENTRE.h * C - 26} textAnchor="middle" fontWeight="600" fontSize="24" fill={GILT} style={{ fontFamily: 'var(--font-display)' }}>Case File</text>}</g>
      {picked && 'cell' in picked && (() => { const { x, y } = xy(picked.cell); return <circle cx={(x + 0.5) * C} cy={(y + 0.5) * C} r="34" fill="none" stroke="#fff" strokeWidth="12" /> })()}
      {SUSPECTS.map((s) => { const owner = b.order.find((id) => b.tokens[id] === s.id); const mine = owner === b.turn && b.phase !== 'done'; return <Glide key={s.id} {...place(s.id)} ms={850}>{mine && <circle className="glow" r={small ? 40 : 31} fill="none" stroke="#fff" strokeWidth={small ? 10 : 6} />}<g opacity={owner ? 1 : 0.8}><Cameo id={s.id} r={small ? 32 : 24} ring={mine ? '#fff' : GILT} /></g></Glide> })}
    </g>
  )
}

/** The house on the left, the investigation on the right. */
export function Board({ board: b, players }: BoardProps<Public>) {
  const who = (id: string) => findPlayer(players, id).name
  const q = b.asked.at(-1)
  const goal = b.phase === 'move' && b.roll ? reach(b.spots[b.tokens[b.turn]!], b.roll, others(b, b.turn)) : undefined
  const shown = b.phase === 'done' && b.caseFile ? b.caseFile : b.phase === 'suggest' || b.phase === 'accusing' ? null : q
  const words = b.phase === 'done' ? (b.winner && b.ending === 'solved' ? \`\${who(b.winner)} solved the case\` : 'The Case File') : shown ? \`\${who(q!.by)} suggests\` : ''
  const status = b.phase === 'done' ? '' : b.phase === 'accusing' ? \`\${who(b.turn)} is making an Accusation\` : b.phase === 'suggest' ? \`\${who(b.turn)} is making a Suggestion\` : b.phase === 'disprove' ? \`\${who(b.asking!)} has to show a card\` : b.phase === 'move' ? \`\${who(b.turn)} rolled \${b.roll}\` : b.phase === 'start' && !q ? \`\${who(b.turn)} goes first\` : q ? (q.shownBy ? \`\${who(q.shownBy)} showed \${who(q.by)} a card\` : 'Nobody could prove it false') : ''
  const rowH = b.order.length > 4 ? 62 : 70
  const y0 = 92
  const y1 = y0 + b.order.length * rowH + 14
  // Earlier Suggestions, newest first, as many as fit.
  const past = b.asked.slice(0, shown ? -1 : undefined).reverse().slice(0, Math.max(0, Math.floor((988 - y1 - 384) / 58)))
  return (
    <svg viewBox="0 0 1400 1000" className="h-full w-full" role="img" aria-label={status}>
      <g transform={\`translate(\${X} \${Y})\`}><Plan b={b} {...(goal ? { goal } : {})} /></g>
      <text x="1184" y="62" textAnchor="middle" fontWeight="600" fontSize="40" fill={GILT} style={{ fontFamily: 'var(--font-display)' }}>Ravenmoor</text>
      {b.order.map((id, i) => {
        const p = findPlayer(players, id)
        const out = b.out.includes(id)
        const on = b.phase !== 'done' && (b.phase === 'disprove' ? b.asking === id : b.turn === id)
        const { hex } = colourOf(p.colour)
        return (
          <g key={id} transform={\`translate(972 \${y0 + i * rowH})\`}>
            {on && <rect className="glow" x="-6" y="-6" width="426" height={rowH + 4} rx="10" fill="none" stroke={hex} strokeWidth="6" />}
            <rect width="414" height={rowH - 8} rx="6" fill={DAMASK} stroke={hex} strokeWidth="3" /><rect x="6" y="6" width="402" height={rowH - 20} rx="3" fill="none" stroke={GILT} strokeWidth="1" opacity=".5" />
            <foreignObject x="8" y={rowH / 2 - 27} width="46" height="46"><Avatar avatar={p.avatar} colour={p.colour} className="block h-full w-full" /></foreignObject>
            <foreignObject x="62" y="4" width="290" height={rowH - 16}><div style={{ height: '100%', display: 'grid', alignContent: 'center', font: \`700 \${rowH > 65 ? 25 : 24}px/1.1 var(--font-body)\`, color: out ? '#c7b9a0' : '#fff' }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: out ? 'line-through' : undefined }}>{p.name}</span>{rowH > 65 && <span style={{ fontSize: 24, fontWeight: 600, color: GILT, whiteSpace: 'nowrap' }}>{out ? 'Accused wrongly' : suspectOf(b.tokens[id]!).name}</span>}</div></foreignObject>
            <g transform={\`translate(382 \${rowH / 2 - 4})\`} opacity={out ? 0.45 : 1}><Cameo id={b.tokens[id]!} r={rowH > 65 ? 25 : 23} /></g>
          </g>
        )
      })}
      <g transform={\`translate(972 \${y1})\`}>
        {shown && <g><text x="207" y="26" textAnchor="middle" fontWeight="600" fontSize="24" fill={PAPER} style={{ fontFamily: 'var(--font-display)' }}>{words}</text>{([shown.suspect, shown.weapon, shown.room] as const).map((c, i) => <g key={\`\${b.asked.length}\${b.phase === 'done'}\${c}\`} transform={\`translate(\${67 + i * 140} 136)\`}><g className="pop"><CardFace id={c} /></g></g>)}</g>}
        {b.phase === 'move' ? <g transform="translate(66 300)"><g className="tumble"><rect x="-44" y="-44" width="88" height="88" rx="14" fill={PAPER} stroke={GILT} strokeWidth="5" /><g transform="scale(.86)"><Spots face={b.roll ?? 0} fill={INK} /></g></g></g> : null}
        {status && <Say x={b.phase === 'move' ? 124 : 0} y={shown ? 244 : 60} w={b.phase === 'move' ? 290 : 414} h={shown ? 112 : 120} size={30} colour={PAPER}>{status}</Say>}
        {b.table.length === 0 && b.phase !== 'done' && past.map((a, i) => <g key={b.asked.length - i} transform={\`translate(0 \${384 + i * 58})\`} opacity={1 - i * 0.12}><rect width="414" height="52" rx="6" fill="#0c1a14" opacity=".55" /><foreignObject x="6" y="5" width="42" height="42"><Avatar avatar={findPlayer(players, a.by).avatar} colour={findPlayer(players, a.by).colour} className="block h-full w-full" /></foreignObject>{([a.suspect, a.weapon, a.room] as const).map((c, k) => <g key={c} transform={\`translate(\${84 + k * 56} 26) scale(.46)\`}><Picture id={c} /></g>)}{a.shownBy ? <><text x="246" y="35" fontSize="24" fill={PAPER}>shown by</text><foreignObject x="364" y="5" width="42" height="42"><Avatar avatar={findPlayer(players, a.shownBy).avatar} colour={findPlayer(players, a.shownBy).colour} className="block h-full w-full" /></foreignObject></> : <text x="246" y="35" fontSize="24" fill={GILT}>no card shown</text>}</g>)}
        {b.table.length > 0 && <foreignObject x="0" y="360" width="414" height={Math.max(0, 1000 - y1 - 372)}><p style={{ font: '600 24px/1.25 var(--font-body)', color: PAPER, textAlign: 'center' }}><span style={{ color: GILT }}>Face up: </span>{b.table.map(cardName).join(', ')}</p></foreignObject>}
      </g>
    </svg>
  )
}
`;export{e as default};