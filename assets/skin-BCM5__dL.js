var e=`import type { Skin } from '../types'
import { Hen } from './Hens'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#7a4527" /><circle cx="100" cy="100" r="84" fill="#e9b44c" /><path d="M100 18C136 18 158 80 156 120 152 168 126 184 100 184 74 184 48 168 44 120 42 80 64 18 100 18Z" fill="#fff1cf" /><path d="M44 112L64 96 80 120 98 94 116 122 136 98 156 116" fill="none" stroke="#5c3019" strokeWidth="7" strokeLinejoin="round" /><g transform="translate(96 176) scale(.9)"><Hen c="#ffffff" /></g></g>,
  vars: {
    '--world': 'radial-gradient(70% 50% at 50% 0%, #ffd98a40, transparent 75%), repeating-linear-gradient(90deg, #00000018 0 .25rem, transparent .25rem 5.5rem), linear-gradient(180deg, #7a4527, #42220f)',
    '--ink': '#20110a', '--soft': '#ffe9c9', '--color-haze': '#dcb894', '--color-gold': '#ffcb5c',
    '--row': '#20110ac0', '--panel': 'linear-gradient(165deg, #8a5230, #4f2b18)', '--well': '#26150c', '--edge': '#d9a05c', '--chip': '#26150cd0',
    '--main': '#d9482f', '--main-ink': '#fff8ea', '--main-edge': '#8a2415', '--quiet': '#96592f', '--quiet-edge': '#4a2712',
  },
}
`;export{e as default};