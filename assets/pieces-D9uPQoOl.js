var e=`import type { ReactNode } from 'react'
import { CARDS, CITIES, type Card, type Hue, type Res, type Science, type Stage } from './cards'

export const COBALT = '#123F7A', NAVY = '#0A2348', LINE = '#CFE3FF', BRASS = '#E2B251', PAPER = '#F6F1E2', INK = '#14233A'
export const HUE: Record<Hue, string> = { brown: '#8A5A36', grey: '#8D99A4', blue: '#2F74CC', yellow: '#E0A526', red: '#C43C33', green: '#3B9152', purple: '#7E52A8' }
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const T = ({ x = 0, y = 0, size, fill, children, anchor = 'middle' }: { x?: number; y?: number; size: number; fill: string; children: ReactNode; anchor?: 'middle' | 'start' | 'end' }) => <text x={x} y={y + size * 0.36} textAnchor={anchor} fontSize={size} fontWeight="800" fill={fill} fontFamily="var(--font-body)">{children}</text>

const RES: Record<Res, [string, ReactNode]> = {
  W: ['#4F7A3A', <><rect x="-7" y="-5" width="13" height="10" rx="2" fill="#B9793F" /><ellipse cx="6" cy="0" rx="3.4" ry="5" fill="#EBC58F" /><ellipse cx="6" cy="0" rx="1.4" ry="2.3" fill="none" stroke="#8A5226" /></>],
  S: ['#6C7884', <path key="s" d="M-8 5 L-7 -4 L-1 -7 L7 -4 L8 5Z M-8 1 L0 0 L8 1 M0 0 L-1 -7" fill="#DDE2E6" stroke="#55606A" strokeWidth="1.2" />],
  C: ['#C25F33', <g key="c" fill="#F4B183" stroke="#7E3517" strokeWidth="1"><rect x="-8" y="-6" width="7.4" height="5" /><rect x=".6" y="-6" width="7.4" height="5" /><rect x="-4" y="0" width="8" height="5" /></g>],
  O: ['#3A4048', <path key="o" d="M-7 3 L-5 -5 L1 -7 L7 -2 L6 5 L-2 7Z M-5 -5 L0 -1 L7 -2 M0 -1 L-2 7" fill="#A9B4C0" stroke="#1E2328" strokeWidth="1.2" />],
  G: ['#2C9DB0', <path key="g" d="M-2.5 -8 H2.5 V-3 L6 2 V7 H-6 V2 L-2.5 -3Z" fill="#D6F6F7" stroke="#0E5B69" strokeWidth="1.2" />],
  L: ['#A8447A', <g key="l"><rect x="-7" y="-5" width="11" height="11" rx="2" fill="#F5C6DC" /><circle cx="4" cy="-2" r="4" fill="#fff" stroke="#7E2A57" strokeWidth="1.2" /><path d="M-7 2 H4" stroke="#7E2A57" strokeWidth="1.2" /></g>],
  P: ['#B08A3C', <g key="p"><path d="M-5 -7 H6 V5 Q6 7 4 7 H-6 V-4Z" fill="#FFF6DC" stroke="#6F5416" strokeWidth="1.2" /><path d="M-2 -3 H3 M-2 0 H3 M-2 3 H2" stroke="#6F5416" strokeWidth="1.2" /></g>],
}
/** A resource, in a disc of radius 11. */
export const Resource = ({ r, s = 1 }: { r: Res; s?: number }) => <g transform={\`scale(\${s})\`}><circle r="11" fill={RES[r][0]} stroke="#fff" strokeWidth="1.4" />{RES[r][1]}</g>
export const Coin = ({ n, s = 1 }: { n?: number | string; s?: number }) => <g transform={\`scale(\${s})\`}><circle r="11" fill={BRASS} stroke="#8A6114" strokeWidth="2" /><circle r="7.6" fill="none" stroke="#B98727" /><T size={12} fill="#4E3608">{n ?? ''}</T></g>
export const Shield = ({ s = 1, n }: { s?: number; n?: number }) => <g transform={\`scale(\${s})\`}><path d="M0 -12 L10 -8 V1 Q9 9 0 13 Q-9 9 -10 1 V-8Z" fill="#fff" stroke="#7D1D18" strokeWidth="2" /><path d="M0 -12 V13 Q-9 9 -10 1 V-8Z" fill="#E88A80" opacity=".7" />{n !== undefined && <T size={13} fill="#7D1D18">{n}</T>}</g>
export const Points = ({ n, s = 1 }: { n: ReactNode; s?: number }) => <g transform={\`scale(\${s})\`}><path d="M-9 -8 Q-17 2 -7 11 M9 -8 Q17 2 7 11" stroke="#BFE0A0" strokeWidth="3" fill="none" strokeLinecap="round" /><circle r="9.5" fill={PAPER} stroke="#3F6B2D" strokeWidth="1.4" /><T size={13} fill={INK}>{n}</T></g>
export function Symbol({ of, s = 1 }: { of: Science | 'any'; s?: number }) {
  return (
    <g transform={\`scale(\${s})\`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      {of === 'compass' ? <><circle cy="-8" r="2.4" /><path d="M-1.5 -6 L-8 10 M1.5 -6 L8 10 M-5 3 Q0 6 5 3" /></> : of === 'gear' ? <><circle r="6.5" /><circle r="1.8" />{range(8).map((i) => <path key={i} d="M0 -7.5 V-11" transform={\`rotate(\${i * 45})\`} />)}</> : of === 'tablet' ? <><path d="M-8 11 V-5 Q-8 -11 -2 -11 H2 Q8 -11 8 -5 V11Z" /><path d="M-4 -4 H4 M-4 1 H4 M-4 6 H2" strokeWidth="1.8" /></> : <g stroke="none"><T size={24} fill="#fff">?</T></g>}
    </g>
  )
}
const Tile = ({ c, s = 1 }: { c: string; s?: number }) => <rect x={-5 * s} y={-7 * s} width={10 * s} height={14 * s} rx="1.5" fill={c} stroke="#fff" strokeWidth="1.2" />
const makes = (m: string, or: boolean) => { const all = [...m] as Res[], gap = all.length > 3 ? 15.5 : all.length > 2 ? 19 : 25; return <g>{all.map((r, i) => <g key={i} transform={\`translate(\${(i - (all.length - 1) / 2) * gap} 0)\`}><Resource r={r} s={all.length > 3 ? 0.68 : all.length > 2 ? 0.82 : 1} /></g>)}{or && all.length === 2 && <T size={15} fill="#fff">/</T>}</g> }
const row = (parts: ReactNode[]) => { const all = parts.filter(Boolean), gap = all.length > 2 ? 21 : 27; return <g transform={all.length > 2 ? 'scale(.92)' : undefined}>{all.map((p, i) => <g key={i} transform={\`translate(\${(i - (all.length - 1) / 2) * gap} 0)\`}>{p}</g>)}</g> }
const perTile = (w: string) => (w === 'stage' ? <path d="M-8 6 H8 L4 -6 H-4Z" fill={PAPER} stroke={INK} strokeWidth="1.2" /> : w === 'defeat' ? <circle r="6.5" fill="#fff" stroke="#7D1D18" strokeWidth="2.5" /> : <Tile c={HUE[w as Hue]} />)
/** What a building does, as a picture of about 60 x 26 around 0,0. */
export function Effect({ x }: { x: Card }) {
  if (x.makes) return makes(x.makes, !!x.or)
  if (x.science) return <Symbol of={x.science} />
  if (x.points && !x.pays) return <Points n={x.points} />
  if (x.shields) return row(range(x.shields).map(() => <Shield s={0.92} />))
  if (x.coins) return <Coin n={x.coins} s={1.1} />
  if (x.deal) return <g>{x.deal.side !== 'right' && <path d="M-28 0 L-19 -6 V6Z" fill="#fff" />}{x.deal.side !== 'left' && <path d="M28 0 L19 -6 V6Z" fill="#fff" />}{x.deal.what === 'raw' ? <g>{(['W', 'S', 'C', 'O'] as const).map((r, i) => <g key={r} transform={\`translate(\${-7 + (i % 2) * 14} \${i < 2 ? -6.5 : 6.5})\`}><Resource r={r} s={0.55} /></g>)}</g> : <g>{(['G', 'L', 'P'] as const).map((r, i) => <g key={r} transform={\`translate(\${(i - 1) * 12} \${i === 1 ? 5 : -4})\`}><Resource r={r} s={0.55} /></g>)}</g>}</g>
  if (x.pays) return row([perTile(x.pays.per), <Coin key="c" n={x.pays.each} s={0.85} />, x.pays.points && <Points key="p" n={x.pays.points} s={0.8} />])
  if (x.guild === 'science') return <Symbol of="any" />
  if (x.guild) return <g>{x.guild.per.map((w, i, all) => <g key={w} transform={\`translate(\${-14 + (i - (all.length - 1) / 2) * 11} 0)\`}>{perTile(w)}</g>)}<g transform="translate(16 0)"><Points n={x.guild.points} s={0.85} /></g></g>
  return null
}
/** What a stage of the Wonder does, as pictures side by side. */
export const StageEffect = ({ x }: { x: Stage }) => row([
  x.points && <Points key="p" n={x.points} />, ...range(x.shields ?? 0).map((i) => <Shield key={i} s={0.92} />), x.coins && <Coin key="c" n={x.coins} s={1.05} />, x.makes && makes(x.makes, true), x.science && <Symbol key="s" of="any" />,
  x.does && <g key="d">{x.does === 'free' ? <><Tile c="#fff" s={1.2} /><path d="M-9 9 L9 -9" stroke="#C43C33" strokeWidth="3" /><circle r="11" fill="none" stroke="#fff" strokeWidth="1.4" /></> : x.does === 'dig' ? <><g transform="rotate(-14)"><Tile c={HUE.blue} s={1.1} /></g><g transform="translate(5 1) rotate(12)"><Tile c={HUE.green} s={1.1} /></g><path d="M-10 9 Q0 15 12 8" stroke="#fff" strokeWidth="2" fill="none" /></> : x.does === 'last' ? <><g transform="translate(-6 0)"><Tile c={BRASS} s={1.2} /></g><g transform="translate(8 0)"><Tile c={BRASS} s={1.2} /></g></> : x.does === 'deal' ? <Effect x={{ deal: { side: 'both', what: 'raw' } } as Card} /> : <><Tile c={HUE.purple} s={1.3} /><T x={14} size={13} fill="#fff">×2</T></>}</g>,
])
/** The price of something, as a row of small resources starting at 0,0. */
export const Cost = ({ cost, coin, s = 0.62, gap = 14 }: { cost?: string; coin?: number; s?: number; gap?: number }) => <g>{coin ? <Coin n={coin} s={s} /> : null}{[...(cost ?? '')].map((r, i) => <g key={i} transform={\`translate(\${(i + (coin ? 1 : 0)) * gap} 0)\`}><Resource r={r as Res} s={s} /></g>)}</g>
/** A building as a small tile of 58 x 30, centred on 0,0. */
export const Chip = ({ k }: { k: number }) => { const x = CARDS[k]!; return <g><title>{x.name}</title><rect x="-30" y="-15" width="60" height="30" rx="4" fill={HUE[x.hue]} stroke="#ffffffb0" strokeWidth="1.4" /><g transform="scale(.9)"><Effect x={x} /></g></g> }
export const Token = ({ n }: { n: number }) => <g><circle r="12" fill={n < 0 ? '#8E2620' : '#D9B25A'} stroke="#fff" strokeWidth="1.6" /><T size={14} fill={n < 0 ? '#fff' : INK}>{n < 0 ? \`−\${-n}\` : n}</T></g>

/* ---- The seven Wonders, each on 200 x 130, standing on y = 125. \`c\` gives the colour, or nothing on a plan. ---- */
type Paint = (colour: string) => string
const WONDERS: ((c: Paint) => ReactNode)[] = [
  (c) => <><path d="M4 125 V84 L60 66 L122 84 L196 52 V125Z" fill={c('#C9A877')} /><path d="M4 84 V76 H14 V82 M24 78 V70 H34 V74 M44 71 V63 H54 V68 M132 80 V71 H142 V76 M152 71 V62 H162 V67 M172 62 V53 H182 V58" fill={c('#C9A877')} /><rect x="72" y="26" width="46" height="99" fill={c('#B98F5C')} /><path d="M66 26 H124 L112 8 H78Z" fill={c('#8E3B2E')} /><path d="M72 40 H118 M84 58 h8 v14 h-8Z M100 58 h8 v14 h-8Z M86 125 V100 Q95 88 104 100 V125" fill={c('#5E4326')} /></>,
  (c) => <><path d="M6 112 H194 V125 H6Z M14 102 H186 V112 H14Z" fill={c('#D8C49A')} />{[22, 52, 82, 112, 142, 172].map((x) => <g key={x}><rect x={x - 6} y="44" width="12" height="58" fill={c('#EBDCB8')} /><path d={\`M\${x - 10} 38 H\${x + 10} L\${x + 6} 45 H\${x - 6}Z\`} fill={c('#D9A95B')} /></g>)}<rect x="10" y="26" width="180" height="12" fill={c('#D8C49A')} /><path d="M74 26 L100 6 L126 26Z" fill={c('#E3BE74')} /></>,
  (c) => <><path d="M10 125 V72 H190 V125Z" fill={c('#D49A5B')} />{[10, 64, 118, 172].map((x) => <path key={x} d={\`M\${x} 125 V60 L\${x + 9} 42 L\${x + 18} 60 V125Z\`} fill={c('#C4874A')} />)}<path d="M80 72 V32 L100 6 L120 32 V72Z" fill={c('#DBA768')} /><path d="M74 40 H126 M74 54 H126 M34 86 H58 M90 86 H112 M144 86 H168" /><path d="M90 125 V104 Q100 92 110 104 V125Z" fill={c('#5E3A1C')} /></>,
  (c) => <><path d="M4 125 V44 H196 V125Z" fill={c('#C97B4F')} /><path d="M20 56 H180 V125 H20Z" fill={c('#DE9A6B')} /><path d="M36 74 H164 V116 H36Z" fill={c('#4FA8C2')} /><path d="M36 74 H60 V82 H54 V90 H48 V98 H36Z M164 74 H140 V82 H146 V90 H152 V98 H164Z" fill={c('#B96A40')} />{[14, 44, 74, 104, 134, 164].map((x) => <rect key={x} x={x} y="24" width="12" height="32" fill={c('#D98D5E')} />)}<path d="M8 14 H192 V24 H8Z" fill={c('#A85B34')} /><path d="M58 104 q8 -5 16 0 t16 0 t16 0 t16 0" /></>,
  (c) => <><path d="M10 116 H190 V125 H10Z" fill={c('#A9A08E')} /><rect x="30" y="82" width="140" height="34" fill={c('#F0E3C6')} />{[30, 53, 76, 118, 141, 164].map((x) => <rect key={x} x={x} y="82" width="6" height="34" fill={c('#9B4A2E')} />)}<path d="M2 84 Q26 78 36 58 H164 Q174 78 198 84Z" fill={c('#3F5648')} /><rect x="52" y="44" width="96" height="14" fill={c('#F0E3C6')} /><path d="M28 46 Q50 40 62 18 H138 Q150 40 172 46Z" fill={c('#4C6757')} /><path d="M62 18 L56 8 M138 18 L144 8 M88 116 V92 H112 V116" stroke={c('#D9B25A') === 'none' ? undefined : '#D9B25A'} fill={c('#6A3320')} /></>,
  (c) => <><path d="M6 125 V98 H194 V125Z" fill={c('#A79B87')} /><path d="M24 98 V72 H176 V98Z" fill={c('#B8AC96')} /><path d="M44 72 V46 H156 V72Z" fill={c('#D9B25A')} /><path d="M6 112 H194 M24 85 H176 M44 59 H156 M40 98 V112 M80 98 V112 M130 98 V112 M168 98 V112 M52 72 V85 M150 72 V85" /><path d="M88 125 L92 78 H108 L112 125Z M60 72 L62 54 H72 L74 72Z M126 72 L128 54 H138 L140 72Z" fill={c('#4C3F2D')} /><circle cx="100" cy="24" r="13" fill={c('#F2C64A')} /><path d="M100 4 V0 M80 24 H74 M120 24 H126 M86 10 L82 6 M114 10 L118 6" /></>,
  (c) => <><path d="M126 125 L134 26 Q146 12 158 26 L166 125Z" fill={c('#B7A58A')} /><path d="M130 76 H162 M128 100 H164 M132 52 H160" /><path d="M4 125 V70 Q60 50 118 74 V125Z" fill={c('#C8B696')} /><path d="M118 125 V74 Q170 60 196 72 V125Z" fill={c('#BBA98A')} /><path d="M4 86 Q60 66 118 90 Q160 78 196 88 M4 106 Q60 90 118 108 Q160 98 196 106" /><path d="M8 76 l7 -8 l7 6 l7 -8 l7 5 l7 -7 l7 6 l7 -6 l7 7 l7 -6 l7 7 l7 -5 l7 8 l7 -4" /><path d="M50 125 V96 H66 V125Z" fill={c('#4C3F2D')} /></>,
]
/** A Wonder as a plan, drawn in stone from the ground up as far as it is built. \`id\` must be unique on the page. */
export const Wonder = ({ city, done, id, line = LINE }: { city: number; done: number; id: string; line?: string }) => (
  <g strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"><title>{CITIES[city]!.wonder}</title>
    <g stroke={line} fill="none">{WONDERS[city]!(() => 'none')}</g>
    <clipPath id={id}><rect x="-5" y={128 - 130 * done} width="210" height="140" /></clipPath><g clipPath={\`url(#\${id})\`} stroke="#3A2A18">{WONDERS[city]!((x) => x)}</g>
  </g>
)
/** The corners and dimension lines of a sheet of plans. */
export const Sheet = ({ w, h, on, mark }: { w: number; h: number; on?: boolean; mark?: string }) => <g><rect width={w} height={h} rx="8" fill="#0d3265e8" stroke={on ? (mark ?? BRASS) : '#CFE3FF88'} strokeWidth={on ? 6 : 1.6} /><path d={\`M8 22 V8 H22 M\${w - 22} 8 H\${w - 8} V22 M8 \${h - 22} V\${h - 8} H22 M\${w - 22} \${h - 8} H\${w - 8} V\${h - 22}\`} stroke={LINE} strokeWidth="2" fill="none" opacity=".7" /></g>
`;export{e as default};