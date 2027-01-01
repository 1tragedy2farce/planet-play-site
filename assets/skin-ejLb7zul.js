var e=`import type { Skin } from '../types'

export const skin: Skin = {
  Emblem: () => (
    <g>
      <circle cx="100" cy="100" r="96" fill="#5e1f2b" /><circle cx="100" cy="100" r="88" fill="#7d2b39" />
      <g transform="rotate(-7 100 100)">
        <rect x="42" y="38" width="116" height="124" rx="4" fill="#c79a3e" /><rect x="48" y="44" width="104" height="112" fill="none" stroke="#f3dc9c" strokeWidth="3" /><rect x="57" y="53" width="86" height="94" fill="#fdf7e6" />
        <g fill="none" stroke="#2b2622" strokeWidth="5" strokeLinecap="round"><path d="M100 72c-20 0-27 14-27 28s10 27 27 27 27-13 27-27-7-28-27-28Z" /><path d="M86 107q14 14 28 0" /><path d="M89 91h.1M111 91h.1" strokeWidth="8" /><path d="M74 78h52M84 77l3-15h26l3 15" stroke="#d0402b" /></g>
      </g>
    </g>
  ),
  vars: {
    '--world': 'radial-gradient(60% 55% at 50% 0%, #e9b96a55, transparent 75%), repeating-linear-gradient(90deg, #ffffff07 0 2.2rem, #0000 2.2rem 4.4rem), linear-gradient(180deg, #5b1e2a, #2a0d15)',
    '--ink': '#1c080d', '--soft': '#f3dfcf', '--color-haze': '#d8b3a6', '--color-gold': '#eec46a',
    '--row': '#1c080dc0', '--panel': 'linear-gradient(165deg, #6d2734, #3b131c)', '--well': '#24090f', '--edge': '#a8783a', '--chip': '#24090fd0',
    '--main': '#e5b552', '--main-ink': '#2a1206', '--main-edge': '#8f6420', '--quiet': '#7d3340', '--quiet-edge': '#3f141d',
  },
}
`;export{e as default};