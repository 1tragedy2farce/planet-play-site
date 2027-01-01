var e=`import type { CoverProps } from '../types'
import { BUILDINGS } from './town'
import { Barrel, Colonist, CORAL, Front, INK, LAGOON, PLASTER, SAND, SEA, SUN, WOOD } from './pieces'

const B = (id: string) => BUILDINGS.findIndex((b) => b.id === id)
const Palm = ({ x, y, s }: { x: number; y: number; s: number }) => <g transform={\`translate(\${x} \${y}) scale(\${s})\`} stroke={INK} strokeWidth="6"><path d="M-10 0 Q8 -120 -14 -230 L10 -232 Q36 -120 16 0Z" fill={WOOD} />{[-160, -118, -62, -20, 24].map((r, i) => <path key={r} transform={\`translate(-2 -232) rotate(\${r + (i > 2 ? 18 : 0)})\`} d="M0 0 Q60 -52 140 6 Q72 -8 0 0Z" fill="#3F8E5B" />)}<circle cx="-8" cy="-222" r="13" fill={CORAL} /><circle cx="14" cy="-216" r="13" fill={CORAL} /></g>
/** The harbour front at five o'clock: half the shutters open, one ship ready to leave. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 640 : 560
  const row: [string, number, number, number][] = [['sugar2', 3, 150, 250], ['lodge', bare ? 0 : 1, 130, 300], ['assembly', 1, 250, 330], ['coffee', bare ? 1 : 2, 150, 270], ['lighthouse', 1, 130, 310], ['indigo2', 2, 160, 240]]
  let at = x
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill="#FFB98A" /><rect width="1600" height="190" fill="#F9896B" /><rect y="190" width="1600" height="130" fill="#FCA27A" /><circle cx={x - 130} cy="350" r="120" fill={SUN} /><circle cx={x - 130} cy="350" r="165" fill={SUN} opacity=".3" />
      <path d="M-20 560 Q160 380 360 470 T720 400 T1120 330 T1620 420 V620 H-20Z" fill="#5A9E88" stroke={INK} strokeWidth="6" /><path d="M-20 600 Q220 480 460 540 T1000 480 T1620 520 V640 H-20Z" fill="#3E8470" stroke={INK} strokeWidth="6" />
      <Palm x={x - 30} y={560} s={1.25} /><Palm x={1540} y={560} s={1.4} />
      {row.map(([id, on, w, h]) => { const a = at; at += w + 6; return <g key={id} transform={\`translate(\${a} \${570 - h})\`}><Front b={B(id)} on={on} w={w} h={h} /></g> })}
      <path d="M430 566 H1640 V640 H400Z" fill={SAND} stroke={INK} strokeWidth="7" /><path d="M-20 624 Q200 604 420 630 H1620 V920 H-20Z" fill={SEA} stroke={INK} strokeWidth="6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={\`M\${i * 146 - 40} \${690 + (i % 3) * 62} q22 -16 44 0 t44 0\`} fill="none" stroke={LAGOON} strokeWidth="8" opacity=".8" />)}
      {!bare && <>
        <g transform={\`translate(\${wide ? 1060 : 900} 700)\`} stroke={INK} strokeWidth="7">
          <path d="M-20 10 V-300 M190 10 V-250" strokeWidth="13" /><path d="M-10 -290 Q110 -250 100 -60 Q40 -90 -10 -70Z" fill={PLASTER} /><path d="M-32 -270 Q-150 -170 -160 -50 Q-90 -70 -32 -54Z" fill={CORAL} /><path d="M200 -240 Q300 -190 290 -50 Q240 -70 200 -56Z" fill={PLASTER} /><path d="M-20 -300 L36 -318 L-20 -338Z" fill="#D93A6B" />
          <path d="M-210 -10 H380 L330 90 Q80 116 -150 90Z" fill={WOOD} /><path d="M-190 26 H360" stroke={SAND} strokeWidth="9" />
        </g>
        <g transform={\`translate(\${wide ? 1060 : 900} 650)\`}>{(['corn', 'corn', 'sugar', 'indigo', 'tobacco', 'coffee'] as const).map((g, i) => <g key={i} transform={\`translate(\${-130 + i * 84} \${i % 2 ? 4 : 0})\`}><Barrel of={g} s={2} /></g>)}</g>
        <g transform={\`translate(\${wide ? 720 : 640} 600)\`}><Colonist s={2.6} /></g><g transform={\`translate(\${wide ? 800 : 716} 606)\`}><Colonist s={2.4} /></g>
      </>}
    </g>
  )
}
`;export{e as default};