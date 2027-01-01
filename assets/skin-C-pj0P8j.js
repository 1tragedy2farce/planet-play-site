var e=`import type { Skin } from '../types'
import { BRASS, DARK, MADDER, Soldier, WALNUT, WOOL } from './rug'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill={BRASS} /><circle cx="100" cy="100" r="88" fill="#23464f" /><path d="M20 138 Q60 118 100 134 T182 132 A88 88 0 0 1 20 138Z" fill="#cbb27a" /><g transform="translate(74 158) scale(.6)"><Soldier hex={MADDER} /></g><g transform="translate(132 158) scale(.6)"><Soldier hex="#3b74b8" /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(55% 45% at 82% 0%, #d9a4413d, transparent 70%), repeating-linear-gradient(90deg, #00000030 0 3px, transparent 3px 6rem), linear-gradient(180deg, \${WALNUT}, #1f120d 80%)\`,
    '--ink': '#1b100b', '--soft': WOOL, '--color-haze': '#cbb595', '--color-gold': '#eec06a',
    '--row': '#1b100bb8', '--panel': 'linear-gradient(165deg, #704a32, #35211a)', '--well': '#1b100b', '--edge': '#b48d5f', '--chip': '#1b100bc8',
    '--main': BRASS, '--main-ink': '#2a1702', '--main-edge': '#86601a', '--quiet': '#7a5038', '--quiet-edge': DARK,
  },
}
`;export{e as default};