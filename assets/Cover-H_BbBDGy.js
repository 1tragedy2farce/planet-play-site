var e=`import type { CoverProps } from '../types'
import { Clapper, Lamp, Studio } from './Studio'

/** An audition on the sound stage. The burnt toast has the part. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g><Studio w={1600} h={900} /><g transform={\`translate(\${wide ? 560 : 170} 770) scale(1.300)\`}><Lamp /></g><g transform={\`translate(\${wide ? 1500 : 1430} 770) scale(-1.300 1.300)\`}><Lamp /></g>
    {!bare && <g transform={wide ? 'translate(230 0)' : undefined}>
      <ellipse cx="800" cy="770" rx="330" ry="34" fill="#0005" />
      {/* toast */}
      <g transform="translate(800 540)"><path d="M-70 150L-90 228M70 150L90 228M-150 10L-230 70M150 10L236 -60" stroke="#2b1a10" strokeWidth="18" strokeLinecap="round" /><path d="M-170 -60Q-210 -190 -70 -200H70Q210 -190 170 -60V130Q170 160 140 160H-140Q-170 160 -170 130Z" fill="#6b3d1c" /><path d="M-146 -66Q-176 -170 -66 -176H66Q176 -170 146 -66V122Q146 136 130 136H-130Q-146 136 -146 122Z" fill="#c58a45" /><path d="M-120 -60Q-130 -150 -40 -150 30 -120 90 -150 130 -110 104 -40 126 40 96 108 20 90 -40 112 -120 100 -112 20Z" fill="#3c2113" opacity=".75" />
        <circle cx="-48" cy="-36" r="20" fill="#fff" /><circle cx="48" cy="-36" r="20" fill="#fff" /><circle cx="-42" cy="-34" r="9" fill="#16212b" /><circle cx="54" cy="-34" r="9" fill="#16212b" /><path d="M-44 30Q0 84 44 30Z" fill="#fff" /><path d="M-90 -84L-30 -72M90 -92L30 -72" stroke="#16212b" strokeWidth="11" strokeLinecap="round" /><path d="M-60 -216L-40 -262 0 -232 40 -262 60 -216Z" fill="#f2c14e" /></g>
      <g transform="translate(1010 420) rotate(8)"><Clapper><text x="160" y="164" textAnchor="middle" fontSize="40" fontWeight="700" fill="#f6e7c1" style={{ fontFamily: 'var(--font-display)' }}>TAKE 27</text><text x="160" y="228" textAnchor="middle" fontSize="40" fontWeight="700" fill="#f2c14e" style={{ fontFamily: 'var(--font-display)' }}>TOAST</text></Clapper></g>
    </g>}
  </g>
)
`;export{e as default};