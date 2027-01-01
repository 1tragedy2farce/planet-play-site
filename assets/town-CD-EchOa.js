var e=`/* The board: our own spaces, careers and cards. Money is counted in thousands, as in the Success Formula. */

/** What a space or card gives. Negative numbers take away. */
export interface Gain { star?: number; heart?: number; cash?: number; raise?: number }
export type Space =
  | { kind: 'payday' | 'hospital' | 'unemployment' | 'dice' | 'rest'; text: string }
  | { kind: 'entry'; path: number; text: string }
  | { kind: 'knock'; path: number; text: string }
  | { kind: 'gain'; gain: Gain; text: string }
  | { kind: 'spree'; cost: number; gain: Gain; text: string }
  | { kind: 'perform'; gain: Gain; text: string }
  | { kind: 'fall'; to: 'hospital' | 'unemployment'; text: string }

export const COLLEGE = 4
export interface Path { name: string; job: string; degree: string | null; fee: number; about: string; spaces: Space[]; prompts: string[] }
const g = (text: string, gain: Gain): Space => ({ kind: 'gain', gain, text })
const p = (text: string, gain: Gain): Space => ({ kind: 'perform', gain, text })
const buy = (text: string, cost: number, gain: Gain): Space => ({ kind: 'spree', cost, gain, text })
const fall = (text: string, to: 'hospital' | 'unemployment'): Space => ({ kind: 'fall', to, text })

/** Ten spaces on every inner track. */
export const PATHS: readonly Path[] = [
  {
    name: 'Pastry Chef', job: 'a Pastry Chef', degree: 'Culinary Arts', fee: 1, about: 'Mostly happiness',
    spaces: [
      g('First tray of croissants. They rise!', { heart: 3 }), g('Oven mitt on backwards all day', { star: 1 }), p('Sell us your cake of the day', { heart: 5 }), g('Tips jar overflows', { cash: 2 }), g('You taste everything twice', { heart: 4 }),
      g('Dropped the wedding cake', { star: -2, heart: -1 }), p('Judge a biscuit like a wine critic', { heart: 4, star: 2 }), g('A queue around the block', { cash: 3, star: 2 }), g('Regulars learn your name', { heart: 6 }), g('Your own window display', { heart: 4, star: 2, raise: 1 }),
    ],
    prompts: ['Describe a cake so well that somebody gets hungry.', 'Taste an invisible biscuit and give your verdict as a very serious critic.', 'Explain, with a straight face, why the cake is on the floor.', 'Sing the names of five things you can put in a pie.'],
  },
  {
    name: 'Radio Host', job: 'a Radio Host', degree: 'Journalism', fee: 1.5, about: 'Mostly fame',
    spaces: [
      g('Your first jingle', { star: 3 }), g('The coffee machine is on air', { heart: 2 }), p('Read tonight’s weather, dramatically', { star: 5 }), g('Ten seconds of silence', { star: -2 }), g('A listener sends you socks', { heart: 3, star: 1 }),
      g('Advertisers line up', { cash: 3 }), p('Announce the next song', { star: 6 }), g('The mayor rings in', { star: 4 }), fall('The transmitter tower falls over. So does your show', 'unemployment'), g('Voice of the Year', { star: 8, raise: 1 }),
    ],
    prompts: ['Read out tomorrow’s weather as if it were the end of the world.', 'Announce the next song. It does not exist, so make it up.', 'Interview the player on your left about their shoes for 20 seconds.', 'Do the traffic report for the room you are in.'],
  },
  {
    name: 'Stunt Double', job: 'a Stunt Double', degree: 'Drama', fee: 2, about: 'Fame and money, and a few bruises',
    spaces: [
      g('You fall off a sofa, professionally', { star: 2, cash: 1 }), p('Fall over in slow motion', { star: 4, cash: 2 }), fall('That was a real window', 'hospital'), g('You are on the poster, from behind', { star: 5 }), g('Danger money', { cash: 4 }),
      g('The star is jealous of your hair', { heart: 3 }), p('Escape from an invisible bear', { star: 6 }), g('Bruises in seven colours', { heart: -2 }), g('Jumped the canal. Twice', { star: 5, cash: 3 }), g('A golden crash mat', { star: 6, raise: 2 }),
    ],
    prompts: ['Fall over in slow motion, without leaving your seat.', 'Escape from an invisible bear.', 'Open a door as if a film villain were behind it.', 'Do your most dramatic “Nooooo!”'],
  },
  {
    name: 'Inventor', job: 'an Inventor', degree: 'Engineering', fee: 2.5, about: 'Mostly money, all or nothing',
    spaces: [
      g('It works. Nobody knows what it does', { star: 2 }), g('Workshop on fire, a little', { cash: -2 }), p('Sell us your latest invention', { cash: 5 }), { kind: 'dice', text: 'Patent sold! Win $1,000 times the roll of a die' }, g('The self-buttering toaster', { cash: 4, heart: 2 }),
      fall('Never test the ejector chair indoors', 'hospital'), g('An investor in a very large car', { cash: 6 }), p('Explain how the machine works', { cash: 4, star: 3 }), g('Taxes on something you have not invented yet', { cash: -3 }), g('Every kitchen has one', { cash: 8, raise: 2 }),
    ],
    prompts: ['Sell us a machine that does something nobody needs.', 'Explain how a toaster works, as if you had just invented it.', 'Make the sound of your new machine. Then the sound of it breaking.', 'Name your invention and give it a slogan.'],
  },
  {
    name: 'College', job: 'a student', degree: null, fee: 1, about: 'A degree opens one career for free',
    spaces: [
      g('You find the right building', { heart: 2 }), g('Second-hand books', { cash: -1 }), g('The choir needs a bass', { star: 2 }), p('Give a lecture about a spoon', { star: 3, heart: 2 }), g('Noodles again', { cash: 1 }),
      g('Best friends for life', { heart: 4 }), g('Slept through the exam', { star: -1 }), p('Prove that the Earth is a biscuit', { star: 4 }), g('Summer job in the library', { cash: 2 }), g('Hats in the air', { star: 2, heart: 2 }),
    ],
    prompts: ['Give a 20-second lecture about a spoon.', 'Prove that the Earth is a biscuit.', 'Say sorry to your professor for missing the exam. The excuse must involve a goose.', 'Recite a poem you have just made up about homework.'],
  },
  {
    name: 'Park Ranger', job: 'a Park Ranger', degree: 'Forestry', fee: 0.5, about: 'Happiness and quiet, little pay',
    spaces: [
      g('Sunrise over the lake', { heart: 4 }), g('A squirrel takes your sandwich', { cash: -1, heart: 1 }), p('Call a rare bird', { heart: 5 }), g('Tourists take your picture', { star: 3 }), g('Rain. Your tent has a view of the inside of the rain', { heart: -2 }),
      g('You count the owls', { heart: 5 }), p('Warn campers about the moose', { heart: 4, star: 2 }), fall('That was not a friendly mushroom', 'hospital'), g('Night under the open sky', { heart: 6 }), g('They name a hill after you', { heart: 5, star: 3, raise: 1 }),
    ],
    prompts: ['Do the call of a very rare bird. Tell us its name.', 'Warn a group of campers about the moose.', 'Walk across the room without a sound.', 'Describe the smell of a forest without using the word “tree”.'],
  },
]
const e = (path: number): Space => ({ kind: 'entry', path, text: path === COLLEGE ? 'College' : PATHS[path]!.name })
const knock = (path: number): Space => ({ kind: 'knock', path, text: \`Opportunity knocks: \${PATHS[path]!.name}, no entrance fee\` })

/** The outer track, clockwise from the top left corner. */
export const OUTER: readonly Space[] = [
  { kind: 'payday', text: 'Payday' }, e(0), g('Free samples', { heart: 2 }), buy('A small red car', 3, { star: 2, heart: 4 }), g('A letter from an old friend', { heart: 3 }),
  e(1), knock(5), g('Your name in the local paper', { star: 3 }), g('Rent', { cash: -1 }), e(2),
  buy('Dance lessons', 1, { heart: 2 }), g('Overtime', { cash: 2 }), knock(0), { kind: 'hospital', text: 'Hospital' }, g('A raise at last', { raise: 1 }),
  g('Lost umbrella', { heart: -1 }), { kind: 'dice', text: 'Win $1,000 times the roll of a die' }, buy('Your own street', 5, { star: 8 }), g('Quiz night champion', { star: 2, heart: 1 }), knock(3), { kind: 'unemployment', text: 'Unemployment' },
  e(3), g('A lucky coin', { cash: 1 }), buy('Sea-view holiday', 4, { heart: 7 }), g('Interview on breakfast television', { star: 4 }), e(4),
  knock(2), g('Income tax', { cash: -2 }), g('Sunday in the hammock', { heart: 3 }), e(5), g('Jury duty', { star: 1, heart: -1 }),
  buy('Brass band for your birthday', 2, { star: 2, heart: 2 }), g('Sold the piano', { cash: 3 }), { kind: 'rest', text: 'Park bench. Feed the pigeons' }, knock(1), g('Pay cut', { raise: -1 }),
  g('Neighbours wave', { heart: 2 }), buy('Portrait in oils', 3, { star: 5 }), g('Found your umbrella', { heart: 2 }), g('Marathon, nearly', { star: 2 }),
]
export const ENTRY = PATHS.map((_, i) => OUTER.findIndex((s) => s.kind === 'entry' && s.path === i))
/** Where each inner track comes out. */
export const EXIT = ENTRY.map((at) => at + 3)
export const PAYDAY = 0
export const HOSPITAL = OUTER.findIndex((s) => s.kind === 'hospital')
export const UNEMPLOYMENT = OUTER.findIndex((s) => s.kind === 'unemployment')
export const LENGTH = 10

export type Card = { kind: 'bonus'; gain: Gain; text: string } | { kind: 'insurance'; text: string } | { kind: 'go'; to: number | 'payday' | 'hospital'; text: string }
export const CARDS: readonly Card[] = [
  { kind: 'bonus', gain: { star: 4 }, text: 'Somebody writes a song about you' }, { kind: 'bonus', gain: { star: 6 }, text: 'Your picture on a stamp' }, { kind: 'bonus', gain: { star: 3, heart: 3 }, text: 'Surprise party' }, { kind: 'bonus', gain: { star: 5 }, text: 'A talk in the town hall' },
  { kind: 'bonus', gain: { heart: 4 }, text: 'A dog adopts you' }, { kind: 'bonus', gain: { heart: 6 }, text: 'You finally learn to whistle' }, { kind: 'bonus', gain: { heart: 5 }, text: 'The perfect cup of tea' }, { kind: 'bonus', gain: { heart: 3, cash: 1 }, text: 'Money in an old coat' },
  { kind: 'bonus', gain: { cash: 4 }, text: 'A bonus. No strings' }, { kind: 'bonus', gain: { cash: 6 }, text: 'An aunt you never met' }, { kind: 'bonus', gain: { cash: 3, star: 2 }, text: 'You win the raffle on live television' }, { kind: 'bonus', gain: { raise: 1 }, text: 'Your work gets noticed' }, { kind: 'bonus', gain: { raise: 2 }, text: 'Promoted by mistake. You keep it' },
  { kind: 'insurance', text: 'Insurance: pays one hospital bill' }, { kind: 'insurance', text: 'Insurance: pays one hospital bill' }, { kind: 'insurance', text: 'Insurance: pays one hospital bill' }, { kind: 'insurance', text: 'Insurance: pays one hospital bill' },
  { kind: 'go', to: 'payday', text: 'Go straight to Payday' }, { kind: 'go', to: 'payday', text: 'The bank opens early. Go to Payday' }, { kind: 'go', to: 'hospital', text: 'You trip over your own trophy. Go to the Hospital' },
  { kind: 'go', to: 0, text: 'The bakery needs you: Pastry Chef, no entrance fee' }, { kind: 'go', to: 1, text: 'A microphone is free: Radio Host, no entrance fee' }, { kind: 'go', to: 2, text: 'They need somebody to fall over: Stunt Double, no entrance fee' }, { kind: 'go', to: 3, text: 'A garage and a dream: Inventor, no entrance fee' }, { kind: 'go', to: 5, text: 'The bears miss you: Park Ranger, no entrance fee' },
]
`;export{e as default};