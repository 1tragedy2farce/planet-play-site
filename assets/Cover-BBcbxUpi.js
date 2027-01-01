var e=`import type { CoverProps } from '../types'
import { JarArt, Pantry, Pig, Plank } from './Pantry'

/** Jars in a row, one on its way down, and a pig that hopes for the best. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g><Pantry w={1600} h={900} />
    <g transform={wide ? 'translate(250 0)' : undefined}>
      <Plank x={260} y={560} w={1080} />
      {!bare && <>{[0, 1, 2, 3].map((i) => <g key={i} transform={\`translate(\${300 + i * 260 - (i > 1 ? 0 : 20)} 384)\`}><JarArt k={i + 1} /></g>)}
        <g transform="translate(700 90) rotate(-16) scale(1.1)"><JarArt k={0} /></g><path d="M690 60V10M790 44V-6M890 30V-10" stroke="#fff" strokeWidth="12" strokeLinecap="round" opacity=".8" />
        <g transform="translate(800 800) scale(1.250)"><Pig open /></g></>}
    </g>
  </g>
)
`;export{e as default};