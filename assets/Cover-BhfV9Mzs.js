var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'
import { Mask, RED, TEAL } from './Mask'

/** Fight night, printed in three colours: two masked jokers under the lights. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  return (
    <g>
      <defs><linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd23f" /><stop offset="1" stopColor="#f0701f" /></linearGradient><pattern id={id + 'd'} width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="4.500" fill="#c4283a" opacity=".5" /></pattern></defs>
      <rect width="1600" height="900" fill={\`url(#\${id}s)\`} />
      {Array.from({ length: 20 }, (_, i) => <path key={i} transform={\`rotate(\${i * 18} 1050 470)\`} d="M1050 470L970 -900H1130Z" fill="#e8501f" opacity=".5" />)}
      <rect y="420" width="1600" height="480" fill={\`url(#\${id}d)\`} />
      <path d="M0 720Q800 650 1600 720V900H0Z" fill="#3b1030" />
      {[560, 625, 690].map((y, i) => <path key={y} d={\`M0 \${y + 30}Q800 \${y - 20} 1600 \${y + 30}\`} fill="none" stroke={i === 1 ? '#c4283a' : '#fff2c9'} strokeWidth="16" />)}
      {[40, 1560].map((x) => <rect key={x} x={x - 30} y="500" width="60" height="330" rx="10" fill="#15857c" stroke="#2a0b2b" strokeWidth="8" />)}
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}>
        <g transform="translate(610 250) rotate(-9) scale(1.95)"><path d="M10 190Q100 236 190 190L230 330H-30Z" fill="#d99a6c" stroke="#2a0b2b" strokeWidth="6" /><Mask main={RED} trim="#fff2c9" /></g>
        <g transform="translate(1100 220) rotate(8) scale(1.95)"><path d="M10 190Q100 236 190 190L230 330H-30Z" fill="#8a5636" stroke="#2a0b2b" strokeWidth="6" /><Mask main={TEAL} trim="#ffd23f" /></g>
        <g transform="translate(1050 560) rotate(-6)"><path d="M0 -130L34 -60 110 -96 84 -20 160 0 84 24 110 96 34 62 0 130 -34 62 -110 96 -84 24 -160 0 -84 -20 -110 -96 -34 -60Z" fill="#fff2c9" stroke="#2a0b2b" strokeWidth="10" /><path d="M-62 -34L-40 34 -18 -34M50 -24Q14 -52 14 -16Q14 -2 34 2Q54 8 50 24Q44 46 10 26" fill="none" stroke="#c4283a" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" /></g>
      </g>}
    </g>
  )
}
`;export{e as default};