var e=`import { FACES } from './people'

export const CORAL = '#E4572E'
export const TEAL = '#1F6F78'
export const CREAM = '#FFF3DC'
export const SUN = '#F3A712'
export const BROWN = '#3E1F16'
const HAIR = { black: '#2E2730', brown: '#83502D', red: '#D2552B', yellow: '#F4C542', white: '#F4F1EA' }
const EYE = { brown: '#7A431C', blue: '#2C8AD0' }
const SKIN = ['#F2C9A1', '#C68A5B', '#F6D7B8', '#9A623C', '#E3AE80', '#7A4A2E']
const WEAR = ['#7A9E7E', '#C94B5B', '#5B6FA8', '#D98E3A', '#8B5A8C', '#4E9AA0']
const BACK = ['#F6C667', '#8CC7B8', '#F2A07B', '#B9CFE6']
const HATS = ['#2F7F79', '#B23A48', '#E9B44C', '#45598F', '#8F5B9A']

/** One person, about 116 x 132, centred on 0,0. All that can be asked about is easy to see. */
export function Portrait({ i, back = true }: { i: number; back?: boolean }) {
  const f = FACES[i]!
  const is = (k: (typeof f.has)[number]) => f.has.includes(k)
  const [hair, skin, hat] = [HAIR[f.hair], SKIN[(i * 5 + 1) % 6]!, HATS[i % 5]!]
  const line = { stroke: BROWN, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const
  const long = is('long'), curly = is('curly'), bald = is('bald')
  return (
    <g {...line}>
      {back && <rect x="-58" y="-66" width="116" height="132" fill={BACK[i % 4]} stroke="none" />}
      {long && <path d="M-38 -30 Q-52 20 -46 58 H46 Q52 20 38 -30Z" fill={hair} />}
      {curly && [[-36, -22], [-41, -4], [-38, 14], [36, -22], [41, -4], [38, 14]].map(([x, y]) => <circle key={\`\${x},\${y}\`} cx={x} cy={y} r="13" fill={hair} />)}
      <path d="M-54 66 Q-52 42 -24 40 H24 Q52 42 54 66Z" fill={WEAR[(i * 7 + 2) % 6]} /><path d="M-13 28 V44 Q0 54 13 44 V28Z" fill={skin} />
      <circle cx="-34" cy="0" r="8" fill={skin} /><circle cx="34" cy="0" r="8" fill={skin} />
      <path d="M-33 -14 Q-33 -46 0 -46 Q33 -46 33 -14 Q34 38 0 40 Q-34 38 -33 -14Z" fill={skin} />
      {bald ? <><path d="M-34 -14 Q-42 -6 -36 10 Q-30 4 -29 -16Z M34 -14 Q42 -6 36 10 Q30 4 29 -16Z" fill={hair} /><path d="M-12 -39 Q-4 -43 4 -42" stroke="#fff" opacity=".7" /></>
        : curly ? [[-29, -34], [-15, -44], [1, -48], [16, -44], [29, -34]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13.5" fill={hair} />)
          : long ? <path d="M-38 -8 Q-42 -52 0 -53 Q42 -52 38 -8 Q30 -20 26 -30 Q4 -20 -24 -31 Q-30 -18 -38 -8Z" fill={hair} />
            : <path d="M-36 2 Q-44 -50 0 -54 Q44 -50 36 2 L30 -4 Q32 -20 24 -29 Q8 -24 -22 -30 Q-31 -18 -30 -4Z" fill={hair} />}
      {is('beard') && <path d="M-33 -2 Q-35 48 0 52 Q35 48 33 -2 Q28 14 17 15 Q0 10 -17 15 Q-28 14 -33 -2Z" fill={hair} />}
      {[-13, 13].map((x) => <g key={x}><ellipse cx={x} cy="-7" rx="8.5" ry="8" fill="#fff" strokeWidth="2.2" /><circle cx={x} cy="-6" r="5.4" fill={EYE[f.eyes]} stroke="none" /><circle cx={x} cy="-6" r="2.3" fill="#1b1012" stroke="none" /><circle cx={x + 2} cy="-8.4" r="1.6" fill="#fff" stroke="none" /></g>)}
      <path d="M-20 -20 q7 -5 13 -1 M20 -20 q-7 -5 -13 -1" stroke={f.hair === 'white' ? '#b9b2a6' : f.hair === 'yellow' ? '#a87812' : hair} strokeWidth="4" fill="none" />
      {is('cheeks') && [-21, 21].map((x) => <ellipse key={x} cx={x} cy="9" rx="8.5" ry="6.5" fill="#EE5D5D" stroke="none" opacity=".8" />)}
      {is('freckles') && [[-25, 10], [-18, 13], [-12, 9], [25, 10], [18, 13], [12, 9], [-22, 17], [22, 17]].map(([x, y]) => <circle key={\`\${x},\${y}\`} cx={x} cy={y} r="1.9" fill={skin === '#7A4A2E' || skin === '#9A623C' ? '#3b2013' : '#9c5527'} stroke="none" />)}
      {is('nose') ? <path d="M-4 -4 Q-15 12 -9 16 Q0 21 9 16 Q15 12 4 -4" fill={skin} /> : <path d="M0 0 Q-5 9 2 10" fill="none" />}
      <path d="M-9 26 Q0 34 9 26Z" fill={is('beard') ? '#B8473F' : '#fff'} />
      {is('moustache') && <path d="M0 17 Q-10 11 -22 24 Q-10 27 0 22 Q10 27 22 24 Q10 11 0 17Z" fill={hair} />}
      {is('glasses') && <g fill="#fff3" stroke="#1b1012" strokeWidth="3.6"><circle cx="-14" cy="-7" r="13" /><circle cx="14" cy="-7" r="13" /><path d="M-27 -8 L-35 -11 M27 -8 L35 -11" /></g>}
      {is('earrings') && [-36, 36].map((x) => <g key={x}><path d={\`M\${x} 9 V14\`} stroke="#8a6410" /><circle cx={x} cy="19" r="6" fill={SUN} strokeWidth="2.4" /></g>)}
      {is('scarf') && <g fill={i % 2 ? '#D8413B' : '#4565B0'}><path d="M-32 42 Q0 58 32 42 L35 56 Q0 72 -35 56Z" /><path d="M12 54 L30 52 L32 68 H12Z" /><path d="M-22 48 l-2 12 M-8 51 l-1 13 M24 54 l1 12" stroke={CREAM} /></g>}
      {is('hat') && (i % 3 === 0 ? <><path d="M-30 -32 Q-30 -64 0 -64 Q30 -64 30 -32Z" fill={hat} /><path d="M-50 -31 Q0 -46 50 -31 Q48 -21 0 -28 Q-48 -21 -50 -31Z" fill={hat} /><path d="M-30 -38 Q0 -46 30 -38" stroke={CREAM} strokeWidth="5" fill="none" /></>
        : i % 3 === 1 ? <><path d="M-37 -26 Q-39 -62 0 -62 Q39 -62 37 -26Z" fill={hat} /><rect x="-41" y="-37" width="82" height="14" rx="7" fill={CREAM} /></>
          : <><path d="M-39 -29 Q-54 -58 0 -62 Q54 -58 39 -29 Q0 -38 -39 -29Z" fill={hat} /><path d="M-33 -31 Q8 -36 40 -30 Q34 -18 10 -25Z" fill={hat} /><circle cx="0" cy="-61" r="4.5" fill={hat} /></>)}
    </g>
  )
}
/** A photo with its name, 132 x 170, centred on 0,0. */
export const Photo = ({ i, size = 25 }: { i: number; size?: number }) => (
  <g><rect x="-66" y="-82" width="132" height="168" rx="5" fill="#fff" /><g transform="translate(0 -9)"><svg x="-58" y="-66" width="116" height="132" viewBox="-58 -66 116 132"><Portrait i={i} /></svg></g><text y={71 + size * 0.24} textAnchor="middle" fontSize={size} fontWeight="800" fill={BROWN}>{FACES[i]!.name}</text></g>
)
/** The back of a face that is flipped down. */
export const Down = () => <g><rect x="-66" y="-82" width="132" height="168" rx="5" fill="#8a4a35" /><rect x="-58" y="-74" width="116" height="152" rx="3" fill="none" stroke="#c77c58" strokeWidth="3" /><path d="M-26 -24 L26 28 M26 -24 L-26 28" stroke="#c77c58" strokeWidth="9" strokeLinecap="round" /></g>
`;export{e as default};