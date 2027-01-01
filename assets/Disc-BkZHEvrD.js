var e=`import { darken, inkOn, lighten } from '../../ui/colour'
import { SymbolPath } from '../../ui/avatars'
import { colourOf } from '../../shared/protocol'

/** A chunky disc seen from above, engraved with its owner's symbol. Box: -50 to 50. */
export function Disc({ colour, king }: { colour: string; king: boolean }) {
  const c = colourOf(colour).hex
  return (
    <g>
      <ellipse cy="9" rx="41" ry="40" fill="#03050f" opacity=".55" />
      <circle cy="5" r="39" fill={darken(c, 0.5)} />
      <circle r="39" fill={c} />
      <circle r="32" fill="none" stroke={darken(c, 0.24)} strokeWidth="3.500" />
      <circle r="24" fill={darken(c, 0.1)} stroke={lighten(c, 0.35)} strokeWidth="2" />
      <path d="M-33 -17 A37 37 0 0 1 2 -37" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".65" />
      {king ? <path d="M-21 13 L-25 -10 -11 0 0 -17 11 0 25 -10 21 13Z" fill="#FFF3D0" stroke={inkOn(c)} strokeWidth="3.500" strokeLinejoin="round" /> : <g transform="translate(-11 -11) scale(1.1)" opacity=".8"><SymbolPath colour={colour} fill={inkOn(c)} /></g>}
    </g>
  )
}
`;export{e as default};