var e=`import type { Skin } from '../types'
import { Beetle } from './Specimens'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#b4863b" /><circle cx="100" cy="100" r="86" fill="#143229" /><circle cx="100" cy="100" r="74" fill="#efe2bd" /><g transform="translate(100 104) scale(.62)"><Beetle /></g><path d="M52 60Q76 34 108 34" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" opacity=".8" /></g>,
  vars: {
    '--world': 'radial-gradient(60% 50% at 50% 0%, #d9b06a44, transparent 80%), repeating-linear-gradient(45deg, #ffffff06 0 1.4rem, #0000 1.4rem 2.8rem), linear-gradient(180deg, #1d4437, #0b1a15)',
    '--ink': '#0a1612', '--soft': '#ece4c8', '--color-haze': '#b9c0a0', '--color-gold': '#e3bd6c',
    '--row': '#0a1612c0', '--panel': 'linear-gradient(165deg, #4d301c, #2a190e)', '--well': '#130c06', '--edge': '#96713c', '--chip': '#130c06d0',
    '--main': '#d9b060', '--main-ink': '#22150a', '--main-edge': '#80602a', '--quiet': '#2c5d4c', '--quiet-edge': '#12291f',
  },
}
`;export{e as default};