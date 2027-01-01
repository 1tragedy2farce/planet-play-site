var e=`import type { Skin } from '../types'
import { Mic } from './Mic'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#7a4522" /><circle cx="100" cy="100" r="87" fill="#17302d" /><g fill="none" stroke="#f4c567" strokeWidth="6" opacity=".7"><path d="M44 70a64 64 0 0 0 0 60M156 70a64 64 0 0 1 0 60M26 56a90 90 0 0 0 0 88M174 56a90 90 0 0 1 0 88" /></g><g transform="translate(100 96) scale(.62)"><Mic /></g></g>,
  vars: {
    '--world': 'radial-gradient(70% 60% at 50% 0%, #f4a45044, transparent 75%), radial-gradient(#0003 18%, transparent 20%) 0 0 / 1.1rem 1.1rem, linear-gradient(180deg, #234742, #10201e)',
    '--ink': '#0b1716', '--soft': '#e4ecdc', '--color-haze': '#a6c2b6', '--color-gold': '#f4c567',
    '--row': '#0b1716c0', '--panel': 'linear-gradient(165deg, #6b3d20, #3a2011)', '--well': '#160d07', '--edge': '#b07b46', '--chip': '#160d07d0',
    '--main': '#f07a3a', '--main-ink': '#2a0f03', '--main-edge': '#9c3f14', '--quiet': '#2f5f57', '--quiet-edge': '#152f2b',
  },
}
`;export{e as default};