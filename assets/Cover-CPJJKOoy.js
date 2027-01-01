var e=`import type { CoverProps } from '../types'
import { Gull, Puffin, TURF } from './pieces'

/** A sea stack in the morning. Three puffins have just outnumbered two gulls, and one gull has run out of rock. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 185 : 110
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs><linearGradient id="so-sky" x2="0" y2="1"><stop stopColor="#79B4C6" /><stop offset=".7" stopColor="#D9E8DC" /><stop offset="1" stopColor="#FBEFC4" /></linearGradient><linearGradient id="so-sea" x2="0" y2="1"><stop stopColor="#4d92a6" /><stop offset="1" stopColor="#1E4C5F" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#so-sky)" /><circle cx="1330" cy="230" r="74" fill="#FFF6D6" />
      {[[330, 170, 1.1], [900, 130, 0.8], [1180, 300, 0.7]].map(([a, b, s]) => <path key={a} transform={\`translate(\${a} \${b}) scale(\${s})\`} d="M-130 20 Q-120 -14 -80 -10 Q-60 -48 -14 -34 Q24 -62 58 -24 Q110 -30 124 20Z" fill="#fff" opacity=".85" />)}
      {[[250, 330], [330, 290], [1000, 220], [1080, 170], [560, 300], [700, 180]].map(([a, b]) => <path key={a} d={\`M\${a! - 26} \${b! - 8} q13 -14 26 4 q13 -18 26 -4\`} fill="none" stroke="#3c5866" strokeWidth="6" />)}
      <path d="M0 520 L70 420 L170 410 L220 470 L330 480 L390 560 V640 H0Z" fill="#8DAFB0" /><path d="M1380 590 L1400 450 L1470 420 L1600 440 V640 H1380Z" fill="#8DAFB0" /><path d="M66 424 L170 412 L216 470 Q150 440 66 424Z M1398 452 L1470 420 L1600 440 V462 Q1500 440 1398 452Z" fill="#A9C08C" />
      <rect y="600" width="1600" height="300" fill="url(#so-sea)" />
      {[640, 690, 750, 820].map((y, i) => <path key={y} d={Array.from({ length: 14 }, (_, k) => \`M\${k * 130 + i * 37 - 60} \${y + (k % 3) * 9} q16 -11 32 0 t32 0\`).join(' ')} fill="none" stroke="#CFE6EA" strokeWidth="5" opacity={0.35 + i * 0.12} />)}
      <g transform={\`translate(\${x} 0)\`}>
        <ellipse cx="830" cy="832" rx="470" ry="38" fill="#fff" opacity=".55" /><ellipse cx="830" cy="838" rx="420" ry="26" fill="#fff" opacity=".7" />
        <path d="M452 566 L1206 566 L1180 640 L1196 720 L1150 860 H520 L478 740 L492 650Z" fill="#8c857a" /><path d="M930 566 H1206 L1180 640 L1196 720 L1150 860 H980 L1010 740 L960 660Z" fill="#6f695f" />
        {[520, 610, 700, 790, 880, 1060, 1120].map((a, i) => <path key={a} d={\`M\${a} \${610 + (i % 3) * 22} v\${120 + (i % 2) * 70} m22 -130 v\${70 + (i % 3) * 24}\`} stroke="#5b564e" strokeWidth="9" />)}
        {[[560, 700], [742, 764], [900, 690]].map(([a, b]) => <g key={a}><path d={\`M\${a! - 42} \${b} h84 l-12 16 h-60Z\`} fill="#a9a294" /><path d={\`M\${a! - 32} \${b} q32 -20 64 0Z\`} fill="#fff" opacity=".8" /></g>)}
        <path d="M424 556 Q440 520 520 530 Q820 496 1120 526 Q1220 520 1228 560 Q1220 604 1170 586 Q1120 628 1060 588 Q960 632 880 590 Q780 634 690 592 Q600 632 530 588 Q450 612 424 556Z" fill={TURF} /><path d="M440 548 Q820 510 1214 552" stroke="#A9C57C" strokeWidth="10" fill="none" />
        {[480, 660, 860, 1100].map((a, i) => <g key={a} transform={\`translate(\${a} \${556 + (i % 2) * 10})\`}><path d="M-14 12 l-5 -22 M0 12 v-28 M14 12 l5 -22" stroke="#557541" strokeWidth="6" /><circle cx="26" cy="2" r="9" fill="#F3B6C6" /><circle cx="38" cy="8" r="7" fill="#fff" /></g>)}
        {!bare && <>
          <g transform="translate(540 440) scale(2)"><Puffin /></g><g transform="translate(722 434) rotate(5) scale(2.05)"><Puffin /></g><g transform="translate(908 432) rotate(9) scale(2.1)"><Puffin /></g>
          <g transform="translate(1100 432) rotate(12) scale(2.05)"><Gull /></g>
          <g transform="translate(1310 560) rotate(48) scale(2)"><Gull air /></g>
          <path d="M1170 300 l26 -40 M1212 322 l44 -26 M1130 288 l4 -46" stroke="#fff" strokeWidth="13" />
          <path d="M1400 420 q24 20 26 52 M1432 396 q32 28 34 72" stroke="#fff" strokeWidth="9" fill="none" opacity=".9" />
          {[[1300, 700], [1376, 716], [1246, 726]].map(([a, b]) => <path key={a} d={\`M\${a} \${b} q10 26 0 34 q-10 -8 0 -34Z\`} fill="#fff" />)}
          <path d="M1204 780 q50 -34 104 0 t104 0" stroke="#fff" strokeWidth="11" fill="none" />
        </>}
      </g>
    </g>
  )
}
`;export{e as default};