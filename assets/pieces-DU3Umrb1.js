var e=`import { memo } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import type { Card } from './engine'
import { CITIES, ROUTES, type Car } from './network'

export const NIGHT = '#0B1026', SKY = '#141B3A', LAND = '#28336A', HILL = '#323F7D', SEA = '#101738', BRASS = '#E9B65A', CREAM = '#F7E3B5', LAMP = '#FFD873', STEEL = '#8E99C9'
export const PAINT: Record<Car, string> = { plum: '#B779D6', blue: '#4E9BE6', orange: '#F08A3C', white: '#F4F0E4', green: '#58B368', yellow: '#F6D343', black: '#4A4A5C', red: '#E2504A' }
/** Every colour also has its own sign, so nobody has to tell red from green. */
const SIGN: Record<Car, string> = {
  plum: 'M3 -9 A9 9 0 1 0 8 6 A7.500 7.500 0 0 1 3 -9Z', blue: 'M-10 -4 q5 -6 10 0 t10 0 M-10 5 q5 -6 10 0 t10 0', orange: 'M0 -10 L10 0 L0 10 L-10 0Z', white: 'M0 -11 L3 -3 L11 -3 L5 2 L7 10 L0 5 L-7 10 L-5 2 L-11 -3 L-3 -3Z',
  green: 'M-8 8 Q-10 -8 9 -9 Q10 9 -8 8Z', yellow: 'M-9 7 Q-6 5 -6 -2 Q-6 -10 0 -10 Q6 -10 6 -2 Q6 5 9 7Z', black: 'M-9 -9 H9 V9 H-9Z', red: 'M0 9 L-9 -1 Q-10 -9 -4 -9 Q0 -9 0 -4 Q0 -9 4 -9 Q10 -9 9 -1Z',
}
const inkOn = (c: Car) => (c === 'black' ? '#E8E4F2' : NIGHT)
export const Sign = ({ c, r = 10 }: { c: Car; r?: number }) => <path d={SIGN[c]} transform={\`scale(\${r / 10})\`} fill={c === 'blue' ? 'none' : inkOn(c)} stroke={inkOn(c)} strokeWidth={c === 'blue' ? 3.5 : 0} strokeLinecap="round" />
/** A Train Car card, 132 x 84, centred on 0,0. */
export function CarCard({ c }: { c: Card | null }) {
  if (c === null) return <g><rect x="-66" y="-42" width="132" height="84" rx="10" fill={SKY} stroke={BRASS} strokeWidth="4" /><rect x="-56" y="-32" width="112" height="64" rx="6" fill="none" stroke={BRASS} strokeWidth="1.500" /><path d="M10 -22 A22 22 0 1 0 22 14 A19 19 0 0 1 10 -22Z" fill={BRASS} /><path d="M24 -18 l2.500 6 6 2.500 -6 2.500 -2.500 6 -2.500 -6 -6 -2.500 6 -2.500Z" fill={CREAM} /></g>
  const loco = c === 'loco', body = loco ? '#2A2F4E' : PAINT[c]
  return (
    <g strokeLinejoin="round">
      <rect x="-66" y="-42" width="132" height="84" rx="10" fill={CREAM} stroke={NIGHT} strokeWidth="3" />
      {loco ? <>
        {Object.values(PAINT).map((p, i) => <rect key={p} x={-59 + i * 14.75} y="-35" width="14.900" height="13" fill={p} />)}
        <g stroke={NIGHT} strokeWidth="3"><path d="M-44 14 V-14 H-18 V0 H34 Q44 0 44 14 V22 H-48 V14Z" fill={body} /><path d="M-48 -14 H-14 M18 0 V-12 H30 V0" fill={body} /><rect x="-38" y="-8" width="13" height="11" fill={LAMP} /><circle cx="45" cy="8" r="5" fill={LAMP} />{[-34, -10, 14, 32].map((x, i) => <circle key={x} cx={x} cy="25" r={i < 3 ? 9 : 6} fill={BRASS} />)}</g>
      </> : <>
        <rect x="-59" y="-35" width="118" height="13" fill={body} />
        <g stroke={NIGHT} strokeWidth="3"><path d="M-54 22 V-4 Q-54 -14 -44 -14 H44 Q54 -14 54 -4 V22Z" fill={body} />{[-34, 0, 34].map((x) => <circle key={x} cx={x} cy="26" r="6.500" fill={BRASS} />)}</g>
        {[-42, -24, 24, 42].map((x) => <rect key={x} x={x - 6} y="-7" width="12" height="13" rx="2" fill={LAMP} stroke={NIGHT} strokeWidth="2" />)}
        <circle cy="3" r="13" fill={body} stroke={NIGHT} strokeWidth="2" /><g transform="translate(0 3)"><Sign c={c} r={8.5} /></g>
      </>}
    </g>
  )
}
/** Where a track runs: its middle, angle and usable length. */
export function track(route: number, t: number) {
  const r = ROUTES[route]!, a = CITIES[r.a]!, b = CITIES[r.b]!, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
  const turn = Math.atan2(dy, dx) * 180 / Math.PI, off = (t - (r.tracks.length - 1) / 2) * 19
  return { x: (a.x + b.x) / 2 - (dy / d) * off, y: (a.y + b.y) / 2 + (dx / d) * off, turn, d: d - 26 }
}
const COAST = 'M24 330 Q10 250 70 206 Q96 150 160 140 Q206 40 270 10 Q380 -18 470 30 Q560 -14 640 -4 Q700 30 760 60 Q830 34 890 48 Q960 18 1010 70 Q1022 150 1006 220 Q1052 290 1050 360 Q1062 430 1054 500 Q1040 590 1022 640 Q1062 700 1064 770 Q1050 822 980 806 Q880 838 760 806 Q680 836 600 800 Q520 862 420 844 Q330 806 270 814 Q220 760 210 690 Q90 660 78 590 Q90 500 60 420Z'
/** The country at night. It never changes, so it is drawn only once. */
const Country = memo(function Country() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={COAST} fill="none" stroke={STEEL} strokeWidth="26" opacity=".12" /><path d={COAST} fill="none" stroke={STEEL} strokeWidth="12" opacity=".18" /><path d={COAST} fill={LAND} stroke={STEEL} strokeWidth="3.500" />
      {[[215, 118, 1.2], [375, 112, 1], [720, 215, 1.1], [150, 470, 1.2], [250, 670, 1.3], [430, 640, 1], [840, 540, 0.9], [610, 260, 1.1], [800, 700, 0.9]].map(([x, y, s]) => <g key={\`\${x}\`} transform={\`translate(\${x} \${y}) scale(\${s})\`}><path d="M-52 22 L-18 -22 L4 6 L20 -14 L52 22Z" fill={HILL} /><path d="M-18 -22 L-28 -8 L-18 -12 L-10 -10Z M20 -14 L12 -4 L20 -6 L27 -5Z" fill="#8792C6" /></g>)}
      <path d="M470 30 Q500 150 400 260 T330 440 Q400 560 400 700 T420 844 M890 48 Q800 160 700 240 T610 460 Q620 600 610 700 T600 800" fill="none" stroke={SEA} strokeWidth="9" opacity=".75" />
      {[[80, 500], [560, 210], [330, 160], [500, 760], [730, 400], [860, 380], [380, 480], [250, 300], [940, 560], [200, 560]].map(([x, y]) => <g key={\`\${x}\`} fill="#1D6B63" opacity=".8">{[[-13, 4], [0, -5], [13, 5]].map(([a, b]) => <path key={a} d={\`M\${x! + a!} \${y! + b! - 14} l9 17 h-18Z\`} />)}</g>)}
    </g>
  )
})
interface NetworkProps { owner: (string | null)[][]; who: (id: string) => PlayerView; /** The route claimed last. */ fresh?: { route: number; track: number; n: number } | null; pick?: number | null; can?: Set<number> | null; rings?: Set<number>; names?: boolean; dot?: number }
/** The whole network, on 1090 x 880, seen from -10,-14. */
export function Network({ owner, who, fresh, pick = null, can = null, rings, names = true, dot = 11 }: NetworkProps) {
  return (
    <g>
      <Country />
      {ROUTES.map((r, i) => r.tracks.map((c, t) => {
        const { x, y, turn, d } = track(i, t), step = d / r.length, id = owner[i]![t], w = step - 5, p = id ? who(id) : null
        const dim = can && !can.has(i) && !p ? 0.35 : 1, flip = turn > 90 || turn < -90 ? 180 : 0
        return (
          <g key={\`\${i}-\${t}\`} transform={\`translate(\${x} \${y}) rotate(\${turn + flip})\`} opacity={dim}>
            {pick === i && <rect x={-d / 2 - 3} y="-14" width={d + 6} height="28" rx="8" fill="none" stroke="#fff" strokeWidth="6" />}
            {Array.from({ length: r.length }, (_, k) => {
              const u = -d / 2 + step * (k + 0.5)
              if (!p) return <g key={k} transform={\`translate(\${u} 0)\`}><rect x={-w / 2} y="-7" width={w} height="14" rx="3" fill={c ? PAINT[c] : '#97A0BE'} stroke={c === 'black' ? '#C9C6DC' : NIGHT} strokeWidth="2" />{c && <Sign c={c} r={4.6} />}</g>
              const { hex } = colourOf(p.colour), now = fresh?.route === i && fresh.track === t
              return <g key={k} transform={\`translate(\${u} 0)\`}><g key={now ? fresh.n : 0} className={now ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: \`\${k * 90}ms\` }}><rect x={-w / 2 - 1} y="-11" width={w + 2} height="22" rx="6" fill={hex} stroke={NIGHT} strokeWidth="3" />{[-1, 0, 1].map((q) => (q === 0 && k === Math.floor(r.length / 2) ? null : <rect key={q} x={q * w * 0.3 - w * 0.1} y="-4" width={w * 0.2} height="8" rx="1.500" fill={LAMP} stroke={NIGHT} strokeWidth="1.500" />))}{k === Math.floor(r.length / 2) && <g><circle r="9" fill={NIGHT} /><Mark colour={p.colour} r={6.5} fill="#fff" /></g>}</g></g>
            })}
            {fresh?.route === i && fresh.track === t && <rect key={fresh.n} className="glow" x={-d / 2 - 4} y="-16" width={d + 8} height="32" rx="9" fill="none" stroke="#fff" strokeWidth="4" />}
          </g>
        )
      }))}
      {CITIES.map((c, i) => <g key={c.name} transform={\`translate(\${c.x} \${c.y})\`}>
        {rings?.has(i) && <circle r={dot + 9} fill="none" stroke={BRASS} strokeWidth="7" />}
        <circle r={dot} fill={NIGHT} stroke={CREAM} strokeWidth="4" /><circle r={dot * 0.42} fill={LAMP} />
        {(names || rings?.has(i)) && <text x={names ? c.at[0] : c.x < 200 ? 32 : c.x > 880 ? -32 : c.at[0] * 1.5} y={(names ? c.at[1] : c.x < 200 || c.x > 880 ? 6 : c.at[1] * 1.4) + 6} textAnchor={names ? c.at[2] : c.x < 200 ? 'start' : c.x > 880 ? 'end' : c.at[2]} fontSize={names ? 20 : 40} fontWeight="700" fill={CREAM} stroke={NIGHT} strokeWidth={names ? 5 : 9} strokeLinejoin="round" paintOrder="stroke">{c.name}</text>}
      </g>)}
    </g>
  )
}
`;export{e as default};