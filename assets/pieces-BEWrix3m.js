var e=`export const RED = '#C5352B'
export const CREAM = '#FBF1DD'
export const NAVY = '#24344D'
export const WOOD = '#9A6A3C'
export const LEAF = '#5E8A54'

/** A turned wooden checker in a 100 x 100 box centred on 0,0. Kings are two high with a crown. */
export function Man({ side, king }: { side: 0 | 1; king?: boolean }) {
  const [face, rim, line] = side ? [CREAM, '#E3CFA6', '#8A6A3D'] : ['#3B3230', '#241D1C', '#0F0B0B']
  const cut = side ? '#C9AE7C' : '#77665F'
  const one = (y: number) => (
    <g transform={\`translate(0 \${y})\`}>
      <path d="M-40 0 V8 A40 38 0 0 0 40 8 V0Z" fill={rim} stroke={line} strokeWidth="3" />
      <ellipse rx="40" ry="38" fill={face} stroke={line} strokeWidth="3" />
      {Array.from({ length: 20 }, (_, i) => <path key={i} d="M0 -37 V-31" transform={\`rotate(\${i * 18})\`} stroke={cut} strokeWidth="4" />)}
      <circle r="26" fill="none" stroke={cut} strokeWidth="4" />
    </g>
  )
  return (
    <g>
      <ellipse cx="4" cy="12" rx="42" ry="38" fill="#000" opacity=".3" />
      {one(0)}
      {king ? <>{one(-13)}<path transform="translate(0 -13)" d="M-19 13 L-22 -12 L-10 0 L0 -18 L10 0 L22 -12 L19 13Z" fill="#E9B23F" stroke={side ? '#8A5A12' : '#F6DFA2'} strokeWidth="3" strokeLinejoin="round" /></>
        : <path d="M0 -13 L3.8 -4 L13 -4 L5.6 2 L8.4 11 L0 5.6 L-8.4 11 L-5.6 2 L-13 -4 L-3.8 -4Z" fill={cut} />}
    </g>
  )
}
/** Red gingham cloth, as a pattern to fill with. \`s\` is the size of one check. */
export const Gingham = ({ id, s = 44 }: { id: string; s?: number }) => (
  <pattern id={id} width={s * 2} height={s * 2} patternUnits="userSpaceOnUse"><rect width={s * 2} height={s * 2} fill={CREAM} /><rect width={s} height={s * 2} fill={RED} opacity=".5" /><rect width={s * 2} height={s} fill={RED} opacity=".5" /></pattern>
)
`;export{e as default};