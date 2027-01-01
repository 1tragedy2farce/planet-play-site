var e=`import type { CoverProps } from '../types'
import { Tome } from './Tome'

/** A library at night, where one book is making it all up. */
export function Cover({ bare, wide }: CoverProps) {
  const tints = ['#a9362f', '#27406b', '#4b6b45', '#c08a35', '#6b3a5c', '#8a5a3a', '#2f6a70']
  return (
    <g>
      <rect width="1600" height="900" fill="#2a1a12" />
      {[0, 1, 2, 3].map((r) => <g key={r}>{Array.from({ length: 34 }, (_, i) => { const h = 120 + ((i * 37 + r * 53) % 5) * 11; return <g key={i} transform={\`translate(\${i * 48} \${200 + r * 200})\`}><rect y={-h} width={40 + ((i * 7) % 3) * 3} height={h} fill={tints[(i * 5 + r * 3) % 7]} /><path d={\`M4 \${-h + 22}h34M4 \${-h + 32}h34M4 -20h34\`} stroke="#e9c777" strokeWidth="4" opacity=".7" /></g> })}<rect y={200 + r * 200} width="1600" height="24" fill="#6b4326" /></g>)}
      <rect width="1600" height="900" fill="#101626" opacity=".52" /><ellipse cx="1050" cy="400" rx="560" ry="460" fill="#ffd891" opacity=".2" />
      <path d="M0 760H1600V900H0Z" fill="#7a4a2a" /><path d="M0 760H1600" stroke="#a87043" strokeWidth="16" />
      {!bare && <g transform={wide ? 'translate(110 0)' : undefined}>
        <g transform="translate(1048 500)"><path d="M0 200Q-190 120 -390 168V-120Q-190 -170 0 -80Q190 -170 390 -120V168Q190 120 0 200Z" fill="#8f2e28" /><path d="M0 176Q-180 90 -366 136V-150Q-180 -196 0 -104Z" fill="#f6eeda" /><path d="M0 176Q180 90 366 136V-150Q180 -196 0 -104Z" fill="#efe3c4" /><path d="M0 -104V176" stroke="#b7a67d" strokeWidth="8" />
          <text x="-322" y="-52" fontFamily="var(--font-display)" fontWeight="600" fontSize="62" fill="#231b10" transform="skewY(3)">Blorf</text><path d="M-320 -14Q-180 -40 -40 8M-320 28Q-180 2 -40 50M-320 70Q-200 48 -110 68" stroke="#7a6c50" strokeWidth="11" fill="none" strokeLinecap="round" />
          <g transform="translate(184 -20)"><circle cx="-54" cy="-18" r="15" fill="#231b10" /><circle cx="54" cy="-26" r="15" fill="#231b10" /><path d="M-84 -58Q-54 -80 -26 -58M26 -70Q54 -92 84 -68" stroke="#231b10" strokeWidth="12" fill="none" strokeLinecap="round" /><path d="M-60 40Q10 96 74 24" stroke="#93332e" strokeWidth="16" fill="none" strokeLinecap="round" /></g></g>
        {[['z', 720, 230, -16], ['Q', 900, 180, 10], ['æ', 1090, 250, -6], ['?', 1250, 170, 14], ['w', 1420, 250, -10]].map(([t, x, y, r]) => <text key={t} transform={\`translate(\${x} \${y}) rotate(\${r})\`} textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize="120" fill="#e9c777">{t}</text>)}
        <g transform="translate(650 640) rotate(-6) scale(.8)"><Tome fill="#27406b" /></g>
      </g>}
    </g>
  )
}
`;export{e as default};