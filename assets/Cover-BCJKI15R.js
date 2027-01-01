var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'
import { Chilli, Flame, Stall } from './Chilli'

/** A hot sauce stall, and a bottle that has tasted its own contents. */
export const Cover = ({ bare, wide }: CoverProps) => {
  const id = useSvgId()
  return (
    <g><Stall w={1600} h={900} />
      {!bare && <g transform={wide ? 'translate(270 0)' : undefined}>
        {[[520, 1.5], [1085, 1.3]].map(([x, k]) => <g key={x} transform={\`translate(\${x} 812) scale(\${k})\`}><path d="M-44 0V-150Q-44 -180 -18 -190V-240H18V-190Q44 -180 44 -150V0Z" fill="#2f6b3a" /><rect x="-44" y="-130" width="88" height="86" fill="#fff0d6" /><rect x="-22" y="-262" width="44" height="28" rx="5" fill="#ffd166" /><path d="M-20 -100Q4 -110 20 -66" stroke="#3fa35a" strokeWidth="15" strokeLinecap="round" fill="none" /></g>)}
        <g transform="translate(800 812)"><g transform="translate(-50 -520) scale(1.300)"><Flame /></g><g transform="translate(56 -516)"><Flame /></g>
          <path d="M-130 0V-300Q-130 -380 -60 -410V-510H60V-410Q130 -380 130 -300V0Z" fill="#d8392b" /><rect x="-72" y="-540" width="144" height="52" rx="10" fill="#ffd166" /><path d="M-104 -290Q-100 -350 -50 -376" stroke="#ff9d8a" strokeWidth="14" strokeLinecap="round" fill="none" />
          <rect x="-130" y="-270" width="260" height="200" fill="#fff0d6" /><circle cx="-50" cy="-204" r="26" fill="#260a06" /><circle cx="50" cy="-204" r="26" fill="#260a06" /><circle cx="-42" cy="-212" r="8" fill="#fff" /><circle cx="58" cy="-212" r="8" fill="#fff" /><path d="M-54 -150Q0 -174 54 -150 50 -96 0 -94 -50 -96 -54 -150Z" fill="#260a06" /><path d="M-24 -118Q0 -136 24 -118V-60Q0 -36 -24 -60Z" fill="#ff7a6b" /><path d="M100 -300q24 34 0 50-24-16 0-50Z" fill="#8fd6ff" /></g>
        <g transform="translate(300 180) scale(1)"><Chilli id={id} part={0.72} /></g>
      </g>}
    </g>
  )
}
`;export{e as default};