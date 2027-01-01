var e=`import type { Theme } from '../../shared/game'
import { darken } from '../../ui/colour'
import { SymbolArt, symbols } from './symbols'

export const CardBack = ({ theme }: { theme: Theme }) => (
  <svg viewBox="0 0 100 124" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
    <rect width="100" height="124" rx="13" fill={darken(theme.secondary, 0.38)} /><rect width="100" height="119" rx="13" fill={theme.secondary} />
    <rect x="5" y="5" width="90" height="109" rx="9" fill={darken(theme.sky, 0.05)} />
    <g fill="none" stroke={theme.accent} strokeWidth="2.200"><circle cx="50" cy="59" r="19" /><ellipse cx="50" cy="59" rx="35" ry="11" transform="rotate(-28 50 59)" /></g>
    <circle cx="50" cy="59" r="8" fill={theme.accent} /><circle cx="18" cy="19" r="2" fill="#fff" /><circle cx="82" cy="100" r="2" fill="#fff" /><circle cx="80" cy="22" r="1.400" fill="#fff" /><circle cx="22" cy="95" r="1.400" fill="#fff" />
  </svg>
)
export const CardFace = ({ symbol }: { symbol: number }) => (
  <svg viewBox="0 0 100 124" className="h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={symbols[symbol]!.name}>
    <rect width="100" height="124" rx="13" fill="#C3B8E6" /><rect width="100" height="119" rx="13" fill="#FBF8FF" /><g transform="translate(10 19.500) scale(.8)"><SymbolArt index={symbol} /></g>
  </svg>
)
`;export{e as default};