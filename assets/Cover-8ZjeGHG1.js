var e=`import type { CoverProps } from '../types'
import { Wall } from './Canyon'

const Hiker = ({ x, y, c, flip }: { x: number; y: number; c: string; flip?: boolean }) => <g transform={\`translate(\${x} \${y}) scale(\${flip ? -1 : 1} 1)\`}><path d="M-10 0L-22 74M12 0L28 74" stroke="#3a150d" strokeWidth="17" strokeLinecap="round" /><path d="M-24 0L-18 -84H20L24 0Z" fill={c} /><path d="M-22 -80H-50V-14H-22Z" fill="#7a4524" /><path d="M14 -66L74 -104" stroke={c} strokeWidth="17" strokeLinecap="round" /><circle cy="-112" r="29" fill="#e8b48a" /><path d="M-48 -122H48L26 -134Q20 -164 0 -162T-26 -134Z" fill="#3a150d" /></g>

/** Two hikers shout at each other across a canyon. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g>
    <defs><linearGradient id="gd-cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f7f86" /><stop offset=".5" stopColor="#f2a65a" /><stop offset="1" stopColor="#ffdf9e" /></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#gd-cover)" /><circle cx={wide ? 1000 : 800} cy="330" r="170" fill="#fff0c4" />
    <path d="M200 620L380 380H560L620 500H760L840 420 940 500H1080L1140 360H1300L1420 620V900H200Z" fill="#c98a5a" opacity=".7" />
    <g transform={wide ? 'translate(200 0)' : undefined}>
      <path d="M520 900Q760 780 780 640Q800 700 820 640Q850 780 1080 900Z" fill="#2c6e73" />
      <g transform="translate(-60 90) scale(1.150 .95)"><Wall side={0} /></g><g transform="translate(850 90) scale(1.150 .95)"><Wall side={1} /></g>
      {wide && <rect x="-240" y="391" width="200" height="600" fill="#d9592b" />}
      {!bare && <><Hiker x={330} y={326} c="#2c6e73" /><Hiker x={1270} y={326} c="#b3271c" flip />
        <g fontWeight="800" style={{ fontFamily: 'var(--font-display)' }} fontSize="84" textAnchor="middle" fill="#3a150d"><path d="M430 60H670V190H520L450 226 466 190H430Z" fill="#fff0d2" stroke="#3a150d" strokeWidth="8" strokeLinejoin="round" /><text x="550" y="156">YES</text><path d="M930 60H1170V190H1134L1150 226 1080 190H930Z" fill="#fff0d2" stroke="#3a150d" strokeWidth="8" strokeLinejoin="round" /><text x="1050" y="156">NO</text></g></>}
    </g>
  </g>
)
`;export{e as default};