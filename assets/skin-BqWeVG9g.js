var e=`import type { Skin } from '../types'
import { Clapper } from './Studio'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#b8862f" /><circle cx="100" cy="100" r="86" fill="#2e5e73" /><g transform="translate(42 46) scale(.36)"><Clapper><path d="M160 116L176 158 220 160 185 187 198 230 160 205 122 230 135 187 100 160 144 158Z" fill="#f2c14e" /></Clapper></g></g>,
  vars: {
    '--world': 'radial-gradient(60% 45% at 50% 0%, #ffe7ae30, transparent 75%), repeating-linear-gradient(90deg, #0000001c 0 .5rem, transparent .5rem 6rem), linear-gradient(180deg, #2f4757, #18232d)',
    '--ink': '#0f171e', '--soft': '#e9e4d3', '--color-haze': '#aebfc7', '--color-gold': '#f2c14e',
    '--row': '#0f171ec0', '--panel': 'linear-gradient(165deg, #3a5668, #22323e)', '--well': '#131d25', '--edge': '#b8862f', '--chip': '#131d25d0',
    '--main': '#f2c14e', '--main-ink': '#231803', '--main-edge': '#93691a', '--quiet': '#3f6274', '--quiet-edge': '#1b2a35',
  },
}
`;export{e as default};