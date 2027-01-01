var e=`import type { Skin } from '../types'
import { DAMASK, GILT, WINE } from './pieces'

const leaf = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160"><g fill="none" stroke="#d6ab58" stroke-opacity=".09" stroke-width="3"><path d="M60 10 Q90 40 60 78 Q30 40 60 10Z M60 78 V120 M60 100 Q92 88 98 60 M60 100 Q28 88 22 60 M0 90 Q30 120 0 158 M120 90 Q90 120 120 158"/></g></svg>')
export const skin: Skin = {
  Emblem: () => (
    <g><path d="M20 196 V84 Q20 4 100 4 Q180 4 180 84 V196Z" fill={GILT} /><path d="M30 186 V84 Q30 14 100 14 Q170 14 170 84 V186Z" fill={DAMASK} /><circle cx="100" cy="92" r="58" fill="#ffd98a" opacity=".22" /><circle cx="100" cy="80" r="30" fill="#ffd98a" opacity=".35" />
      <path d="M58 186 H142 Q138 166 114 166 V140 H130 V128 H70 V140 H86 V166 Q62 166 58 186Z" fill={GILT} /><rect x="87" y="86" width="26" height="43" fill="#f6efdc" /><path d="M100 40 Q120 66 100 84 Q80 66 100 40Z" fill="#ffb93e" /><path d="M100 56 Q109 70 100 80 Q91 70 100 56Z" fill="#fff2b8" /><path d="M87 96 Q80 108 87 116Z" fill="#f6efdc" /><path d="M44 186 H156" stroke={WINE} strokeWidth="8" /></g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 50% at 50% 0%, #ffcf7a2e, transparent 75%), url("data:image/svg+xml,\${leaf}"), linear-gradient(180deg, #23463a, #0d1f18)\`,
    '--ink': '#0c1a14', '--soft': '#efe2c2', '--color-haze': '#aebfae', '--color-gold': '#e3bb6c',
    '--row': '#0c1a14b8', '--panel': 'linear-gradient(165deg, #2b5243, #16301f)', '--well': '#0c1a14', '--edge': '#a5874c', '--chip': '#0c1a14c8',
    '--main': '#d6ab58', '--main-ink': '#231606', '--main-edge': '#86642a', '--quiet': '#8a2333', '--quiet-edge': '#4b101a',
  },
}
`;export{e as default};