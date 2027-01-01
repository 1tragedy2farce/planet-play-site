var e=`import type { CoverProps } from '../types'
import { Cane, CELADON, Field, Gardener, GOLD, INDIGO, INK, Panda, RED, RICE, Scales } from './pieces'

const Stalk = ({ x, y = 900, h, c = '#3E7D45' }: { x: number; y?: number; h: number; c?: string }) => <g stroke={INK} strokeWidth="6" strokeLinejoin="round">{Array.from({ length: Math.ceil(h / 118) }, (_, i) => <g key={i}><rect x={x - 21} y={y - (i + 1) * 118} width="42" height="118" rx="9" fill={c} /><path d={\`M\${x - 9} \${y - (i + 1) * 118 + 18} v78\`} stroke="#fff" strokeWidth="6" opacity=".35" strokeLinecap="round" /></g>)}</g>
/** A folding screen: a red sun, a mountain in the mist, and somebody who will not wait for lunch. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 1090 : 1040
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <Scales k="bfbc" a={INDIGO} b="#3c5c86" /><rect width="1600" height="900" fill={RICE} /><rect width="1600" height="250" fill="#E9CFA0" /><circle cx={wide ? 800 : 740} cy="290" r="185" fill={RED} />
      <path d="M-20 660 L330 260 L400 300 L470 250 L560 320 L960 660Z" fill={CELADON} stroke={INK} strokeWidth="7" /><path d="M330 260 L400 300 L470 250 L560 320 L616 368 L560 352 L520 400 L460 346 L404 408 L350 350 L268 396Z" fill="#fff" stroke={INK} strokeWidth="6" />
      {[[90, 520, 420], [600, 470, 360], [1120, 210, 380], [180, 170, 300], [980, 560, 480]].map(([a, b, w]) => <path key={a} d={\`M\${a} \${b} h\${w} a20 20 0 0 1 0 40 h\${-w! + 90} a20 20 0 0 0 0 40 h\${w! - 170}\`} fill="none" stroke="#FBF5E6" strokeWidth="24" />)}
      <path d="M0 640 Q260 590 560 640 T1160 630 T1600 640 V900 H0Z" fill="#8DB35C" stroke={INK} strokeWidth="7" /><path d="M0 740 Q300 690 640 740 T1220 730 T1600 750 V900 H0Z" fill="url(#bfbc)" stroke={INK} strokeWidth="7" />
      {[wide ? 1430 : 1420, 1508, 1580].map((a, i) => <Stalk key={a} x={a} h={900 - i * 60} c={i % 2 ? '#5C9A4C' : '#3E7D45'} />)}{!wide && <Stalk x={600} h={760} />}{wide && <><Stalk x={40} h={900} /><Stalk x={112} h={700} c="#5C9A4C" /></>}
      <path d="M1398 300 q-120 -70 -190 10 q100 40 190 -10Z M1486 210 q-130 -60 -190 30 q110 30 190 -30Z" fill="#3E7D45" stroke={INK} strokeWidth="6" />
      {!bare && <>
        <g transform={\`translate(\${x} 800) scale(6.2)\`}><Panda /></g>
        <g transform={\`translate(\${x + 118} 650) rotate(-58) scale(3.4)\`}><Cane c="green" n={3} h={24} /></g><circle cx={x + 104} cy="672" r="34" fill={INK} />
        <g transform={\`translate(\${wide ? 760 : 720} 770) scale(3.1)\`}><Gardener /></g>
        <g transform={\`translate(\${x - 180} 800) scale(1.150)\`}><Field plot={{ colour: 'pink', built: 'watershed', chip: true, height: 2, wet: true }} /></g><g transform={\`translate(\${x + 260} 805) scale(1.150)\`}><Field plot={{ colour: 'yellow', built: null, chip: false, height: 3, wet: true }} /></g>
      </>}
      <path d="M0 6 H1600 M0 894 H1600" stroke={GOLD} strokeWidth="14" />
    </g>
  )
}
`;export{e as default};