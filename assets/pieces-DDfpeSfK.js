var e=`import { CORNERS, LAYOUT } from './engine'

export const LEAF = '#2F6E55'
export const DEEP = '#16352A'
export const CREAM = '#F6F0DA'
export const POT = '#B8653C'
export const INK = '#1D2B22'
/** Poppies, Irises and Marigolds. */
export const SIDES = ['#D8503F', '#4A62C4', '#EFA22B']
const SUIT_INK: Record<string, string> = { S: '#1D2B22', H: '#B3282D', D: '#B3282D', C: '#1D2B22' }
export const suitInk = (card: string) => SUIT_INK[card[1]!]!
export const rankOf = (card: string) => (card[0] === 'T' ? '10' : card[0]!)
const SUIT_NAMES: Record<string, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }
const RANK_NAMES: Record<string, string> = { T: '10', J: 'Jack', Q: 'Queen', K: 'King', A: 'Ace' }
export const cardName = (card: string) => \`\${RANK_NAMES[card[0]!] ?? card[0]} of \${SUIT_NAMES[card[1]!]}\`

/** A suit, about 40 units high, centred on 0,0. */
export const Suit = ({ s, fill }: { s: string; fill?: string }) => <path fill={fill ?? SUIT_INK[s]} d={{
  H: 'M0 19 C-26 0 -21 -19 -10 -19 C-4 -19 0 -13 0 -10 C0 -13 4 -19 10 -19 C21 -19 26 0 0 19Z',
  D: 'M0 -21 C5 -11 10 -5 16 0 C10 5 5 11 0 21 C-5 11 -10 5 -16 0 C-10 -5 -5 -11 0 -21Z',
  S: 'M0 -21 C6 -11 20 -3 20 7 C20 17 7 17 3 9 C3 14 5 18 8 20 H-8 C-5 18 -3 14 -3 9 C-7 17 -20 17 -20 7 C-20 -3 -6 -11 0 -21Z',
  C: 'M0 -20 A9 9 0 0 1 8 -7 A9.5 9.5 0 1 1 4 8 C4 14 5 18 8 20 H-8 C-5 18 -4 14 -4 8 A9.5 9.5 0 1 1 -8 -7 A9 9 0 0 1 0 -20Z',
}[s]} />

/** Each side plants its own flower. They differ in shape as well as colour. Radius about 36. */
export function Bloom({ side, r = 36 }: { side: number; r?: number }) {
  const spin = (n: number, petal: string, fill: string, turn = 0) => Array.from({ length: n }, (_, i) => <path key={i} d={petal} fill={fill} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" transform={\`rotate(\${turn + (i * 360) / n})\`} />)
  return (
    <g transform={\`scale(\${r / 36})\`}>
      <circle cy="4" r="35" fill="#000" opacity=".25" />
      {side === 0 && <>{spin(4, 'M0 4 C-30 -4 -30 -36 0 -35 C30 -36 30 -4 0 4Z', SIDES[0]!)}<circle r="11" fill={INK} /><circle r="5" fill="#9CC06A" />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 4) * 15} cy={Math.sin((i * Math.PI) / 4) * 15} r="2.2" fill={INK} />)}</>}
      {side === 1 && <>{spin(3, 'M0 2 C-24 -10 -15 -38 0 -37 C15 -38 24 -10 0 2Z', SIDES[1]!)}{spin(3, 'M0 2 C-14 -8 -13 -30 0 -36 C13 -30 14 -8 0 2Z', '#8FA2EE', 60)}{[0, 120, 240].map((a) => <path key={a} d="M0 -6 V-24" stroke="#F7D34F" strokeWidth="5" strokeLinecap="round" transform={\`rotate(\${a})\`} />)}<circle r="5" fill="#F7D34F" /></>}
      {side === 2 && <>{spin(12, 'M0 0 C-9 -12 -10 -32 0 -36 C10 -32 9 -12 0 0Z', SIDES[2]!)}{spin(9, 'M0 0 C-7 -8 -7 -20 0 -24 C7 -20 7 -8 0 0Z', '#F7C65B', 20)}<circle r="8" fill="#A8571C" /></>}
    </g>
  )
}
/** A playing card with a botanical edge, 100 x 140. */
export function Card({ card, w = 100 }: { card: string; w?: number }) {
  const ink = suitInk(card)
  const jack = card[0] === 'J'
  const wild = card === 'JD' || card === 'JC'
  return (
    <g transform={\`scale(\${w / 100})\`}>
      <rect width="100" height="140" rx="11" fill={CREAM} stroke={INK} strokeWidth="3" /><rect x="6" y="6" width="88" height="128" rx="7" fill="none" stroke={LEAF} strokeOpacity=".5" strokeWidth="2" />
      <text x={rankOf(card).length > 1 ? 32 : 26} y="50" textAnchor="middle" fontSize="42" fontWeight="800" fill={ink} style={{ fontFamily: 'var(--font-body)' }}>{rankOf(card)}</text><g transform="translate(74 32) scale(.8)"><Suit s={card[1]!} /></g>
      {jack ? <g transform="translate(50 94)">{wild ? <><path d="M-34 -2 Q-22 -16 -10 -2 Q-22 10 -34 -2Z M10 -2 Q22 -16 34 -2 Q22 10 10 -2Z" fill="#fff" stroke={INK} strokeWidth="3.5" /><circle cx="-22" cy="-2" r="4.5" fill={INK} /><circle cx="22" cy="-2" r="4.5" fill={INK} /><text y="32" textAnchor="middle" fontSize="20" fontWeight="800" fill={LEAF}>WILD</text></> : <><path d="M-14 -4 Q0 -20 14 -4 Q0 10 -14 -4Z" fill="#fff" stroke={INK} strokeWidth="3.5" /><circle cy="-4" r="5" fill={INK} /><text y="32" textAnchor="middle" fontSize="19" fontWeight="800" fill="#A33A22">TAKE</text></>}</g>
        : <g transform="translate(50 94) scale(1.5)"><Suit s={card[1]!} /></g>}
    </g>
  )
}
/** One bed on the board, with its card. */
export const Bed = ({ at, w, h }: { at: number; w: number; h: number }) => {
  const card = LAYOUT[at]
  if (CORNERS.includes(at)) return <g><rect x="2" y="2" width={w - 4} height={h - 4} rx="10" fill="#8FBF8A" stroke={DEEP} strokeWidth="3" /><g transform={\`translate(\${w / 2} \${h / 2 - 6})\`}><path d="M0 14 Q-4 -10 -26 -16 Q-22 6 0 10 Q2 -14 24 -20 Q24 4 0 12" fill={LEAF} stroke={DEEP} strokeWidth="2" /><path d="M-15 12 H15 L11 32 H-11Z" fill={POT} stroke={DEEP} strokeWidth="2.5" /></g></g>
  return <g><rect x="2" y="2" width={w - 4} height={h - 4} rx="9" fill={CREAM} stroke="#8d977c" strokeWidth="2" /><text x="9" y="33" fontSize="31" fontWeight="800" fill={suitInk(card!)} letterSpacing="-1">{rankOf(card!)}</text><g transform={\`translate(\${w * 0.62} \${h * 0.6}) scale(1.05)\`}><Suit s={card![1]!} /></g></g>
}
`;export{e as default};