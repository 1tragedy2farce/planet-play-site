var e=`import type { CoverProps } from '../types'
import { Bones, Moth, Skull, Wardrobe } from './Bones'

/** The wardrobe is open, and somebody is glad to be out. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g>
    <rect width="1600" height="900" fill="#55407c" />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 160} width="80" height="900" fill="#5f4888" />)}<rect y="820" width="1600" height="80" fill="#46302a" />
    <g transform={wide ? 'translate(260 0)' : undefined}>
      <ellipse cx="800" cy="850" rx="460" ry="26" fill="#241830" opacity=".5" />
      <g transform="translate(560 40) scale(1.040 .9)"><Wardrobe>{!bare && <g transform="translate(230 330) scale(1.450)"><Bones wave /><g transform="translate(0 -12)"><Skull /><path d="M-62 -84Q0 -122 62 -84L46 -92Q50 -146 0 -146T-46 -92Z" fill="#c2574f" stroke="#241830" strokeWidth="6" strokeLinejoin="round" /></g><path d="M-52 -4Q0 26 52 -4L40 22Q0 40 -40 22ZM18 18L40 104 14 100Z" fill="#9be0c1" stroke="#241830" strokeWidth="5" strokeLinejoin="round" /></g>}</Wardrobe></g>
      {!bare && <><Moth x={300} y={260} r={-24} s={1.700} /><Moth x={1300} y={420} r={20} s={1.400} /><Moth x={380} y={620} r={14} /></>}
    </g>
  </g>
)
`;export{e as default};