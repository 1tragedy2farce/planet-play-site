var e=`import type { ReactNode } from 'react'
import { CENTRES, isSea, LANDS, nameOf, POWERS, provOf, PROVINCES, type Kind, type Loc, type Power, type Prov } from './europe'
import { ALPS, DESERT, ISLES, LAKES, MAP, SHAPES, SPOTS } from './map'
import type { Result, Unit } from './resolve'

export const LINEN = '#E8DCC0', INK = '#2A2320', SEA = '#A9BDC0', DEEP = '#8FA8AE', WAX = '#A8281F', BRASS = '#C79A45', NIGHT = '#1B1416', LEATHER = '#4A2620'
/** Each country's colour, its pale tint for land, and a short code, so that nobody needs the colour alone. */
export const FLAG: Record<Power, { hex: string; tint: string; code: string }> = {
  austria: { hex: '#B23A2B', tint: '#DE9A87', code: 'AUS' }, england: { hex: '#2B4A86', tint: '#93A8D3', code: 'ENG' }, france: { hex: '#2E8FB8', tint: '#9FD2E2', code: 'FRA' }, germany: { hex: '#44474D', tint: '#ABADB0', code: 'GER' },
  italy: { hex: '#3F8246', tint: '#A3CD9C', code: 'ITA' }, russia: { hex: '#7A4E9E', tint: '#CBB0DD', code: 'RUS' }, turkey: { hex: '#C08A12', tint: '#F0D072', code: 'TUR' },
}
export const STAR = 'M0 -10 L2.9 -3.6 L9.8 -3 L4.6 1.6 L6.2 8.4 L0 4.8 L-6.2 8.4 L-4.6 1.6 L-9.8 -3 L-2.9 -3.6Z'
/** A cannon for an Army, a steamer for a Fleet, in a box of 40 x 40 around 0,0. */
export const Shape = ({ kind }: { kind: Kind }) => kind === 'A'
  ? <g><path d="M-9 -1 L12 -12 L15 -6 L-4 6Z" /><path d="M-8 2 L-17 12 H-9 L-1 5Z" /><circle cx="-2" cy="6" r="7.5" /><circle cx="-2" cy="6" r="2.6" fill="#fff" opacity=".75" /></g>
  : <g><path d="M-17 4 H17 L12 13 H-13Z" /><path d="M-9 2 V-4 H8 V2Z" /><path d="M-5 -6 V-14 H-1 V-6Z M2 -6 V-14 H6 V-6Z" /></g>
/** A unit on 0,0: a coloured counter with its country's code. */
export const Token = ({ kind, power, r = 17, code = true }: { kind: Kind; power: Power; r?: number; code?: boolean }) => (
  <g transform={\`scale(\${r / 17})\`}>
    <ellipse cy="15" rx="17" ry="5" fill="#000" opacity=".28" />
    {kind === 'A' ? <rect x="-16" y="-16" width="32" height="30" rx="6" fill={FLAG[power].hex} stroke="#fff" strokeWidth="2.4" /> : <path d="M-19 -6 Q-19 -16 -9 -16 H9 Q19 -16 19 -6 L13 14 H-13Z" fill={FLAG[power].hex} stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />}
    <g transform="translate(0 -1) scale(.72)" fill="#fff"><Shape kind={kind} /></g>
    {code && <><rect x="-15" y="9" width="30" height="13" rx="3" fill="#fff" stroke={FLAG[power].hex} strokeWidth="1.6" /><text y="19.4" textAnchor="middle" fontSize="10.5" fontWeight="800" fontFamily="var(--font-body)" fill={FLAG[power].hex}>{FLAG[power].code}</text></>}
  </g>
)
/** Red sealing wax with a star pressed into it. */
export const Seal = ({ r = 30, colour = WAX }: { r?: number; colour?: string }) => (
  <g transform={\`scale(\${r / 30})\`}>
    <path d="M-2 -31 Q12 -33 20 -23 Q33 -17 29 -3 Q33 12 22 20 Q14 33 0 29 Q-15 33 -22 21 Q-34 13 -29 -2 Q-33 -16 -21 -22 Q-13 -31 -2 -31Z" fill={colour} /><circle r="20" fill="#000" opacity=".16" /><circle r="18.5" fill={colour} /><path d={STAR} transform="scale(1.35)" fill="#fff" opacity=".32" /><path d="M-20 -18 Q-10 -27 2 -26" stroke="#fff" strokeWidth="3" opacity=".35" fill="none" strokeLinecap="round" />
  </g>
)
/** An envelope centred on 0,0, closed with wax. */
export const Letter = ({ w = 120, colour = WAX, children }: { w?: number; colour?: string; children?: ReactNode }) => (
  <g transform={\`scale(\${w / 120})\`}><rect x="-60" y="-38" width="120" height="78" rx="4" fill="#000" opacity=".25" transform="translate(3 5)" /><rect x="-60" y="-38" width="120" height="78" rx="4" fill="#F3EAD3" stroke="#B9A47C" strokeWidth="2" /><path d="M-60 40 L-8 -2 M60 40 L8 -2" stroke="#CDBB94" strokeWidth="2" /><path d="M-59 -37 L0 12 L59 -37Z" fill="#E9DCBD" stroke="#B9A47C" strokeWidth="2" strokeLinejoin="round" /><g transform="translate(0 6)"><Seal r={15} colour={colour} /></g>{children}</g>
)

/** Names that do not fit under the unit: x, y, size and which side the text hangs on. */
const NAMES: Partial<Record<Prov, readonly [number, number, number, ('start' | 'middle' | 'end')?]>> = {
  cly: [228, 336, 11, 'end'], edi: [304, 340, 11, 'start'], lvp: [231, 416, 11, 'end'], yor: [294, 420, 11, 'start'], wal: [203, 452, 11, 'end'], lon: [258, 508, 12], den: [423, 361, 11, 'end'], hol: [376, 482, 11], bel: [340, 535, 11], pic: [298, 556, 11],
  apu: [572, 794, 11, 'start'], nap: [543, 850, 11, 'end'], tus: [437, 772, 11, 'end'], rom: [466, 806, 11, 'end'], alb: [650, 806, 10.5], por: [94, 772, 11], hel: [414, 426, 10], ska: [436, 334, 10], eng: [128, 548, 12], iri: [146, 506, 12], adr: [568, 758, 11], aeg: [737, 926, 11], bot: [586, 288, 11], bul: [724, 780, 10.5], ruh: [398, 524, 11], tyr: [474, 680, 11], pie: [384, 731, 11], con: [800, 814, 10.5],
}
const label = (p: Prov) => { const n = NAMES[p]; const [x, y] = SPOTS[p]; return n ?? [x, y + (isSea(p) ? 32 : 34), isSea(p) ? 13 : 12.5, 'middle' as const] }
const HOME = Object.fromEntries(POWERS.flatMap((p) => LANDS[p].map((l) => [l, p]))) as Partial<Record<Prov, Power>>
const LAND = PROVINCES.filter((p) => !isSea(p))
const COAST = LAND.map((p) => SHAPES[p]).join('')
const mid = (a: readonly [number, number], b: readonly [number, number], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] as const

/** What happened last turn, as arrows. */
function Arrow({ r }: { r: Result }) {
  const o = r.order
  const from = SPOTS[r.unit.at], hex = FLAG[r.unit.power].hex
  if (o.do === 'move') {
    const to = SPOTS[o.to]
    const [x1, y1] = mid(from, to, 0.12), [x2, y2] = mid(from, to, r.ok ? 0.8 : 0.62)
    const a = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI
    return <g opacity={r.ok ? 0.95 : 0.85}><path d={\`M\${x1} \${y1} L\${x2} \${y2}\`} stroke="#fff" strokeWidth="9" strokeLinecap="round" /><path d={\`M\${x1} \${y1} L\${x2} \${y2}\`} stroke={hex} strokeWidth="5" strokeLinecap="round" strokeDasharray={r.ok ? undefined : '9 8'} /><g transform={\`translate(\${x2} \${y2}) rotate(\${a})\`}>{r.ok ? <path d="M-3 -9 L14 0 L-3 9Z" fill={hex} stroke="#fff" strokeWidth="2" /> : <g transform={\`rotate(\${-a})\`}><circle r="9" fill="#fff" stroke={WAX} strokeWidth="2.5" /><path d="M-4 -4 L4 4 M4 -4 L-4 4" stroke={WAX} strokeWidth="3" strokeLinecap="round" /></g>}</g></g>
  }
  if (o.do === 'hold') return null
  const a = SPOTS[o.from], to = o.from === o.to ? a : mid(a, SPOTS[o.to], 0.5)
  const [x1, y1] = mid(from, to, 0.1), [x2, y2] = mid(from, to, 0.88)
  return <g opacity={r.ok ? 0.9 : 0.5}><path d={\`M\${x1} \${y1} L\${x2} \${y2}\`} stroke={hex} strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" /><circle cx={x2} cy={y2} r="5" fill={r.ok ? hex : '#fff'} stroke={hex} strokeWidth="2" />{!r.ok && <path d={\`M\${x2 - 6} \${y2 - 6} l12 12 m0 -12 l-12 12\`} stroke={WAX} strokeWidth="2.5" />}</g>
}

export interface EuropeProps { owner: Partial<Record<Prov, Power>>; units: readonly Unit[]; report?: readonly Result[]; lost?: readonly Loc[]; closed?: boolean; focus?: Loc; marks?: readonly Prov[]; onPick?: (p: Prov) => void; big?: boolean }
/** The whole map in a box of 1090 x 1000. */
export function Europe({ owner, units, report = [], lost = [], closed, focus, marks, onPick, big }: EuropeProps) {
  const fill = (p: Prov) => (owner[p] ? FLAG[owner[p]!].tint : HOME[p] && !CENTRES.includes(p) ? \`color-mix(in srgb, \${FLAG[HOME[p]!].tint} 34%, \${LINEN})\` : LINEN)
  return (
    <g strokeLinejoin="round">
      <rect width={MAP.w} height={MAP.h} fill={SEA} />
      <path d={COAST + ISLES + DESERT} fill="none" stroke={DEEP} strokeWidth="13" opacity=".35" /><path d={COAST + ISLES + DESERT} fill="none" stroke="#D5DEDA" strokeWidth="6" opacity=".7" />
      {PROVINCES.filter(isSea).map((p) => <path key={p} d={SHAPES[p]} fill={marks?.includes(p) ? '#ffffff88' : 'transparent'} stroke="#5E7C85" strokeWidth="1.2" strokeDasharray="5 4" onClick={marks?.includes(p) && onPick ? () => onPick(p) : undefined} />)}
      <path d={ISLES} fill="#CFC4AB" stroke="#8C7F68" strokeWidth=".8" /><path d={DESERT} fill="#CFC4AB" stroke="#8C7F68" />
      {LAND.map((p) => <path key={p} d={SHAPES[p]} fill={fill(p)} stroke="#6B5B47" strokeWidth="1.3" onClick={marks?.includes(p) && onPick ? () => onPick(p) : undefined} />)}
      <path d={ALPS} fill="#B9AC94" stroke="#6B5B47" strokeWidth="1.3" /><path d="M362 634 l12 -20 l9 13 l8 -14 l14 21Z" fill="#8C7F68" /><path d={LAKES} fill={SEA} stroke="#8C7F68" strokeWidth=".7" />
      {POWERS.map((p) => <path key={p} d={LANDS[p].map((l) => SHAPES[l]).join('')} fill="none" stroke={FLAG[p].hex} strokeWidth="1" opacity=".35" />)}
      {closed && LANDS.italy.map((p) => <path key={p} d={SHAPES[p]} fill="#3a2f2a" opacity=".28" pointerEvents="none" />)}
      {marks?.map((p) => <path key={p} d={SHAPES[p]} fill="#fff" fillOpacity={isSea(p) ? 0 : 0.35} stroke={WAX} strokeWidth="4" pointerEvents="none" />)}
      <g fontFamily="var(--font-body)" pointerEvents="none">
        {PROVINCES.map((p) => {
          const [x, y, size, side = 'middle'] = label(p)
          const words = nameOf(p).split(' '), sea = isSea(p), s = size * (big ? 1.12 : 1)
          const lines = words.length < 2 || p === 'stp' ? [nameOf(p)] : [words.slice(0, -1).join(' '), words.at(-1)!]
          const star = CENTRES.includes(p)
          return <text key={p} x={x} y={y} textAnchor={side} fontSize={s} fontWeight={sea ? 600 : 800} fontStyle={sea ? 'italic' : undefined} fill={sea ? '#33525C' : INK} stroke={sea ? '#A9BDC0' : '#F5ECD6'} strokeWidth="3" strokeOpacity=".75" paintOrder="stroke" letterSpacing={sea ? 0.4 : 0}>{lines.map((l, i) => <tspan key={i} x={x} dy={i ? s : 0}>{star && !i ? '★ ' : ''}{l}</tspan>)}</text>
        })}
        {(['stp/nc', 'stp/sc', 'spa/nc', 'spa/sc', 'bul/ec', 'bul/sc'] as const).map((l) => { const [x, y] = SPOTS[l]; return units.some((u) => u.at === l) ? null : <g key={l} transform={\`translate(\${x} \${y})\`}><circle r="8.5" fill="#F5ECD6" stroke="#6B5B47" /><text y="3.4" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={INK}>{l.slice(4).toUpperCase()}</text></g> })}
      </g>
      <g pointerEvents="none">
        {report.filter((r) => r.order.do !== 'move').map((r) => <Arrow key={r.unit.at} r={r} />)}
        {report.filter((r) => r.order.do === 'move').map((r) => <Arrow key={r.unit.at} r={r} />)}
        {units.map((u) => <g key={\`\${u.power}-\${u.at}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><g transform={\`translate(\${SPOTS[u.at].join(' ')})\`}>{u.at === focus && <circle cy="2" r="28" fill="none" stroke={WAX} strokeWidth="5" className="glow" />}<Token kind={u.kind} power={u.power} r={provOf(u.at) === 'yor' || provOf(u.at) === 'cly' || provOf(u.at) === 'lvp' ? 14 : 17} /></g></g>)}
        {lost.map((l) => <g key={l} transform={\`translate(\${SPOTS[l][0] + 14} \${SPOTS[l][1] - 14})\`}><circle r="12" fill="#fff" stroke={WAX} strokeWidth="3" /><path d="M-5 -5 L5 5 M5 -5 L-5 5" stroke={WAX} strokeWidth="4" strokeLinecap="round" /></g>)}
      </g>
    </g>
  )
}
`;export{e as default};