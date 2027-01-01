var e=`import type { Skin } from '../types'
import { SLAB, Stick } from './Square'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#c9bcad" /><circle cx="100" cy="100" r="84" fill={SLAB} /><g fill="none" strokeWidth="9" strokeLinecap="round"><path d="M42 118Q52 54 104 60 152 66 146 108" stroke="#ff8fb0" /><path d="M56 122Q64 74 104 78 138 82 132 108" stroke="#ffd84d" /><path d="M72 124Q78 94 102 96 122 98 118 110" stroke="#7fd0ff" /></g><g transform="translate(124 136) rotate(-38) scale(.9)"><Stick fill="#f7f4ea" /></g></g>,
  vars: {
    '--world': 'radial-gradient(70% 45% at 50% 0%, #ffd84d22, transparent 75%), linear-gradient(180deg, #5a616e, #2f343d)',
    '--ink': '#23262e', '--soft': '#eceae2', '--color-haze': '#bcc0c9', '--color-gold': '#ffd84d',
    '--row': '#23262eb0', '--panel': 'linear-gradient(165deg, #626a78, #3a404a)', '--well': '#23262e', '--edge': '#f7f4ea', '--chip': '#23262ec8',
    '--main': '#ff8fb0', '--main-ink': '#23262e', '--main-edge': '#a84c68', '--quiet': '#56708e', '--quiet-edge': '#2b3a4c',
  },
}
`;export{e as default};