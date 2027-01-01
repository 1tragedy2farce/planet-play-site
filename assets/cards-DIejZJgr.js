var e=`/* The calendar and the cards. The rule sheet explains every kind of space and card but lists neither, so these are our own. */
export type Space =
  | { kind: 'start' } | { kind: 'mail'; n: number } | { kind: 'deal' } | { kind: 'buyer' } | { kind: 'lottery' } | { kind: 'sweepstakes' } | { kind: 'radio' } | { kind: 'birthday' } | { kind: 'yard' } | { kind: 'walk' } | { kind: 'payday' }
  | { kind: 'pay'; name: string; sum: number }
export const PAYDAY = 31
/** Day 0 is the Sunday before the 1st. */
export const DAYS: Space[] = [
  { kind: 'start' }, { kind: 'mail', n: 1 }, { kind: 'deal' }, { kind: 'mail', n: 3 }, { kind: 'lottery' }, { kind: 'mail', n: 2 }, { kind: 'yard' },
  { kind: 'pay', name: 'Super Ski Sunday', sum: 500 }, { kind: 'mail', n: 1 }, { kind: 'deal' }, { kind: 'buyer' }, { kind: 'radio' }, { kind: 'deal' }, { kind: 'pay', name: 'Shopping Spree', sum: 700 },
  { kind: 'pay', name: 'Charity Concert', sum: 400 }, { kind: 'buyer' }, { kind: 'mail', n: 3 }, { kind: 'birthday' }, { kind: 'deal' }, { kind: 'mail', n: 1 }, { kind: 'sweepstakes' },
  { kind: 'walk' }, { kind: 'buyer' }, { kind: 'mail', n: 2 }, { kind: 'deal' }, { kind: 'pay', name: 'Food for the Month', sum: 600 }, { kind: 'mail', n: 1 }, { kind: 'buyer' },
  { kind: 'lottery' }, { kind: 'mail', n: 1 }, { kind: 'buyer' }, { kind: 'payday' },
]
export const spaceName = (day: number): string => {
  const s = DAYS[day]!
  return { start: 'Start', mail: 'Mail', deal: 'Deal', buyer: 'Found a Buyer', lottery: 'Lottery', sweepstakes: 'Sweepstakes', radio: 'Radio Phone-\\u2060In', birthday: 'Happy Birthday', yard: 'Yard Sale', walk: 'Walk for Charity', payday: 'Pay Day', pay: s.kind === 'pay' ? s.name : '' }[s.kind]
}
export interface Mail { kind: 'bill' | 'neighbor' | 'mad' | 'charity' | 'monster' | 'move'; from: string; text: string; sum: number }
const bill = (from: string, text: string, sum: number): Mail => ({ kind: 'bill', from, text, sum })
const neighbor = (text: string, sum: number): Mail => ({ kind: 'neighbor', from: 'Pay a Neighbor', text, sum })
const mad = (text: string, sum: number): Mail => ({ kind: 'mad', from: 'Mad Money', text, sum })
const charity = (from: string, text: string, sum: number): Mail => ({ kind: 'charity', from, text, sum })
const monster = (text: string, sum: number): Mail => ({ kind: 'monster', from: 'Monster Charge', text, sum })
const move = (text: string): Mail => ({ kind: 'move', from: 'Deal or Buyer', text, sum: 0 })
export const MAIL: Mail[] = [
  bill('Dr. Molar', 'Filling, polish and one stern look', 700), bill('Drip & Sons', 'Fixed the tap. Broke the other tap', 500), bill('Glow Electric', 'Somebody left the oven on', 400), bill('Ding-a-Ling Phone Co.', 'Long distance, long story', 300),
  bill('Scruffy’s Pet Salon', 'One bath, three towels, two plasters', 200), bill('Clunker Garage', 'New brakes. You will want them', 1200), bill('Loft & Ladder Roofing', 'The bucket was only a short-term plan', 2000), bill('Snip Barbers', 'Haircut, and a hat to go over it', 100),
  bill('Bright Smiles School', 'Clarinet, slightly bent', 600), bill('Chill Freezers', 'It was not supposed to hum that tune', 900), bill('Mount Laundry', 'Shirts pressed, socks still missing', 200), bill('Pane & Simple Glass', 'The ball came back. The window did not', 300),
  bill('Dr. Paws', 'The cat ate the homework. All of it', 500), bill('Green Thumb Nursery', 'Forty tulips and one mole', 400), bill('Hot Air Heating', 'Boiler check and a cup of tea', 800), bill('Town Hall', 'Parking on the mayor’s begonias', 600),
  bill('Sofa So Good', 'Last payment on the old couch', 1500), bill('Wobbly Wheels', 'Bicycle for a birthday', 1000), bill('Page Turner Library', 'That book was due in spring', 100), bill('Tweed & Tuck', 'One suit, let out twice', 800),
  neighbor('Babysitting. The twins send their love', 300), neighbor('You borrowed the ladder. It is shorter now', 400), neighbor('Tuba lessons, and earplugs for the street', 500), neighbor('They painted your fence by mistake. It looks good', 600), neighbor('Your goat visited their garden', 200), neighbor('Half of the new hedge', 800), neighbor('You lost the chili cook-off bet', 1000),
  mad('You walked their six dogs for a week', 400), mad('You fixed their radio with a spoon', 300), mad('You won the pie contest they judged', 700), mad('They bought your old piano', 1500), mad('You found their lost canary', 500), mad('You painted their portrait. Both chins', 1000), mad('Your lemonade stand was a hit', 200),
  charity('Save the Hedgehogs', 'Tiny crossings for tiny feet', 200), charity('New Band Uniforms', 'The old ones have seen a parade too many', 400), charity('Village Fire Pump', 'It should not leak on the inside', 500), charity('Free Soup Friday', 'Buy a round for the whole town', 300), charity('Fix the Clock Tower', 'It has been noon since Tuesday', 600),
  monster('New couch, matching lamp', 1000), monster('Two weeks at the lake', 3000), monster('Very large television', 2000), monster('Kitchen, complete with chef hat', 4000),
  move('Your cousin knows somebody who knows somebody'), move('A tip from the barber'), move('A note under the windscreen'), move('A postcard: “Call me about the thing”'), move('You overheard it on the bus'),
]
export interface Deal { name: string; cost: number; value: number }
export const DEALS: Deal[] = [
  { name: 'Pogo Stick Taxi Co.', cost: 2000, value: 3500 }, { name: 'Left Sock Outlet', cost: 2500, value: 4000 }, { name: 'Pickle Popsicles', cost: 3000, value: 5000 }, { name: 'Used Snow Emporium', cost: 3000, value: 4500 }, { name: 'Goldfish Hotel', cost: 3500, value: 6000 },
  { name: 'Self-Buttering Toast', cost: 4000, value: 6500 }, { name: 'Umbrella Rentals', cost: 4000, value: 6000 }, { name: 'Moustache Museum', cost: 4500, value: 7000 }, { name: 'Glow-in-the-Dark Golf', cost: 5000, value: 8000 }, { name: 'Banjo Academy', cost: 5000, value: 7500 },
  { name: 'Triple-Decker Diner', cost: 5500, value: 9000 }, { name: 'Drive-In Bakery', cost: 6000, value: 9000 }, { name: 'Bargain Balloons', cost: 6000, value: 10_000 }, { name: 'Rubber Duck Regatta', cost: 6500, value: 10_000 }, { name: 'Alligator Purses for Alligators', cost: 7000, value: 11_000 },
  { name: 'Waffle Iron Works', cost: 7000, value: 10_500 }, { name: 'Upside-Down Theater', cost: 7500, value: 12_000 }, { name: 'Noodle Factory', cost: 8000, value: 12_000 }, { name: 'Backyard Submarine', cost: 8000, value: 13_000 }, { name: 'Roller Disco Laundry', cost: 9000, value: 14_000 },
  { name: 'Lighthouse for Sale', cost: 9500, value: 14_000 }, { name: 'Racing Snail Stable', cost: 10_000, value: 16_000 }, { name: 'Cheese Observatory', cost: 11_000, value: 17_000 }, { name: 'Private Volcano', cost: 12_000, value: 20_000 },
]
`;export{e as default};