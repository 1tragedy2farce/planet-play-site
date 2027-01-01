var e=`import type { CoverProps } from '../types'
import { Fan, GOLD, HUES, INK, IVORY, Label, NIGHT } from './pieces'

const Tower = ({ x, w, top, c, chain, steps = 3, lit = 0 }: { x: number; w: number; top: number; c: string; chain?: number; steps?: number; lit?: number }) => {
  const cols = Math.floor(w / 34)
  return (
    <g transform={\`translate(\${x} 0)\`}>
      {Array.from({ length: steps }, (_, i) => <rect key={i} x={-w / 2 + (steps - 1 - i) * w * 0.13} y={top + i * 46} width={w - (steps - 1 - i) * w * 0.26} height={760} fill={c} stroke={INK} strokeWidth="6" />)}
      <path d={\`M0 \${top} V\${top - 70}\`} stroke={INK} strokeWidth="9" /><path d={\`M0 \${top} V\${top - 70}\`} stroke={GOLD} strokeWidth="4" />
      {Array.from({ length: 11 }, (_, r) => Array.from({ length: cols }, (_, k) => <rect key={\`\${r},\${k}\`} x={-w / 2 + (w - cols * 34) / 2 + k * 34 + 9} y={top + steps * 46 + 24 + r * 44} width="16" height="26" fill={(r * 7 + k * 5 + lit) % 4 ? '#ffe2a0' : '#00000055'} />))}
      {chain !== undefined && <g transform={\`translate(0 \${top + 62})\`}><Label chain={chain} r={40} /></g>}
    </g>
  )
}
/** A boulevard of hotels at nightfall in 1932, with porters' luggage in front. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 330 : 0
  return (
    <g>
      <defs><linearGradient id="gl-sky" x2="0" y2="1"><stop stopColor="#17304a" /><stop offset=".6" stopColor="#8a5a6e" /><stop offset="1" stopColor="#f0b77a" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#gl-sky)" /><g opacity=".22"><Fan x={800 + x} y={640} r={760} c="#ffe2a0" /></g>
      {[[40, 150, 430], [190, 130, 350], [330, 150, 470], [1290, 150, 400], [1440, 160, 330], [1580, 140, 450]].map(([a, w, t]) => <rect key={a} x={a! - w! / 2} y={t} width={w} height="500" fill="#2a3350" />)}
      <g transform={\`translate(\${x} 0)\`}>
        <Tower x={480} w={190} top={330} c={HUES[0]!} chain={0} lit={1} /><Tower x={1130} w={200} top={290} c={HUES[4]!} chain={4} lit={2} /><Tower x={660} w={210} top={230} c={HUES[3]!} chain={3} lit={3} /><Tower x={950} w={190} top={250} c={HUES[1]!} chain={1} /><Tower x={806} w={230} top={150} c={IVORY} chain={5} lit={2} steps={4} />
      </g>
      <path d="M0 720 H1600 V900 H0Z" fill={NIGHT} /><path d="M0 720 H1600" stroke={GOLD} strokeWidth="8" /><path d="M0 800 H1600" stroke="#ffe2a0" strokeOpacity=".4" strokeWidth="6" strokeDasharray="70 50" />
      <g transform={\`translate(\${x} 0)\`}>
        <path d="M640 720 V640 H970 V720Z" fill="#7c2a24" stroke={INK} strokeWidth="6" /><path d="M620 640 H990 L960 600 H650Z" fill={GOLD} stroke={INK} strokeWidth="6" strokeLinejoin="round" />{Array.from({ length: 11 }, (_, i) => <circle key={i} cx={650 + i * 31} cy="632" r="6" fill="#fff6d0" />)}<path d="M760 720 V660 H850 V720Z" fill="#ffe2a0" stroke={INK} strokeWidth="5" />
        {!bare && <>
          <g transform="translate(560 706)"><rect x="-116" y="-78" width="232" height="150" rx="14" fill="#8a4f2c" stroke={INK} strokeWidth="7" /><path d="M-40 -78 q0 -34 40 -34 q40 0 40 34" fill="none" stroke={INK} strokeWidth="11" /><path d="M-78 -78 V72 M78 -78 V72" stroke="#5a2f17" strokeWidth="16" /><g transform="translate(-28 -12) rotate(-14)"><Label chain={2} r={36} /></g><g transform="translate(36 26) rotate(10)"><Label chain={4} r={30} /></g></g>
          <g transform="translate(1040 716)"><rect x="-96" y="-120" width="192" height="180" rx="14" fill="#3b6f73" stroke={INK} strokeWidth="7" /><path d="M-34 -120 q0 -30 34 -30 q34 0 34 30" fill="none" stroke={INK} strokeWidth="11" /><path d="M-96 -60 H96" stroke="#214447" strokeWidth="14" /><g transform="translate(-30 -84) rotate(-8) scale(.8)"><Label chain={1} r={32} /></g><g transform="translate(6 4) rotate(12)"><Label chain={6} r={42} /></g></g>
        </>}
      </g>
    </g>
  )
}
`;export{e as default};