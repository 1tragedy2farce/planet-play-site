var e=`const mix = (a: string, b: string, t: number) => \`color-mix(in srgb, \${a} \${Math.round(t * 100)}%, \${b})\`
/** The field at any time of day: 1 is morning, 0 is night. 1400 x 1000. */
export const Meadow = ({ day, sun = false }: { day: number; sun?: boolean }) => {
  const t = 1 - day
  // Up in the first half of the day, down in the second.
  const [x, y] = [120 + t * 1160, 250 + Math.pow((t - 0.4) / 0.6, 2) * 400]
  const top = day > 0.4 ? mix('#7cc4e8', '#f08a5d', (day - 0.4) / 0.6) : mix('#f08a5d', '#2a2450', day / 0.4)
  const low = day > 0.4 ? mix('#e8f4d9', '#ffd39b', (day - 0.4) / 0.6) : mix('#ffd39b', '#5b4e77', day / 0.4)
  const grass = (c: string) => mix(c, '#1f2b46', 0.45 + day * 0.55)
  return (
    <>
      <defs><linearGradient id="sc-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: top }} /><stop offset=".65" style={{ stopColor: low }} /></linearGradient></defs>
      <rect x="-300" width="2000" height="1000" fill="url(#sc-sky)" />
      {day < 0.25 && Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 211) % 1400} cy={(i * 83) % 430} r={2 + (i % 3)} fill="#fff" opacity={(0.25 - day) * 3} />)}
      {sun && <><circle cx={x} cy={y} r="118" fill="#fff3c4" opacity=".35" /><circle cx={x} cy={y} r="82" style={{ fill: mix('#ffe27a', '#f25f5c', Math.min(1, day * 1.500)) }} /></>}
      <path d="M-300 640Q-40 520 260 600T860 560T1700 610V1000H-300Z" style={{ fill: grass('#9cc77f') }} /><path d="M-300 740Q160 620 640 700T1700 690V1000H-300Z" style={{ fill: grass('#7fb069') }} />
      <g transform="translate(1180 600)"><path d="M-70 0V-96L0 -150 70 -96V0Z" fill="#b4443f" stroke="#33243c" strokeWidth="6" strokeLinejoin="round" /><path d="M-86 -88L0 -158 86 -88" stroke="#33243c" strokeWidth="12" fill="none" strokeLinejoin="round" /><path d="M-26 0V-58H26V0M-26 -58L26 0M26 -58L-26 0" stroke="#fff3e0" strokeWidth="6" fill="none" /></g>
      <path d="M-300 850Q300 770 900 830T1700 820V1000H-300Z" style={{ fill: grass('#5f9455') }} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={\`M\${i * 128 - 40} 700v-74M\${i * 128 - 60} 648h150M\${i * 128 - 60} 676h150\`} stroke="#8b6547" strokeWidth="9" strokeLinecap="round" opacity=".8" />)}
    </>
  )
}
/** A knitted sheep about 200 wide, standing on y = 0. The face is left open. \`wolf\` lets the disguise slip. */
export const Sheep = ({ wool = '#fff8ec', band, wolf = false, face = false }: { wool?: string; band: string; wolf?: boolean; face?: boolean }) => (
  <g stroke="#33243c" strokeWidth="6" strokeLinejoin="round">
    <path d="M-52 -36V0M-20 -30V0M26 -30V0M56 -36V0" strokeWidth="18" strokeLinecap="round" />
    {wolf && <path d="M-88 -70Q-150 -96 -146 -36Q-120 -60 -84 -50Z" fill="#7b7488" />}
    <path d="M-70 -30Q-108 -40 -96 -74Q-112 -110 -74 -120Q-62 -152 -26 -142Q4 -164 32 -142Q70 -152 80 -118Q112 -102 96 -70Q104 -36 68 -30Q44 -12 10 -24Q-34 -10 -70 -30Z" fill={wool} />
    <g fill="none" strokeWidth="4" opacity=".28">{[-60, -36, -12, 12, 36, 60].flatMap((x) => [-108, -84, -60].map((y) => <path key={\`\${x}\${y}\`} d={\`M\${x - 8} \${y}L\${x} \${y + 9}L\${x + 8} \${y}\`} />))}</g>
    <path d="M-92 -86Q0 -58 92 -84V-62Q0 -36 -94 -64Z" fill={band} />
    {wolf && <path d="M-34 -176L-44 -226 -8 -196ZM34 -176L44 -226 8 -196Z" fill="#7b7488" />}
    {!wolf && <path d="M-44 -170Q-84 -182 -88 -156Q-66 -140 -42 -154ZM44 -170Q84 -182 88 -156Q66 -140 42 -154Z" fill="#4b3a55" />}
    {face && <><path d="M-42 -186Q0 -214 42 -186Q48 -128 0 -106Q-48 -128 -42 -186Z" fill={wolf ? '#7b7488' : '#4b3a55'} /><path d="M-46 -186Q-40 -222 -14 -212Q0 -232 16 -212Q42 -222 46 -186Q0 -204 -46 -186Z" fill={wool} /><g stroke="none"><circle cx="-17" cy="-164" r="10" fill="#fff" /><circle cx="17" cy="-164" r="10" fill="#fff" /><circle cx="-14" cy="-163" r="5" fill="#1d1426" /><circle cx="20" cy="-163" r="5" fill="#1d1426" /></g>{wolf ? <path d="M-22 -132L-12 -120 -4 -132 6 -120 14 -132 22 -122" fill="none" stroke="#fff" strokeWidth="5" /> : <path d="M-12 -130Q0 -120 12 -130" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />}</>}
  </g>
)
export const Bell = ({ off = false }: { off?: boolean }) => <g opacity={off ? 0.35 : 1} stroke="#33243c" strokeWidth="6" strokeLinejoin="round"><path d="M0 -44Q34 -40 34 6L46 26H-46L-34 6Q-34 -40 0 -44Z" fill="#ffd35c" /><circle cy="34" r="11" fill="#c98a2a" /><circle cy="-50" r="9" fill="none" /></g>
`;export{e as default};