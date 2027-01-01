var e=`import type { Skin } from '../types'
import { Flame } from './Chilli'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#2f8f4e" /><circle cx="100" cy="100" r="84" fill="#fff0d6" /><g transform="translate(66 172) scale(1.1)"><Flame /></g><path d="M78 60Q72 44 86 30" stroke="#2f6b3a" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M58 70Q80 44 104 66 128 90 126 124 142 152 168 150 128 184 96 156 60 122 58 70Z" fill="#d8392b" /><path d="M76 80Q84 120 104 138" stroke="#ff9d8a" strokeWidth="8" fill="none" strokeLinecap="round" /></g>,
  vars: {
    '--world': 'radial-gradient(70% 50% at 50% 100%, #ff8a1f40, transparent 75%), repeating-conic-gradient(#ffffff08 0 25%, transparent 0 50%) 0 0 / 90px 90px, linear-gradient(180deg, #8c2a1c, #4a120d)',
    '--ink': '#260a06', '--soft': '#ffe6cf', '--color-haze': '#e3b3a0', '--color-gold': '#ffd166',
    '--row': '#260a06c0', '--panel': 'linear-gradient(165deg, #a63c28, #5d1a12)', '--well': '#2e0d08', '--edge': '#ffb066', '--chip': '#2e0d08d0',
    '--main': '#3fa35a', '--main-ink': '#06200e', '--main-edge': '#1f5f31', '--quiet': '#a8452f', '--quiet-edge': '#571a10',
  },
}
`;export{e as default};