var e=`import type { PlayerView } from '../../../shared/protocol'
import type { CoverProps } from '../types'
import { Domino, GOLD, INK, King, LAPIS, RUBRIC, VELLUM } from './pieces'

const who = (colour: string) => ({ colour }) as PlayerView
/** A page of the great survey: gold leaf, a border of vines, a painted castle, and dominoes where the fields should be. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 270 : 0
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect width="1600" height="900" fill={VELLUM} />
      {Array.from({ length: 30 }, (_, i) => <path key={i} d={\`M\${(i * 617) % 1600} \${(i * 389 + 60) % 900} q30 -10 70 4\`} stroke="#c9b98e" strokeWidth="4" opacity=".5" fill="none" />)}
      <g transform={\`translate(0 \${wide ? -92 : 0})\`}><g fill="none" stroke={LAPIS} strokeWidth="11"><path d={wide ? 'M0 860 Q220 800 420 850 T840 850' : 'M0 860 Q220 830 420 850 T840 850'} />{[120, 330, 560].map((a, i) => <path key={a} d={\`M\${a} 836 q30 \${i % 2 ? -80 : -110} 90 -70 q10 40 -34 34\`} />)}</g>{[[190, 740], [410, 786], [640, 740], [80, 800]].map(([a, b], i) => <g key={a}><circle cx={a} cy={b} r="19" fill={i % 2 ? GOLD : RUBRIC} stroke={INK} strokeWidth="5" /><circle cx={a} cy={b} r="7" fill={VELLUM} /></g>)}</g>
      <g transform={\`translate(\${x} 0)\`}>
        <rect x="560" y="60" width="980" height="780" fill={RUBRIC} stroke={INK} strokeWidth="8" /><rect x="586" y="86" width="928" height="728" fill={GOLD} stroke={INK} strokeWidth="6" /><rect x="612" y="112" width="876" height="676" fill="#4f79ad" stroke={INK} strokeWidth="6" />
        {Array.from({ length: 11 }, (_, i) => <g key={i} fill={GOLD}><path transform={\`translate(\${650 + i * 80} 73) rotate(45)\`} d="M-7 -7 H7 V7 H-7Z" /><path transform={\`translate(\${650 + i * 80} 827) rotate(45)\`} d="M-7 -7 H7 V7 H-7Z" /></g>)}{Array.from({ length: 9 }, (_, i) => <g key={i} fill={GOLD}><path transform={\`translate(573 \${130 + i * 80}) rotate(45)\`} d="M-7 -7 H7 V7 H-7Z" /><path transform={\`translate(1527 \${130 + i * 80}) rotate(45)\`} d="M-7 -7 H7 V7 H-7Z" /></g>)}
        <clipPath id="dd-page"><rect x="615" y="115" width="870" height="670" /></clipPath>
        <g clipPath="url(#dd-page)">
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={640 + (i % 10) * 92 + (Math.floor(i / 10) % 2) * 46} cy={150 + Math.floor(i / 10) * 76} r="5" fill={GOLD} />)}
          <circle cx="1390" cy="210" r="56" fill={GOLD} stroke={INK} strokeWidth="6" />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={\`translate(1390 210) rotate(\${i * 30})\`} d="M-9 -66 L0 -100 L9 -66Z" fill={i % 2 ? RUBRIC : GOLD} stroke={INK} strokeWidth="4" />)}
          <path d="M600 520 Q760 400 960 480 T1500 440 V800 H600Z" fill="#7FA45A" stroke={INK} strokeWidth="6" />{[[680, 474], [740, 456], [1340, 468], [1420, 456]].map(([a, b]) => <g key={a}><path d={\`M\${a} \${b} v24\`} stroke="#5b3a20" strokeWidth="9" /><path d={\`M\${a! - 30} \${b} q-8 -36 18 -42 q12 -26 28 0 q26 8 14 42 q-30 14 -60 0Z\`} fill="#3F7040" stroke={INK} strokeWidth="5" /></g>)}
          <path d="M880 500 V310 H912 V278 H944 V310 H972 V210 H1088 V310 H1116 V278 H1148 V310 H1180 V500Z" fill="#EAD9B0" stroke={INK} strokeWidth="8" /><path d="M960 210 L1030 120 L1100 210Z" fill={RUBRIC} stroke={INK} strokeWidth="8" /><path d="M1030 120 V70" stroke={INK} strokeWidth="7" /><path d="M990 500 V420 Q1030 370 1070 420 V500Z" fill={INK} /><path d="M1016 250 h28 v44 h-28Z M906 350 h20 v36 h-20Z M1134 350 h20 v36 h-20Z" fill={INK} /><path d="M884 400 h40 M1140 440 h34 M980 340 h30 M1050 340 h30" stroke="#b79f6d" strokeWidth="6" />
          <path d="M600 620 Q1000 500 1500 600 V800 H600Z" fill="#5f8a45" stroke={INK} strokeWidth="6" />
        </g>
        {!bare && <>
          <g transform="translate(640 590) rotate(-4) scale(1.62)"><Domino n={18} /></g><g transform="translate(925 560) rotate(2) scale(1.62)"><Domino n={41} /></g><g transform="translate(1210 580) rotate(-3) scale(1.62)"><Domino n={47} /></g>
          <g transform="translate(790 640) scale(2.5)"><King p={who('gold')} /></g><g transform="translate(1340 640) scale(2.5)"><King p={who('cyan')} /></g>
        </>}
      </g>
    </g>
  )
}
`;export{e as default};