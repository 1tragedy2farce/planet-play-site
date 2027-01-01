var e=`import type { CoverProps } from '../types'
import type { Camel } from './engine'
import { Dromedary, INDIGO, INK, MADDER, PALE, Pyramid, SAND, Steps, Weave } from './pieces'

/** A rug that tells the race: dunes in bands of wool, a sun with rays, and a tower of camels on the run. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 1060 : 960
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Weave k="hddc" /><rect width="1600" height="900" fill="#E79A4A" /><rect width="1600" height="250" fill="#D9703A" /><path d="M0 250 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 l40 -26 l40 26 V300 H0Z" fill="#E79A4A" />
      <g transform={\`translate(\${wide ? 640 : 420} 290)\`}>{Array.from({ length: 16 }, (_, i) => <path key={i} transform={\`rotate(\${i * 22.5})\`} d="M-16 -128 L0 -186 L16 -128Z" fill={i % 2 ? MADDER : SAND} stroke={INK} strokeWidth="5" />)}<circle r="112" fill={SAND} stroke={INK} strokeWidth="7" /><circle r="78" fill="none" stroke={MADDER} strokeWidth="13" strokeDasharray="20 13" /><circle r="34" fill={MADDER} /></g>
      <g transform={\`translate(\${wide ? 1440 : 1420} 548) scale(1.7)\`}><Pyramid /></g><g transform={\`translate(\${wide ? 420 : 640} 560) scale(1.05)\`}><Pyramid /></g>
      <path d="M0 590 Q260 480 560 580 T1120 560 T1600 590 V900 H0Z" fill="#C9552F" stroke={INK} strokeWidth="7" /><path d="M0 700 Q340 600 760 690 T1600 660 V900 H0Z" fill={SAND} stroke={INK} strokeWidth="7" />
      <path d="M0 742 Q340 642 760 732 T1600 702" fill="none" stroke={MADDER} strokeWidth="9" strokeDasharray="34 20" />
      {!bare && <>
        <g transform={\`translate(\${x} 650) scale(2.9)\`}>{([4, 1, 3] as Camel[]).map((c, i) => <g key={c} transform={\`translate(\${[0, -5, 3][i]} \${-i * 40}) rotate(\${[0, 3, -4][i]})\`}><Dromedary c={c} /></g>)}</g>
        <g transform={\`translate(\${x - 320} 690) scale(2.3)\`}><Dromedary c={0} /></g><g transform={\`translate(\${x + 330} 706) scale(2.3) rotate(-7)\`}><Dromedary c={2} /></g>
        {[[x - 460, 760], [x - 500, 720], [x - 180, 780], [x + 180, 790]].map(([a, c]) => <path key={a} d={\`M\${a} \${c} q-26 -26 -52 0 q-30 -6 -34 18 h100 q6 -18 -14 -18Z\`} fill={PALE} stroke={INK} strokeWidth="5" />)}
      </>}
      <g transform="translate(0 826)"><rect width="1600" height="74" fill={INDIGO} /><g transform="translate(0 8) scale(1.7)"><Steps n={24} a={INDIGO} b={SAND} /></g></g>
      <rect width="1600" height="900" fill="url(#hddc)" />
    </g>
  )
}
`;export{e as default};