var e=`import type { CoverProps } from '../types'
import { BROWN, CORAL, CREAM, Photo, Portrait, SUN, TEAL } from './pieces'

/** A photo booth on a 1970s pier, curtain half open, with strips of pictures drying outside. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 270 : 0
  const strip = (faces: number[], tx: number, ty: number, r: number) => <g key={tx} transform={\`translate(\${tx} \${ty}) rotate(\${r})\`}><rect x="-74" y="-300" width="148" height="620" rx="6" fill="#fff" stroke={BROWN} strokeWidth="5" />{faces.map((f, k) => <svg key={f} x="-62" y={-288 + k * 150} width="124" height="141" viewBox="-58 -66 116 132"><Portrait i={f} /></svg>)}</g>
  return (
    <g>
      <rect width="1600" height="900" fill={TEAL} />
      {[[560, '#7A1F1A'], [480, CORAL], [390, SUN], [300, CREAM]].map(([r, c]) => <circle key={r} cx={x + 1010} cy="620" r={r as number} fill={c as string} />)}
      {[0, 1, 2].map((i) => <g key={i} fill="none" strokeWidth="46" stroke={['#7A1F1A', CORAL, SUN][i]}><path d={\`M0 \${640 + i * 46} H\${x + 1010 - 560 + i * 90}\`} /></g>)}
      <path d="M0 800 H1600 V900 H0Z" fill="#6b3a26" /><path d="M0 800 H1600 V814 H0Z" fill="#a3603c" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={\`M\${i * 145} 814 L\${i * 190 - 220} 900\`} stroke="#4a2618" strokeWidth="5" />)}
      <g transform={\`translate(\${x + 830} 0)\`} stroke={BROWN} strokeWidth="7" strokeLinejoin="round">
        <rect x="-250" y="130" width="560" height="690" rx="26" fill={CORAL} /><rect x="-290" y="70" width="640" height="130" rx="30" fill={CREAM} />
        {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={-262 + i * 49} cy="92" r="9" fill={i % 2 ? SUN : '#FFE9A8'} strokeWidth="3" />)}{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={-262 + i * 49} cy="178" r="9" fill={i % 2 ? '#FFE9A8' : SUN} strokeWidth="3" />)}
        {[-170, -60, 50, 160, 262].map((a, i) => <g key={a} transform={\`translate(\${a - 12} 135)\`}><circle r="25" fill={[TEAL, CORAL, SUN, TEAL, CORAL][i]} strokeWidth="5" />{i === 2 ? <><circle r="11" fill={CREAM} strokeWidth="4" /></> : <path d="M-10 -8 q10 -12 18 -1 q2 8 -7 11 v5 M1 14 v1" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />}</g>)}
        <rect x="-200" y="230" width="330" height="520" fill="#2b1512" />
        <clipPath id="pb-door"><rect x="-200" y="230" width="330" height="520" /></clipPath><g clipPath="url(#pb-door)">
        {!bare && <g transform="translate(-52 500) scale(1.95)"><Portrait i={2} back={false} /></g>}
        {!bare && <g transform="translate(46 545) scale(1.75)"><Portrait i={3} back={false} /></g>}</g>
        <path d="M-200 636 H130 V750 H-200Z" fill="#a83c22" />
        <path d="M-206 226 H-84 Q-96 440 -128 560 Q-116 660 -140 756 H-206Z" fill={SUN} /><path d="M-176 232 Q-172 500 -184 750 M-140 232 Q-146 460 -164 560 Q-158 660 -168 750 M-110 232 Q-120 440 -146 556" fill="none" stroke="#b46f08" strokeWidth="6" />
        <rect x="160" y="250" width="116" height="180" rx="10" fill="#2b1512" /><rect x="176" y="266" width="84" height="66" fill={CREAM} strokeWidth="4" /><rect x="176" y="346" width="84" height="66" fill={CREAM} strokeWidth="4" /><rect x="176" y="470" width="84" height="22" rx="8" fill="#2b1512" /><circle cx="218" cy="540" r="20" fill={SUN} />
      </g>
      {strip([5, 11, 18, 13], x + 1330, 470, 7)}{strip([14, 7, 0, 21], x + (wide ? 1180 : 420), 520, wide ? -4 : -9)}
      {!bare && !wide && <g transform="translate(180 610) rotate(-7) scale(1.5)"><Photo i={16} size={26} /></g>}
    </g>
  )
}
`;export{e as default};