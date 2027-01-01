var e=`/** A galloping horse with a rider, facing right, about 300 x 230 around its middle. */
export const Racer = ({ coat, silk, number }: { coat: string; silk: string; number?: number | string }) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M-104 -20Q-150 -40 -158 14" stroke="#2b1a12" strokeWidth="19" fill="none" />
    <path d="M-76 22L-122 62 -148 100M-60 30L-96 92 -132 82M66 24L122 46 134 90M52 32L92 76 142 66" stroke={coat} strokeWidth="19" fill="none" /><path d="M-148 100l-12 6M-132 82l-14 -2M134 90l10 8M142 66l12 2" stroke="#2b1a12" strokeWidth="17" />
    <path d="M-104 -6Q-98 -46 -40 -40Q20 -34 56 -46L98 -104 114 -124 122 -106Q160 -84 164 -64Q158 -48 140 -54L116 -62Q100 -20 80 14Q50 48 -20 38Q-70 44 -90 34Q-108 20 -104 -6Z" fill={coat} />
    <path d="M58 -52L104 -118" stroke="#2b1a12" strokeWidth="17" /><circle cx="128" cy="-84" r="5.500" fill="#1a0f0a" />
    <path d="M-42 -42H30L36 16H-36Z" fill="#fff8e6" stroke="#2b1a12" strokeWidth="4" />{number !== undefined && <text x="-3" y="6" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="600" fontSize="36" fill="#1b2b22">{number}</text>}
    <path d="M-6 -44L22 -28 8 4" stroke="#fff" strokeWidth="17" fill="none" /><path d="M-22 -48Q-18 -92 30 -102L46 -84Q18 -66 8 -44Z" fill={silk} /><path d="M32 -92L62 -70 86 -72" stroke={silk} strokeWidth="14" fill="none" /><circle cx="52" cy="-114" r="19" fill="#e6b48c" /><path d="M32 -118Q36 -142 58 -138T76 -112L90 -108 32 -114Z" fill={silk} stroke="#0003" strokeWidth="3" />
  </g>
)
export const SILKS = ['#c4352e', '#2b62ad'] as const
export const COATS = ['#8a4f2a', '#4d3527'] as const
`;export{e as default};