var e=`import { EMPTY, END, SIZE, SPECIAL } from './engine'
import { laid, type Spot } from './patches'

export const RUST = '#D9573F', WALNUT = '#4A2F22', MILK = '#F6E7C6', TEAL = '#2F7F83', NAVY = '#27405E', MUSTARD = '#E3A73B', ROSE = '#E8A2A0', OLIVE = '#8A9A4B', DARK = '#2A1912'
/** Ground, print and second colour of the fabrics, and their motifs. Together they make 33 different prints. */
const CLOTH = [[RUST, MILK, MUSTARD], [TEAL, MILK, MUSTARD], [MUSTARD, RUST, WALNUT], [NAVY, MILK, RUST], [ROSE, '#A8322B', MILK], [OLIVE, MILK, '#4F5C22'], ['#F2E3BE', TEAL, RUST], ['#8C5A7D', MILK, MUSTARD], ['#7FB2AC', NAVY, MILK]] as const
const MOTIFS = 7
function Motif({ n, a, b }: { n: number; a: string; b: string }) {
  switch (n % MOTIFS) {
    case 0: return <><circle cx="8" cy="8" r="4.4" fill={a} /><circle cx="24" cy="24" r="4.4" fill={a} /><circle cx="24" cy="8" r="1.8" fill={b} /><circle cx="8" cy="24" r="1.8" fill={b} /></>
    case 1: return <><path d="M4 0V32M20 0V32" stroke={a} strokeWidth="6" /><path d="M12 0V32M28 0V32" stroke={b} strokeWidth="1.8" /></>
    case 2: return <><path d="M0 8H32M8 0V32" stroke={a} strokeWidth="16" opacity=".42" /><path d="M0 24H32M24 0V32" stroke={b} strokeWidth="1.6" /></>
    case 3: return <>{[[8, 8], [24, 24]].map(([x, y]) => <g key={x} transform={\`translate(\${x} \${y})\`}>{[0, 72, 144, 216, 288].map((t) => <circle key={t} transform={\`rotate(\${t})\`} cy="-4.4" r="3" fill={a} />)}<circle r="2.4" fill={b} /></g>)}<path d="M24 5v6M8 21v6" stroke={b} strokeWidth="2.4" /></>
    case 4: return <><path d="M-2 10 L8 2 L18 10 L28 2 L38 10 M-2 26 L8 18 L18 26 L28 18 L38 26" fill="none" stroke={a} strokeWidth="4.4" /><path d="M-2 17 L8 9 L18 17 L28 9 L38 17" fill="none" stroke={b} strokeWidth="1.6" /></>
    case 5: return <><path d="M8 0 L16 8 L8 16 L0 8Z M24 16 L32 24 L24 32 L16 24Z" fill={a} /><circle cx="24" cy="8" r="2.4" fill={b} /><circle cx="8" cy="24" r="2.4" fill={b} /></>
    default: return <><path d="M6 14 Q2 4 12 3 Q13 13 6 14Z M22 30 Q18 20 28 19 Q29 29 22 30Z" fill={a} /><path d="M20 12 Q28 12 27 3 Q19 3 20 12Z M4 28 Q12 28 11 19 Q3 19 4 28Z" fill={b} /></>
  }
}
const cloth = (p: number) => CLOTH[(p * 4 + Math.floor(p / 9)) % CLOTH.length]!
/** All fabrics, once for each picture that uses them. \`k\` keeps the names of different pictures apart. */
export const Bolts = ({ k, only }: { k: string; only: number[] }) => <defs>{[...new Set(only)].filter((p) => p >= 0 && p !== SPECIAL).map((p) => { const [g, a, b] = cloth(p); return <pattern key={p} id={\`\${k}\${p}\`} width="32" height="32" patternUnits="userSpaceOnUse" patternTransform={\`rotate(\${(p * 45) % 90 && 0})\`}><rect width="32" height="32" fill={g} /><Motif n={p} a={a} b={b} /></pattern> })}</defs>
/** A patch made of squares of 32, with a turned edge and stitches. */
export function Cloth({ k, patch, cells, stitched = true }: { k: string; patch: number; cells: readonly Spot[]; stitched?: boolean }) {
  const has = (x: number, y: number) => cells.some(([a, b]) => a === x && b === y)
  const leather = patch === SPECIAL
  const edges = cells.flatMap(([x, y]) => [!has(x, y - 1) && [x, y, x + 1, y, 0, 1], !has(x + 1, y) && [x + 1, y, x + 1, y + 1, -1, 0], !has(x, y + 1) && [x, y + 1, x + 1, y + 1, 0, -1], !has(x - 1, y) && [x, y, x, y + 1, 1, 0]].filter((e): e is number[] => !!e))
  return (
    <g strokeLinecap="round">
      <path d={cells.map(([x, y]) => \`M\${x * 32} \${y * 32}h32v32h-32z\`).join('')} fill={leather ? '#A8672F' : \`url(#\${k}\${patch})\`} />
      <path d={edges.map(([a, b, c, d]) => \`M\${a! * 32} \${b! * 32}L\${c! * 32} \${d! * 32}\`).join('')} stroke="#2A1912" strokeWidth="2.4" />
      {stitched && <path d={edges.map(([a, b, c, d, i, j]) => \`M\${a! * 32 + i! * 4} \${b! * 32 + j! * 4}L\${c! * 32 + i! * 4} \${d! * 32 + j! * 4}\`).join('')} stroke={leather ? '#F6E7C6' : '#fffaf0'} strokeWidth="1.8" strokeDasharray="5 4.6" strokeDashoffset="-3" />}
    </g>
  )
}
export const Button = ({ r, fill = RUST }: { r: number; fill?: string }) => <g><circle r={r} cy={r * 0.1} fill="#00000055" /><circle r={r} fill={fill} stroke={MILK} strokeWidth={r * 0.12} /><circle r={r * 0.68} fill="none" stroke={MILK} strokeWidth={r * 0.09} opacity=".75" />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => <circle key={\`\${x}\${y}\`} cx={x! * r * 0.25} cy={y! * r * 0.25} r={r * 0.13} fill={DARK} />)}</g>
/** A small clock: the time a patch takes. */
export const Clock = ({ r }: { r: number }) => <g strokeLinecap="round"><circle r={r} fill={MILK} stroke={WALNUT} strokeWidth={r * 0.22} /><path d={\`M0 \${-r * 0.55}V0L\${r * 0.42} \${r * 0.25}\`} fill="none" stroke={WALNUT} strokeWidth={r * 0.2} /></g>
/** The quilt, squares of 32. */
export function Quilt({ k, quilt, last = [] }: { k: string; quilt: readonly number[]; last?: readonly number[] }) {
  const patches = [...new Set(quilt)].filter((p) => p !== EMPTY)
  const cells = (p: number): Spot[] => quilt.flatMap((q, i): Spot[] => (q === p ? [[i % SIZE, Math.floor(i / SIZE)]] : []))
  return (
    <g>
      <rect width={SIZE * 32} height={SIZE * 32} fill="#E9D5AA" /><path d={Array.from({ length: SIZE - 1 }, (_, i) => \`M\${(i + 1) * 32} 0V\${SIZE * 32}M0 \${(i + 1) * 32}H\${SIZE * 32}\`).join('')} stroke="#C6A873" strokeWidth="1.4" strokeDasharray="6 5" />
      {patches.map((p) => { const l = cells(p); return p === SPECIAL ? l.map((c) => <Cloth key={c.join()} k={k} patch={p} cells={[c]} />) : <g key={p} className={last.length && quilt[last[0]!] === p ? 'pop' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><Cloth k={k} patch={p} cells={l} /></g> })}
      <rect width={SIZE * 32} height={SIZE * 32} fill="none" stroke={DARK} strokeWidth="3" />
    </g>
  )
}
export const size = (cells: readonly Spot[]) => ({ w: Math.max(...cells.map((c) => c[0])) + 1, h: Math.max(...cells.map((c) => c[1])) + 1 })
/** A patch as it lies on the counter, scaled to fit a box and centred on 0,0. */
export function Scrap({ k, patch, box, turn = 0, flip = false, most = 99 }: { k: string; patch: number; box: number; turn?: number; flip?: boolean; most?: number }) {
  const cells = laid(patch, turn, flip), { w, h } = size(cells), s = Math.min(box / (Math.max(w, h) * 32), most)
  return <g transform={\`scale(\${s}) translate(\${-w * 16} \${-h * 16})\`}><Cloth k={k} patch={patch} cells={cells} /></g>
}
/** The time board: a tape measure wound inwards over 8 by 7 squares. The last space takes the three in the middle. */
export const TAPE: Spot[] = (() => {
  const out: [number, number][] = [], seen = new Set<string>()
  let x = 0, y = 0, d = 0
  for (let i = 0; i < 56; i++) { out.push([x, y]); seen.add(\`\${x},\${y}\`); const [a, b] = [[1, 0], [0, 1], [-1, 0], [0, -1]][d]!, nx = x + a!, ny = y + b!; if (nx < 0 || ny < 0 || nx > 7 || ny > 6 || seen.has(\`\${nx},\${ny}\`)) d = (d + 1) % 4; const [e, f] = [[1, 0], [0, 1], [-1, 0], [0, -1]][d]!; x += e!; y += f! }
  return out
})()
export const tapeAt = (i: number) => (i >= END ? { x: (TAPE[53]![0] + TAPE[55]![0]) / 2, y: (TAPE[53]![1] + TAPE[55]![1]) / 2 } : { x: TAPE[i]![0], y: TAPE[i]![1] })
`;export{e as default};