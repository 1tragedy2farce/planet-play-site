var e=`/* The map as a list of facts: what lies next to what. The drawing is in map.ts. */
export const POWERS = ['austria', 'england', 'france', 'germany', 'italy', 'russia', 'turkey'] as const
export type Power = (typeof POWERS)[number]
export const POWER_NAMES: Record<Power, string> = { austria: 'Austria', england: 'England', france: 'France', germany: 'Germany', italy: 'Italy', russia: 'Russia', turkey: 'Turkey' }
/** Name, kind, neighbours for an Army, neighbours for a Fleet. Three provinces have two coasts, and a Fleet is on one of them. */
type Row = readonly [string, 'sea' | 'land' | 'coast', string, string | Readonly<Record<string, string>>]
const TABLE = {
  adr: ['Adriatic Sea', 'sea', '', 'alb apu ion tri ven'],
  aeg: ['Aegean Sea', 'sea', '', 'bul/sc con eas gre ion smy'],
  alb: ['Albania', 'coast', 'gre ser tri', 'adr gre ion tri'],
  ank: ['Ankara', 'coast', 'arm con smy', 'arm bla con'],
  apu: ['Apulia', 'coast', 'nap rom ven', 'adr ion nap ven'],
  arm: ['Armenia', 'coast', 'ank sev smy syr', 'ank bla sev'],
  bal: ['Baltic Sea', 'sea', '', 'ber bot den kie lvn pru swe'],
  bar: ['Barents Sea', 'sea', '', 'nwg nwy stp/nc'],
  bel: ['Belgium', 'coast', 'bur hol pic ruh', 'eng hol nth pic'],
  ber: ['Berlin', 'coast', 'kie mun pru sil', 'bal kie pru'],
  bla: ['Black Sea', 'sea', '', 'ank arm bul/ec con rum sev'],
  boh: ['Bohemia', 'land', 'gal mun sil tyr vie', ''],
  bot: ['Gulf of Bothnia', 'sea', '', 'bal fin lvn stp/sc swe'],
  bre: ['Brest', 'coast', 'gas par pic', 'eng gas mao pic'],
  bud: ['Budapest', 'land', 'gal rum ser tri vie', ''],
  bul: ['Bulgaria', 'coast', 'con gre rum ser', { ec: 'bla con rum', sc: 'aeg con gre' }],
  bur: ['Burgundy', 'land', 'bel gas mar mun par pic ruh', ''],
  cly: ['Clyde', 'coast', 'edi lvp', 'edi lvp nao nwg'],
  con: ['Constantinople', 'coast', 'ank bul smy', 'aeg ank bla bul/ec bul/sc smy'],
  den: ['Denmark', 'coast', 'kie swe', 'bal hel kie nth ska swe'],
  eas: ['Eastern Mediterranean', 'sea', '', 'aeg ion smy syr'],
  edi: ['Edinburgh', 'coast', 'cly lvp yor', 'cly nth nwg yor'],
  eng: ['English Channel', 'sea', '', 'bel bre iri lon mao nth pic wal'],
  fin: ['Finland', 'coast', 'nwy stp swe', 'bot stp/sc swe'],
  gal: ['Galicia', 'land', 'boh bud rum sil ukr vie war', ''],
  gas: ['Gascony', 'coast', 'bre bur mar par spa', 'bre mao spa/nc'],
  gre: ['Greece', 'coast', 'alb bul ser', 'aeg alb bul/sc ion'],
  hel: ['Helgoland Bight', 'sea', '', 'den hol kie nth'],
  hol: ['Holland', 'coast', 'bel kie ruh', 'bel hel kie nth'],
  ion: ['Ionian Sea', 'sea', '', 'adr aeg alb apu eas gre nap tun tys'],
  iri: ['Irish Sea', 'sea', '', 'eng lvp mao nao wal'],
  kie: ['Kiel', 'coast', 'ber den hol mun ruh', 'bal ber den hel hol'],
  lon: ['London', 'coast', 'wal yor', 'eng nth wal yor'],
  lvn: ['Livonia', 'coast', 'mos pru stp war', 'bal bot pru stp/sc'],
  lvp: ['Liverpool', 'coast', 'cly edi wal yor', 'cly iri nao wal'],
  lyo: ['Gulf of Lyon', 'sea', '', 'mar pie spa/sc tus tys wes'],
  mao: ['Mid-Atlantic Ocean', 'sea', '', 'bre eng gas iri naf nao por spa/nc spa/sc wes'],
  mar: ['Marseilles', 'coast', 'bur gas pie spa', 'lyo pie spa/sc'],
  mos: ['Moscow', 'land', 'lvn sev stp ukr war', ''],
  mun: ['Munich', 'land', 'ber boh bur kie ruh sil tyr', ''],
  naf: ['North Africa', 'coast', 'tun', 'mao tun wes'],
  nao: ['North Atlantic Ocean', 'sea', '', 'cly iri lvp mao nwg'],
  nap: ['Naples', 'coast', 'apu rom', 'apu ion rom tys'],
  nth: ['North Sea', 'sea', '', 'bel den edi eng hel hol lon nwg nwy ska yor'],
  nwg: ['Norwegian Sea', 'sea', '', 'bar cly edi nao nth nwy'],
  nwy: ['Norway', 'coast', 'fin stp swe', 'bar nth nwg ska stp/nc swe'],
  par: ['Paris', 'land', 'bre bur gas pic', ''],
  pic: ['Picardy', 'coast', 'bel bre bur par', 'bel bre eng'],
  pie: ['Piedmont', 'coast', 'mar tus tyr ven', 'lyo mar tus'],
  por: ['Portugal', 'coast', 'spa', 'mao spa/nc spa/sc'],
  pru: ['Prussia', 'coast', 'ber lvn sil war', 'bal ber lvn'],
  rom: ['Rome', 'coast', 'apu nap tus ven', 'nap tus tys'],
  ruh: ['Ruhr', 'land', 'bel bur hol kie mun', ''],
  rum: ['Rumania', 'coast', 'bud bul gal ser sev ukr', 'bla bul/ec sev'],
  ser: ['Serbia', 'land', 'alb bud bul gre rum tri', ''],
  sev: ['Sevastopol', 'coast', 'arm mos rum ukr', 'arm bla rum'],
  sil: ['Silesia', 'land', 'ber boh gal mun pru war', ''],
  ska: ['Skagerrak', 'sea', '', 'den nth nwy swe'],
  smy: ['Smyrna', 'coast', 'ank arm con syr', 'aeg con eas syr'],
  spa: ['Spain', 'coast', 'gas mar por', { nc: 'gas mao por', sc: 'lyo mao mar por wes' }],
  stp: ['St. Petersburg', 'coast', 'fin lvn mos nwy', { nc: 'bar nwy', sc: 'bot fin lvn' }],
  swe: ['Sweden', 'coast', 'den fin nwy', 'bal bot den fin nwy ska'],
  syr: ['Syria', 'coast', 'arm smy', 'eas smy'],
  tri: ['Trieste', 'coast', 'alb bud ser tyr ven vie', 'adr alb ven'],
  tun: ['Tunis', 'coast', 'naf', 'ion naf tys wes'],
  tus: ['Tuscany', 'coast', 'pie rom ven', 'lyo pie rom tys'],
  tyr: ['Tyrolia', 'land', 'boh mun pie tri ven vie', ''],
  tys: ['Tyrrhenian Sea', 'sea', '', 'ion lyo nap rom tun tus wes'],
  ukr: ['Ukraine', 'land', 'gal mos rum sev war', ''],
  ven: ['Venice', 'coast', 'apu pie rom tri tus tyr', 'adr apu tri'],
  vie: ['Vienna', 'land', 'boh bud gal tri tyr', ''],
  wal: ['Wales', 'coast', 'lon lvp yor', 'eng iri lon lvp'],
  war: ['Warsaw', 'land', 'gal lvn mos pru sil ukr', ''],
  wes: ['Western Mediterranean', 'sea', '', 'lyo mao naf spa/sc tun tys'],
  yor: ['Yorkshire', 'coast', 'edi lon lvp wal', 'edi lon nth'],
} as const satisfies Record<string, Row>
export type Prov = keyof typeof TABLE
/** A province, or one coast of it, such as \`spa/nc\`. */
export type Loc = Prov | 'bul/ec' | 'bul/sc' | 'spa/nc' | 'spa/sc' | 'stp/nc' | 'stp/sc'
export const PROVINCES = Object.keys(TABLE) as Prov[]
export const provOf = (l: Loc) => l.split('/')[0] as Prov
export const isSea = (p: Prov) => TABLE[p][1] === 'sea'
export const isInland = (p: Prov) => TABLE[p][1] === 'land'
export const nameOf = (l: Loc) => TABLE[provOf(l)][0] + (l.includes('/') ? { nc: ' (north coast)', sc: ' (south coast)', ec: ' (east coast)' }[l.split('/')[1]!]! : '')
const words = <T extends string>(s: string) => (s ? (s.split(' ') as T[]) : [])
export const coastsOf = (p: Prov): Loc[] => { const f: Row[3] = TABLE[p][3]; return typeof f === 'string' ? [p] : Object.keys(f).map((c) => \`\${p}/\${c}\` as Loc) }
const ARMY = Object.fromEntries(PROVINCES.map((p) => [p, words<Prov>(TABLE[p][2])])) as Record<Prov, Prov[]>
const FLEET = Object.fromEntries(PROVINCES.flatMap((p) => { const f: Row[3] = TABLE[p][3]; return typeof f === 'string' ? [[p, words<Loc>(f)]] : [[p, []], ...Object.entries(f).map(([c, x]) => [\`\${p}/\${c}\`, words<Loc>(x)])] })) as Record<Loc, Loc[]>
export type Kind = 'A' | 'F'
/** Where a unit can go by itself. */
export const nextTo = (kind: Kind, at: Loc): Loc[] => (kind === 'A' ? ARMY[provOf(at)] : FLEET[at])
/** The coastal provinces around a sea, and the seas around it. */
export const shoresOf = (sea: Prov): Prov[] => [...new Set(FLEET[sea].map(provOf))].filter((p) => !isSea(p))
export const seasOf = (p: Prov): Prov[] => [...new Set(coastsOf(p).flatMap((c) => FLEET[c]).map(provOf))].filter(isSea)
/** Any way at all, for measuring how far a unit is from home. */
export const around = (p: Prov): Prov[] => [...new Set([...ARMY[p], ...coastsOf(p).flatMap((c) => FLEET[c]).map(provOf)])]

export const HOMES: Record<Power, readonly Prov[]> = { austria: ['bud', 'tri', 'vie'], england: ['edi', 'lon', 'lvp'], france: ['bre', 'mar', 'par'], germany: ['ber', 'kie', 'mun'], italy: ['nap', 'rom', 'ven'], russia: ['mos', 'sev', 'stp', 'war'], turkey: ['ank', 'con', 'smy'] }
/** All provinces inside each country's borders. */
export const LANDS: Record<Power, readonly Prov[]> = {
  austria: ['boh', 'bud', 'gal', 'tri', 'tyr', 'vie'], england: ['cly', 'edi', 'lvp', 'lon', 'wal', 'yor'], france: ['bre', 'bur', 'gas', 'mar', 'par', 'pic'], germany: ['ber', 'kie', 'mun', 'pru', 'ruh', 'sil'],
  italy: ['apu', 'nap', 'pie', 'rom', 'tus', 'ven'], russia: ['lvn', 'mos', 'sev', 'stp', 'ukr', 'war'], turkey: ['ank', 'arm', 'con', 'smy', 'syr'],
}
export const NEUTRAL: readonly Prov[] = ['bel', 'bul', 'den', 'gre', 'hol', 'nwy', 'por', 'rum', 'ser', 'spa', 'swe', 'tun']
export const CENTRES: readonly Prov[] = [...POWERS.flatMap((p) => HOMES[p]), ...NEUTRAL]
export const START: Record<Power, readonly (readonly [Kind, Loc])[]> = {
  austria: [['A', 'vie'], ['A', 'bud'], ['F', 'tri']], england: [['F', 'lon'], ['F', 'edi'], ['A', 'lvp']], france: [['A', 'par'], ['A', 'mar'], ['F', 'bre']], germany: [['A', 'ber'], ['A', 'mun'], ['F', 'kie']],
  italy: [['A', 'rom'], ['A', 'ven'], ['F', 'nap']], russia: [['A', 'mos'], ['F', 'sev'], ['A', 'war'], ['F', 'stp/sc']], turkey: [['F', 'ank'], ['A', 'con'], ['A', 'smy']],
}
`;export{e as default};