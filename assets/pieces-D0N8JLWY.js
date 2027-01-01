var e=`import { face } from './engine'

export const RED = '#D8432B'
export const WOOD = '#C99A5B'
export const PAPER = '#F5EEDC'
export const INK = '#1B1A1E'
export const TRAY = '#4A3426'

/** A block of wood type, 100 wide, centred on 0,0. \`on\` inks it red. The challenge block is made of brass. */
export const Block = ({ letter, on, special, turn = 0 }: { letter: string; on?: boolean; special?: boolean; turn?: number }) => {
  const text = face(letter)
  return (
    <g>
      <rect x="-48" y="-44" width="100" height="100" rx="9" fill="#000" opacity=".4" /><rect x="-49" y="-49" width="98" height="98" rx="8" fill={on ? '#8c2413' : special ? '#8f7418' : '#84592a'} /><rect x="-49" y="-49" width="98" height="91" rx="8" fill={on ? RED : special ? '#e8c64a' : WOOD} />
      <path d="M-43 -30 Q0 -38 43 -28 M-43 -4 Q-10 2 43 -6 M-43 22 Q10 14 43 25" stroke={on ? '#ffffff30' : '#00000018'} strokeWidth="4" fill="none" />
      <text y="24" textAnchor="middle" fontWeight="600" fontSize={text.length > 1 ? 43 : 60} fill={on ? '#fff6e4' : INK} transform={turn ? \`rotate(\${turn})\` : undefined} style={{ fontFamily: 'var(--font-display)' }}>{text}</text>
      {'MWNZ'.includes(letter) && <path d="M-22 35 H22" stroke={on ? '#fff6e4' : INK} strokeWidth="5" />}
    </g>
  )
}
/** An ink roller, lying on its side. */
export const Roller = () => <g><rect x="-110" y="-34" width="220" height="68" rx="16" fill={INK} /><path d="M-96 -18 H90" stroke="#57545e" strokeWidth="8" strokeLinecap="round" /><path d="M-120 0 H-138 V84 H0 V120" fill="none" stroke="#9aa0a6" strokeWidth="12" strokeLinejoin="round" /><rect x="-17" y="112" width="34" height="120" rx="15" fill={RED} /></g>
`;export{e as default};