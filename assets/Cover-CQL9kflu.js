var e=`import type { CoverProps } from '../types'
import { Barn, Hen, Mic } from './Hens'

const COATS = ['#fff1cf', '#c96a3a', '#4a3a3a', '#e9b44c', '#f7d9b8']
/** Open mic night in the barn: a rooster at the microphone, the hens in the front row. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g><Barn w={1600} h={900} stage={690} />
    {!bare && <g transform={wide ? 'translate(300 0)' : undefined}>
      <g transform="translate(960 690)"><Mic /></g>
      <g transform="translate(800 690) scale(2.5)">
        <path d="M-58 -30Q-110 -70 -96 -120 -74 -92 -52 -84 -74 -130 -44 -140 -40 -96 -22 -70Z" fill="#1f6b5c" /><path d="M-58 -26Q-60 -70 -24 -72 6 -74 10 -110 36 -128 50 -100 60 -40 30 -16 -10 6 -58 -26Z" fill="#c8452c" /><path d="M10 -108Q-2 -60 20 -44 46 -50 52 -92Z" fill="#e9b44c" />
        <path d="M8 -116Q0 -142 16 -134 20 -154 32 -136 48 -148 48 -116Z" fill="#ff4b3a" /><path d="M50 -108L74 -100 50 -92Z" fill="#ffcb5c" /><path d="M44 -92Q54 -70 40 -74Z" fill="#ff4b3a" /><circle cx="38" cy="-106" r="5" fill="#20110a" /><path d="M-16 -8V0M14 -10V0" stroke="#ffcb5c" strokeWidth="6" />
      </g>
    </g>}
    {Array.from({ length: 11 }, (_, i) => <g key={i} transform={\`translate(\${i * 160} \${905 + (i % 2) * 14}) scale(\${1.3 + (i % 3) * 0.1})\`}><Hen c={COATS[i % 5]!} flip={i > 6} /></g>)}
  </g>
)
`;export{e as default};