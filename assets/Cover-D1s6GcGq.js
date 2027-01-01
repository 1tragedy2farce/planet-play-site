var e=`import { useSvgId } from '../../../ui/planets'
import type { CoverProps } from '../types'
import { Mic } from './Mic'

/** A radio drama studio in the 1940s: one good microphone and a table full of things that make noise. */
export function Cover({ bare, wide }: CoverProps) {
  const id = useSvgId()
  return (
    <g>
      <defs>
        <radialGradient id={id + 'l'}><stop offset="0" stopColor="#ffd58a" stopOpacity=".75" /><stop offset="1" stopColor="#ffd58a" stopOpacity="0" /></radialGradient>
        <linearGradient id={id + 't'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a5642f" /><stop offset="1" stopColor="#4c2711" /></linearGradient>
        <pattern id={id + 'p'} width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#24504a" /><circle cx="12" cy="12" r="5" fill="#16332f" /><circle cx="35" cy="35" r="5" fill="#16332f" /></pattern>
      </defs>
      <rect width="1600" height="900" fill={\`url(#\${id}p)\`} />{[0, 400, 800, 1200].map((x) => <rect key={x} x={x} width="22" height="700" fill="#7a4522" />)}
      <g transform="translate(980 130)"><rect x="-10" y="-10" width="500" height="250" rx="14" fill="#5d3213" /><rect width="480" height="230" fill="#0c1a19" /><path d="M0 230L160 0H240L80 230ZM300 230L460 0H480V40L350 230Z" fill="#fff" opacity=".06" /><g transform="translate(240 118)"><rect x="-150" y="-50" width="300" height="100" rx="14" fill="#c8281f" /><rect x="-150" y="-50" width="300" height="100" rx="14" fill="none" stroke="#ff9d7a" strokeWidth="6" /><path d="M-118 -22a22 22 0 1 0 .1 0ZM-74 22V-22L-44 22V-22M22 22L42 -22L62 22M29 8H55M84 -22V22M108 22V-22H124q14 0 14 13t-14 13H108L136 22" fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" /></g></g>
      <circle cx="1080" cy="330" r="560" fill={\`url(#\${id}l)\`} opacity=".55" />
      <path d="M0 640H1600V900H0Z" fill={\`url(#\${id}t)\`} /><path d="M0 640H1600" stroke="#d99a56" strokeWidth="8" />
      {!bare && <g transform={wide ? 'translate(90 0)' : undefined}>
        <g transform="translate(860 425) scale(1.95)"><Mic /></g>
        <g transform="translate(1160 700)"><ellipse cx="0" cy="66" rx="150" ry="20" fill="#000" opacity=".35" /><path d="M-120 -40V50Q0 90 120 50V-40Z" fill="#c8402f" /><ellipse cy="-40" rx="120" ry="34" fill="#f6ead0" /><path d="M-120 -6L-60 60 0 6 60 66 120 0" fill="none" stroke="#f4c567" strokeWidth="7" /><path d="M-90 -120L20 -46M100 -136L10 -46" stroke="#d9b27a" strokeWidth="11" strokeLinecap="round" /></g>
        <g transform="translate(1400 690)"><ellipse cy="70" rx="100" ry="16" fill="#000" opacity=".35" /><path d="M-60 60L-36 -70H36L60 60Z" fill="#e2b04a" /><path d="M-36 -70q36 -46 72 0" fill="none" stroke="#e2b04a" strokeWidth="14" /><path d="M-60 60H60" stroke="#8a5d1b" strokeWidth="14" strokeLinecap="round" /></g>
        <g transform="translate(660 740) rotate(-14)"><ellipse cx="16" cy="34" rx="90" ry="14" fill="#000" opacity=".35" /><path d="M-70 -10Q-20 -40 0 0H74Q92 6 84 26H-70Z" fill="#33211a" /><path d="M-70 26V44H-40V26" fill="#1b100c" /></g>
      </g>}
    </g>
  )
}
`;export{e as default};