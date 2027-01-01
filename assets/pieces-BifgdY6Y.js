var e=`import { useId, type ReactNode } from 'react'
import { darken, inkOn, lighten } from '../../../ui/colour'
import { cardName, ROOMS, SUSPECTS, WEAPONS, type CardId, type RoomId, type SuspectId, type WeaponId } from './mansion'

export const PAPER = '#efe2c2'
export const WOOD = '#3a2118'
export const DAMASK = '#1d3a2e'
export const GILT = '#d6ab58'
export const WINE = '#8a2333'
export const INK = '#1d1410'

const hexOf = (id: SuspectId) => SUSPECTS.find((s) => s.id === id)!.hex
/** Headgear and hair, the thing that tells one silhouette from another. Drawn in a 100 box centred on 0,0. */
const HEAD: Record<SuspectId, ReactNode> = {
  ruby: <><path d="M-24 22 Q-36 -2 -24 -20 Q-10 -40 10 -32 Q30 -24 25 0 Q32 14 22 24 Q14 6 12 -8 Q-8 -4 -15 -12 Q-14 8 -24 22Z" /><circle cx="20" cy="-24" r="8" /></>,
  amber: <path d="M-28 -16 Q-32 -36 0 -38 Q32 -36 28 -16 L20 -13 H-20Z M-24 -11 H24 L30 -4 H-18Z" />,
  frost: <><path d="M-21 -16 L-24 -36 H24 L21 -16Z" /><path d="M-4 -33 H4 V-29 H8 V-22 H4 V-18 H-4 V-22 H-8 V-29 H-4Z" fill="var(--tint)" /></>,
  fern: <><path d="M-20 4 Q-20 34 0 36 Q20 34 20 4 Q10 14 0 12 Q-10 14 -20 4Z" /><g fill="none" stroke="var(--tint)" strokeWidth="4"><circle cx="-9" cy="-6" r="7" /><circle cx="9" cy="-6" r="7" /></g></>,
  azure: <><path d="M-22 -16 L-26 -36 L-12 -25 L0 -42 L12 -25 L26 -36 L22 -16Z" /><circle cy="36" r="5" fill="var(--tint)" /><circle cx="-10" cy="33" r="4" fill="var(--tint)" /><circle cx="10" cy="33" r="4" fill="var(--tint)" /></>,
  orchid: <><path d="M-19 -18 V-46 H19 V-18Z M-32 -20 H32 V-13 H-32Z" /><path d="M-15 8 Q-7 2 0 7 Q7 2 15 8 Q6 14 0 10 Q-6 14 -15 8Z" fill="var(--tint)" /></>,
}
/** A suspect as a cameo: silhouette on their own colour. \`r\` is the radius. */
export const Cameo = ({ id, r, ring = GILT }: { id: SuspectId; r: number; ring?: string }) => {
  const tint = hexOf(id)
  const clip = useId()
  return (
    <g transform={\`scale(\${r / 50})\`} style={{ ['--tint' as string]: tint }}><clipPath id={clip}><circle r="46" /></clipPath><circle cy="4" r="50" fill="#000" opacity=".35" /><circle r="50" fill={ring} /><circle r="46" fill={tint} />
      <g clipPath={\`url(#\${clip})\`}><circle cx="-14" cy="-18" r="40" fill={lighten(tint, 0.18)} opacity=".7" /><g fill={INK}><path d="M-38 56 Q-36 26 -10 22 V12 H10 V22 Q36 26 38 56Z" /><ellipse cy="-5" rx="19" ry="23" /><g transform="translate(0 2)">{HEAD[id]}</g></g></g></g>
  )
}

const ARMS: Record<WeaponId, ReactNode> = {
  rope: <g fill="none" stroke="#d9b878" strokeWidth="9"><ellipse cy="4" rx="27" ry="19" /><ellipse cy="-6" rx="27" ry="19" /><path d="M24 4 Q42 20 28 36" strokeLinecap="round" /><path d="M-22 -14 L-14 -22 M-6 -25 L2 -26 M12 -23 L20 -18 M-24 12 L-16 20 M-4 23 L4 23" stroke="#8f6a34" strokeWidth="4" /></g>,
  pipe: <g transform="rotate(-42)"><rect x="-36" y="-7" width="66" height="14" fill="#8d9aa3" /><rect x="-42" y="-11" width="12" height="22" rx="3" fill="#63717a" /><path d="M26 -11 H40 V14 Q40 22 32 22 H26Z" fill="#63717a" /><path d="M-28 -3 H24" stroke="#cdd6db" strokeWidth="3" /></g>,
  knife: <g transform="rotate(-42)"><path d="M-6 -8 H34 Q44 -4 46 8 H-6Z" fill="#dfe6e8" /><path d="M-4 4 H44" stroke="#9fb0b6" strokeWidth="3" /><rect x="-12" y="-12" width="7" height="24" rx="2" fill={GILT} /><rect x="-42" y="-7" width="31" height="14" rx="6" fill="#6b3422" /><circle cx="-33" r="2.500" fill={GILT} /><circle cx="-21" r="2.500" fill={GILT} /></g>,
  wrench: <g transform="rotate(-42)"><rect x="-32" y="-6" width="52" height="12" rx="4" fill="#8d9aa3" /><path d="M16 -15 H28 L36 -9 V-4 H26 V4 H36 V9 L28 15 H16 Q9 0 16 -15Z" fill="#aab6bd" /><circle cx="-34" r="11" fill="#aab6bd" /><circle cx="-34" r="5" fill={INK} /></g>,
  candlestick: <g><path d="M-22 40 H22 Q20 30 8 30 V6 H18 V-2 H-18 V6 H-8 V30 Q-20 30 -22 40Z" fill={GILT} /><rect x="-7" y="-24" width="14" height="23" fill="#f6efdc" /><path d="M0 -46 Q10 -34 0 -25 Q-10 -34 0 -46Z" fill="#ffb93e" /><path d="M0 -38 Q4 -32 0 -27 Q-4 -32 0 -38Z" fill="#fff2b8" /></g>,
  revolver: <g transform="translate(-2 -4)"><path d="M-40 -14 H18 V-2 H-40Z" fill="#79868e" /><rect x="-2" y="-18" width="26" height="22" rx="5" fill="#a5b1b8" /><path d="M4 -11 H18 M4 -3 H18" stroke="#525e66" strokeWidth="3" /><path d="M20 -14 L34 -8 L42 34 L24 38 L14 4Z" fill="#6b3422" /><path d="M10 4 Q8 18 20 16" fill="none" stroke="#79868e" strokeWidth="4" /><path d="M-38 -20 H-30 V-14 H-38Z" fill="#525e66" /></g>,
}
/** A weapon, about 90 across, centred on 0,0. */
export const Arm = ({ id }: { id: WeaponId }) => <>{ARMS[id]}</>

const FITTINGS: Record<RoomId, ReactNode> = {
  kitchen: <g><path d="M-30 -8 H30 V22 Q30 34 18 34 H-18 Q-30 34 -30 22Z" /><rect x="-42" y="-4" width="84" height="8" rx="4" /><path d="M-28 -14 H28 Q24 -24 0 -24 Q-24 -24 -28 -14Z" /><circle cy="-29" r="5" /></g>,
  ballroom: <g><ellipse cx="-20" cy="26" rx="13" ry="10" /><ellipse cx="24" cy="18" rx="13" ry="10" /><path d="M-13 26 V-30 L37 -38 V18 H30 V-24 L-6 -18 V26Z" /></g>,
  conservatory: <g><path d="M-18 14 H18 L13 40 H-13Z" /><path d="M-3 14 Q-6 -10 -34 -12 Q-30 12 -3 14 M3 14 Q6 -16 36 -20 Q32 10 3 14 M0 12 Q-14 -18 0 -42 Q14 -18 0 12" /></g>,
  dining: <g><circle r="25" fill="none" stroke="currentColor" strokeWidth="6" /><circle r="13" /><path d="M-42 -30 V-10 Q-42 -4 -39 -4 V34 H-34 V-4 Q-31 -4 -31 -10 V-30 H-34 V-12 H-35.500 V-30 H-38 V-12 H-39.500 V-30Z M34 34 V-32 Q44 -24 43 4 H39 V34Z" /></g>,
  billiard: <g><circle cx="-17" cy="16" r="15" /><circle cx="17" cy="16" r="15" /><circle cy="-13" r="15" /><circle cy="-13" r="7" fill={PAPER} /><path d="M-44 38 L40 -40" stroke="currentColor" strokeWidth="5" /></g>,
  library: <g><rect x="-36" y="-30" width="14" height="60" /><rect x="-19" y="-20" width="11" height="50" /><rect x="-5" y="-34" width="16" height="64" /><path d="M16 -24 L28 -28 L42 26 L30 30Z" /><rect x="-42" y="32" width="86" height="7" /></g>,
  lounge: <g><path d="M-28 -20 Q-28 -30 -18 -30 H18 Q28 -30 28 -20 V2 H-28Z" /><path d="M-44 -4 Q-44 -12 -36 -12 Q-29 -12 -29 -4 V10 H29 V-4 Q29 -12 36 -12 Q44 -12 44 -4 V26 H-44Z" /><rect x="-38" y="28" width="8" height="9" /><rect x="30" y="28" width="8" height="9" /></g>,
  hall: <g><path d="M-28 38 V-14 Q-28 -40 0 -40 Q28 -40 28 -14 V38Z M-20 38 H-2 V-31 Q-20 -30 -20 -12Z" fillRule="evenodd" /><circle cx="6" cy="6" r="4" fill={PAPER} /><rect x="-40" y="36" width="80" height="6" /></g>,
  study: <g><rect x="-42" y="0" width="84" height="8" /><rect x="-38" y="8" width="26" height="30" /><rect x="12" y="8" width="26" height="30" /><path d="M-8 -2 Q14 -10 28 -42 Q34 -14 8 -4 L-4 2Z" /><rect x="-30" y="-12" width="16" height="12" rx="2" /></g>,
}
export const Fitting = ({ id }: { id: RoomId }) => <g fill="currentColor">{FITTINGS[id]}</g>

export const kindOf = (id: CardId): 'suspect' | 'weapon' | 'room' => SUSPECTS.some((s) => s.id === id) ? 'suspect' : WEAPONS.some((w) => w.id === id) ? 'weapon' : 'room'
/** The picture of any card, about 90 across, centred on 0,0. */
export const Picture = ({ id }: { id: CardId }) => { const k = kindOf(id); return k === 'suspect' ? <Cameo id={id as SuspectId} r={40} /> : k === 'weapon' ? <Arm id={id as WeaponId} /> : <g color={GILT}><Fitting id={id as RoomId} /></g> }

/** A playing card, 130 x 180, centred on 0,0. */
export const CardFace = ({ id }: { id: CardId }) => {
  const k = kindOf(id)
  const words = cardName(id).split(' ')
  const long = Math.max(...words.map((w) => w.length))
  return (
    <g><rect x="-61" y="-84" width="130" height="180" rx="10" fill="#000" opacity=".35" /><rect x="-65" y="-90" width="130" height="180" rx="10" fill={PAPER} /><rect x="-58" y="-83" width="116" height="104" rx="5" fill={k === 'suspect' ? darken(hexOf(id as SuspectId), 0.62) : k === 'weapon' ? WINE : DAMASK} /><g transform="translate(0 -31)"><Picture id={id} /></g>
      {words.map((w, i) => <text key={i} y={(words.length === 1 ? 62 : 49) + i * 27} textAnchor="middle" fontSize={long > 9 ? 21 : 24} fontWeight="700" fill={INK} {...(long > 9 ? { textLength: 114, lengthAdjust: 'spacingAndGlyphs' } : {})}>{w}</text>)}</g>
  )
}
/** The sealed Case File, 150 x 100, centred on 0,0. */
export const Envelope = () => <g><rect x="-71" y="-44" width="150" height="100" rx="5" fill="#000" opacity=".4" /><rect x="-75" y="-50" width="150" height="100" rx="5" fill="#cdb37a" /><path d="M-75 -48 L0 14 L75 -48" fill="#dcc792" stroke="#8a6d38" strokeWidth="3" /><path d="M-75 50 L-18 0 M75 50 L18 0" stroke="#8a6d38" strokeWidth="3" /><circle cy="12" r="17" fill={WINE} /><path d="M-7 18 Q-9 6 0 3 Q9 6 7 18 M0 3 V-2" stroke="#e9a3a0" strokeWidth="3" fill="none" /></g>
export const inkFor = inkOn
export const roomIds = ROOMS.map((r) => r.id)
`;export{e as default};