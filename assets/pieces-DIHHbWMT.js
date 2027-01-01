var e=`import type { ReactNode } from 'react'
import { PAINTINGS, type Space } from './engine'

export const GREEN = '#1E4A3C', DARK = '#0F211B', RED = '#7A1F2B', GILT = '#D9A94A', PALE = '#F2E6CB', INK = '#2A1A12', WOOD = '#5A3722'
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

/** Twenty-four small paintings of our own, each in a box of 120 x 90 from 0,0. */
const ART: ReactNode[] = [
  // Harbour at Low Tide
  <><rect width="120" height="90" fill="#E9C9A0" /><rect y="46" width="120" height="44" fill="#8FA6A0" /><path d="M0 66 Q40 56 70 68 T120 62 V90 H0Z" fill="#B79B6E" /><circle cx="92" cy="26" r="9" fill="#F3EAD0" /><path d="M20 62 L48 62 L42 70 H26Z M34 60 V24 L52 56 H34" fill="#7C3B2E" /><path d="M66 56 H92 L86 63 H71Z M78 55 V30 L66 53Z" fill="#2F4F5B" /></>,
  // The Blue Teapot
  <><rect width="120" height="90" fill="#D98A3D" /><rect y="58" width="120" height="32" fill="#F0DDB6" /><path d="M36 60 Q28 30 58 28 Q88 30 80 60 Q58 70 36 60Z" fill="#2C5AA0" /><path d="M80 40 Q100 34 96 22 M36 42 Q18 34 22 52 Q28 60 38 56" stroke="#2C5AA0" strokeWidth="6" fill="none" strokeLinecap="round" /><ellipse cx="58" cy="28" rx="13" ry="4" fill="#1D3D70" /><circle cx="58" cy="21" r="4" fill="#1D3D70" /><circle cx="98" cy="66" r="9" fill="#C23B2E" /></>,
  // Woman with a Heron
  <><rect width="120" height="90" fill="#C9D3B4" /><path d="M30 90 Q30 46 52 46 Q74 46 76 90Z" fill="#8E3B4F" /><circle cx="52" cy="32" r="13" fill="#E8C2A0" /><path d="M38 34 Q36 14 54 15 Q70 18 65 36 Q62 22 50 23 Q42 25 38 34Z" fill="#3A2218" /><path d="M96 90 V62 Q84 58 88 46 Q94 38 92 26 Q92 18 98 18 L112 22 L100 24 Q102 38 100 48 Q106 60 98 62" fill="#F4F1E6" stroke="#6B7A80" strokeWidth="1.5" /></>,
  // Four Red Roofs
  <><rect width="120" height="90" fill="#7FB0C6" /><path d="M0 62 Q60 46 120 60 V90 H0Z" fill="#6B8A46" />{range(4).map((i) => <g key={i} transform={\`translate(\${10 + i * 27} \${44 - (i % 2) * 8})\`}><rect y="10" width="21" height="22" fill="#F3E4C4" /><path d="M-3 11 L10 -4 L24 11Z" fill="#C2402F" /><rect x="8" y="18" width="6" height="14" fill="#4B3426" /></g>)}</>,
  // Nocturne for Tram Lines
  <><rect width="120" height="90" fill="#17213F" /><path d="M20 90 L58 48 M46 90 L62 48 M100 90 L66 48" stroke="#C9A55A" strokeWidth="2" />{range(6).map((i) => <rect key={i} x={i * 21 - 3} y={26 + (i % 3) * 7} width="17" height="34" fill="#0C1226" />)}{range(9).map((i) => <circle key={i} cx={8 + i * 13} cy={40 + (i % 3) * 6} r="2" fill="#F6D978" />)}<circle cx="94" cy="15" r="7" fill="#F1E8C9" /></>,
  // The Card Players' Cat
  <><rect width="120" height="90" fill="#6F4A34" /><rect y="58" width="120" height="32" fill="#356B4C" /><path d="M44 66 Q38 34 56 34 Q76 32 74 66Z" fill="#E0853A" /><path d="M46 38 L44 20 L54 28 H62 L71 20 L70 38 Q58 50 46 38Z" fill="#E0853A" /><path d="M52 34 h4 M62 34 h4 M74 62 Q92 58 88 44" stroke="#2A1A12" strokeWidth="2.5" fill="none" /><rect x="16" y="64" width="12" height="17" rx="2" fill="#fff" transform="rotate(-16 22 72)" /><rect x="92" y="62" width="12" height="17" rx="2" fill="#fff" transform="rotate(14 98 70)" /><circle cx="22" cy="72" r="3" fill="#C2402F" /></>,
  // Wheat, Late August
  <><rect width="120" height="90" fill="#6FA6C9" /><path d="M0 44 Q60 34 120 46 V90 H0Z" fill="#E2B23F" />{range(22).map((i) => <path key={i} d={\`M\${i * 6} 90 Q\${i * 6 + 5} 66 \${i * 6 + 2} \${52 + (i % 4) * 4}\`} stroke={i % 2 ? '#C48A22' : '#F4D06B'} strokeWidth="2.6" fill="none" />)}<path d="M20 18 q5 -5 9 0 q5 -5 9 0 M54 26 q4 -4 7 0 q4 -4 7 0" stroke="#1d2b38" strokeWidth="2" fill="none" /></>,
  // Portrait of a Clockmaker
  <><rect width="120" height="90" fill="#3C3226" /><path d="M28 90 Q30 58 60 58 Q90 58 92 90Z" fill="#23303B" /><ellipse cx="60" cy="38" rx="15" ry="19" fill="#E3B68F" /><path d="M45 34 Q44 14 60 15 Q77 14 75 34 Q70 24 60 24 Q50 24 45 34Z M50 48 Q60 66 70 48 Q60 54 50 48Z" fill="#CFC7BA" /><circle cx="53" cy="37" r="5" fill="none" stroke="#D9A94A" strokeWidth="1.8" /><circle cx="67" cy="37" r="5" fill="none" stroke="#D9A94A" strokeWidth="1.8" /><circle cx="98" cy="28" r="14" fill="#F2E6CB" stroke="#D9A94A" strokeWidth="3" /><path d="M98 20 V28 L104 31" stroke="#2A1A12" strokeWidth="2" fill="none" /></>,
  // Composition with Yellow Square
  <><rect width="120" height="90" fill="#EFE8D8" /><rect x="14" y="12" width="40" height="40" fill="#F0BE2E" /><rect x="60" y="30" width="46" height="12" fill="#262626" /><rect x="68" y="50" width="26" height="28" fill="#C2402F" /><path d="M8 72 L108 10" stroke="#2C5AA0" strokeWidth="5" /><circle cx="34" cy="70" r="9" fill="none" stroke="#262626" strokeWidth="4" /></>,
  // The Swimmers
  <><rect width="120" height="90" fill="#2F8FA3" />{range(6).map((i) => <path key={i} d={\`M0 \${10 + i * 15} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0\`} stroke="#8FD0D6" strokeWidth="2.5" fill="none" />)}{[[30, 30, '#E8B48C'], [70, 52, '#B87A52'], [96, 24, '#F0C9A6']].map(([x, y, c]) => <g key={x as number} fill={c as string}><circle cx={x} cy={y} r="6" /><path d={\`M\${Number(x) - 5} \${Number(y) + 4} l-16 12 l3 4 l18 -11Z M\${Number(x) + 5} \${Number(y) - 2} l12 -10 l3 3 l-12 10Z\`} /></g>)}</>,
  // Orchard in Snow
  <><rect width="120" height="90" fill="#B8C4D6" /><path d="M0 56 Q50 46 120 58 V90 H0Z" fill="#F7F8FA" />{range(5).map((i) => <g key={i} transform={\`translate(\${14 + i * 23} \${62 - (i % 2) * 8})\`} stroke="#3F3230" strokeWidth="2.6" fill="none" strokeLinecap="round"><path d="M0 14 V-12 M0 -2 L-9 -14 M0 -5 L9 -16 M-5 -9 L-6 -17" /><path d="M-9 -15 h5 M6 -17 h6 M-2 -13 h5" stroke="#fff" /></g>)}</>,
  // Still Life with Lobster
  <><rect width="120" height="90" fill="#2B2A33" /><rect y="56" width="120" height="34" fill="#D8C7A3" /><ellipse cx="60" cy="62" rx="46" ry="11" fill="#F3F1EA" /><path d="M40 60 Q52 44 74 52 Q88 56 92 62 Q74 68 58 66 Q44 66 40 60Z" fill="#D4412A" /><path d="M44 56 Q30 50 26 38 Q36 36 42 46 M50 50 Q42 38 48 26 Q56 32 54 46 M90 60 L104 52 M90 62 L106 62" stroke="#D4412A" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M96 56 Q90 34 98 22 H104 Q112 34 106 56Z" fill="#4E7A4B" /><circle cx="24" cy="64" r="8" fill="#F0C53A" /></>,
  // The Lighthouse Keeper's Daughter
  <><rect width="120" height="90" fill="#F0B99A" /><rect y="60" width="120" height="30" fill="#3E6C86" /><path d="M78 64 L82 22 H96 L100 64Z" fill="#F7F1E4" /><path d="M81 34 H97.5 L98.5 46 H80Z" fill="#C2402F" /><path d="M80 22 L89 11 L98 22Z" fill="#33405A" /><path d="M70 66 Q90 56 112 68 V90 H60Z" fill="#6B5B4B" /><path d="M28 82 L34 50 H46 L52 82Z" fill="#F4E9C6" /><circle cx="40" cy="42" r="8" fill="#E2AE86" /><path d="M33 40 Q36 28 48 34 Q60 40 62 32 Q58 48 46 42Z" fill="#8E4A22" /></>,
  // Study of an Umbrella
  <><rect width="120" height="90" fill="#D9D4C6" /><path d="M18 48 Q22 14 60 12 Q98 14 102 48 Q92 40 81 48 Q71 40 60 48 Q49 40 39 48 Q28 40 18 48Z" fill="#3A3F52" /><path d="M60 12 V74 Q60 82 68 82 Q76 82 76 74" stroke="#6B4A2E" strokeWidth="4" fill="none" /><path d="M60 14 Q42 26 39 47 M60 14 Q78 26 81 47" stroke="#6E748C" strokeWidth="1.6" fill="none" /></>,
  // Bridge at Six in the Evening
  <><rect width="120" height="90" fill="#E98F5A" /><circle cx="60" cy="40" r="15" fill="#F9DD8C" /><path d="M0 40 H120 V50 H112 Q104 66 92 50 H72 Q60 70 48 50 H28 Q16 66 8 50 H0Z" fill="#4A3049" /><rect y="66" width="120" height="24" fill="#7B4A66" /><path d="M44 74 h32 M50 80 h20 M54 86 h12" stroke="#F9DD8C" strokeWidth="2.6" /></>,
  // Sunflower, Alone
  <><rect width="120" height="90" fill="#8FC0B0" /><path d="M60 46 Q66 70 58 90" stroke="#4C7A35" strokeWidth="5" fill="none" /><path d="M62 70 Q82 58 88 72 Q74 82 62 72Z" fill="#4C7A35" />{range(14).map((i) => <ellipse key={i} cx="60" cy="17" rx="5" ry="13" fill={i % 2 ? '#F2B824' : '#E39A17'} transform={\`rotate(\${i * 25.7} 60 38)\`} />)}<circle cx="60" cy="38" r="12" fill="#5B3318" /></>,
  // The Accordionist
  <><rect width="120" height="90" fill="#B8433A" /><path d="M30 90 Q32 50 60 50 Q88 50 90 90Z" fill="#23304A" /><circle cx="60" cy="33" r="13" fill="#E6B98E" /><path d="M44 28 Q48 12 62 14 Q78 14 78 26 L44 30Z" fill="#23231F" /><path d="M54 40 Q60 44 66 40" stroke="#23231F" strokeWidth="2.6" fill="none" /><path d="M34 58 L42 54 V82 L34 86Z M86 58 L78 54 V82 L86 86Z" fill="#F2E6CB" />{range(6).map((i) => <path key={i} d={\`M\${43 + i * 6} \${55 + (i % 2) * 3} V\${82 - (i % 2) * 3}\`} stroke={i % 2 ? '#D9A94A' : '#8C2130'} strokeWidth="5.4" />)}</>,
  // Three Moons over Marsh
  <><rect width="120" height="90" fill="#3A5A6B" /><rect y="54" width="120" height="36" fill="#24403F" />{[[28, 22, 9], [62, 14, 6], [92, 28, 12]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#F0E7C4" /><ellipse cx={x} cy={90 - y! * 0.7} rx={r} ry="2.6" fill="#F0E7C4" opacity=".5" /></g>)}{range(12).map((i) => <path key={i} d={\`M\${6 + i * 10} 90 q2 -16 \${i % 2 ? 4 : -4} -\${24 + (i % 3) * 5}\`} stroke="#7D9A5B" strokeWidth="2" fill="none" />)}</>,
  // Interior with Green Door
  <><rect width="120" height="90" fill="#E7C78B" /><path d="M0 68 H120 V90 H0Z" fill="#9C5B35" /><rect x="66" y="18" width="30" height="52" fill="#2F7A55" /><path d="M71 24 h20 v18 h-20Z M71 46 h20 v18 h-20Z" fill="none" stroke="#1E5239" strokeWidth="2" /><circle cx="90" cy="45" r="2" fill="#F0C53A" /><rect x="14" y="22" width="30" height="22" fill="#BFDCE8" stroke="#fff" strokeWidth="3" /><path d="M24 76 V56 H42 V76 M24 60 H42 M24 56 V46" stroke="#5B3318" strokeWidth="3.4" fill="none" /></>,
  // Regatta
  <><rect width="120" height="90" fill="#BFE0EA" /><rect y="56" width="120" height="34" fill="#2A6F97" />{[['#E3573F', 14], ['#F4F1E6', 38], ['#F0BE2E', 62], ['#3F8F62', 86]].map(([c, x], i) => <g key={x} transform={\`translate(\${x} \${i % 2 ? 8 : 0})\`}><path d="M10 14 L24 54 H10Z M8 20 L-3 54 H8Z" fill={c as string} /><path d="M-4 57 H26 L20 64 H2Z" fill="#33271F" /></g>)}<path d="M4 78 h22 M44 84 h30 M88 78 h24" stroke="#8FC6DD" strokeWidth="2.6" /></>,
  // The Astronomer's Lunch
  <><rect width="120" height="90" fill="#1D2A4A" />{range(16).map((i) => <circle key={i} cx={(i * 37) % 118} cy={(i * 23) % 46} r={i % 4 ? 1 : 1.9} fill="#F6EBC0" />)}<path d="M20 60 L70 22 L80 34 L30 70Z" fill="#C9A55A" /><path d="M70 22 L84 14 L94 27 L80 34Z" fill="#E3C27A" /><path d="M50 58 L40 90 M52 58 L68 90" stroke="#8A6A3A" strokeWidth="4" /><rect y="74" width="120" height="16" fill="#6B4A34" /><path d="M84 74 Q84 62 96 62 Q108 62 108 74Z" fill="#D8A25A" /><circle cx="74" cy="70" r="5" fill="#C2402F" /></>,
  // Cathedral of Rain
  <><rect width="120" height="90" fill="#7C8794" /><path d="M36 90 V44 L46 16 L56 44 V40 H66 V44 L76 16 L86 44 V90Z" fill="#4A5361" /><circle cx="61" cy="54" r="7" fill="#E3B24A" /><path d="M54 90 V76 Q61 66 68 76 V90Z" fill="#2A2F39" />{range(26).map((i) => <path key={i} d={\`M\${(i * 29) % 124} \${(i * 17) % 80} l-4 13\`} stroke="#CBD5DF" strokeWidth="1.5" opacity=".8" />)}</>,
  // Dancer Resting
  <><rect width="120" height="90" fill="#C98F88" /><rect y="66" width="120" height="24" fill="#8E5A4A" /><path d="M46 50 Q22 58 20 68 Q56 78 82 66 Q72 52 58 50Z" fill="#F7EFE8" /><path d="M46 52 Q44 34 54 32 Q64 34 60 52Z" fill="#2F4F5B" /><circle cx="56" cy="23" r="8" fill="#EBC3A2" /><path d="M48 22 Q50 11 60 14 Q66 18 63 24 Q58 17 48 22Z" fill="#3A2218" /><circle cx="60" cy="11" r="4" fill="#3A2218" /><path d="M70 66 L98 62 L110 70 M52 38 Q36 44 40 56" stroke="#EBC3A2" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  // Untitled (Pears)
  <><rect width="120" height="90" fill="#EDE6D2" /><path d="M0 62 H120 V90 H0Z" fill="#4F6A74" />{[[30, '#C7B23C'], [58, '#8FA23F'], [88, '#D08A3A']].map(([x, c]) => <g key={x} transform={\`translate(\${x} 58)\`}><path d="M0 -34 Q-6 -20 -12 -8 Q-16 12 0 13 Q16 12 12 -8 Q6 -20 0 -34Z" fill={c as string} /><path d="M0 -33 Q1 -39 5 -41" stroke="#4B3426" strokeWidth="2.6" fill="none" /></g>)}</>,
]
/** A painting in its gilded frame, centred on 0,0. The width is that of the canvas. */
export function Framed({ of, w = 120, lot }: { of: number; w?: number; lot?: ReactNode }) {
  return (
    <g transform={\`scale(\${w / 120})\`}><title>{PAINTINGS[of]}</title>
      <rect x="-69" y="-52" width="142" height="112" fill="#000" opacity=".35" /><rect x="-71" y="-56" width="142" height="112" rx="3" fill={GILT} /><rect x="-71" y="-56" width="142" height="112" rx="3" fill="none" stroke="#8A6420" strokeWidth="2" /><rect x="-66" y="-51" width="132" height="102" fill="none" stroke="#F6DDA0" strokeWidth="2" />
      {[[-66, -51], [66, -51], [-66, 51], [66, 51]].map(([x, y]) => <path key={\`\${x}\${y}\`} d="M0 -6 L6 0 L0 6 L-6 0Z" fill="#F6DDA0" stroke="#8A6420" transform={\`translate(\${x} \${y})\`} />)}
      <svg x="-60" y="-45" width="120" height="90" viewBox="0 0 120 90">{ART[of]}</svg><rect x="-60" y="-45" width="120" height="90" fill="none" stroke="#5B3F12" strokeWidth="2" />{lot}
    </g>
  )
}
export const Gavel = () => <g><rect x="-22" y="-20" width="30" height="17" rx="4" fill={WOOD} stroke="#2A1A12" strokeWidth="2" transform="rotate(-38 -7 -11)" /><path d="M1 -3 L20 18" stroke="#8A5A36" strokeWidth="6" strokeLinecap="round" /><rect x="-24" y="16" width="30" height="7" rx="3" fill={WOOD} stroke="#2A1A12" strokeWidth="2" /></g>
/** The picture of a space, around 0,0 in a box of about 50 x 44. */
export function Sign({ kind }: { kind: Space['kind'] }) {
  const coin = (x: number, y: number) => <g transform={\`translate(\${x} \${y})\`}><circle r="9" fill={GILT} stroke="#8A6420" strokeWidth="1.6" /><text y="4.4" textAnchor="middle" fontSize="12" fontWeight="800" fill="#5B3F12" fontFamily="var(--font-body)">$</text></g>
  const pic = (x: number, y: number) => <g transform={\`translate(\${x} \${y})\`}><rect x="-13" y="-10" width="26" height="20" fill={GILT} stroke="#8A6420" /><rect x="-9.5" y="-6.5" width="19" height="13" fill="#7FB0C6" /><path d="M-9 6 L-2 -1 L3 4 L6 1 L9 6Z" fill="#4F7A45" /></g>
  const arrow = <path d="M-7 0 H4 M0 -5 L6 0 L0 5" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  if (kind === 'bank') return <Gavel />
  if (kind === 'private') return <g>{pic(12, 8)}<g transform="translate(-8 -6) scale(.72)"><Gavel /></g></g>
  if (kind === 'collect') return <g>{coin(-13, 2)}<rect x="2" y="-12" width="17" height="24" rx="3" fill={PALE} stroke={RED} strokeWidth="2" /><text x="10.5" y="5" textAnchor="middle" fontSize="13" fontWeight="800" fill={RED} fontFamily="var(--font-body)">?</text></g>
  if (kind === 'inherit') return <g><path d="M-16 -14 H12 Q18 -14 18 -8 V-4 H10 V14 H-10 V-6 H-22 Q-22 -14 -16 -14Z" fill={PALE} stroke={INK} strokeWidth="2" /><path d="M-5 -6 H6 M-5 0 H6 M-5 6 H3" stroke={INK} strokeWidth="1.8" /><circle cx="6" cy="11" r="5" fill={RED} /></g>
  if (kind === 'raid') return <g>{coin(-18, 0)}{arrow}{pic(20, 0)}</g>
  if (kind === 'offer') return <g>{coin(-18, 0)}{arrow}{pic(20, 0)}</g>
  return <g>{pic(-15, 0)}<g transform="translate(5 0)">{arrow}</g>{coin(21, 0)}</g>
}
/** The back or the front of a value card, centred on 0,0. */
export const Value = ({ v, h = 40 }: { v?: number; h?: number }) => <g transform={\`scale(\${h / 40})\`}><rect x="-14" y="-20" width="28" height="40" rx="4" fill={v === undefined ? RED : v ? PALE : '#2B2B2B'} stroke={GILT} strokeWidth="2" />{v === undefined ? <text y="6" textAnchor="middle" fontSize="18" fontWeight="800" fill={GILT} fontFamily="var(--font-body)">?</text> : v ? <><text y="3" textAnchor="middle" fontSize="15" fontWeight="800" fill={RED} fontFamily="var(--font-body)">\${v}</text><text y="13" textAnchor="middle" fontSize="6.6" fontWeight="700" fill={RED} fontFamily="var(--font-body)">million</text></> : <text y="3" textAnchor="middle" fontSize="6" fontWeight="800" fill="#F08A7A" fontFamily="var(--font-body)" transform="rotate(-24)">FORGERY</text>}</g>
export const Damask = ({ id }: { id: string }) => <pattern id={id} width="90" height="110" patternUnits="userSpaceOnUse"><rect width="90" height="110" fill={GREEN} /><g fill="#2A5C4B" opacity=".75">{[[45, 55], [0, 0], [90, 0], [0, 110], [90, 110]].map(([x, y]) => <path key={\`\${x}\${y}\`} transform={\`translate(\${x} \${y})\`} d="M0 -38 Q14 -24 6 -12 Q22 -18 24 -2 Q14 6 6 2 Q12 18 0 32 Q-12 18 -6 2 Q-14 6 -24 -2 Q-22 -18 -6 -12 Q-14 -24 0 -38Z" />)}</g></pattern>
`;export{e as default};