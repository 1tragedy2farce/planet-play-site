var e=`import type { CoverProps } from '../types'
import { Switch } from './Switch'

/** An operator at the switchboard, with far too many cords. */
export const Cover = ({ bare, wide }: CoverProps) => (
  <g>
    <defs><linearGradient id="cw-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a7265" /><stop offset="1" stopColor="#17423b" /></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#cw-wall)" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={\`M\${800} 900L\${-400 + i * 300} 0h110Z\`} fill="#c8963e" opacity=".1" />)}
    <g transform="translate(-40 70)"><Switch width={1680} rows={5} lit={26} cords={7} /></g>
    {!bare && (
      <g transform={wide ? 'translate(1010 0)' : 'translate(800 0)'}>
        <path d="M-330 900Q-310 640 -130 606H130Q310 640 330 900Z" fill="#e94f37" /><path d="M-90 600L0 700 90 600 60 560H-60Z" fill="#f6e8c3" /><path d="M-52 520H52V600Q0 650 -52 600Z" fill="#dba57c" />
        <ellipse cy="400" rx="134" ry="160" fill="#efbd94" /><path d="M-150 420Q-190 200 0 196T150 420Q150 330 100 300Q20 350 -90 296Q-140 330 -150 420Z" fill="#2a180d" /><path d="M-150 400Q-196 470 -140 516Q-110 470 -130 400ZM150 400Q196 470 140 516Q110 470 130 400Z" fill="#2a180d" />
        <path d="M-146 400Q-150 176 0 176T146 400" fill="none" stroke="#c8963e" strokeWidth="18" /><rect x="-172" y="360" width="50" height="96" rx="22" fill="#1d1008" /><rect x="122" y="360" width="50" height="96" rx="22" fill="#1d1008" /><path d="M-146 450Q-130 540 -60 506" fill="none" stroke="#c8963e" strokeWidth="12" /><circle cx="-52" cy="502" r="17" fill="#1d1008" />
        <path d="M-84 392Q-58 366 -30 392M30 392Q58 366 84 392" fill="none" stroke="#2a180d" strokeWidth="12" strokeLinecap="round" /><path d="M-74 344L-24 356M74 330L24 350" stroke="#2a180d" strokeWidth="11" strokeLinecap="round" /><path d="M-10 484Q22 456 44 486Q20 508 -10 484Z" fill="#b3271c" />
        <path d="M-300 800Q-440 700 -330 520" fill="none" stroke="#e94f37" strokeWidth="74" strokeLinecap="round" /><circle cx="-328" cy="500" r="42" fill="#efbd94" /><path d="M-328 500L-372 380" stroke="#f3dfae" strokeWidth="18" strokeLinecap="round" /><path d="M300 800Q460 660 350 470" fill="none" stroke="#e94f37" strokeWidth="74" strokeLinecap="round" /><circle cx="346" cy="450" r="42" fill="#efbd94" /><path d="M346 450L396 320" stroke="#4aa79a" strokeWidth="18" strokeLinecap="round" />
      </g>
    )}
  </g>
)
`;export{e as default};