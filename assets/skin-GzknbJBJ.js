var e=`import type { Skin } from '../types'
import { Shape, TINT } from './sweets'
import { COLOURS } from './trail'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#fff8ec" /><circle cx="100" cy="100" r="88" fill="#ff6ea9" />
      {COLOURS.map((c, i) => <path key={c} d="M100 100 Q128 52 100 12 Q138 12 176 55 Q140 60 100 100Z" fill={TINT[c]} transform={\`rotate(\${i * 60} 100 100)\`} />)}
      <circle cx="100" cy="100" r="30" fill="#fff8ec" /><g transform="translate(100 101) scale(.8)"><Shape colour="red" fill="#e5383b" /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(circle at 12% 18%, #ff8fc02e 0 7rem, transparent 7.1rem), radial-gradient(circle at 88% 72%, #8e4cc238 0 11rem, transparent 11.1rem), radial-gradient(circle at 70% 8%, #ffc9281c 0 5rem, transparent 5.1rem), linear-gradient(180deg, #571c4b, #2b0c28)',
    '--ink': '#210819', '--soft': '#ffe7f0', '--color-haze': '#dcb0cb', '--color-gold': '#ffd257',
    '--row': '#210819b8', '--panel': 'linear-gradient(165deg, #702a61, #42163b)', '--well': '#210819', '--edge': '#c07ba8', '--chip': '#210819c8',
    '--main': '#ff7bb0', '--main-ink': '#3b0a24', '--main-edge': '#a83467', '--quiet': '#7a3b8f', '--quiet-edge': '#43204f',
  },
}
`;export{e as default};