var e=`import { colourOf } from '../../../shared/protocol'
import { Mark, Spots } from '../../kit/ui'

export const NAVY = '#1D3A4C'
export const ORANGE = '#F2682C'
export const SAND = '#FBE9C8'
export const DUSK = '#F4A94E'
export const ICE = '#BFD9DC'
export const ROCK = '#3F6A7C'

/** A player's camp, 100 units wide: a tent with their symbol. */
export const Tent = ({ colour }: { colour: string }) => { const { hex } = colourOf(colour); return <g strokeLinejoin="round"><path d="M-46 38 L0 -42 L46 38Z" fill={hex} stroke={NAVY} strokeWidth="6" /><g transform="translate(0 14)"><Mark colour={colour} r={17} fill={NAVY} /></g></g> }
/** One of the three climbers of this turn, 100 units high, on a rope in the player's colour. */
export const Climber = ({ colour }: { colour: string }) => { const { hex } = colourOf(colour); return (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M-10 46 L-6 20 L10 22 L16 46" fill="none" stroke={NAVY} strokeWidth="13" /><path d="M8 -8 L28 -30" stroke={NAVY} strokeWidth="16" /><path d="M8 -8 L28 -30" stroke={hex} strokeWidth="9" />
    <rect x="-28" y="-18" width="20" height="36" rx="8" fill={ORANGE} stroke={NAVY} strokeWidth="5" /><path d="M-12 -16 H12 L14 24 H-12Z" fill={hex} stroke={NAVY} strokeWidth="5" />
    <circle cy="-30" r="14" fill={SAND} stroke={NAVY} strokeWidth="5" /><path d="M-15 -32 Q0 -56 15 -32Z" fill={ORANGE} stroke={NAVY} strokeWidth="5" />
    <path d="M28 -30 L34 -50 M20 -46 Q34 -58 46 -46" fill="none" stroke={NAVY} strokeWidth="6" />
  </g>
) }
export const Die = ({ face, tint }: { face: number; tint?: string }) => <g><rect x="-43" y="-39" width="90" height="90" rx="14" fill="#0b1c26" opacity=".45" /><rect x="-45" y="-45" width="90" height="90" rx="14" fill={tint ?? SAND} stroke={NAVY} strokeWidth="5" /><Spots face={face} fill={NAVY} /></g>
/** Peaks in flat poster colours, for a 1600 wide scene. */
export const Range = () => (
  <g>
    <path d="M0 620 L210 380 L330 470 L520 260 L700 470 L860 330 L1060 520 L1280 300 L1450 430 L1600 340 V900 H0Z" fill="#c9684a" /><path d="M520 260 L470 316 L508 340 L540 318 L586 338Z M1280 300 L1222 364 L1270 372 L1310 352 L1344 350Z M210 380 L170 426 L214 430 L254 414Z" fill={SAND} />
    <path d="M0 740 L180 600 L400 700 L640 560 L880 690 L1150 570 L1380 700 L1600 600 V900 H0Z" fill="#8f4448" />
  </g>
)
`;export{e as default};