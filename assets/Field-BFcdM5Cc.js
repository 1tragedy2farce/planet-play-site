var e=`/** A misty field before sunrise, drawn 1400 x 1000. */
export const Field = ({ children }: { children?: React.ReactNode }) => (
  <>
    <defs>
      <linearGradient id="bd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3560" /><stop offset=".45" stopColor="#c0728f" /><stop offset=".72" stopColor="#f6c08a" /></linearGradient>
      <radialGradient id="bd-sun"><stop offset="0" stopColor="#fff3cf" /><stop offset=".35" stopColor="#ffdf9c" /><stop offset="1" stopColor="#ffdf9c" stopOpacity="0" /></radialGradient>
      <linearGradient id="bd-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7d9d2" stopOpacity="0" /><stop offset=".5" stopColor="#f7d9d2" stopOpacity=".7" /><stop offset="1" stopColor="#f7d9d2" stopOpacity="0" /></linearGradient>
    </defs>
    <rect x="-400" width="2200" height="1000" fill="url(#bd-sky)" /><circle cx="700" cy="650" r="420" fill="url(#bd-sun)" />
    <path d="M-400 690Q-100 600 200 660T760 640T1300 650T1800 620V1000H-400Z" fill="#8d6a86" /><path d="M-400 740Q100 680 500 730T1200 720T1800 710V1000H-400Z" fill="#5f5a78" />
    {[-120, 60, 1330, 1500].map((x, i) => <g key={x} transform={\`translate(\${x} \${i % 2 ? 760 : 790}) scale(\${i % 2 ? 1 : 1.250})\`} fill="#3c3f57"><path d="M-12 0L-8 -230H8L14 0Z" /><path d="M-8 -150L-70 -230M6 -180L74 -270M0 -210L-30 -310M2 -220L30 -320" stroke="#3c3f57" strokeWidth="12" strokeLinecap="round" /><circle cx="-60" cy="-250" r="56" opacity=".7" /><circle cx="50" cy="-290" r="70" opacity=".7" /><circle cx="-10" cy="-330" r="60" opacity=".7" /></g>)}
    <rect x="-400" y="620" width="2200" height="190" fill="url(#bd-mist)" /><path d="M-400 830Q200 780 700 826T1800 810V1000H-400Z" fill="#33424a" />
    {children}
    <rect x="-400" y="800" width="2200" height="150" fill="url(#bd-mist)" opacity=".6" />
  </>
)
/** A bard with a quill as tall as they are. Faces right. The head is left open for a player's own face. */
export const Bard = ({ coat, up, away = false }: { coat: string; up: boolean; away?: boolean }) => (
  <g>
    <path d="M-34 0L-28 120H-2L0 30 12 120H38L32 0Z" fill="#2b2433" /><path d="M-34 120H8L-2 100H-28ZM10 120H52L38 100H12Z" fill="#6b4128" />
    <path d="M-60 -150Q-96 -30 -78 62L-30 34Z" fill="#241c2c" opacity=".85" /><path d="M-52 -168Q0 -192 52 -168L48 16Q0 36 -46 16Z" fill={coat} /><path d="M0 -176V24" stroke="#f6c56f" strokeWidth="6" strokeDasharray="8 20" /><rect x="-48" y="-14" width="97" height="16" fill="#6b4128" /><path d="M-34 -178L0 -150 34 -178 40 -156 0 -130 -40 -156Z" fill="#fff6e4" />
    <g style={{ transition: 'transform .4s', transform: \`rotate(\${up ? 0 : away ? 104 : 38}deg)\`, transformOrigin: '44px -140px' }}>
      <path d="M42 -140L112 -196" stroke={coat} strokeWidth="28" strokeLinecap="round" /><circle cx="118" cy="-200" r="16" fill="#f0c9a4" />
      <path d="M96 -120L112 -166 220 -470Q262 -420 226 -330Q196 -246 134 -190L110 -130Z" fill="#fffaf0" stroke="#5a4650" strokeWidth="5" strokeLinejoin="round" /><path d="M100 -128L222 -462" stroke="#c9a7a0" strokeWidth="6" />
    </g>
    <path d="M-46 -140L-70 -40" stroke={coat} strokeWidth="28" strokeLinecap="round" /><circle cx="-72" cy="-30" r="16" fill="#f0c9a4" />
  </g>
)
/** Goes over the head. */
export const Hat = ({ colour }: { colour: string }) => <g><path d="M-86 0Q0 -30 86 0Q0 26 -86 0Z" fill={colour} stroke="#1d1626" strokeWidth="4" /><path d="M-48 -8Q-52 -58 0 -62T50 -8Q0 8 -48 -8Z" fill={colour} stroke="#1d1626" strokeWidth="4" /><path d="M-44 -26Q-110 -40 -132 -96Q-70 -92 -34 -50Z" fill="#f6c56f" stroke="#1d1626" strokeWidth="4" /></g>
/** The house bard has a beard and has seen it all. */
export const Gregory = () => <svg viewBox="0 0 120 120" width="100%" role="img" aria-label="Old Gregory"><circle cx="60" cy="60" r="55" fill="#6d5a75" /><circle cx="60" cy="56" r="34" fill="#efc7a2" /><path d="M26 58Q34 116 60 116T94 58Q84 78 60 70T26 58Z" fill="#efeaf2" /><path d="M36 44Q46 36 54 46M66 46Q74 36 84 44" stroke="#efeaf2" strokeWidth="7" fill="none" strokeLinecap="round" /><circle cx="47" cy="54" r="4" fill="#2b2433" /><circle cx="73" cy="54" r="4" fill="#2b2433" /><ellipse cx="60" cy="66" rx="8" ry="6" fill="#d9958a" /></svg>
`;export{e as default};