var e=`/** A cheerful skeleton without a head, hanging from y = 0, about 300 tall. */
export const Bones = ({ wave = false }: { wave?: boolean }) => (
  <g fill="none" stroke="#f6eedb" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
    <path d="M0 -6V150" strokeWidth="12" strokeDasharray="8 14" /><path d="M-54 14H54" /><path d="M-44 44Q0 62 44 44M-40 72Q0 90 40 72M-32 98Q0 114 32 98" strokeWidth="11" /><path d="M-36 152Q0 134 36 152Q26 178 0 176T-36 152Z" fill="#f6eedb" strokeWidth="6" />
    <path d={wave ? 'M54 14L104 -26 92 -92' : 'M54 14L84 74 70 136'} /><path d="M-54 14L-84 74 -70 136" /><path d="M-22 172L-34 238 -28 300H-52M22 172L34 238 28 300H52" />
    {(wave ? [[92, -100]] : [[70, 146]]).concat([[-70, 146]]).map(([x, y]) => <path key={x} d={\`M\${x} \${y}l-14 \${y! < 0 ? -20 : 20}M\${x} \${y}v\${y! < 0 ? -26 : 26}M\${x} \${y}l14 \${y! < 0 ? -20 : 20}\`} strokeWidth="8" />)}
  </g>
)
export const Skull = () => <g><path d="M-52 -40Q-56 -100 0 -102T52 -40Q50 -18 30 -14V8H-30V-14Q-50 -18 -52 -40Z" fill="#f6eedb" /><circle cx="-21" cy="-46" r="15" fill="#241830" /><circle cx="21" cy="-46" r="15" fill="#241830" /><path d="M0 -30L-7 -16H7Z" fill="#241830" /><path d="M-14 -8V8M0 -8V8M14 -8V8" stroke="#241830" strokeWidth="5" /></g>
/** An open wardrobe, 460 x 900 inside, doors to both sides. Children hang in it. */
export const Wardrobe = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <path d="M-30 -40H490L470 0H-10Z" fill="#a86b3c" stroke="#241830" strokeWidth="8" strokeLinejoin="round" /><rect x="-10" width="480" height="880" fill="#6b3f28" stroke="#241830" strokeWidth="8" /><rect x="20" y="30" width="420" height="820" fill="#2b1a33" /><path d="M20 30H440V130Q230 90 20 130Z" fill="#000" opacity=".3" />
    <path d="M20 96H440" stroke="#d9a05b" strokeWidth="14" />{[[70, '#8d6bb8', 250], [118, '#3f8c78', 300], [346, '#c2574f', 280], [394, '#d9a05b', 230]].map(([x, c, h]) => <g key={x}><path d={\`M\${x} 90q12 -20 0 -26\`} stroke="#f6eedb" strokeWidth="5" fill="none" /><path d={\`M\${Number(x) - 26} 126L\${x} 104 \${Number(x) + 26} 126V\${126 + Number(h)}H\${Number(x) - 26}Z\`} fill={String(c)} stroke="#241830" strokeWidth="5" strokeLinejoin="round" opacity=".9" /></g>)}
    {children}
    <path d="M-10 0L-120 46V934L-10 880Z" fill="#8a5432" stroke="#241830" strokeWidth="8" strokeLinejoin="round" /><path d="M-34 60L-96 84V430L-34 410ZM-34 460L-96 482V860L-34 830Z" fill="none" stroke="#5a331f" strokeWidth="8" /><circle cx="-26" cy="440" r="11" fill="#d9a05b" />
    <path d="M470 0L580 46V934L470 880Z" fill="#8a5432" stroke="#241830" strokeWidth="8" strokeLinejoin="round" /><path d="M494 60L556 84V430L494 410ZM494 460L556 482V860L494 830Z" fill="none" stroke="#5a331f" strokeWidth="8" /><circle cx="486" cy="440" r="11" fill="#d9a05b" />
    <path d="M-10 880V910H470V880Z" fill="#a86b3c" stroke="#241830" strokeWidth="8" />
  </g>
)
export const Moth = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => <g transform={\`translate(\${x} \${y}) rotate(\${r}) scale(\${s})\`} fill="#d8c9a8" stroke="#241830" strokeWidth="4"><path d="M0 0Q-14 -40 -50 -30Q-44 6 0 10Q44 6 50 -30Q14 -40 0 0Z" /><rect x="-6" y="-12" width="12" height="38" rx="6" fill="#a8906b" /><path d="M-3 -12L-12 -30M3 -12L12 -30" fill="none" /></g>
`;export{e as default};