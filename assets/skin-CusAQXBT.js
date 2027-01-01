var e=`import type { Skin } from '../types'
import { Kid, NIGHT, SNOW } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill="#6d97c4" /><circle cx="100" cy="100" r="88" fill="#d1e2f3" /><path d="M16 128 Q60 104 100 126 T184 122 A88 88 0 0 1 16 128Z" fill={SNOW} /><g transform="translate(66 100) scale(.8)"><Kid side={0} /></g><g transform="translate(136 100) scale(.8)"><Kid side={1} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(circle at 12% 18%, #ffffff30 0 .3rem, transparent .35rem), radial-gradient(circle at 74% 12%, #ffffff2a 0 .22rem, transparent .27rem), radial-gradient(circle at 42% 34%, #ffffff24 0 .26rem, transparent .3rem), radial-gradient(circle at 90% 46%, #ffffff28 0 .3rem, transparent .35rem), radial-gradient(70% 45% at 80% 0%, #f27d5238, transparent 70%), linear-gradient(180deg, #34558a, #14213d 75%)\`,
    '--ink': '#0e1730', '--soft': SNOW, '--color-haze': '#b3c8e2', '--color-gold': '#ffc27a',
    '--row': '#0e1730b8', '--panel': 'linear-gradient(165deg, #3c5f96, #1d2f55)', '--well': '#0e1730', '--edge': '#8fadd0', '--chip': '#0e1730c8',
    '--main': '#F27D52', '--main-ink': '#2d0e02', '--main-edge': '#9c3f1b', '--quiet': '#4a72a8', '--quiet-edge': NIGHT,
  },
}
`;export{e as default};