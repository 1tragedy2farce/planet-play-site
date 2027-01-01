var e=`import type { Skin } from '../types'
import { Mask, RED } from './Mask'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#ffd23f" />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={\`rotate(\${i * 30} 100 100)\`} d="M100 100L84 8H116Z" fill="#ff9a1f" />)}<circle cx="100" cy="100" r="93" fill="none" stroke="#3b1030" strokeWidth="7" /><g transform="translate(36 30) scale(.64)"><Mask main={RED} trim="#fff2c9" /></g></g>,
  vars: {
    '--world': 'repeating-conic-gradient(from 0deg at 50% 110%, #ffffff0a 0 6deg, #0000 6deg 12deg), radial-gradient(80% 70% at 50% 100%, #c4283a, transparent 80%), linear-gradient(180deg, #2a0b2b, #5c1433)',
    '--ink': '#1c0719', '--soft': '#ffe6d1', '--color-haze': '#e0b0b8', '--color-gold': '#ffd23f',
    '--row': '#1c0719c0', '--panel': 'linear-gradient(165deg, #7a1c42, #3d0f30)', '--well': '#1f0819', '--edge': '#c0506a', '--chip': '#1f0819d0',
    '--main': '#ffd23f', '--main-ink': '#3b1030', '--main-edge': '#c47a10', '--quiet': '#15857c', '--quiet-edge': '#0a4a46',
  },
}
`;export{e as default};