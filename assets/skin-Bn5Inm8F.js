var e=`import type { Skin } from '../types'
import { Hedge, MOON, NIGHT } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={MOON} /><circle cx="100" cy="100" r="86" fill={NIGHT} />
      <clipPath id="wh-em"><circle cx="100" cy="100" r="80" /></clipPath>
      <g clipPath="url(#wh-em)"><g transform="translate(44 60)"><Hedge ways={6} item={-1} /></g><g transform="translate(144 60)"><Hedge ways={12} item={-1} /></g><g transform="translate(44 160)"><Hedge ways={3} item={-1} /></g><g transform="translate(156 172) rotate(9)"><rect x="-54" y="-54" width="108" height="108" fill={MOON} /><Hedge ways={5} item={-1} /></g></g>
      <g transform="translate(94 88) scale(.95)"><circle r="42" fill="#FFF8E6" stroke={NIGHT} strokeWidth="5" /><path d="M0 -26 V22 M-16 -8 L0 -26 L16 -8" stroke="#E0612F" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(1.2px 1.2px at 12% 14%, #fff, transparent), radial-gradient(1.6px 1.6px at 34% 8%, #fff, transparent), radial-gradient(1.2px 1.2px at 71% 17%, #fff, transparent), radial-gradient(1.6px 1.6px at 88% 6%, #fff, transparent), radial-gradient(9rem 4.5rem at 8% 101%, #1a452f 98%, transparent), radial-gradient(12rem 6rem at 46% 104%, #143824 98%, transparent), radial-gradient(10rem 5.5rem at 90% 102%, #1a452f 98%, transparent), linear-gradient(180deg, #16213f, #24406a 55%, #1c4a48)',
    '--ink': '#101a33', '--soft': '#eef0dc', '--color-haze': '#b9c8d6', '--color-gold': '#f3d27a',
    '--row': '#101a33b8', '--panel': 'linear-gradient(165deg, #25395f, #17274a)', '--well': '#101a33', '--edge': '#8fa6b8', '--chip': '#101a33cc',
    '--main': '#E3B54B', '--main-ink': NIGHT, '--main-edge': '#8d6a1c', '--quiet': '#33638a', '--quiet-edge': '#1a3656',
  },
}
`;export{e as default};