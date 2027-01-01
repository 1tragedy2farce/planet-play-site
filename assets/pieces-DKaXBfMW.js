var e=`import { darken, inkOn } from '../../../ui/colour'
import { groupOf, SPACES } from './city'

export const NIGHT = '#10313b'
export const DEEP = '#081d25'
export const BRASS = '#d8a94b'
export const CREAM = '#f6ead0'
export const INK = '#12252c'
export const HOUSE = '#2f8a5b'
export const HOTEL = '#b8352f'

export const TINT: Record<string, string> = { brown: '#8d5b3b', sky: '#86cbdc', pink: '#cf5f97', orange: '#e2873a', red: '#c5403a', yellow: '#ecc94b', green: '#3b9460', blue: '#345fb0', railroad: '#27333a', utility: '#8f9aa0' }
export const tintOf = (i: number) => TINT[groupOf(i)] ?? BRASS

/** The one word or two lines a space is known by. */
export const lines = (name: string): string[] => {
  const w = name.split(' ')
  if (w.length < 3) return w
  return name === 'Go to Jail' ? ['Go to', 'Jail'] : [w.slice(0, -1).join(' '), w.at(-1)!]
}
/** One line of lettering, squeezed only when it would be too wide. */
export const Line = ({ x, y, w, size, fill = INK, children }: { x: number; y: number; w: number; size: number; fill?: string; children: string }) => {
  const wide = children.length * size * 0.58 > w
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill={fill} {...(wide ? { textLength: w, lengthAdjust: 'spacingAndGlyphs' as const } : {})}>{children}</text>
}

/* Small marks, each about 40 across and centred on 0,0. */
export const House = () => <path d="M-8 9 V-2 L0 -10 L8 -2 V9Z" fill={HOUSE} stroke="#f4fff5" strokeWidth="2" strokeLinejoin="round" />
export const Hotel = () => <g stroke="#fff3e4" strokeWidth="2" strokeLinejoin="round"><path d="M-22 10 V-4 H-13 V-10 H13 V-4 H22 V10Z" fill={HOTEL} /><path d="M-13 1 H13" strokeDasharray="4 4" /></g>
export const Buildings = ({ n, down }: { n: number; down?: boolean }) => n === 5 ? <g transform={down ? 'rotate(90)' : undefined}><Hotel /></g> : <>{Array.from({ length: n }, (_, k) => { const o = (k - (n - 1) / 2) * 19; return <g key={k} transform={down ? \`translate(0 \${o})\` : \`translate(\${o} 0)\`}><House /></g> })}</>
export const Train = ({ fill = INK }: { fill?: string }) => <g fill={fill}><path d="M-22 10 V-12 H-4 V-2 H12 Q22 0 22 10Z" /><rect x="7" y="-12" width="7" height="11" /><circle cx="-13" cy="13" r="6" /><circle cx="2" cy="13" r="6" /><circle cx="15" cy="14" r="5" /><rect x="-17" y="-8" width="8" height="8" fill="#f6ead0" /></g>
export const Bulb = ({ fill = INK }: { fill?: string }) => <g fill={fill}><path d="M0 -18 A14 14 0 0 1 8 7 V11 H-8 V7 A14 14 0 0 1 0 -18Z" /><rect x="-7" y="13" width="14" height="4" rx="2" /><path d="M-4 -4 L0 1 L4 -4" stroke="#f6ead0" strokeWidth="3" fill="none" /></g>
export const Tap = ({ fill = INK }: { fill?: string }) => <g fill={fill}><path d="M-20 -7 H8 Q18 -6 18 6 H8 Q8 2 4 2 H-20Z" /><rect x="-7" y="-17" width="6" height="11" /><rect x="-14" y="-20" width="20" height="5" rx="2" /><path d="M13 9 Q19 18 13 20 Q7 18 13 9Z" fill="#3d8fb0" /></g>
export const Query = ({ fill = INK }: { fill?: string }) => <g><path d="M0 -20 L20 0 L0 20 L-20 0Z" fill={fill} /><text y="10" textAnchor="middle" fontSize="28" fontWeight="800" fill={CREAM}>?</text></g>
export const Chest = ({ fill = INK }: { fill?: string }) => <g fill={fill}><path d="M-19 -2 V-6 Q-19 -15 -10 -15 H10 Q19 -15 19 -6 V-2Z" /><rect x="-19" y="1" width="38" height="15" /><rect x="-4" y="-6" width="8" height="12" rx="2" fill={BRASS} /></g>
export const Ring = ({ fill = INK }: { fill?: string }) => <g><circle cy="5" r="12" fill="none" stroke={fill} strokeWidth="5" /><path d="M-9 -16 H9 L0 -5Z" fill={fill} /></g>
export const Coins = ({ fill = INK }: { fill?: string }) => <g fill={fill}>{[12, 4, -4, -12].map((y, i) => <ellipse key={y} cx={i % 2 ? 2 : -2} cy={y} rx="16" ry="5.500" stroke={CREAM} strokeWidth="1.500" />)}</g>

export function Mark({ i, fill }: { i: number; fill?: string }) {
  const s = SPACES[i]!
  const p = fill ? { fill } : {}
  switch (s.kind) {
    case 'railroad': return <Train {...p} />
    case 'utility': return s.name.startsWith('Water') ? <Tap {...p} /> : <Bulb {...p} />
    case 'chance': return <Query {...p} />
    case 'chest': return <Chest {...p} />
    case 'luxury-tax': return <Ring {...p} />
    case 'income-tax': return <Coins {...p} />
    default: return null
  }
}

/** The rents of a deed as label and amount. \`top\` is the number of houses before a hotel. */
export const rents = (i: number, top: number): [string, string][] => {
  const s = SPACES[i]!
  if (s.kind === 'street') return [['Rent', \`$\${s.rent[0]}\`], ...[1, 2, 3, 4].slice(0, top).map((n): [string, string] => [\`\${n} house\${n > 1 ? 's' : ''}\`, \`$\${s.rent[n as 1]}\`]), ['Hotel', \`$\${s.rent[5]}\`]]
  if (s.kind === 'railroad') return [['1 railroad', '$25'], ['2 railroads', '$50'], ['3 railroads', '$100'], ['4 railroads', '$200']]
  return [['1 utility', '4 x throw'], ['2 utilities', '10 x throw']]
}

/** A stepped tower like those of the thirties, \`h\` tall, standing on y 0. */
export function Tower({ x, w, h, fill, lit = '#ffd98a', seed = 1, spire }: { x: number; w: number; h: number; fill: string; lit?: string; seed?: number; spire?: boolean }) {
  const cols = Math.max(2, Math.floor(w / 26))
  const gap = w / cols
  return (
    <g transform={\`translate(\${x} 0)\`}>
      {spire && <path d={\`M\${w / 2} \${-h - 90} L\${w / 2 + 6} \${-h - 40} H\${w / 2 - 6}Z\`} fill={BRASS} />}
      <path d={\`M\${w * 0.3} \${-h} L\${w / 2} \${-h - 44} L\${w * 0.7} \${-h}Z\`} fill={spire ? BRASS : darken(fill, 0.2)} />
      <rect x={w * 0.22} y={-h} width={w * 0.56} height={h} fill={fill} /><rect x={w * 0.1} y={-h * 0.82} width={w * 0.8} height={h * 0.82} fill={fill} /><rect y={-h * 0.62} width={w} height={h * 0.62} fill={fill} />
      {[[0.22, h], [0.1, h * 0.82], [0, h * 0.62]].map(([k, y]) => <path key={k} d={\`M\${w * k!} \${-y!} H\${w * (1 - k!)}\`} stroke={BRASS} strokeWidth="4" />)}
      {Array.from({ length: cols * Math.floor((h * 0.6) / 38) }, (_, k) => ((k * 7 + seed * 5 + Math.floor(k / cols) * 3) % 5 < 2 ? <rect key={k} x={(k % cols) * gap + gap * 0.3} y={-h * 0.6 + 14 + Math.floor(k / cols) * 38} width={gap * 0.4} height="20" fill={lit} /> : null))}
    </g>
  )
}
/** A deco fan of rays, \`r\` tall, standing on 0,0. */
export const Fan = ({ r, stroke = BRASS, n = 11, sw = 4 }: { r: number; stroke?: string; n?: number; sw?: number }) => <g fill="none" stroke={stroke} strokeWidth={sw}>{Array.from({ length: n }, (_, i) => { const a = (Math.PI * i) / (n - 1); return <path key={i} d={\`M\${-Math.cos(a) * r * 0.3} \${-Math.sin(a) * r * 0.3} L\${-Math.cos(a) * r} \${-Math.sin(a) * r}\`} /> })}<path d={\`M\${-r * 0.3} 0 A\${r * 0.3} \${r * 0.3} 0 0 1 \${r * 0.3} 0\`} /><path d={\`M\${-r} 0 A\${r} \${r} 0 0 1 \${r} 0\`} strokeWidth={sw * 1.5} /></g>
export const inkFor = (i: number) => inkOn(tintOf(i))
`;export{e as default};