var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'

/** A newsroom desk at midnight: the front page, a camera and a pot of red ink. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  return (
    <g>
      <defs><linearGradient id={id + 'b'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6b757d" /><stop offset="1" stopColor="#23272b" /></linearGradient><pattern id={id + 'd'} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3" fill="#000" opacity=".22" /></pattern></defs>
      <rect width="1600" height="900" fill={\`url(#\${id}b)\`} /><rect width="1600" height="900" fill={\`url(#\${id}d)\`} />
      <path d="M0 0H1600V60L0 200Z" fill="#d8232a" /><path d="M0 200L1600 60V84L0 230Z" fill="#ffe14a" />
      {[[80, 640, -16], [330, 800, 9], [1480, 780, 20], [1500, 260, -12]].map(([x, y, r], i) => <g key={i} transform={\`translate(\${x} \${y}) rotate(\${r})\`} opacity=".75"><rect x="-130" y="-170" width="260" height="340" fill="#d8d2be" /><path d="M-106 -140H106V-100H-106Z" fill="#4c4c48" />{[0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={\`M-106 \${-70 + k * 32}H106\`} stroke="#85857f" strokeWidth="9" />)}</g>)}
      {!bare && <g transform={wide ? 'translate(170 0)' : undefined}>
        <g transform="translate(860 470) rotate(-7)">
          <rect x="-300" y="-360" width="600" height="740" fill="#000" opacity=".35" transform="translate(14 20)" /><rect x="-300" y="-360" width="600" height="740" fill="#f8f4e8" />
          <text y="-262" textAnchor="middle" fontWeight="800" style={{ fontFamily: 'var(--font-display)' }} fontSize="42" fill="#d8232a" textLength="530">THE DAILY TWIST</text>
          <path d="M-270 -238H270M-270 -226H270" stroke="#1d1d1b" strokeWidth="5" />
          <text y="-104" textAnchor="middle" fontWeight="800" style={{ fontFamily: 'var(--font-display)' }} fontSize="46" fill="#1d1d1b" textLength="530">MAYOR MARRIES</text>
          <text y="16" textAnchor="middle" fontWeight="800" style={{ fontFamily: 'var(--font-display)' }} fontSize="62" fill="#1d1d1b" textLength="460">LAMP POST</text>
          <rect x="-270" y="50" width="290" height="290" fill="#85857f" /><path d="M-60 340V110M-86 110H-34L-42 70H-78Z" stroke="#1d1d1b" strokeWidth="12" fill="#f5f4ec" /><circle cx="-170" cy="160" r="42" fill="#f5f4ec" /><path d="M-212 146H-128L-138 96H-202Z" fill="#1d1d1b" /><path d="M-230 340Q-230 220 -170 214T-110 340Z" fill="#1d1d1b" /><path d="M-116 250L-64 236" stroke="#1d1d1b" strokeWidth="18" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={\`M44 \${66 + k * 38}H\${k === 7 ? 170 : 270}\`} stroke="#4c4c48" strokeWidth="11" />)}
        </g>
        <g transform="translate(1290 620) rotate(10)"><rect x="-150" y="-90" width="300" height="200" rx="22" fill="#1d1d1b" /><rect x="-150" y="-36" width="300" height="92" fill="#4c4c48" /><circle cy="12" r="78" fill="#c6c6be" /><circle cy="12" r="60" fill="#101213" /><circle cx="-18" cy="-8" r="16" fill="#fff" opacity=".7" /><rect x="-120" y="-124" width="80" height="40" fill="#4c4c48" /><circle cx="112" cy="-150" r="64" fill="#ffe14a" /><circle cx="112" cy="-150" r="40" fill="#fff" /><rect x="96" y="-92" width="32" height="20" fill="#c6c6be" /></g>
      </g>}
    </g>
  )
}
`;export{e as default};