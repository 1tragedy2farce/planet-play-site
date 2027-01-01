var e=`import type { Skin } from '../types'
import { BRASS, CREAM, Fan, NIGHT, Tower } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g><path d="M34 4 H166 L196 34 V166 L166 196 H34 L4 166 V34Z" fill={BRASS} /><path d="M38 14 H162 L186 38 V162 L162 186 H38 L14 162 V38Z" fill={NIGHT} />
      <g transform="translate(100 160)"><Fan r={80} n={13} sw={3} /></g><g transform="translate(0 160)"><Tower x={36} w={40} h={70} fill="#1e6b6a" seed={2} /><Tower x={124} w={40} h={76} fill="#1e6b6a" seed={4} /><Tower x={72} w={56} h={96} fill="#2b8580" seed={3} spire /></g><path d="M24 162 H176" stroke={CREAM} strokeWidth="6" /></g>
  ),
  vars: {
    '--world': 'repeating-conic-gradient(from 0deg at 50% 108%, #d8a94b12 0 5deg, transparent 5deg 10deg), radial-gradient(75% 55% at 50% 100%, #d8a94b38, transparent 75%), linear-gradient(180deg, #0b2730, #143f49)',
    '--ink': '#081d25', '--soft': '#f6ead0', '--color-haze': '#a9bdb8', '--color-gold': '#e8bd63',
    '--row': '#081d25b8', '--panel': 'linear-gradient(165deg, #1c4b55, #0f2f38)', '--well': '#081d25', '--edge': '#b08a45', '--chip': '#081d25c8',
    '--main': '#d8a94b', '--main-ink': '#241804', '--main-edge': '#87631f', '--quiet': '#1e6b6a', '--quiet-edge': '#0e3b3b',
  },
}
`;export{e as default};