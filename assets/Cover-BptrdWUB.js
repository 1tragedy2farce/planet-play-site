var e=`import type { CoverProps } from '../types'
import { Bard, Field, Hat } from './Field'

const Head = ({ skin, hat }: { skin: string; hat: string }) => <g transform="translate(0 -214)"><circle r="46" fill={skin} /><path d="M-4 -4H18M6 -4V-14M24 -4H40M30 -4V-14" stroke="#2b1c28" strokeWidth="6" strokeLinecap="round" /><path d="M4 20Q22 8 40 22" stroke="#2b1c28" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M6 14Q20 0 42 12" stroke="#5a3524" strokeWidth="9" fill="none" strokeLinecap="round" /><g transform="translate(0 -30)"><Hat colour={hat} /></g></g>
/** Two bards, back to the trees, quills drawn. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g transform={wide ? 'translate(300 -90)' : 'translate(100 -90)'}>
    <Field>
      {!bare && <><g transform="translate(330 830) scale(1.550)"><Bard coat="#a8476b" up /><Head skin="#f0c9a4" hat="#5c2645" /></g><g transform="translate(1070 830) scale(-1.550 1.550)"><Bard coat="#3f6b63" up /><Head skin="#a9714f" hat="#1f4540" /></g></>}
    </Field>
  </g>
)
`;export{e as default};