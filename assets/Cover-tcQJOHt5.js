var e=`import type { CoverProps } from '../types'
import type { Power, Prov } from './europe'
import { BRASS, Europe, LEATHER, Letter, NIGHT, Token } from './pieces'

const OWN: Partial<Record<Prov, Power>> = { bre: 'france', par: 'france', mar: 'france', spa: 'france', por: 'france', bel: 'germany', hol: 'germany', kie: 'germany', ber: 'germany', mun: 'germany', den: 'germany', lon: 'england', edi: 'england', lvp: 'england', nwy: 'england', swe: 'russia', stp: 'russia', mos: 'russia', war: 'russia', sev: 'russia', rum: 'russia', vie: 'austria', bud: 'austria', tri: 'austria', ser: 'austria', gre: 'turkey', bul: 'turkey', con: 'turkey', ank: 'turkey', smy: 'turkey', rom: 'italy', nap: 'italy', ven: 'italy', tun: 'italy' }
/** A map table by lamplight, with sealed letters on it. */
export function Cover({ bare, wide }: CoverProps) {
  return (
    <g>
      <defs><radialGradient id="so-lamp" cx="66%" cy="38%" r="72%"><stop offset="0" stopColor="#fff1c9" stopOpacity=".3" /><stop offset=".45" stopColor="#fff1c9" stopOpacity="0" /><stop offset="1" stopColor={NIGHT} stopOpacity=".86" /></radialGradient></defs>
      <rect width="1600" height="900" fill={LEATHER} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={\`M0 \${i * 80 + 20} Q800 \${i * 80 + (i % 3) * 14} 1600 \${i * 80 + 30}\`} stroke="#000" strokeOpacity=".16" strokeWidth="5" fill="none" />)}
      <g transform={\`translate(\${wide ? 505 : 430} -230) rotate(7) scale(1.18)\`}><rect x="-12" y="-12" width="1114" height="1024" fill="#000" opacity=".35" transform="translate(10 14)" /><rect x="-14" y="-14" width="1118" height="1028" fill={BRASS} /><Europe owner={OWN} units={[]} /></g>
      <rect width="1600" height="900" fill="url(#so-lamp)" />
      {!bare && <g>
        {([['A', 'germany', 1010, 400], ['F', 'england', 830, 300], ['A', 'france', 850, 540], ['A', 'austria', 1190, 560], ['F', 'turkey', 1420, 700], ['A', 'russia', 1330, 380], ['F', 'italy', 1080, 690]] as const).map(([k, p, x, y]) => <g key={p} transform={\`translate(\${x} \${y})\`}><Token kind={k} power={p} r={46} /></g>)}
        <g transform="translate(700 690) rotate(-13)"><Letter w={270} /></g><g transform="translate(900 745) rotate(9)"><Letter w={230} colour="#2B4A86" /></g>
      </g>}
      {bare && <g transform="translate(1330 700) rotate(-10)"><Letter w={210} /></g>}
    </g>
  )
}
`;export{e as default};