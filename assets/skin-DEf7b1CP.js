var e=`import type { Skin } from '../types'

export const skin: Skin = {
  Emblem: () => <g><clipPath id="bd-e"><circle cx="100" cy="100" r="96" /></clipPath><g clipPath="url(#bd-e)"><circle cx="100" cy="100" r="96" fill="#c0728f" /><circle cx="100" cy="120" r="50" fill="#ffdf9c" /><path d="M6 134Q100 108 194 134Q180 196 100 196T6 134Z" fill="#33424a" />{[1, -1].map((x) => <g key={x} transform={\`translate(100 0) scale(\${x} 1)\`}><path d="M-52 168L34 30Q58 58 40 88Q16 124 -34 154Z" fill="#fffaf0" stroke="#3b2436" strokeWidth="6" strokeLinejoin="round" /><path d="M-56 174L30 42" stroke="#c9a7a0" strokeWidth="5" /></g>)}</g><circle cx="100" cy="100" r="93" fill="none" stroke="#3b2436" strokeWidth="7" /></g>,
  vars: {
    '--world': 'linear-gradient(180deg, #33244a 0%, #7c4a68 55%, #a56a5c 78%, #263238 100%)',
    '--ink': '#1f1729', '--soft': '#fbe3d6', '--color-haze': '#d9b8c4', '--color-gold': '#f6c56f',
    '--row': '#1f1729c0', '--panel': 'linear-gradient(165deg, #5c3557, #2b2036)', '--well': '#181120', '--edge': '#c0728f', '--chip': '#181120d0',
    '--main': '#f6c56f', '--main-ink': '#33201c', '--main-edge': '#a9762c', '--quiet': '#6d3e60', '--quiet-edge': '#331d33',
  },
}
`;export{e as default};