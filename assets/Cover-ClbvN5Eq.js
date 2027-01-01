var e=`import type { PlayerView } from '../../../shared/protocol'
import type { CoverProps } from '../types'
import { BoatBack, BoatFront, Creature, INK, LAVA, Pawn, SAND, SEA } from './pieces'

const who = (colour: string) => ({ colour }) as PlayerView
/** The front of an adventure paperback: the volcano goes up, one boat gets away, and something purple has noticed. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 225 : 90
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id="lb-sky" x2="0" y2="1"><stop stopColor="#7a2f3a" /><stop offset=".45" stopColor="#E0663A" /><stop offset="1" stopColor="#F9CF85" /></linearGradient><linearGradient id="lb-sea" x2="0" y2="1"><stop stopColor="#2b8296" /><stop offset="1" stopColor="#0d3546" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#lb-sky)" />
      <g transform={\`translate(\${x} 0)\`}>
        {Array.from({ length: 18 }, (_, i) => <path key={i} transform={\`translate(760 250) rotate(\${i * 20 + 6})\`} d="M-26 -150 L0 -1300 L60 -1300 L26 -150Z" fill="#FBE9C0" opacity=".13" />)}
        <path d="M560 210 Q470 200 480 120 Q500 40 590 60 Q620 -30 730 0 Q820 -60 900 20 Q1010 0 1020 100 Q1050 190 950 212 Q900 260 830 230 Q700 270 640 226 Q600 236 560 210Z" fill="#4c3b40" stroke={INK} strokeWidth="8" /><path d="M560 150 q40 -40 90 -10 M720 80 q50 -40 110 0 M880 140 q40 -30 80 0 M640 190 q60 30 120 0" stroke="#7d6468" strokeWidth="10" fill="none" />
        <path d="M280 640 L560 380 L668 232 H862 L980 390 L1250 640Z" fill="#6B564B" stroke={INK} strokeWidth="9" /><path d="M862 232 L980 390 L1250 640 H980 L900 460 L850 330Z" fill="#4f3e37" />
        <path d="M668 232 H862 L900 300 L880 380 L846 330 L820 470 L786 360 L760 560 L728 380 L696 440 L680 330 L640 350 L626 290Z" fill={LAVA} stroke={INK} strokeWidth="7" /><path d="M700 236 H830 L850 290 L826 300 L800 270 L770 380 L748 290 L716 330 L706 280 L680 290Z" fill="#FFC24B" />
        {[[610, 150, 20], [930, 270, 15], [1010, 210, 22], [540, 280, 16], [450, 230, 12], [1090, 330, 13]].map(([a, b, r]) => <g key={a}><path d={\`M\${a} \${b} L\${a! + (a! > 760 ? -60 : 60)} \${b! + 60}\`} stroke="#FFC24B" strokeWidth={r! * 0.7} opacity=".7" /><circle cx={a} cy={b} r={r} fill={LAVA} stroke={INK} strokeWidth="6" /></g>)}
        <path d="M200 650 Q300 560 420 600 Q560 530 700 590 Q860 540 1000 590 Q1140 550 1310 650Z" fill="#4E8A3A" stroke={INK} strokeWidth="8" />{[[340, 606], [470, 590], [590, 586], [880, 582], [1040, 594], [1160, 606]].map(([a, b]) => <path key={a} d={\`M\${a! - 44} \${b! + 18} L\${a} \${b! - 66} L\${a! + 44} \${b! + 18}Z\`} fill="#2f6330" stroke={INK} strokeWidth="6" />)}
        <path d="M150 668 Q420 610 760 640 T1350 668Z" fill="#F5D68E" stroke={INK} strokeWidth="7" />
      </g>
      <path d="M0 650 Q200 632 400 652 T800 650 T1200 652 T1600 648 V900 H0Z" fill="url(#lb-sea)" stroke={INK} strokeWidth="7" />
      {[700, 760, 830].map((y, i) => <path key={y} d={Array.from({ length: 13 }, (_, k) => \`M\${k * 136 + i * 50 - 60} \${y + (k % 2) * 12} q17 -13 34 0 t34 0\`).join(' ')} stroke="#8fcad6" strokeWidth="6" fill="none" opacity=".6" />)}
      <g transform={\`translate(\${x} 0)\`}>
        {!bare && <>
          <g transform="translate(1180 690) scale(3.5)"><Creature kind="serpent" /></g><g transform="translate(620 706) scale(1.9)"><Creature kind="shark" /></g>
          <g transform="translate(830 748) rotate(-5) scale(3.8)"><BoatBack /><g transform="translate(-23 8)"><Pawn p={who('gold')} /></g><g transform="translate(1 6)"><Pawn p={who('coral')} /></g><g transform="translate(24 8)"><Pawn p={who('cyan')} /></g><BoatFront /></g>
          <path d="M664 806 q30 -24 60 0 t60 0 t60 0 t60 0 t60 0" stroke="#fff" strokeWidth="10" fill="none" />
        </>}
        {bare && <g transform="translate(860 720) rotate(-4) scale(2.6)"><BoatBack /><BoatFront /></g>}
      </g>
      <rect width="1600" height="900" fill={SAND} opacity=".04" /><path d="M0 900 V880 H1600 V900Z" fill={SEA} opacity=".3" />
    </g>
  )
}
`;export{e as default};