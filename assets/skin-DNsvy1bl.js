var e=`import type { Skin } from '../types'

export const INK = '#26231d'
export const PAPER = '#f3e9d0'
/** Tints named in the patent: green lots, blue necessities, purple luxuries, yellow franchises. The rest are ours. */
export const TINT = { lot: '#cfe0bd', necessity: '#bcd5e3', luxury: '#d9c6e4', franchise: '#f4dc8c', railroad: '#ddd3bf', trespass: '#ecc0ac', legacy: '#f3e9d0', start: '#d6e4cf', park: '#cfe0bd' } as const

/** The globe that marks Mother Earth, as a pen drawing about 100 wide. */
export const Globe = () => (
  <g fill="none" stroke={INK} strokeWidth="2.500">
    <circle r="48" fill="#bcd5e3" />
    <path d="M-34 -30 Q-14 -40 -6 -26 Q-20 -14 -12 -4 Q-24 8 -30 -4 Q-42 -14 -34 -30Z M-16 10 Q0 8 -2 24 Q-10 40 -16 34 Q-22 20 -16 10Z M10 -34 Q30 -38 38 -18 Q30 -6 18 -12 Q6 -20 10 -34Z M12 2 Q28 -4 32 10 Q26 32 18 30 Q6 16 12 2Z" fill="#a9c78d" />
    <ellipse rx="22" ry="48" opacity=".35" /><path d="M-48 0 H48 M-42 -24 H42 M-42 24 H42" opacity=".35" />
  </g>
)

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={INK} /><circle cx="100" cy="100" r="91" fill={PAPER} /><circle cx="100" cy="100" r="80" fill="none" stroke={INK} strokeWidth="3" />
      <g transform="translate(100 100) scale(1.42)"><Globe /></g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(80% 70% at 50% 0%, #5d7a5640, transparent 75%), repeating-linear-gradient(45deg, #ffffff06 0 2px, transparent 2px 7px), linear-gradient(180deg, #2b4433, #14231a)',
    '--ink': '#0f1a13', '--soft': '#efe6cd', '--color-haze': '#b9c4a8', '--color-gold': '#ecc765',
    '--row': '#0f1a13b8', '--panel': 'linear-gradient(165deg, #35513e, #1e3125)', '--well': '#101c14', '--edge': '#74906f', '--chip': '#0f1a13c8',
    '--main': '#ecc765', '--main-ink': '#26200f', '--main-edge': '#9a762a', '--quiet': '#5b4576', '--quiet-edge': '#2c2040',
  },
}
`;export{e as default};