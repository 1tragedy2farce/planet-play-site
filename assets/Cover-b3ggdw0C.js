var e=`import type { CoverProps } from '../types'
import { Climber, DUSK, ICE, NAVY, ORANGE, Range, ROCK, SAND, Tent } from './pieces'

/** A mountain railway poster: flat colours, long shadows, three climbers on a rope and camps below. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 190 : 60
  return (
    <g>
      <rect width="1600" height="900" fill={DUSK} /><rect width="1600" height="300" fill="#f7bf6d" /><rect width="1600" height="150" fill={SAND} /><circle cx="420" cy="250" r="120" fill={ORANGE} />
      {[[180, 150, 1], [1330, 110, 1.3]].map(([a, b, s]) => <path key={a} transform={\`translate(\${a} \${b}) scale(\${s})\`} d="M-120 20 H130 Q120 -8 84 -6 Q70 -40 30 -30 Q0 -60 -34 -30 Q-70 -36 -78 -6 Q-112 -6 -120 20Z" fill="#fff8e8" />)}
      <Range />
      <g transform={\`translate(\${x} 0)\`}>
        <path d="M360 900 L600 560 L690 590 L900 110 L980 60 L1050 170 L1130 260 L1180 420 L1300 520 L1500 900Z" fill={ROCK} /><path d="M980 60 L1050 170 L1130 260 L1180 420 L1300 520 L1500 900 H1080 L1010 640 L1060 480 L960 330 L1000 200Z" fill={NAVY} />
        <path d="M980 60 L900 110 L826 280 L880 252 L912 320 L958 262 L1000 200Z" fill="#fff8e8" /><path d="M980 60 L1050 170 L1100 226 L1052 262 L1030 220 L1000 200Z" fill={ICE} />
        <path d="M600 560 L520 674 L640 650 L700 700 L720 600 L690 590Z" fill="#5b8798" />
        {!bare && <><path d="M690 690 Q760 560 812 470 T930 236" fill="none" stroke={SAND} strokeWidth="6" strokeDasharray="2 14" strokeLinecap="round" />
          <g transform="translate(930 200) scale(1.25)"><Climber colour="coral" /></g><g transform="translate(822 420) scale(1.4)"><Climber colour="mint" /></g><g transform="translate(726 610) scale(1.55)"><Climber colour="gold" /></g></>}
      </g>
      <path d="M0 800 Q360 700 760 770 T1600 740 V900 H0Z" fill={NAVY} /><path d="M0 850 Q500 790 1000 846 T1600 820 V900 H0Z" fill="#12283a" />
      {!bare && <>{([['cyan', 300, 740, 1.5], ['pink', 470, 770, 1.2], ['violet', 1380, 750, 1.3]] as const).map(([k, a, b, s]) => <g key={k} transform={\`translate(\${a} \${b}) scale(\${s})\`}><Tent colour={k} /></g>)}</>}
      {[80, 150, 1490, 1555].map((a, i) => <path key={a} d={\`M\${a} \${800 - (i % 2) * 20} l-40 0 l22 -46 h-14 l24 -44 h-10 l18 -46 l18 46 h-10 l24 44 h-14 l22 46Z\`} fill="#0c1c26" />)}
    </g>
  )
}
`;export{e as default};