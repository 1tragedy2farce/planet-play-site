var e=`import type { PlayerView } from '../../../shared/protocol'
import type { CoverProps } from '../types'
import { Sheep, WOOD } from './pieces'

const sheep = (colour: string) => ({ colour }) as PlayerView
/** Rolling hills after rain, drystone walls, and three sheep who all want to be somewhere else. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 300 : 0
  const Rail = ({ a, b, s = 1, n = 3 }: { a: number; b: number; s?: number; n?: number }) => <g transform={\`translate(\${a} \${b}) scale(\${s})\`} stroke="#2a2a24" strokeWidth="5"><rect x="-10" y="-74" width={n * 110 + 20} height="17" rx="5" fill="#B98452" /><rect x="-10" y="-40" width={n * 110 + 20} height="17" rx="5" fill="#B98452" />{Array.from({ length: n + 1 }, (_, i) => <path key={i} d={\`M\${i * 110 - 10} 4 V-92 l10 -12 l10 12 V4Z\`} fill={WOOD} />)}</g>
  return (
    <g>
      <defs><linearGradient id="sc-sky" x2="0" y2="1"><stop stopColor="#7fbdd8" /><stop offset="1" stopColor="#fbeecb" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#sc-sky)" />
      {[[300, 150, 1.2], [860, 110, 0.9], [1360, 180, 1.3]].map(([a, b, s]) => <path key={a} transform={\`translate(\${a} \${b}) scale(\${s})\`} d="M-110 24 a34 34 0 0 1 24 -54 a56 56 0 0 1 104 -8 a42 42 0 0 1 62 62Z" fill="#fff" opacity=".9" />)}
      <path d="M0 440 Q300 300 640 400 T1240 360 T1600 400 V900 H0Z" fill="#9CC98A" /><path d="M0 540 Q240 430 560 520 T1100 470 T1600 520 V900 H0Z" fill="#83B964" />
      <path d="M120 470 Q340 500 520 500 M980 474 Q1200 500 1500 486" stroke="#8d8f88" strokeWidth="13" strokeDasharray="20 5" fill="none" />
      {[[210, 420], [260, 432], [1390, 420], [1330, 436], [1180, 400]].map(([a, b]) => <g key={a} transform={\`translate(\${a} \${b})\`}><ellipse rx="16" ry="11" fill="#FFF9EA" /><circle cx="13" cy="-5" r="6" fill="#4b443c" /></g>)}
      <g transform="translate(1290 330)"><rect x="-60" y="0" width="120" height="70" fill="#fbf1dc" /><path d="M-76 4 L0 -52 L76 4Z" fill="#D9573B" /><rect x="-14" y="28" width="28" height="42" fill="#5b3a24" /></g>
      <path d="M0 660 Q400 560 820 620 T1600 610 V900 H0Z" fill="#6FA548" /><path d="M0 800 Q500 720 900 760 T1600 750 V900 H0Z" fill="#5b9139" />
      {!bare ? <g transform={\`translate(\${x} 0)\`}><Rail a={640} b={640} s={1.05} n={4} /><g transform="translate(900 580) scale(2.3)"><Sheep p={sheep('cyan')} /></g><Rail a={320} b={800} s={1.5} n={3} /><Rail a={1010} b={800} s={1.5} n={3} /><g transform="translate(640 620) scale(3.3)"><Sheep p={sheep('coral')} /></g><g transform="translate(1160 710) scale(3.7)"><Sheep p={sheep('gold')} /></g></g> : <><Rail a={60} b={720} n={4} s={1.2} /><Rail a={1000} b={730} n={4} s={1.2} /></>}
      {[80, 240, 520, 760, 1010, 1240, 1480].map((a, i) => <g key={a} transform={\`translate(\${a} \${850 + (i % 3) * 14})\`}><path d="M-12 20 l-6 -26 M0 20 v-32 M12 20 l6 -26" stroke="#3f7026" strokeWidth="7" strokeLinecap="round" /><circle cx={i % 2 ? 22 : -24} cy="-2" r="11" fill={i % 2 ? '#fff' : '#E98CA0'} /><circle cx={i % 2 ? 22 : -24} cy="-2" r="4.5" fill="#F2C14E" /></g>)}
    </g>
  )
}
`;export{e as default};