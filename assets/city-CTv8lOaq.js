var e=`export type Group = 'brown' | 'sky' | 'pink' | 'orange' | 'red' | 'yellow' | 'green' | 'blue'
export type Space =
  | { kind: 'street'; name: string; group: Group; price: number; house: number; rent: [number, number, number, number, number, number] }
  | { kind: 'railroad'; name: string; price: 200 } | { kind: 'utility'; name: string; price: 150 }
  | { kind: 'go' | 'jail' | 'parking' | 'go-to-jail' | 'chance' | 'chest' | 'income-tax' | 'luxury-tax'; name: string }

const st = (name: string, group: Group, price: number, house: number, ...rent: [number, number, number, number, number, number]): Space => ({ kind: 'street', name, group, price, house, rent })
const rr = (name: string): Space => ({ kind: 'railroad', name, price: 200 })
const CH: Space = { kind: 'chance', name: 'Chance' }
const CC: Space = { kind: 'chest', name: 'Community Chest' }

/** The 40 spaces in order from GO. Street names are ours. Prices, rents and positions are the standard ones. */
export const SPACES: Space[] = [
  { kind: 'go', name: 'GO' }, st('Tinker Lane', 'brown', 60, 50, 2, 10, 30, 90, 160, 250), CC, st('Cooper Lane', 'brown', 60, 50, 4, 20, 60, 180, 320, 450), { kind: 'income-tax', name: 'Income Tax' },
  rr('Harbor Railroad'), st('Ferry Street', 'sky', 100, 50, 6, 30, 90, 270, 400, 550), CH, st('Lantern Street', 'sky', 100, 50, 6, 30, 90, 270, 400, 550), st('Pier Street', 'sky', 120, 50, 8, 40, 100, 300, 450, 600),
  { kind: 'jail', name: 'Jail' }, st('Orchard Place', 'pink', 140, 100, 10, 50, 150, 450, 625, 750), { kind: 'utility', name: 'Electric Company', price: 150 }, st('Garden Avenue', 'pink', 140, 100, 10, 50, 150, 450, 625, 750), st('Willow Avenue', 'pink', 160, 100, 12, 60, 180, 500, 700, 900),
  rr('Valley Railroad'), st('Theater Row', 'orange', 180, 100, 14, 70, 200, 550, 750, 950), CC, st('Market Row', 'orange', 180, 100, 14, 70, 200, 550, 750, 950), st('Exchange Row', 'orange', 200, 100, 16, 80, 220, 600, 800, 1000),
  { kind: 'parking', name: 'Free Parking' }, st('Museum Avenue', 'red', 220, 150, 18, 90, 250, 700, 875, 1050), CH, st('Library Avenue', 'red', 220, 150, 18, 90, 250, 700, 875, 1050), st('Opera Avenue', 'red', 240, 150, 20, 100, 300, 750, 925, 1100),
  rr('Summit Railroad'), st('Crescent Road', 'yellow', 260, 150, 22, 110, 330, 800, 975, 1150), st('Hilltop Road', 'yellow', 260, 150, 22, 110, 330, 800, 975, 1150), { kind: 'utility', name: 'Water Works', price: 150 }, st('Fountain Court', 'yellow', 280, 150, 24, 120, 360, 850, 1025, 1200),
  { kind: 'go-to-jail', name: 'Go to Jail' }, st('Embassy Avenue', 'green', 300, 200, 26, 130, 390, 900, 1100, 1275), st('Regent Avenue', 'green', 300, 200, 26, 130, 390, 900, 1100, 1275), CC, st('Cathedral Avenue', 'green', 320, 200, 28, 150, 450, 1000, 1200, 1400),
  rr('Coast Railroad'), CH, st('Palace Gate', 'blue', 350, 200, 35, 175, 500, 1100, 1300, 1500), { kind: 'luxury-tax', name: 'Luxury Tax' }, st('Grand Boulevard', 'blue', 400, 200, 50, 200, 600, 1400, 1700, 2000),
]
export const JAIL = 10
export const DEEDS = SPACES.flatMap((s, i) => ('price' in s ? [i] : []))
export const priceOf = (i: number) => (SPACES[i] as { price: number }).price
export const mortgageOf = (i: number) => priceOf(i) / 2
/** Interest is a tenth of the mortgage. Odd halves round up, as cash has no cents. */
export const interestOf = (i: number) => Math.ceil(mortgageOf(i) / 10)
export const GROUPS = SPACES.reduce((all, s, i) => { const g = s.kind === 'street' ? s.group : s.kind === 'railroad' || s.kind === 'utility' ? s.kind : null; if (g) (all[g] ??= []).push(i); return all }, {} as Record<string, number[]>)
export const groupOf = (i: number): string => { const s = SPACES[i]!; return s.kind === 'street' ? s.group : s.kind }

export type Effect =
  | { to: number } | { nearest: 'railroad' | 'utility' } | { cash: number } | { each: number } | { free: true } | { back: number } | { jail: true } | { repairs: [number, number] }
export interface Card { text: string; effect: Effect }
/** Our own words. The effects and amounts are those of the classic deck. */
export const CHANCE: Card[] = [
  { text: 'The parade sweeps you along. Advance to GO and collect $200.', effect: { to: 0 } },
  { text: 'Opening night! Advance to Opera Avenue. Collect $200 if you pass GO.', effect: { to: 24 } },
  { text: 'Blossom season. Advance to Orchard Place. Collect $200 if you pass GO.', effect: { to: 11 } },
  { text: 'The lights are out. Advance to the nearest utility. Buy it, or throw the dice and pay its owner ten times the throw.', effect: { nearest: 'utility' } },
  { text: 'Last train tonight. Advance to the nearest railroad. Buy it, or pay its owner double rent.', effect: { nearest: 'railroad' } },
  { text: 'You left your hat on the platform. Advance to the nearest railroad. Buy it, or pay its owner double rent.', effect: { nearest: 'railroad' } },
  { text: 'Your shares did well. Collect a dividend of $50.', effect: { cash: 50 } },
  { text: 'A friend at the courthouse. Get out of Jail free. Keep this card until you need it.', effect: { free: true } },
  { text: 'You dropped a glove. Go back three spaces.', effect: { back: 3 } },
  { text: 'Caught climbing the fountain. Go straight to Jail. Do not collect $200.', effect: { jail: true } },
  { text: 'The roofs need work. Pay $25 for each house and $100 for each hotel.', effect: { repairs: [25, 100] } },
  { text: 'A collection for the needy. Pay $15.', effect: { cash: -15 } },
  { text: 'Sea air will do you good. Take the Harbor Railroad. Collect $200 if you pass GO.', effect: { to: 5 } },
  { text: 'You are expected at the best address in town. Advance to Grand Boulevard.', effect: { to: 39 } },
  { text: 'Voted head of the city council. Buy everyone lunch: pay each player $50.', effect: { each: -50 } },
  { text: 'Your building loan comes due in your favor. Collect $150.', effect: { cash: 150 } },
]
export const CHEST: Card[] = [
  { text: 'A brass band is playing. Advance to GO and collect $200.', effect: { to: 0 } },
  { text: 'The bank added it up wrong, and you gain. Collect $200.', effect: { cash: 200 } },
  { text: 'A sprained ankle. Pay the doctor $50.', effect: { cash: -50 } },
  { text: 'You sell some shares. Collect $45.', effect: { cash: 45 } },
  { text: 'The judge likes your hat. Get out of Jail free. Keep this card until you need it.', effect: { free: true } },
  { text: 'That was not your umbrella. Go straight to Jail. Do not collect $200.', effect: { jail: true } },
  { text: 'You put on a show at the opera house. Collect $50 from every player.', effect: { each: 50 } },
  { text: 'Your holiday savings pay out. Collect $100.', effect: { cash: 100 } },
  { text: 'You paid too much income tax. Collect $20.', effect: { cash: 20 } },
  { text: 'A life insurance policy matures. Collect $100.', effect: { cash: 100 } },
  { text: 'A night in hospital. Pay $100.', effect: { cash: -100 } },
  { text: 'The school needs a new roof. Pay $150 in tax.', effect: { cash: -150 } },
  { text: 'Your good advice earns a fee. Collect $25.', effect: { cash: 25 } },
  { text: 'New paving outside your buildings. Pay $40 for each house and $115 for each hotel.', effect: { repairs: [40, 115] } },
  { text: 'Second prize for your roses. Collect $10.', effect: { cash: 10 } },
  { text: 'A great-aunt remembered you in her will. Collect $100.', effect: { cash: 100 } },
]
`;export{e as default};