var e=`/** What people are asked to supply. Jokes are built around these words. All written for this game. */
export const KINDS = {
  animal: 'an animal', food: 'something to eat', job: 'a job', place: 'a place', thing: 'something in your house', hobby: 'a hobby',
} as const
export type Kind = keyof typeof KINDS
/** Joke starts. \`{}\` is the subject, and \`a {}\` becomes \`an {}\` where it should. */
export const SETUPS: { kind: Kind; text: string }[] = ([
  ['animal', 'I share my flat with a {}. The worst part is'], ['animal', 'A {} walks into a bank and says'], ['animal', 'My doctor told me to get a {}. Turns out'], ['animal', 'You know your date is going badly when a {}'],
  ['animal', 'I taught a {} to drive. Its first words were'], ['animal', 'What do you get when you cross a {} with my boss?'], ['animal', 'They say a {} never forgets. Mine'], ['animal', 'I entered my {} in a beauty contest. The judges said'],
  ['food', 'My grandmother has a secret recipe for {}. The secret is'], ['food', 'I have been on a {} diet for a month, and'], ['food', 'You can tell a lot about a person by how they eat {}. I'], ['food', 'Waiter, there is a hair in my {}! And the waiter said'],
  ['food', 'I opened a restaurant that only serves {}. The first review said'], ['food', 'I proposed with {} instead of a ring, because'], ['food', 'Nobody warned me about {}. The first time'], ['food', 'I left my {} in the office fridge. By noon'],
  ['job', 'Never marry a {}. Mine'], ['job', 'I was a {} for one day. They fired me for'], ['job', 'How many of them does it take to change a light bulb? I asked a {}, who said'], ['job', 'My father was a {}. My mother was not. So every evening'],
  ['job', 'I went to a {} about my snoring. The advice was'], ['job', 'A {}, a priest and a horse walk into a bar. The horse says'], ['job', 'You should never trust a {} who'], ['job', 'I asked a {} the meaning of life, and was told'],
  ['place', 'I took my family to {} for the holidays. On day two'], ['place', 'I got thrown out of {} for'], ['place', 'The sign at {} says “No dogs”. It should say'], ['place', 'I met my wife at {}. She was'],
  ['place', 'If you are ever lost in {}, just'], ['place', 'They are turning {} into a gym. Now people'], ['place', 'I rated {} one star, because'], ['place', 'My parents left me at {} when I was six. To this day'],
  ['thing', 'I bought a smart {}. Now it'], ['thing', 'My wife says I love my {} more than her. I said'], ['thing', 'The burglars took everything except the {}. They left a note:'], ['thing', 'I hit my head on the {} this morning, and now'],
  ['thing', 'My {} is so old that'], ['thing', 'I finally read the manual for my {}. Page one says'], ['thing', 'My neighbour borrowed my {} and brought back'], ['thing', 'I talk to my {} every night. Last night it said'],
  ['hobby', 'I tried {} to impress a girl. She'], ['hobby', 'They say {} keeps you young. My knees say'], ['hobby', 'I joined a club for {}. The first rule is'], ['hobby', 'My son wants to go professional at {}. I told him'],
  ['hobby', 'I gave up {} after the accident. The fire brigade'], ['hobby', 'You are too old for {} when'], ['hobby', 'I once did {} naked. The other people on the bus'], ['hobby', 'Nothing ends a marriage faster than {}. We'],
] as [Kind, string][]).map(([kind, text]) => ({ kind, text }))
/** Words the hens have thought of, for when the players run short. */
export const WORDS: Record<Kind, string[]> = {
  animal: ['goat', 'llama', 'angry swan', 'hamster', 'octopus', 'very old cat', 'pigeon', 'walrus', 'donkey', 'wasp'],
  food: ['cold soup', 'garlic bread', 'pickled eggs', 'birthday cake', 'porridge', 'blue cheese', 'noodles', 'sprouts', 'fish fingers', 'jelly'],
  job: ['dentist', 'magician', 'lifeguard', 'plumber', 'mayor', 'wedding DJ', 'locksmith', 'ventriloquist', 'tax inspector', 'yoga teacher'],
  place: ['the library', 'the dentist', 'Norway', 'the car wash', 'the airport', 'my old school', 'the swimming pool', 'the garden centre', 'the moon', 'aisle nine'],
  thing: ['toaster', 'bath mat', 'fridge', 'lamp', 'sofa', 'kettle', 'doorbell', 'wardrobe', 'vacuum cleaner', 'mirror'],
  hobby: ['bird watching', 'tap dancing', 'knitting', 'chess', 'karate', 'baking', 'camping', 'yodelling', 'ice skating', 'pottery'],
}
/** Punchlines that fit nearly anything, badly. */
export const CHESTNUTS = [
  'and that is why I am not allowed in the post office', 'so I married it', 'and honestly, same', 'but the smell never left', 'and then the insurance man laughed', 'which is exactly what my mother said', 'and we do not talk about Tuesday', 'but enough about my wedding',
  'so now there are two of us', 'and it still owes me twenty quid', 'and the crowd went mild', 'but you should see the other one', 'and that was the good news', 'so I ate the evidence', 'and it was Dad the whole time', 'because nobody reads the sign',
  'and that is my time, goodnight', 'so we called it Kevin', 'but at least it was free', 'and I have the scar to prove it',
]
const clean = (w: string) => w.replace(/^(an?|the|some) (?=\\S)/i, '')
/** Puts a subject in the gap of a joke start. */
export function tell(setup: { kind: Kind; text: string }, word: string): string {
  const w = setup.kind === 'place' ? word : clean(word)
  return setup.text.replace(/\\b([Aa]) \\{\\}/, (_, a: string) => \`\${a}\${/^[aeiou]/i.test(w) ? 'n' : ''} \${w}\`).replace('{}', () => w)
}
`;export{e as default};