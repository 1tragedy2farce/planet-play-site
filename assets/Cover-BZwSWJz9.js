var e=`import type { CoverProps } from '../types'
import { Guest, Hall } from './Manor'

/** A pen dripping green ink over a party that is going badly. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g><Hall w={1600} h={900} />
    {!bare && <g transform={wide ? 'translate(260 0)' : undefined}>
      <g transform="translate(330 660) scale(2.700)"><Guest kind={0} coat="#31528c" /></g><g transform="translate(1270 660) scale(2.700)"><Guest kind={2} coat="#7b2d6b" /></g>
      <ellipse cx="800" cy="850" rx="330" ry="50" fill="#45c98a" /><g transform="translate(830 740) scale(2.300)"><Guest kind={3} dead /></g>
      <g transform="translate(800 90) rotate(8)"><rect x="-62" y="-260" width="124" height="340" rx="26" fill="#b3283a" stroke="#07120f" strokeWidth="12" /><rect x="-70" y="40" width="140" height="46" fill="#e3c36a" stroke="#07120f" strokeWidth="12" /><path d="M-58 86H58L70 210 0 400-70 210Z" fill="#f4ead2" stroke="#07120f" strokeWidth="12" strokeLinejoin="round" /><path d="M0 392V230" stroke="#07120f" strokeWidth="9" /><circle cy="212" r="18" fill="#07120f" /></g>
      <path d="M742 520Q782 580 742 596 702 580 742 520Z" fill="#45c98a" stroke="#07120f" strokeWidth="9" />
    </g>}
  </g>
)
`;export{e as default};