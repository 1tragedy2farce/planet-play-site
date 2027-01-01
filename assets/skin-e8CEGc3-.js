var e=`import type { Skin } from '../types'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#1f5b52" /><circle cx="100" cy="100" r="93" fill="none" stroke="#2a180d" strokeWidth="7" /><circle cx="100" cy="100" r="80" fill="none" stroke="#c8963e" strokeWidth="5" /><path d="M58 146Q30 60 100 78T150 44" fill="none" stroke="#e94f37" strokeWidth="13" strokeLinecap="round" /><path d="M142 146Q172 70 100 92T48 48" fill="none" stroke="#f3dfae" strokeWidth="13" strokeLinecap="round" />{[[58, 146], [150, 44], [142, 146], [48, 48]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="17" fill="#c8963e" stroke="#2a180d" strokeWidth="5" /><circle cx={x} cy={y} r="6" fill="#2a180d" /></g>)}</g>,
  vars: {
    '--world': 'repeating-linear-gradient(90deg, #ffffff07 0 2px, transparent 2px 70px), linear-gradient(180deg, #17423b 0%, #1f5b52 45%, #3b2314 78%, #22130a 100%)',
    '--ink': '#160f0a', '--soft': '#f3dfae', '--color-haze': '#c9b88c', '--color-gold': '#e2b259',
    '--row': '#160f0ac0', '--panel': 'linear-gradient(165deg, #4a2d1a, #24150b)', '--well': '#120c07', '--edge': '#c8963e', '--chip': '#160f0ad0',
    '--main': '#e94f37', '--main-ink': '#fffaf0', '--main-edge': '#8f2413', '--quiet': '#28695f', '--quiet-edge': '#0f332d',
  },
}
`;export{e as default};