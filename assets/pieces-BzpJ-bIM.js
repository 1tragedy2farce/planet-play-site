var e=`import { memo, type ReactNode } from 'react'
import { colourOf, type PlayerView } from '../../../shared/protocol'
import { Mark } from '../../kit/ui'
import type { Race } from './beasts'
import type { Plot } from './engine'
import { LANDS, type Sign, type Terrain } from './lands'

export const INK = '#2B1812', VELLUM = '#F3E6C4', GOLD = '#E8B23A', LAPIS = '#27508F', VERMILION = '#D0442C', LEATHER = '#4A1C1A', DARK = '#260D0D', GREEN = '#4F7F3F'
export const SOIL: Record<Terrain, string> = { farmland: '#EFC75E', forest: '#6FA356', hill: '#B9B65A', swamp: '#93788F', mountain: '#B9AFA6', sea: '#5C93C4', lake: '#7FB4D6' }
export const TERRAIN: Record<Terrain, string> = { farmland: 'Farmland', forest: 'Forest', hill: 'Hill', swamp: 'Swamp', mountain: 'Mountain', sea: 'Sea', lake: 'Lake' }
const eyes = (x: number, y: number, r = 4.5) => <g fill={INK} stroke="none"><circle cx={-x} cy={y} r={r} /><circle cx={x} cy={y} r={r} /></g>
/** Heads of the fourteen races, as a bored monk might have drawn them. About 80 across, centred on 0,0. */
const HEAD: Record<Race, { bg: string; art: ReactNode }> = {
  geese: { bg: '#A9CDE6', art: <><path d="M-18 40 Q-22 4 -14 -12 A20 20 0 0 1 24 -14 Q28 4 12 12 Q10 26 16 40Z" fill="#fff" /><path d="M20 -16 L46 -6 L20 4Z" fill="#F08A2C" /><circle cx="8" cy="-16" r="4.500" fill={INK} stroke="none" /></> },
  moles: { bg: '#D9B98C', art: <><path d="M-32 30 Q-34 -26 0 -30 Q34 -26 32 30Z" fill="#5B5563" /><ellipse cy="10" rx="17" ry="13" fill="#F0B5B0" /><circle cy="4" r="7" fill="#D9606A" />{eyes(14, -10, 3)}<path d="M-40 34 l5 -14 6 10 5 -12 6 14Z M40 34 l-5 -14 -6 10 -5 -12 -6 14Z" fill="#F0B5B0" /></> },
  cats: { bg: '#F5D48A', art: <><path d="M-32 -34 L-10 -22 H10 L32 -34 Q38 34 0 34 Q-38 34 -32 -34Z" fill="#8C8F9C" /><path d="M-7 -22 L-4 -8 M0 -22 V-6 M7 -22 L4 -8" strokeWidth="5" stroke="#585B69" /><path d="M-20 -4 q8 -8 14 0 q-7 7 -14 0Z M20 -4 q-8 -8 -14 0 q7 7 14 0Z" fill="#F6E14F" strokeWidth="3" /><path d="M-5 10 H5 L0 16Z" fill="#E88A8A" strokeWidth="3" /><path d="M-12 14 L-38 10 M-12 18 L-36 24 M12 14 L38 10 M12 18 L36 24" strokeWidth="2.500" /></> },
  snails: { bg: '#CFE0A6', art: <><path d="M-42 32 H34 Q44 30 40 12 L34 -12 Q20 -8 22 14 L-38 22Z" fill="#E9CFA0" /><circle cx="-8" cy="2" r="28" fill="#B8603B" /><path d="M-8 2 a7 7 0 1 1 -8 7 a15 15 0 1 1 22 10" fill="none" stroke={VELLUM} strokeWidth="6" /><path d="M30 -10 L24 -34 M37 -8 L42 -32" /><circle cx="24" cy="-35" r="4" fill={INK} /><circle cx="42" cy="-33" r="4" fill={INK} /></> },
  goats: { bg: '#B7D3B0', art: <><path d="M-12 -22 Q-20 -46 -40 -34 Q-24 -32 -26 -10 M12 -22 Q20 -46 40 -34 Q24 -32 26 -10" fill="#A58456" /><path d="M-26 -8 L-44 2 L-24 8 M26 -8 L44 2 L24 8" fill="#fff" /><path d="M-22 -22 Q0 -32 22 -22 Q24 12 12 24 H-12 Q-24 12 -22 -22Z" fill="#fff" /><path d="M-9 25 L0 42 L9 25" fill="#D8D3CB" /><path d="M-5 14 L0 19 L5 14" strokeWidth="3" />{eyes(11, -6)}</> },
  rabbits: { bg: '#F3B9A6', art: <><path d="M-14 -8 Q-34 -44 -20 -46 Q-4 -44 -4 -12 M14 -8 Q34 -44 20 -46 Q4 -44 4 -12" fill="#EFE7DC" /><path d="M-27 14 Q-26 -14 0 -14 Q26 -14 27 14 Q24 36 0 36 Q-24 36 -27 14Z" fill="#EFE7DC" /><path d="M-5 10 H5 L0 16Z" fill="#E88A8A" strokeWidth="3" /><path d="M-5 22 V31 H5 V22" fill="#fff" strokeWidth="3" />{eyes(13, 3)}</> },
  hens: { bg: '#F0DFA0', art: <><path d="M-16 -22 Q-22 -42 -8 -34 Q-4 -48 6 -34 Q20 -42 16 -20Z" fill={VERMILION} /><path d="M-26 36 Q-30 -26 0 -26 Q30 -26 26 36Z" fill="#B5673C" /><path d="M-10 0 L0 -8 L10 0 L0 12Z" fill="#F2B632" /><path d="M-5 14 Q-9 30 0 30 Q9 30 5 14Z" fill={VERMILION} strokeWidth="3" />{eyes(15, -8)}</> },
  boars: { bg: '#C9D8D8', art: <><path d="M-28 -18 L-38 -36 L-14 -28 M28 -18 L38 -36 L14 -28" fill="#6B4630" /><path d="M-32 -8 Q-28 -30 0 -32 Q28 -30 32 -8 Q32 32 0 34 Q-32 32 -32 -8Z" fill="#7E5439" /><ellipse cy="14" rx="18" ry="13" fill="#D99A8C" /><circle cx="-6" cy="14" r="3" fill={INK} /><circle cx="6" cy="14" r="3" fill={INK} /><path d="M-20 24 Q-30 14 -24 4 M20 24 Q30 14 24 4" fill="none" stroke="#fff" strokeWidth="7" />{eyes(15, -10)}</> },
  mice: { bg: '#E6C3D9', art: <><circle cx="-24" cy="-20" r="18" fill="#A7A3AE" /><circle cx="24" cy="-20" r="18" fill="#A7A3AE" /><circle cx="-24" cy="-20" r="9" fill="#EFB6BE" strokeWidth="2.500" /><circle cx="24" cy="-20" r="9" fill="#EFB6BE" strokeWidth="2.500" /><path d="M-26 -8 Q0 -24 26 -8 Q22 24 0 36 Q-22 24 -26 -8Z" fill="#BDB9C4" /><circle cy="30" r="6" fill="#E4697B" />{eyes(11, 4)}<path d="M-10 24 L-32 20 M10 24 L32 20" strokeWidth="2.500" /></> },
  frogs: { bg: '#F2E08C', art: <><path d="M-38 10 Q-38 -14 0 -14 Q38 -14 38 10 Q32 34 0 34 Q-32 34 -38 10Z" fill="#5FA548" /><circle cx="-20" cy="-18" r="14" fill="#5FA548" /><circle cx="20" cy="-18" r="14" fill="#5FA548" /><circle cx="-20" cy="-19" r="8" fill="#fff" strokeWidth="2.500" /><circle cx="20" cy="-19" r="8" fill="#fff" strokeWidth="2.500" />{eyes(20, -18, 4)}<path d="M-26 12 Q0 28 26 12" fill="none" /></> },
  foxes: { bg: '#B9D7C9', art: <><path d="M-34 -36 L-10 -18 H10 L34 -36 Q40 6 0 36 Q-40 6 -34 -36Z" fill="#E8772E" /><path d="M-32 -2 Q-12 2 0 34 Q12 2 32 -2 Q22 24 0 36 Q-22 24 -32 -2Z" fill="#fff" strokeWidth="3" /><circle cy="32" r="6" fill={INK} />{eyes(13, -4)}</> },
  otters: { bg: '#A8D0E0', art: <><circle cx="-28" cy="-16" r="9" fill="#7A5236" /><circle cx="28" cy="-16" r="9" fill="#7A5236" /><path d="M-32 4 Q-32 -30 0 -30 Q32 -30 32 4 Q32 34 0 34 Q-32 34 -32 4Z" fill="#8B603F" /><ellipse cy="15" rx="20" ry="15" fill="#E8D0AE" /><path d="M-9 5 H9 L0 14Z" fill={INK} />{eyes(13, -8)}<path d="M-14 18 L-38 14 M-14 22 L-36 28 M14 18 L38 14 M14 22 L36 28" strokeWidth="2.500" /></> },
  hedgehogs: { bg: '#E9C79C', art: <><path d="M-42 28 L-46 10 L-36 10 L-40 -10 L-28 -6 L-26 -28 L-14 -18 L-4 -38 L4 -20 L18 -30 L18 -14 L32 -16 L28 0 L42 6 L36 28Z" fill="#6E4C33" /><path d="M-6 30 Q-8 0 14 0 Q24 4 44 24 Q40 32 30 32 H-4Z" fill="#EBCFA5" /><circle cx="42" cy="24" r="5" fill={INK} /><circle cx="18" cy="13" r="4" fill={INK} stroke="none" /></> },
  owls: { bg: '#C3BCE0', art: <><path d="M-30 -38 L-10 -26 H10 L30 -38 Q36 0 28 20 Q18 38 0 38 Q-18 38 -28 20 Q-36 0 -30 -38Z" fill="#8A6A48" /><circle cx="-13" cy="-7" r="14" fill="#FFF3CF" /><circle cx="13" cy="-7" r="14" fill="#FFF3CF" />{eyes(13, -7, 6)}<path d="M-6 6 L0 18 L6 6Z" fill="#F2B632" /><path d="M-12 26 q4 5 8 0 q4 5 8 0 q4 5 8 0" fill="none" strokeWidth="3" /></> },
}
export const Head = ({ race, s = 1 }: { race: Race; s?: number }) => <g transform={\`scale(\${s})\`} stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">{HEAD[race].art}</g>
const SHIELD = 'M-27 -27 H27 V4 Q27 24 0 33 Q-27 24 -27 4Z'
/** A race token as a coat of arms: the beast, the player's colour and sign, and how many stand there. */
export function Shield({ race, p, n, old = false, s = 1 }: { race: Race | 'tribe'; p?: PlayerView | null; n?: number; old?: boolean; s?: number }) {
  const hex = p ? colourOf(p.colour).hex : '#8E7C62'
  return (
    <g transform={\`scale(\${s})\`}>
      <path d={SHIELD} transform="translate(2 4)" fill="#0005" /><path d={SHIELD} fill={race === 'tribe' ? '#CDBD96' : old ? '#A79F92' : HEAD[race].bg} stroke={hex} strokeWidth="7" strokeLinejoin="round" /><path d={SHIELD} fill="none" stroke={INK} strokeWidth="2" transform="scale(1.14)" strokeLinejoin="round" />
      {race === 'tribe' ? <g stroke={INK} strokeWidth="3" strokeLinejoin="round"><path d="M-17 14 L0 -17 L17 14Z" fill={VELLUM} /><path d="M-6 14 L0 2 L6 14Z" fill={INK} /><path d="M-5 -22 L0 -15 L5 -22" fill="none" /></g> : <g transform="translate(0 -1)" style={old ? { filter: 'grayscale(1)', opacity: 0.75 } : undefined}><Head race={race} s={0.54} /></g>}
      {old && <text x="-24" y="-14" fontSize="19" fontWeight="800" fill={INK}>z</text>}
      {p && <g transform="translate(-23 23)"><circle r="10.500" fill={INK} /><Mark colour={p.colour} r={7} fill={hex} /></g>}
      {n !== undefined && n > 0 && <g transform="translate(23 22)"><circle r="14" fill={INK} stroke={VELLUM} strokeWidth="2.500" /><text y="7.500" textAnchor="middle" fontSize="21" fontWeight="800" fill="#fff">{n}</text></g>}
    </g>
  )
}
const SIGNS: Record<Sign, ReactNode> = {
  mine: <><circle r="14" fill={VELLUM} /><path d="M-7 8 L5 -4 M-6 -5 Q2 -12 9 -1" fill="none" strokeWidth="4" /></>,
  magic: <><circle r="14" fill={LAPIS} /><path d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3Z" fill={GOLD} strokeWidth="1.500" /></>,
  cavern: <><circle r="14" fill={VELLUM} /><path d="M-9 8 V-1 A9 9 0 0 1 9 -1 V8Z" fill={INK} /></>,
}
export const SignMark = ({ sign }: { sign: Sign }) => <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round">{SIGNS[sign]}</g>
export const Fort = () => <path d="M-11 11 V-11 H-6 V-6 H-2.500 V-11 H2.500 V-6 H6 V-11 H11 V11Z" fill="#fff" stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />
export const Camp = ({ n = 1 }: { n?: number }) => <g><path d="M-13 10 L0 -12 L13 10Z" fill={VERMILION} stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />{n > 1 && <text y="8" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">{n}</text>}</g>
export const Hero = () => <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round"><path d="M-6 13 V-14" strokeWidth="4" /><path d="M-5 -13 H13 L8 -6 L13 1 H-5Z" fill={GOLD} /></g>
export const Dragon = () => <g stroke={INK} strokeWidth="2.500" strokeLinejoin="round"><path d="M-14 10 Q-6 -2 -10 -10 L0 -4 L10 -14 Q14 -4 6 2 Q14 8 4 12 Q-6 14 -14 10Z" fill="#3E8E5A" /><path d="M10 -14 L16 -9 L9 -7Z" fill={VERMILION} /></g>
const Burrow = () => <g stroke={INK} strokeWidth="2.500"><path d="M-14 9 Q0 -18 14 9Z" fill="#A9743F" /><ellipse cy="6" rx="6" ry="6" fill={INK} /></g>
const Den = () => <path d="M-13 9 Q-10 -9 0 -9 Q10 -9 13 9Z M-8 3 L-3 -5 M0 4 L4 -5" fill="#C9954F" stroke={INK} strokeWidth="2.500" />
/** Everything that defends a Region, in a row over the shield. */
const Extras = ({ p }: { p: Plot }) => { const l = [p.dragon && <Dragon key="d" />, p.hero && <Hero key="h" />, p.burrow && <Burrow key="b" />, p.fort && <Fort key="f" />, p.camps > 0 && <Camp key="c" n={p.camps} />, p.den && <Den key="n" />].filter(Boolean); return <>{l.map((x, i) => <g key={i} transform={\`translate(\${(i - (l.length - 1) / 2) * 27} -38)\`}>{x}</g>)}</> }
const Pat = ({ id, children }: { id: Terrain; children: ReactNode }) => <pattern id={\`er-\${id}\`} width="62" height="58" patternUnits="userSpaceOnUse"><rect width="62" height="58" fill={SOIL[id]} /><g stroke={INK} strokeOpacity=".55" strokeWidth="2.200" strokeLinejoin="round" strokeLinecap="round">{children}</g></pattern>
const both = (d: ReactNode) => <><g transform="translate(16 17)">{d}</g><g transform="translate(47 46)">{d}</g></>
/** The painted page itself. It never changes during a game, so it is drawn only once. */
const Page = memo(function Page({ land }: { land: number }) {
  return (
    <g>
      <defs>
        <Pat id="farmland">{both(<path d="M-10 9 V-4 M0 9 V-8 M10 9 V-4 M-14 -3 L-10 -9 L-6 -3Z M-4 -7 L0 -13 L4 -7Z M6 -3 L10 -9 L14 -3Z" fill="#FBE7A0" />)}</Pat>
        <Pat id="forest">{both(<path d="M0 12 V4 M-10 5 Q-14 -6 -4 -8 Q0 -16 6 -8 Q14 -6 10 5Z" fill="#3F7A3D" />)}</Pat>
        <Pat id="hill">{both(<path d="M-15 8 Q-6 -12 3 8 M-3 8 Q7 -8 15 8" fill="#D8D582" />)}</Pat>
        <Pat id="swamp">{both(<path d="M-9 10 V-6 M0 10 V-11 M9 10 V-4 M-15 11 H15" fill="none" />)}</Pat>
        <Pat id="mountain">{both(<path d="M-15 10 L-4 -11 L3 1 L8 -6 L16 10Z M-8 -4 L-4 -11 L0 -4Z" fill="#E4DED6" />)}</Pat>
        <Pat id="sea">{both(<path d="M-14 0 q5 -7 9 0 t9 0 t9 0" fill="none" stroke="#fff" strokeOpacity=".8" />)}</Pat>
        <Pat id="lake">{both(<path d="M-12 0 q6 -5 12 0 t12 0" fill="none" stroke="#fff" strokeOpacity=".8" />)}</Pat>
      </defs>
      {LANDS[land]!.regions.map((r, i) => <path key={i} d={\`M\${r.corners.map((c) => c.join(' ')).join(' L')}Z\`} fill={\`url(#er-\${r.terrain})\`} stroke={VELLUM} strokeWidth="11" strokeLinejoin="round" />)}
      {LANDS[land]!.regions.map((r, i) => <path key={i} d={\`M\${r.corners.map((c) => c.join(' ')).join(' L')}Z\`} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />)}
    </g>
  )
})
/** The whole land, on 1000 x 760. \`costs\` puts a price on Regions, \`can\` lights them up. */
export function LandMap({ land, plots, who, fresh = [], n = 0, pick = null, can = null, costs }: { land: number; plots: Plot[]; who: (id: string) => PlayerView; fresh?: number[]; n?: number; pick?: number | null; can?: Set<number> | null; costs?: Map<number, { n: number; ok: boolean }> }) {
  const map = LANDS[land]!.regions
  return (
    <g>
      <Page land={land} />
      {map.map((r, i) => {
        const p = plots[i]!, d = \`M\${r.corners.map((c) => c.join(' ')).join(' L')}Z\`, own = p.owner ? who(p.owner) : null, c = costs?.get(i)
        return (
          <g key={i}>
            {own && <path d={d} fill={colourOf(own.colour).hex} opacity={p.old ? 0.2 : 0.42} />}
            {can && !can.has(i) && <path d={d} fill={INK} opacity=".42" />}
            {r.sign && <g transform={\`translate(\${r.x + (r.x > 930 ? -42 : 42)} \${r.y - 14})\`}><SignMark sign={r.sign} /></g>}
            {(pick === i || fresh.includes(i)) && <path d={d} className={pick === i ? undefined : 'glow'} fill="none" stroke={pick === i ? '#fff' : GOLD} strokeWidth="10" strokeLinejoin="round" />}
            {p.race && <g transform={\`translate(\${r.x} \${r.y + 4})\`}><g key={\`\${p.owner}-\${p.race}-\${p.old}-\${fresh.includes(i) ? n : 0}\`} className="pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Shield race={p.race} p={own} n={p.n} old={p.old} /></g><Extras p={p} /></g>}
            {c && <g transform={\`translate(\${r.x - 34} \${r.y - 22})\`}><circle r="21" fill={c.ok ? GOLD : '#8b7f74'} stroke={INK} strokeWidth="4" /><text y="11" textAnchor="middle" fontSize="32" fontWeight="800" fill={INK}>{c.n}</text></g>}
          </g>
        )
      })}
    </g>
  )
}
export const Coin = ({ r = 14 }: { r?: number }) => <g><circle r={r} fill={GOLD} stroke={INK} strokeWidth={r / 6} /><circle r={r * 0.66} fill="none" stroke="#9A6C12" strokeWidth={r / 8} /><path d={\`M\${-r * 0.3} 0 L0 \${-r * 0.4} L\${r * 0.3} 0 L0 \${r * 0.4}Z\`} fill="#9A6C12" /></g>
/** A vine with leaves of gold and lapis for the edge of the page, along x. */
export const Vine = ({ w }: { w: number }) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d={\`M0 0 \${'q30 -16 60 0 t60 0 '.repeat(Math.floor(w / 120))}\`} fill="none" stroke={GREEN} strokeWidth="4" />
    {Array.from({ length: Math.floor(w / 60) }, (_, i) => <g key={i} transform={\`translate(\${i * 60 + 30} \${i % 2 ? 8 : -8}) scale(1 \${i % 2 ? 1 : -1})\`} stroke={INK} strokeWidth="1.800"><path d="M0 0 Q-16 -2 -20 10 Q-8 14 0 0 Q16 -2 20 10 Q8 14 0 0Z" fill={i % 3 === 0 ? '#5E9A4B' : i % 3 === 1 ? LAPIS : '#C4573E'} />{i % 4 === 1 && <circle cy="13" r="5" fill={GOLD} />}</g>)}
  </g>
)
`;export{e as default};