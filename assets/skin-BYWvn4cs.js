var e=`import type { Skin } from '../types'
import { CREAM, LEAF, NIGHT, Piece, SOIL, STRAW } from './garden'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill="#a8794b" /><circle cx="100" cy="100" r="88" fill={SOIL} /><g transform="translate(60 60)"><Piece piece={3} way={2} c={1} /></g><g transform="translate(100 20)"><Piece piece={1} way={1} c={2} /></g><g transform="translate(20 100)"><Piece piece={0} c={3} /></g><g transform="translate(140 100)"><Piece piece={0} c={0} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 45% at 80% 0%, \${STRAW}3d, transparent 70%), repeating-linear-gradient(90deg, #ffffff08 0 2.5rem, transparent 2.5rem 5rem), linear-gradient(180deg, #3d5f2f, #162611 80%)\`,
    '--ink': '#14210f', '--soft': CREAM, '--color-haze': '#b9c8a2', '--color-gold': '#f4c667',
    '--row': '#14210fb8', '--panel': 'linear-gradient(165deg, #466b36, #213518)', '--well': '#14210f', '--edge': '#86a56f', '--chip': '#14210fc8',
    '--main': STRAW, '--main-ink': '#2e1c02', '--main-edge': '#965f10', '--quiet': LEAF, '--quiet-edge': NIGHT,
  },
}
`;export{e as default};