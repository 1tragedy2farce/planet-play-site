var e=`import type { Skin } from '../types'
import { JarArt } from './Pantry'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#8c5a33" /><circle cx="100" cy="100" r="85" fill="#bfe0d2" /><rect x="30" y="150" width="140" height="13" fill="#a8703f" /><g transform="translate(38 54) scale(.52)"><JarArt k={0} /></g><path d="M100 54Q104 34 124 30" stroke="#5d3a1e" strokeWidth="7" fill="none" strokeLinecap="round" /><path d="M110 42Q132 46 134 26 114 20 110 42Z" fill="#5f9e3f" /></g>,
  vars: {
    '--world': 'repeating-linear-gradient(90deg, #ffffff0a 0 2.2rem, #00000010 2.2rem 2.3rem), linear-gradient(180deg, #3f8071, #1f4a41)',
    '--ink': '#0f2923', '--soft': '#e6f5ec', '--color-haze': '#a9cfc0', '--color-gold': '#ffd877',
    '--row': '#0f2923c0', '--panel': 'linear-gradient(165deg, #468a7a, #245449)', '--well': '#12312a', '--edge': '#cfa36f', '--chip': '#12312ad0',
    '--main': '#e2584e', '--main-ink': '#fff8ee', '--main-edge': '#962c25', '--quiet': '#4b9180', '--quiet-edge': '#1d4a40',
  },
}
`;export{e as default};