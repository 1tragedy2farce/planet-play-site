var e=`import type { CoverProps } from '../types'
import { CARDS } from './cards'
import { BRASS, COBALT, Effect, HUE, INK, LINE, NAVY, PAPER, Wonder } from './pieces'

/** The architect's table: a Wonder half on paper, half in stone. */
export function Cover({ bare, wide }: CoverProps) {
  const card = (name: string, x: number, y: number, turn: number) => { const c = CARDS.find((k) => k.name === name)!; return <g transform={\`translate(\${x} \${y}) rotate(\${turn})\`}><rect x="-62" y="-84" width="124" height="168" rx="12" fill={HUE[c.hue]} stroke={PAPER} strokeWidth="7" /><rect x="-50" y="-72" width="100" height="52" rx="6" fill="#00000038" /><g transform="translate(0 -46) scale(1.7)"><Effect x={c} /></g><path d="M-40 6 H40 M-40 26 H40 M-40 46 H16" stroke="#fff" strokeWidth="5" opacity=".5" strokeLinecap="round" /></g> }
  return (
    <g>
      <defs><pattern id="ks-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 H0 V40" fill="none" stroke={LINE} strokeWidth="1" opacity=".22" /></pattern><linearGradient id="ks-sky" x2="1" y2="1"><stop offset="0" stopColor="#1C5AA6" /><stop offset=".55" stopColor={COBALT} /><stop offset="1" stopColor={NAVY} /></linearGradient><linearGradient id="ks-left"><stop offset="0" stopColor={NAVY} stopOpacity=".85" /><stop offset="1" stopColor={NAVY} stopOpacity="0" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#ks-sky)" /><rect width="1600" height="900" fill="url(#ks-grid)" />
      <g opacity=".45"><g transform="translate(40 180) scale(1.7)"><Wonder city={0} done={0} id="ks-c0" /></g><g transform="translate(180 500) scale(1.5)"><Wonder city={6} done={0} id="ks-c6" /></g><g transform="translate(500 330) scale(1.2)"><Wonder city={5} done={0} id="ks-c5" /></g></g>
      <circle cx="1060" cy="440" r="380" fill="none" stroke={LINE} strokeWidth="2" strokeDasharray="14 10" opacity=".55" /><path d="M640 700 H1540 M1060 60 V790" stroke={LINE} strokeWidth="1.6" opacity=".5" strokeDasharray="20 8 4 8" />
      <g transform="translate(700 210) scale(3.7)"><Wonder city={1} done={bare ? 0 : 0.6} id={bare ? 'ks-bare' : 'ks-hero'} /></g>
      <path d="M710 726 V750 H1430 V726" fill="none" stroke={LINE} strokeWidth="3" />
      {!bare && <g>
        {card('Town Wall', 880, 690, -12)}{card('Tool Shed', 1020, 704, -2)}{card('Hanging Orchard', 1160, 700, 7)}
        <g transform="translate(1390 560) rotate(18)"><circle cy="-150" r="20" fill={BRASS} stroke={INK} strokeWidth="4" /><path d="M-9 -134 L-74 120 L-66 150 L-50 124 L0 -128Z M9 -134 L74 120 L66 150 L50 124 L0 -128Z" fill={BRASS} stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M-40 0 H40" stroke={INK} strokeWidth="9" /></g>
        <g transform="translate(1070 168)"><path d="M-46 -52 H46 L30 52 H-30Z" fill={BRASS} stroke={PAPER} strokeWidth="7" strokeLinejoin="round" /><path d="M-26 -30 L-18 34" stroke="#fff" strokeWidth="7" opacity=".5" strokeLinecap="round" /></g>
      </g>}
      {wide && <rect width="1000" height="900" fill="url(#ks-left)" />}
    </g>
  )
}
`;export{e as default};