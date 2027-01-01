var e=`export const SUMI = '#201d22'
export const PAPER = '#efe4cc'
export const RED = '#c8412f'

/** An ink stone or a porcelain one, about 100 wide. */
export const Disc = ({ side }: { side: 1 | 2 }) => side === 1 ? (
  <g><ellipse cx="2" cy="7" rx="42" ry="41" fill="#3b2c1c" opacity=".35" /><circle r="42" fill={SUMI} /><path d="M-33 6 A34 34 0 0 1 6 -33" stroke="#77727c" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M30 -14 A33 33 0 0 1 14 30" stroke="#3d3841" strokeWidth="9" fill="none" strokeLinecap="round" /></g>
) : (
  <g><ellipse cx="2" cy="7" rx="42" ry="41" fill="#3b2c1c" opacity=".35" /><circle r="40.500" fill="#fdfaf2" stroke={SUMI} strokeWidth="4" /><path d="M-30 8 A31 31 0 0 1 8 -30" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M31 -6 A31 31 0 0 1 -4 31" stroke="#d3c9b4" strokeWidth="8" fill="none" strokeLinecap="round" /></g>
)
/** A round brush stroke, about 100 wide. */
export const Brush = ({ colour, width = 1 }: { colour: string; width?: number }) => (
  <g fill="none" stroke={colour} strokeLinecap="round"><path d="M-14 -40 A42 42 0 1 0 22 -36" strokeWidth={11 * width} /><path d="M-22 -34 A40 40 0 0 0 -34 22" strokeWidth={5 * width} opacity=".55" /><path d="M-3 46 A45 45 0 0 0 44 8" strokeWidth={4 * width} opacity=".7" /></g>
)
/** The red seal that marks the latest move. */
export const Seal = () => <g><rect x="-17" y="-17" width="34" height="34" rx="7" fill={RED} /><path d="M-8 -7 H8 M-8 0 H8 M-8 7 H8 M0 -11 V11" stroke={PAPER} strokeWidth="3.500" strokeLinecap="round" /></g>
`;export{e as default};