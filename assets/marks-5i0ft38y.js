var e=`import { darken, lighten } from '../../ui/colour'

/** One mark per seat, each with its own shape. Drawn in a box from -50 to 50. */
export function Mark({ seat, colour }: { seat: number; colour: string }) {
  const under = darken(colour, 0.6)
  const d = ['M-28 -28 L28 28 M28 -28 L-28 28', 'M0 -32 A32 32 0 1 0 .01 -32Z', 'M0 -33 L33 26 H-33Z', 'M-27 -27 H27 V27 H-27Z'][seat]
  if (!d) return <g opacity=".5"><circle r="26" fill="#39427a" /><path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#8d99d0" strokeWidth="6" strokeLinecap="round" /></g>
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={under} strokeWidth="21" transform="translate(0 5)" />
      <path d={d} stroke={colour} strokeWidth="19" />
      <path d={d} stroke={lighten(colour, 0.55)} strokeWidth="4.500" transform="translate(-2.500 -3.500)" opacity=".85" />
    </g>
  )
}
`;export{e as default};