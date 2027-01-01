var e=`import type { Skin } from '../types'
import { AMBER, BAKELITE, DARK, Lamp } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><circle cx="100" cy="100" r="97" fill="#b98d4a" /><circle cx="100" cy="100" r="90" fill={BAKELITE} /><circle cx="100" cy="100" r="74" fill={DARK} /><g transform="translate(100 74) scale(.28)"><Lamp colour={0} /></g><g transform="translate(68 126) scale(.28)"><Lamp colour={1} /></g><g transform="translate(132 126) scale(.28)"><Lamp colour={3} /></g></g>
  ),
  vars: {
    '--world': \`radial-gradient(60% 45% at 78% 6%, \${AMBER}38, transparent 70%), repeating-linear-gradient(90deg, #ffffff06 0 2px, transparent 2px 5rem), linear-gradient(180deg, #3b291b, #120d09 80%)\`,
    '--ink': '#120d09', '--soft': '#f3e7c9', '--color-haze': '#c2ad86', '--color-gold': '#f7bd5f',
    '--row': '#120d09b8', '--panel': 'linear-gradient(165deg, #573422, #2a1a10)', '--well': '#120d09', '--edge': '#9c7a4a', '--chip': '#120d09c8',
    '--main': '#f0a63a', '--main-ink': '#271503', '--main-edge': '#8f5a10', '--quiet': '#6b4a30', '--quiet-edge': '#301d10',
  },
}
`;export{e as default};