var e=`/** One hen in the audience, sitting at 0,0, about 120 wide. */
export const Hen = ({ c = '#fff1cf', flip = false }: { c?: string; flip?: boolean }) => (
  <g transform={flip ? 'scale(-1 1)' : undefined}>
    <path d="M-58 0Q-70 -52 -42 -62 -22 -46 2 -56 8 -96 34 -96 60 -94 58 -66 62 -10 40 0Z" fill={c} /><path d="M-30 -14Q-8 2 14 -20 8 -44 -22 -38Z" fill="#0002" />
    <path d="M22 -94Q18 -112 28 -106 32 -120 40 -107 50 -114 48 -94Z" fill="#d8392b" /><path d="M58 -78L76 -70 57 -64Z" fill="#f2a62c" /><path d="M52 -62Q60 -46 50 -48Z" fill="#d8392b" /><circle cx="46" cy="-78" r="4.5" fill="#22140c" />
  </g>
)
export const Mic = () => <g><path d="M0 0V-230M-52 0H52" stroke="#1d130d" strokeWidth="10" strokeLinecap="round" /><path d="M0 -226L26 -262" stroke="#1d130d" strokeWidth="10" strokeLinecap="round" /><g transform="translate(34 -274) rotate(36)"><rect x="-10" y="6" width="20" height="46" rx="6" fill="#3a3a42" /><circle r="20" fill="#c9ccd6" /><path d="M-18 -6H18M-18 6H18M-6 -18V18M6 -18V18" stroke="#767b8a" strokeWidth="3" /></g></g>
/** Barn boards, string lights and a stage made of crates, in 1400 x 1000. */
export const Barn = ({ w = 1400, h = 1000, stage = 760 }: { w?: number; h?: number; stage?: number }) => (
  <g>
    <rect width={w} height={h} fill="#6d3b22" />{Array.from({ length: Math.ceil(w / 100) }, (_, i) => <g key={i}><rect x={i * 100} width="96" height={h} fill={i % 3 ? '#7a4527' : '#73401f'} /><path d={\`M\${i * 100 + 30} 0V\${h}M\${i * 100 + 70} 0V\${h}\`} stroke="#5c3019" strokeWidth="2" opacity=".6" /></g>)}
    <ellipse cx={w / 2} cy={stage - 190} rx={w * 0.4} ry="380" fill="#ffd98a" opacity=".2" /><ellipse cx={w / 2} cy={stage - 150} rx={w * 0.26} ry="290" fill="#ffe7ae" opacity=".22" />
    <path d={\`M0 30Q\${w / 4} 90 \${w / 2} 34T\${w} 30\`} fill="none" stroke="#2b170c" strokeWidth="5" />{Array.from({ length: 13 }, (_, i) => { const x = ((i + 0.5) * w) / 13; const t = (x / (w / 2)) % 1; return <circle key={i} cx={x} cy={46 + (x < w / 2 ? 28 : -4) * 4 * t * (1 - t) * 0.9} r="11" fill={['#ffe08a', '#ff9d5c', '#fff1cf'][i % 3]} /> })}
    <rect y={stage} width={w} height={h - stage} fill="#3b2115" /><rect y={stage} width={w} height="24" fill="#c08a4c" /><rect y={stage + 24} width={w} height="10" fill="#8a5a2c" />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={\`M\${(i * 173) % w} \${stage + 2}l\${(i % 5) * 9 - 18} \${-12 - (i % 3) * 6}\`} stroke="#f0c869" strokeWidth="5" strokeLinecap="round" />)}
  </g>
)
`;export{e as default};