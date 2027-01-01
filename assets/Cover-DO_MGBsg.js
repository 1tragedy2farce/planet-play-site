var e=`import type { CoverProps } from '../types'
import { HEDGE, Invite, Mallet, Rose, Tent } from './pieces'

/** A summer garden party: striped lawn, tents, bunting, hoops and a scatter of invitations. */
export function Cover({ bare, wide }: CoverProps) {
  const dx = wide ? 60 : 0
  const ball = (x: number, y: number, r: number, c: string) => <g key={x} transform={\`translate(\${x + dx} \${y})\`}><ellipse cx="8" cy={r * 0.86} rx={r} ry={r * 0.28} fill="#000" opacity=".25" /><circle r={r} fill={c} /><path d={\`M\${-r} 0 Q0 \${r * 0.5} \${r} 0\`} stroke="#fff" strokeWidth={r * 0.16} fill="none" /><circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.16} fill="#fff" opacity=".8" /></g>
  return (
    <g>
      <defs><linearGradient id="bp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8cc3d6" /><stop offset="1" stopColor="#fbe7bd" /></linearGradient></defs>
      <rect width="1600" height="560" fill="url(#bp-sky)" />{[80, 260, 470, 640, 830, 1010, 1240, 1430, 1590].map((x, i) => <circle key={x} cx={x} cy={460 + (i % 3) * 14} r={110 + (i % 3) * 26} fill={i % 2 ? '#3e7048' : '#4c8354'} />)}<rect y="470" width="1600" height="70" fill={HEDGE} />{Array.from({ length: 30 }, (_, i) => <g key={i} transform={\`translate(\${20 + i * 55} \${490 + (i % 3) * 14}) scale(.32)\`}><Rose fill={i % 3 ? '#e7859c' : '#fff3d6'} /></g>)}
      <rect y="534" width="1600" height="366" fill="#6fa65a" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${i * 200 + 50} 534 h70 l\${(i - 3.5) * 46 + 70} 366 h-150Z\`} fill="#82ba6c" />)}
      <g transform={\`translate(\${1290 + dx} 560) scale(1.25)\`}><Tent /></g><g transform={\`translate(\${880 + dx} 548) scale(.86)\`}><Tent b="#3f7fb5" /></g>
      <path d={\`M0 90 Q400 240 \${900} 130 T1600 70\`} stroke="#fff6df" strokeWidth="5" fill="none" />{Array.from({ length: 18 }, (_, i) => { const t = (i + 0.5) / 18; const y = t < 0.56 ? 90 + Math.sin((t / 0.56) * Math.PI) * 78 + t * 70 : 130 - (t - 0.56) * 136; return <path key={i} d={\`M\${t * 1600 - 26} \${y} h52 l-26 58Z\`} fill={['#c94f6d', '#f0c04c', '#3f7fb5', '#fff6df'][i % 4]} /> })}
      {[[700, 700, 1], [1130, 660, 0.7], [1460, 790, 1.2]].map(([x, y, s]) => <g key={x} transform={\`translate(\${x! + dx} \${y}) scale(\${s})\`}><path d="M-44 60 V-30 Q-44 -56 -20 -56 H20 Q44 -56 44 -30 V60" fill="none" stroke="#fff" strokeWidth="10" /></g>)}
      {!bare && <>{ball(730, 748, 38, '#c94f6d')}{ball(1200, 802, 46, '#3f7fb5')}{ball(1360, 700, 30, '#f0c04c')}<g transform={\`translate(\${880 + dx} 640) rotate(-13) scale(.92)\`}><Invite card={7} /></g><g transform={\`translate(\${1056 + dx} 620) rotate(8) scale(.92)\`}><Invite card={0} /></g></>}
      <g transform={\`translate(\${600 + dx} 800) rotate(68) scale(1.3)\`}><Mallet /></g>
    </g>
  )
}
`;export{e as default};