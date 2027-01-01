var e=`import type { CoverProps } from '../types'

const Word = ({ x, y, w, t, r = 0, c = '#fffef8' }: { x: number; y: number; w: number; t: string; r?: number; c?: string }) => <g transform={\`translate(\${x} \${y}) rotate(\${r})\`}><rect x={-w / 2} y="-34" width={w} height="76" rx="9" fill="#0003" transform="translate(5 9)" /><rect x={-w / 2} y="-38" width={w} height="76" rx="9" fill={c} /><text textAnchor="middle" y="17" style={{ fontFamily: 'var(--font-body)' }} fontWeight="800" fontSize="50" fill="#20282c">{t}</text></g>
/** A staff kitchen where the fridge has opinions. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g>
    <rect width="1600" height="900" fill="#f7c948" />{Array.from({ length: 72 }, (_, i) => <rect key={i} x={(i % 12) * 140 - 30} y={Math.floor(i / 12) * 140 - 40} width="130" height="130" rx="8" fill="#ffd968" />)}
    <rect y="810" width="1600" height="90" fill="#3e5f68" />
    <g transform={wide ? 'translate(300 0)' : undefined}>
      <rect x="400" y="-60" width="800" height="900" rx="60" fill="#8fd0c0" stroke="#24383d" strokeWidth="14" /><path d="M1130 -60H1140Q1193 -50 1193 10V780Q1193 832 1140 833H1130Z" fill="#6fb0a1" /><path d="M400 210H1200" stroke="#24383d" strokeWidth="12" /><path d="M464 60V160M464 270V500" stroke="#24383d" strokeWidth="40" strokeLinecap="round" /><path d="M464 60V160M464 270V500" stroke="#e8edec" strokeWidth="22" strokeLinecap="round" />
      {!bare && <>
        <Word x={680} y={120} w={150} t="hello" r={-5} /><Word x={860} y={110} w={130} t="boss" r={4} /><Word x={970} y={122} w={44} t="," r={-3} />
        <Word x={620} y={310} w={60} t="I" r={-6} /><Word x={744} y={300} w={140} t="once" r={3} /><Word x={920} y={314} w={170} t="danced" r={-3} c="#ffb3a8" /><Word x={1084} y={300} w={110} t="with" r={5} />
        <Word x={640} y={432} w={70} t="a" r={5} /><Word x={790} y={424} w={190} t="cheesy" r={-4} c="#b9e6ff" /><Word x={1000} y={436} w={180} t="wizard" r={2} c="#ffe08a" />
        <g transform="translate(690 640) rotate(-5)"><rect x="-110" y="-90" width="220" height="190" fill="#fffef8" /><rect x="-94" y="-74" width="188" height="130" fill="#f2604c" /><circle cx="0" cy="-14" r="40" fill="#fff3a8" /><circle cx="-13" cy="-20" r="5" fill="#24383d" /><circle cx="13" cy="-20" r="5" fill="#24383d" /><path d="M-16 0Q0 16 16 0" stroke="#24383d" strokeWidth="5" fill="none" /><circle cy="-92" r="18" fill="#3e5f68" /></g>
        <g transform="translate(990 640) rotate(4)"><rect x="-120" y="-90" width="240" height="180" fill="#fff3a8" /><path d="M-90 -40H90M-90 -4H90M-90 32H30" stroke="#24383d" strokeWidth="9" strokeLinecap="round" opacity=".55" /><circle cy="-90" r="18" fill="#f2604c" /></g>
      </>}
    </g>
  </g>
)
`;export{e as default};