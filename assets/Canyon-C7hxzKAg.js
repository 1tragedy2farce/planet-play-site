var e=`/** Layered cliffs. \`side\` 0 is the left wall. Drawn in a 700 x 1000 box with the gap on the inner edge. */
export const Wall = ({ side, lit = false }: { side: number; lit?: boolean }) => (
  <g transform={side ? 'translate(700 0) scale(-1 1)' : undefined}>
    <path d="M0 330H470L500 352 486 470 540 560 520 700 580 800 566 1000H0Z" fill="#8f3420" />
    <path d="M0 330H440L462 350 448 470 500 566 478 700 536 806 520 1000H0Z" fill={lit ? '#ef7a3c' : '#d9592b'} />
    {[[440, 454, 458], [556, 496, 570], [690, 478, 704], [802, 530, 816]].map(([y, x, y2], i) => <path key={i} d={\`M0 \${y}Q200 \${y! + 24} \${x} \${y2}V\${y2! + 26}Q220 \${y! + 54} 0 \${y! + 28}Z\`} fill={i % 2 ? '#b54424' : '#f0a05a'} opacity=".75" />)}
    <path d="M0 316H452Q486 320 480 352Q470 366 440 356Q300 366 0 356Z" fill={lit ? '#ffd98a' : '#f0b566'} />
    <path d="M60 318V250M60 286H34V262M60 296H88V266" stroke="#2c6e73" strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
)
`;export{e as default};