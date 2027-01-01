var e=`import type { Skin } from '../types'
import { LeafShape } from './Leaves'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#f5e6a8" /><circle cx="100" cy="100" r="86" fill="#1d4a38" /><path d="M62 172Q60 128 100 112T122 44" fill="none" stroke="#7cc46a" strokeWidth="12" strokeLinecap="round" /><g transform="translate(88 118) rotate(200) scale(.62)"><LeafShape fill="#5fb85a" /></g><g transform="translate(114 88) rotate(-14) scale(.6)"><LeafShape fill="#8bd46f" /></g><g transform="translate(118 54) rotate(-150) scale(.5)"><LeafShape fill="#c9643c" /></g><path d="M34 158H92L84 192H42Z" fill="#c9643c" /></g>,
  vars: {
    '--world': 'radial-gradient(60% 50% at 80% 0%, #f5e6a83d, transparent 80%), repeating-linear-gradient(90deg, #ffffff09 0 .3rem, #0000 .3rem 14rem), linear-gradient(180deg, #235845, #0d231b)',
    '--ink': '#0a1c15', '--soft': '#e8f3dc', '--color-haze': '#aecbb0', '--color-gold': '#f7dc78',
    '--row': '#0a1c15c0', '--panel': 'linear-gradient(165deg, #2b6a4c, #174030)', '--well': '#0a1c15', '--edge': '#5fa277', '--chip': '#0a1c15d0',
    '--main': '#f7c95b', '--main-ink': '#2b1a05', '--main-edge': '#a87417', '--quiet': '#96462a', '--quiet-edge': '#4d1f10',
  },
}
`;export{e as default};