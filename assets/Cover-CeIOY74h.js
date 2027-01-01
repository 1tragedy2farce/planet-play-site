var e=`import type { CoverProps } from '../types'
import { CLAY, INK, PLASTER, Tile } from './pieces'

/** The bathhouse on the last morning of the works: steam, an arch, a half-tiled wall and one crooked stack of tiles. */
export function Cover({ bare, wide }: CoverProps) {
  const x = wide ? 330 : 40
  const wall = Array.from({ length: 6 }, (_, r) => Array.from({ length: 10 }, (_, c) => ({ r, c, g: (r * 2 + c * 3 + ((r * c) % 2)) % 5 })))
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs><linearGradient id="gg-wall" x2="1" y2="1"><stop stopColor="#E9A87C" /><stop offset="1" stopColor="#B4583A" /></linearGradient><linearGradient id="gg-light" x2="0" y2="1"><stop stopColor="#FFF3D2" /><stop offset="1" stopColor="#A9CFC6" /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#gg-wall)" />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={\`M\${(i * 397) % 1600} \${(i * 211) % 700} q40 -14 90 4\`} stroke="#fff" strokeWidth="5" opacity=".12" fill="none" />)}
      <g transform={\`translate(\${x - 20} 0)\`}><path d="M190 720 V330 Q190 120 390 120 Q590 120 590 330 V720Z" fill={INK} opacity=".25" transform="translate(12 10)" /><path d="M190 720 V330 Q190 120 390 120 Q590 120 590 330 V720Z" fill="url(#gg-light)" stroke={PLASTER} strokeWidth="26" /><path d="M190 720 V330 Q190 120 390 120 Q590 120 590 330 V720Z" fill="none" stroke={INK} strokeWidth="6" />
        <path d="M230 720 V640 Q300 600 390 640 T550 630 V720Z" fill="#2F8F94" /><path d="M262 520 v200 M518 520 v200 M240 520 h300 M250 500 h280" stroke="#8a563a" strokeWidth="16" /><path d="M300 470 q-20 -40 0 -80 t0 -80 M390 450 q-20 -40 0 -80 t0 -80 M480 470 q-20 -40 0 -80 t0 -80" stroke="#fff" strokeWidth="16" fill="none" opacity=".8" /></g>
      <g transform={\`translate(\${x} 0)\`}>
        <rect x="652" y="110" width="860" height="540" rx="10" fill="#cbb78f" stroke={INK} strokeWidth="8" />
        {wall.flat().map(({ r, c, g }) => (r + c < 13 && !(r < 2 && c > 7) && !(r === 2 && c > 8) && !(r === 0 && c > 5) ? <g key={\`\${r}\${c}\`} transform={\`translate(\${662 + c * 84} \${124 + r * 86}) scale(2.06)\`}><Tile glaze={g} /></g> : <rect key={\`\${r}\${c}\`} x={666 + c * 84} y={128 + r * 86} width="74" height="76" rx="8" fill="none" stroke="#a98f6b" strokeWidth="4" strokeDasharray="12 10" />))}
      </g>
      <path d="M0 700 H1600 V900 H0Z" fill="#6b3a30" /><path d="M0 700 H1600" stroke={INK} strokeWidth="8" />{Array.from({ length: 17 }, (_, i) => <path key={i} d={\`M\${i * 100 + 40} 704 L\${(i - 8) * 150 + 800} 900\`} stroke="#4A2F33" strokeWidth="6" />)}<path d="M0 780 H1600" stroke="#4A2F33" strokeWidth="6" />
      <g transform={\`translate(\${x} 0)\`}>
        {!bare && <g transform="translate(0 -56)">
          <ellipse cx="830" cy="800" rx="170" ry="24" fill="#000" opacity=".3" />{[[748, 716, -3, 1], [756, 636, 4, 3], [744, 556, -5, 0], [758, 476, 6, 2]].map(([a, b, r, g]) => <g key={b} transform={\`translate(\${a} \${b}) rotate(\${r} 80 40)\`}><path d="M0 0 h150 l24 -26 h-150Z" fill={['#5FB9BC', '#F8D27C', '#E58A62', '#A877B4', '#fff'][g!]} stroke={INK} strokeWidth="6" /><rect width="150" height="80" rx="8" fill={['#2F8F94', '#EDB23C', '#C9562F', '#7A4A86', '#FBF6E9'][g!]} stroke={INK} strokeWidth="6" /><path d="M150 0 l24 -26 v76 l-24 30Z" fill={INK} opacity=".35" /></g>)}
          <g transform="translate(1050 660) rotate(-13) scale(4.4)"><Tile glaze={1} /></g>
          <g transform="translate(1330 800)"><path d="M-110 -10 Q0 -40 110 -10 L84 76 Q0 98 -84 76Z" fill="#8FA3AE" stroke={INK} strokeWidth="7" /><ellipse cy="-14" rx="108" ry="26" fill={PLASTER} stroke={INK} strokeWidth="7" /><g transform="translate(20 -26) rotate(28)"><path d="M-16 0 L-12 -90 H12 L16 0 Z" fill="#8a563a" stroke={INK} strokeWidth="6" /><path d="M-10 -90 V-116 H10 V-90" fill="#c0cad0" stroke={INK} strokeWidth="6" /></g></g>
        </g>}
        {bare && <path d="M700 820 q120 -40 260 0 t280 0" stroke={CLAY} strokeWidth="12" fill="none" opacity=".6" />}
      </g>
    </g>
  )
}
`;export{e as default};