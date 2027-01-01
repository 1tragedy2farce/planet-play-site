var e=`import type { CoverProps } from '../types'
import { BRASS, Compass, Dividers, NAVY, PAPER, Peg, SEA, Ship } from './pieces'

/** The plotting table: a sea chart under a brass lamp, dividers, and a fleet laid out in pencil. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  return (
    <g>
      <rect width="1600" height="900" fill="#1b3a44" />{Array.from({ length: 7 }, (_, i) => <path key={i} d={\`M0 \${i * 140 + 60} H1600\`} stroke="#13292f" strokeWidth="5" />)}
      <g transform={\`translate(\${560 + dx} 90) rotate(-5)\`}>
        <rect x="16" y="22" width="1100" height="900" fill="#000" opacity=".35" /><rect width="1100" height="900" fill={PAPER} /><rect x="22" y="22" width="1056" height="856" fill={SEA} stroke={NAVY} strokeWidth="5" />
        <path d="M22 160 Q160 60 330 150 T640 120 T1078 220 M22 380 Q220 260 420 400 T1078 420 M22 620 Q260 520 520 640 T1078 610" fill="none" stroke="#8fb0a8" strokeWidth="4" /><path d="M1078 22 H760 Q700 110 800 160 Q900 180 880 280 Q960 360 1078 330Z" fill="#e3d3a4" stroke="#a89262" strokeWidth="4" />
        {Array.from({ length: 11 }, (_, k) => <path key={k} d={\`M\${22 + k * 96} 22 V878 M22 \${22 + k * 96} H1078\`} stroke={NAVY} strokeWidth="2.500" opacity=".5" />)}
        <g transform="translate(196 230) scale(1.15)" opacity=".85"><Compass /></g>
        {!bare && <><g transform="translate(310 358) scale(.96)"><Ship id="battleship" /></g><g transform="translate(550 454) scale(.96)"><Ship id="carrier" sunk /></g><g transform="translate(358 646) rotate(-90) scale(.96)"><Ship id="destroyer" /></g>{[[598, 454, 1], [694, 454, 1], [790, 454, 1], [886, 454, 1], [982, 454, 1], [454, 358, 1], [502, 550, 0], [694, 646, 0], [310, 262, 0], [598, 262, 0]].map(([x, y, h]) => <g key={\`\${x}\${y}\`} transform={\`translate(\${x} \${y}) scale(1.2)\`}><Peg hit={!!h} /></g>)}</>}
      </g>
      <g transform={\`translate(\${1400 + dx} 660) rotate(24) scale(1.25)\`}><Dividers /></g>
      <g transform="translate(330 150)"><path d="M-330 -40 H60" stroke="#8a5f1c" strokeWidth="18" /><path d="M-10 -40 Q60 -40 60 20" stroke={BRASS} strokeWidth="16" fill="none" /><path d="M-60 90 Q-50 10 60 10 Q170 10 180 90Z" fill={BRASS} /><ellipse cx="60" cy="90" rx="120" ry="17" fill="#fff3c9" /></g><path d="M270 240 H510 L980 900 H-60Z" fill="#ffe9a8" opacity=".13" />
    </g>
  )
}
`;export{e as default};