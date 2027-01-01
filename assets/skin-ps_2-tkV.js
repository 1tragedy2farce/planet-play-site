var e=`import type { Skin } from '../types'
import { Skull } from './Bones'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#8d6bb8" /><path d="M38 34H162V176Q132 192 100 192T38 176Z" fill="#6b3f28" /><path d="M54 48H146V184Q100 196 54 184Z" fill="#2b1a33" /><path d="M100 48Q116 34 100 26" stroke="#d9a05b" strokeWidth="7" fill="none" strokeLinecap="round" /><g transform="translate(100 150)"><Skull /></g><circle cx="100" cy="100" r="93" fill="none" stroke="#241830" strokeWidth="7" /></g>,
  vars: {
    '--world': 'repeating-linear-gradient(90deg, #ffffff08 0 44px, transparent 44px 88px), linear-gradient(180deg, #3b2a5c 0%, #55407c 60%, #2f2138 100%)',
    '--ink': '#1d1328', '--soft': '#f2e4cd', '--color-haze': '#cbb8dc', '--color-gold': '#f0bd78',
    '--row': '#1d1328c0', '--panel': 'linear-gradient(165deg, #5a4384, #30234a)', '--well': '#180f22', '--edge': '#a98bd0', '--chip': '#180f22d0',
    '--main': '#9be0c1', '--main-ink': '#123327', '--main-edge': '#4c9476', '--quiet': '#654c92', '--quiet-edge': '#32244c',
  },
}
`;export{e as default};