var e=`import { Ink } from '../../party/Sketch'
import type { Drawing } from '../../party/drawing'
import { Fit } from '../../party/Stage'
import { CLOTHS, CUTS, PENS, type ShownShirt } from './engine'

/** The outline of a T-shirt in a 400 x 420 box. */
export const OUTLINE = 'M136 20Q200 62 264 20L372 74 338 170 296 150V404H104V150L62 170 28 74Z'
/** The same for a hoodie and a tank top. */
const HOODIE = 'M140 40Q200 74 260 40L340 74Q376 200 380 366L322 376 300 190V404H100V190L78 376 20 366Q24 200 60 74Z'
const TANK = 'M128 14H156Q160 84 200 86 240 84 244 14H272Q270 110 312 140V404H88V140Q130 110 128 14Z'
export const Tee = ({ cloth, drawing, cut = 0 }: { cloth: number; drawing?: Drawing | undefined; cut?: number }) => { const shape = [OUTLINE, HOODIE, TANK][cut]!; return (
  <g>
    {cut === 1 && <><path d="M128 52Q118 2 200 0 282 2 272 52 236 92 200 92 164 92 128 52Z" fill={CLOTHS[cloth]} stroke="#0004" strokeWidth="3" /><path d="M146 48Q146 18 200 18 254 18 254 48 232 74 200 74 168 74 146 48Z" fill="#0006" /></>}
    <path d={shape} fill="#000" opacity=".35" transform="translate(6 12)" /><path d={shape} fill={CLOTHS[cloth]} stroke="#0004" strokeWidth="3" strokeLinejoin="round" />
    {cut === 1 && <><path d="M176 62V104M224 62V98" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".8" /><path d="M100 386H300M26 350l56 8M374 350l-56 8" stroke="#0003" strokeWidth="6" /></>}
    {cut === 0 && <path d="M136 20Q200 62 264 20L250 14Q200 44 150 14Z" fill="#0003" />}<path d="M104 150Q116 260 104 404M296 150Q284 260 296 404" stroke="#0002" strokeWidth="10" fill="none" />
    {drawing && <g transform="translate(116 88) scale(.168)"><Ink drawing={drawing} pens={PENS[cloth]!} /></g>}
  </g>
) }
/** A finished shirt with its slogan. \`w\` is its width in pixels. */
export const Shirt = ({ shirt, w }: { shirt: Pick<ShownShirt, 'cloth' | 'drawing' | 'text' | 'cut'>; w: number }) => (
  <div style={{ position: 'relative', width: w, height: w * 1.05 }}>
    <svg viewBox="0 0 400 420" style={{ width: '100%', height: '100%' }} role="img" aria-label={\`A \${CUTS[shirt.cut]} that says \${shirt.text}\`}><Tee cloth={shirt.cloth} drawing={shirt.drawing} cut={shirt.cut} /></svg>
    <div style={{ position: 'absolute', left: '27%', width: '46%', top: '62%', height: '29%', color: PENS[shirt.cloth]![0], fontFamily: 'var(--font-display)', fontWeight: 600 }}><Fit max={w * 0.115} min={w < 400 ? 12 : 24} style={{ height: '100%' }}>{shirt.text}</Fit></div>
  </div>
)
`;export{e as default};