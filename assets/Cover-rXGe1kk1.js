var e=`import type { CoverProps } from '../types'
import { Racer } from './Racers'

/** Two hopeless answers, neck and neck in front of the grandstand. */
export function Cover({ bare, wide }: CoverProps) {
  return (
    <g>
      <rect width="1600" height="900" fill="#9fd0e6" /><circle cx="1390" cy="150" r="64" fill="#fff1b8" /><path d="M0 330Q240 230 520 320T1040 300 1600 330V480H0Z" fill="#5da06f" />
      <g transform="translate(20 190)"><path d="M0 40L330 -40 660 40V290H0Z" fill="#fbf1d6" /><path d="M-20 44L330 -50 680 44" fill="none" stroke="#8f2d2a" strokeWidth="24" />{Array.from({ length: 3 }, (_, r) => <g key={r}><rect x="20" y={78 + r * 68} width="620" height="54" fill="#23503a" />{Array.from({ length: 17 }, (_, i) => <circle key={i} cx={44 + i * 36} cy={100 + r * 68} r="14" fill={['#e8b04b', '#c4352e', '#fbf1d6', '#2b62ad', '#e6b48c'][(i * 2 + r) % 5]} />)}</g>)}</g>
      {[760, 960, 1160, 1360].map((x, i) => <g key={x}><path d={\`M\${x} 440V170\`} stroke="#fbf1d6" strokeWidth="10" /><path d={\`M\${x + 5} 172l110 30 -110 34Z\`} fill={['#c4352e', '#d8a62b', '#2b62ad', '#1f6b45'][i]} /></g>)}
      <rect y="470" width="1600" height="60" fill="#2f7d4c" /><rect y="526" width="1600" height="374" fill="#b57f4b" /><path d="M0 720H1600" stroke="#9a6a3c" strokeWidth="8" strokeDasharray="120 60" />
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}><g opacity=".8" fill="#dcb487"><circle cx="640" cy="560" r="36" /><circle cx="600" cy="600" r="24" /><circle cx="700" cy="750" r="46" /><circle cx="640" cy="780" r="30" /></g><g transform="translate(1130 428) scale(1.75)"><Racer coat="#4d3527" silk="#2b62ad" number="2" /></g><g transform="translate(980 610) scale(2.05)"><Racer coat="#a8602f" silk="#c4352e" number="1" /></g></g>}
      <path d="M0 850H1600M0 810H1600" stroke="#fff" strokeWidth="16" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${i * 200 + 30} 790V900\`} stroke="#fff" strokeWidth="16" />)}
    </g>
  )
}
`;export{e as default};