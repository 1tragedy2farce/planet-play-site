var e=`import type { CoverProps } from '../types'
import { Baseball, Bat } from './Ballgame'

/** A summer ballpark, and a ball on its way to hit a number. */
export function Cover({ bare, wide }: CoverProps) {
  return (
    <g>
      <rect width="1600" height="900" fill="#79bfe0" /><path d="M0 250Q160 190 300 236T620 200 900 240 1240 190 1600 236V500H0Z" fill="#fff" opacity=".55" />
      <path d="M0 330Q800 250 1600 330V600H0Z" fill="#28465e" />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 46 }, (_, i) => <circle key={\`\${r}-\${i}\`} cx={i * 36 + (r % 2) * 18} cy={352 + r * 34 - Math.sin((i / 46) * Math.PI) * 40} r="13" fill={['#e8b04b', '#c8372d', '#f3ead2', '#5aa0d6', '#7cc08a'][(i * 3 + r * 2) % 5]} opacity=".85" />))}
      <path d="M0 520Q800 450 1600 520V640H0Z" fill="#174a31" /><path d="M0 520Q800 450 1600 520" fill="none" stroke="#ffd45e" strokeWidth="12" />
      <rect y="600" width="1600" height="300" fill="#4c9b4f" />{[0, 1, 2, 3].map((i) => <path key={i} d={\`M\${i * 460 - 60} 600L\${i * 560 - 260} 900H\${i * 560 + 20}L\${i * 460 + 170} 600Z\`} fill="#5cae5b" />)}
      <path d="M1040 640L1500 900H580Z" fill="#c98b56" /><path d="M1040 655L640 900M1040 655L1440 900" stroke="#fff" strokeWidth="9" />
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}>
        <g transform="translate(610 140)"><rect x="40" y="250" width="26" height="250" fill="#23303c" /><rect x="394" y="250" width="26" height="250" fill="#23303c" /><rect width="460" height="270" rx="14" fill="#0c2b1c" stroke="#f3ead2" strokeWidth="12" />{[['LOWER', '#5aa0d6', 74], ['HIGHER', '#ee8d5b', 200]].map(([t, c, y]) => <g key={t}><rect x="30" y={(y as number) - 44} width="400" height="100" rx="8" fill="#07190f" /><text x="50" y={(y as number) + 24} fontFamily="var(--font-display)" fontWeight="600" fontSize="46" fill={c as string}>{t}</text><text x="410" y={(y as number) + 26} textAnchor="end" fontFamily="var(--font-display)" fontWeight="600" fontSize="58" fill="#ffd45e">?</text></g>)}</g>
        <path d="M1180 640Q1220 480 1330 330" stroke="#fff" strokeWidth="26" strokeLinecap="round" opacity=".5" strokeDasharray="2 46" />
        <g transform="translate(1350 286) scale(1.3)"><Baseball /></g>
        <g transform="translate(960 860) rotate(34) scale(1.02)"><Bat /></g>
      </g>}
    </g>
  )
}
`;export{e as default};