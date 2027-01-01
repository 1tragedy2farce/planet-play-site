var e=`import { colourOf } from '../../../shared/protocol'
import { Mark, Spots } from '../../kit/ui'

export const MARIGOLD = '#F0A11E'
export const PINK = '#C2356B'
export const INDIGO = '#2F3E86'
export const CREAM = '#FBEBD2'
export const PLUM = '#4A1838'
export const LEAF = '#4E7F4A'
export const SKY = '#4A93B8'

/** An elephant dressed for a procession, 100 units wide. Its cloth is in the player's colour, with their symbol. */
export function Elephant({ colour, flip }: { colour: string; flip?: boolean }) {
  const { hex } = colourOf(colour)
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="2" cy="41" rx="44" ry="6" fill="#2b0d20" opacity=".4" />
      <path d="M-40 8 Q-40 -26 -4 -28 Q12 -36 26 -30 Q44 -24 42 -2 Q42 14 47 24 Q50 34 42 35 Q33 35 32 20 L30 6 Q26 14 20 14 V40 H6 V22 H-12 V40 H-27 V24 Q-40 20 -40 8Z" fill="#8792A6" stroke="#38405A" strokeWidth="3.4" />
      <path d="M-40 2 Q-49 10 -45 22" stroke="#38405A" strokeWidth="4" fill="none" />
      <path d="M12 -28 Q-2 -22 4 -6 Q12 4 22 -6 Q26 -20 12 -28Z" fill="#A3ADBE" stroke="#38405A" strokeWidth="3" />
      <circle cx="33" cy="-15" r="2.6" fill="#1d1324" /><path d="M35 8 Q46 8 50 0" stroke="#FFF8E8" strokeWidth="5" fill="none" />
      <path d="M22 -33 Q32 -38 38 -24 L30 -20Z" fill={MARIGOLD} stroke="#38405A" strokeWidth="2.4" />
      <path d="M-34 -14 Q-20 -30 2 -28 L4 12 H-32Z" fill={hex} stroke="#2b0d20" strokeWidth="3.4" /><path d="M-32 12 H4" stroke={MARIGOLD} strokeWidth="5" strokeDasharray="1 7" />
      <g transform="translate(-14 -6)"><Mark colour={colour} r={13} fill="#2b0d20" /></g>
    </g>
  )
}
/** The same player's counter for the narrow road: a round shield, 100 units across. */
export const Shield = ({ colour }: { colour: string }) => <g><circle cx="3" cy="6" r="47" fill="#2b0d20" opacity=".45" /><circle r="46" fill={colourOf(colour).hex} stroke="#2b0d20" strokeWidth="6" /><circle r="37" fill="none" stroke="#2b0d20" strokeWidth="4" strokeDasharray="1 9" strokeLinecap="round" /><Mark colour={colour} r={27} fill="#2b0d20" /></g>
export const Die = ({ face, spent }: { face: number; spent?: boolean }) => <g opacity={spent ? 0.4 : 1}><rect x="-43" y="-38" width="90" height="90" rx="20" fill="#2b0d20" opacity=".4" /><rect x="-45" y="-45" width="90" height="90" rx="20" fill={CREAM} stroke={PINK} strokeWidth="5" /><Spots face={face} fill={PLUM} /></g>
/** A printed marigold, 100 units across. */
export const Flower = ({ a = MARIGOLD, b = PINK }: { a?: string; b?: string }) => <g>{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cy="-34" rx="11" ry="16" transform={\`rotate(\${i * 30})\`} fill={a} />)}{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cy="-17" rx="8" ry="11" transform={\`rotate(\${i * 45 + 20})\`} fill={b} />)}<circle r="8" fill={a} /></g>
`;export{e as default};