var e=`import type { Skin } from '../types'
import { Baseball, Bat } from './Ballgame'

export const skin: Skin = {
  Emblem: () => <g><circle cx="100" cy="100" r="96" fill="#f3ead2" /><circle cx="100" cy="100" r="86" fill="#1d5a3c" /><g transform="translate(46 164) rotate(42) scale(.4)"><Bat /></g><g transform="translate(154 164) rotate(-42) scale(.4)"><Bat /></g><g transform="translate(100 88) scale(.5)"><Baseball /></g></g>,
  vars: {
    '--world': 'repeating-linear-gradient(90deg, #ffffff0a 0 6rem, #0000 6rem 12rem), linear-gradient(180deg, #14462f, #0a2318)',
    '--ink': '#07190f', '--soft': '#e6f0dc', '--color-haze': '#a7c3ab', '--color-gold': '#ffd45e',
    '--row': '#07190fc0', '--panel': 'linear-gradient(165deg, #1f5b3e, #123524)', '--well': '#07190f', '--edge': '#639b78', '--chip': '#07190fd0',
    '--main': '#ffd45e', '--main-ink': '#231803', '--main-edge': '#a87c14', '--quiet': '#a5362c', '--quiet-edge': '#571812',
  },
}
`;export{e as default};