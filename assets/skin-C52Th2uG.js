var e=`import type { Skin } from '../types'
import { BRASS, CREAM, DARK, RED, star, TEAL, WOOD } from './pieces'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill={RED} /><circle cx="100" cy="100" r="84" fill={CREAM} />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M100 100 L88 18 L112 18Z" fill={RED} transform={\`rotate(\${i * 30} 100 100)\`} />)}
      <circle cx="100" cy="100" r="60" fill={TEAL} stroke={DARK} strokeWidth="6" /><path d={star(52)} transform="translate(100 102)" fill={BRASS} stroke={DARK} strokeWidth="5" strokeLinejoin="round" />
      <circle cx="100" cy="102" r="27" fill="#35B7C8" stroke={DARK} strokeWidth="5" /><path d="M78 108 Q100 128 122 108 Q112 126 100 127 Q88 126 78 108Z" fill="#000" opacity=".25" /><ellipse cx="91" cy="90" rx="9" ry="5" fill="#fff" transform="rotate(-30 91 90)" />
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(50% 40% at 50% 0%, #ffd98a4d, transparent 75%), repeating-linear-gradient(90deg, #5a1d14 0 3.2rem, #63241a 3.2rem 6.4rem)',
    '--ink': DARK, '--soft': '#f3dfb8', '--color-haze': '#e0c096', '--color-gold': '#ffcf5e',
    '--row': '#2a0f0bb8', '--panel': \`linear-gradient(165deg, \${WOOD}, #43170f)\`, '--well': DARK, '--edge': '#c98a4a', '--chip': '#2a0f0bcc',
    '--main': '#f0b53c', '--main-ink': '#2a0f0b', '--main-edge': '#a06a14', '--quiet': '#23616d', '--quiet-edge': '#12363e',
  },
}
`;export{e as default};