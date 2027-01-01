var e=`export const CLOTH = '#2A1B14'
export const BONE = '#F0E0BF'
export const OCHRE = '#D9822B'
export const WOOD = '#A5632F'
export const DEEP = '#5E3117'
const GLASS = [['#2F9FB8', '#BFF0F5'], ['#D8462F', '#FFC4AE'], ['#E9B62F', '#FFF3C0'], ['#4E9A4B', '#CDF0BF'], ['#7A4FA3', '#E4CDF7'], ['#E8E4D6', '#FFFFFF']] as const

/** A bead of glass, 40 units across. */
export const Gem = ({ n }: { n: number }) => { const [a, b] = GLASS[((n * 7 + Math.floor(n / 3)) % 6 + 6) % 6]!; return <g><ellipse cx="2" cy="4" rx="19" ry="18" fill="#1d0d05" opacity=".45" /><circle r="18" fill={a} stroke="#2a1b14" strokeOpacity=".45" strokeWidth="2" /><path d="M-11 -4 A12 12 0 0 1 3 -12 Q-4 -6 -11 -4Z" fill={b} /><path d="M12 5 A13 13 0 0 1 -2 13 Q8 11 12 5Z" fill={b} opacity=".5" /></g> }
/** Where the k-th of n beads lies in a hollow \`w\` by \`h\`, in a loose spiral. */
export function lie(k: number, n: number, w: number, h: number, seed = 0) { const r = Math.sqrt((k + 0.5) / Math.max(n, 5)), t = k * 2.39996 + seed * 1.7; return { x: r * w * Math.cos(t), y: r * h * Math.sin(t) } }
/** Strips of mud cloth: bone-white marks on dark brown. One tile is 240 x 200. */
export const Cloth = ({ id }: { id: string }) => (
  <pattern id={id} width="240" height="200" patternUnits="userSpaceOnUse">
    <rect width="240" height="200" fill={CLOTH} />
    <g stroke={BONE} strokeWidth="6" fill="none" strokeLinecap="round">
      <path d="M8 26 L28 6 L48 26 L68 6 L88 26 L108 6 L128 26 L148 6 L168 26 L188 6 L208 26 L228 6" /><path d="M0 44 H240 M0 114 H240" />
      {[30, 90, 150, 210].map((x) => <path key={x} d={\`M\${x - 14} 65 L\${x + 14} 93 M\${x + 14} 65 L\${x - 14} 93\`} />)}{[0, 60, 120, 180, 240].map((x) => <circle key={x} cx={x} cy="79" r="5" fill={BONE} />)}
      {[20, 60, 100, 140, 180, 220].map((x) => <path key={x} d={\`M\${x} 130 V152 M\${x - 10} 168 H\${x + 10} M\${x} 184 V190\`} />)}
    </g>
  </pattern>
)
`;export{e as default};