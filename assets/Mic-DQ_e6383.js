var e=`/** A chrome studio microphone, about 130 x 220, centred on its head. */
export const Mic = () => (
  <g>
    <path d="M0 80V150M-54 156H54" stroke="#8d9aa0" strokeWidth="14" strokeLinecap="round" /><path d="M-66 -10C-66 66 66 66 66 -10" fill="none" stroke="#8d9aa0" strokeWidth="10" />
    <rect x="-50" y="-92" width="100" height="150" rx="50" fill="#c9d3d6" /><rect x="-42" y="-84" width="84" height="134" rx="42" fill="#39464a" />
    {[-60, -42, -24, 14, 28].map((y) => <path key={y} d={\`M-36 \${y}H36\`} stroke="#c9d3d6" strokeWidth="7" />)}<rect x="-50" y="-14" width="100" height="18" fill="#e05a2b" /><path d="M-20 -76v116M0 -84v132M20 -76v116" stroke="#c9d3d6" strokeWidth="4" opacity=".7" />
  </g>
)
/** Sound waves for a pair while it plays. */
export const Waves = ({ on, colour }: { on: boolean; colour: string }) => (
  <svg viewBox="0 0 120 60" style={{ width: 120, height: 60 }} aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} className={on ? 'flame' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: \`\${i * 0.07}s\` }} x={i * 15 + 2} y={30 - (on ? [12, 24, 16, 30, 20, 28, 14, 22][i]! : 3)} width="9" height={2 * (on ? [12, 24, 16, 30, 20, 28, 14, 22][i]! : 3)} rx="4" fill={colour} />)}</svg>
)
`;export{e as default};