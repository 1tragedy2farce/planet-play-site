var e=`import type { CoverProps } from '../types'
import { Castle, Face, PINK, Shape, TINT, Treat } from './sweets'
import { COLOURS } from './trail'

/** Icing hills under a candyfloss sky, with the path running up to the castle. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 90 : 0
  const steps = Array.from({ length: 19 }, (_, i) => { const t = i / 18; return { x: 640 + dx + Math.sin(t * 5.6) * (330 - t * 190) + t * 440, y: 860 - t * 440, s: 1.5 - t * 0.95 } })
  return (
    <g>
      <defs><linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a3b8f" /><stop offset=".6" stopColor="#ff8fbf" /><stop offset="1" stopColor="#ffd9b0" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#st-sky)" />
      {[[260, 180, 1], [640, 110, 0.7], [1440, 190, 1.1]].map(([x, y, s]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${s})\`} fill="#ffe3ee" opacity=".85"><circle r="60" /><circle cx="70" cy="14" r="48" /><circle cx="-72" cy="16" r="44" /><rect x="-112" y="14" width="228" height="46" rx="23" /></g>)}
      <path d="M0 560 Q260 430 520 540 Q820 400 1090 470 Q1360 400 1600 520 V900 H0Z" fill="#ffc4dc" /><g transform={\`translate(\${1080 + dx} 470) scale(1.35)\`}><Castle /></g>
      <path d="M0 700 Q300 570 620 660 Q1000 540 1600 690 V900 H0Z" fill="#fff0f6" /><path d="M0 820 Q400 720 800 800 T1600 790 V900 H0Z" fill="#ffd9e8" />
      {steps.map((p, i) => [p, i] as const).reverse().map(([p, i]) => { const c = COLOURS[i % 6]!; return <g key={i} transform={\`translate(\${p.x} \${p.y}) scale(\${p.s})\`}><ellipse cy="9" rx="54" ry="30" fill="#7a4326" /><ellipse rx="54" ry="30" fill={i === 9 ? PINK : TINT[c]} stroke="#fff" strokeWidth="6" /><g transform="scale(.8 .5)">{i === 9 ? null : <Shape colour={c} />}</g></g> })}
      {[[1440, 700, 2.3, 'lollipop'], [350, 660, 1.9, 'candy cane'], [1330, 800, 1.5, 'gumdrop'], [180, 760, 1.6, 'lollipop']].map(([x, y, s, t]) => <g key={x} transform={\`translate(\${x} \${y}) scale(\${s})\`}><Treat picture={t as 'lollipop'} /></g>)}
      {!bare && <><g transform={\`translate(\${830 + dx} 330) rotate(-12) scale(.86)\`}><Face card={{ colour: 'blue', two: true }} /></g><g transform={\`translate(\${1000 + dx} 300) rotate(9) scale(.86)\`}><Face card={{ picture: 'plum' }} /></g></>}
    </g>
  )
}
`;export{e as default};