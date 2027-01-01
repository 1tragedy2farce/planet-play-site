var e=`import type { Skin } from '../types'
import { Racer } from './Racers'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#d8a62b" /><circle cx="100" cy="100" r="85" fill="#fbf1d6" /><path d="M20 130Q100 116 180 130A85 85 0 0 1 20 130Z" fill="#1f6b45" /><g transform="translate(97 108) scale(.5)"><Racer coat="#8a4f2a" silk="#c4352e" number="1" /></g></g>,
  vars: {
    '--world': 'radial-gradient(70% 50% at 50% 0%, #d8a62b2e, transparent), repeating-linear-gradient(135deg, #ffffff08 0 2rem, #0000 2rem 4rem), linear-gradient(180deg, #1c5539, #0b2519)',
    '--ink': '#081b12', '--soft': '#eef0da', '--color-haze': '#adc4ac', '--color-gold': '#f0c24a',
    '--row': '#081b12c0', '--panel': 'linear-gradient(165deg, #25694a, #143d2a)', '--well': '#081b12', '--edge': '#b79343', '--chip': '#081b12d0',
    '--main': '#f0c24a', '--main-ink': '#241802', '--main-edge': '#97701a', '--quiet': '#8f2d2a', '--quiet-edge': '#4b1412',
  },
}
`;export{e as default};