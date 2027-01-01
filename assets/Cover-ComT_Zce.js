var e=`import type { CoverProps } from '../types'
import { Mayor, Mood, SLAB, Square, Stick } from './Square'

/** A chalk dragon on the pavement, with the mayor looking on. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g><Square w={1600} h={900} top={230} />
    {!bare && <g transform={wide ? 'translate(260 0)' : undefined}>
      <path d="M330 320H1230L1360 860H200Z" fill={SLAB} stroke="#2c303a" strokeWidth="10" strokeLinejoin="round" />
      <g fill="none" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"><path d="M420 760Q380 600 520 590 640 590 620 700 700 560 820 560 940 560 920 690" stroke="#9be27d" /><path d="M920 690Q930 480 1030 450 1150 430 1160 520 1160 580 1040 580" stroke="#9be27d" /><path d="M600 590L640 520 690 590M730 580L780 500 830 560M870 560L910 490 950 560" stroke="#ff8fb0" /><path d="M1170 530Q1230 500 1220 570 1270 560 1250 620" stroke="#ffd84d" /><path d="M480 760V800M620 700V800M760 760V800M900 760V800M420 760H940L920 690" stroke="#9be27d" /><path d="M440 420Q470 360 530 390 590 350 620 410 660 420 640 450H440Q410 440 440 420Z" stroke="#7fd0ff" /><path d="M1070 490h.1" stroke="#f7f4ea" strokeWidth="26" /></g>
      <g transform="translate(1390 560) scale(2)"><Mayor /></g><g transform="translate(330 790) rotate(-24) scale(1.300)"><Stick fill="#ffd84d" /></g><g transform="translate(1080 800) rotate(14) scale(1.300)"><Stick fill="#ff8fb0" /></g>
      <svg x="210" y="280" width="140" height="140"><Mood mood="love" className="h-full w-full" /></svg><svg x="700" y="250" width="120" height="120"><Mood mood="laugh" className="h-full w-full" /></svg>
    </g>}
  </g>
)
`;export{e as default};