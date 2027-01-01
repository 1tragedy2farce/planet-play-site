var e=`/** Questions people answer about themselves. All written for this game. */
export interface Prompt { /** Asked of the person. */ me: string; /** Shown to the others; {name} is the person. */ them: string; lies: string[] }
const p = (me: string, them: string, ...lies: string[]): Prompt => ({ me, them, lies })
export const PROMPTS: Prompt[] = [
  p('The strangest thing I have ever eaten is ____.', 'The strangest thing {name} has ever eaten is ____.', 'candle wax', 'dog biscuits', 'a whole raw onion', 'a daisy', 'glue'),
  p('As a child I was afraid of ____.', 'As a child, {name} was afraid of ____.', 'the vacuum cleaner', 'balloons', 'the moon', 'a statue in the park', 'their own shadow'),
  p('If I were not me, I would like to be ____.', '{name} would secretly like to be ____.', 'a lighthouse keeper', 'an otter', 'a wrestler', 'the king of Norway', 'taller'),
  p('I once cried because of ____.', '{name} once cried because of ____.', 'a sandwich', 'a commercial for soup', 'a dead plant', 'a very small dog', 'the news'),
  p('The most useless thing I have ever bought is ____.', 'The most useless thing {name} ever bought is ____.', 'a pasta machine', 'a left-handed mug', 'a tent for one', 'a fog machine', 'three ukuleles'),
  p('I would pay somebody to ____ for me.', '{name} would pay somebody to ____ for them.', 'make phone calls', 'cut onions', 'wake up', 'fold the sheets', 'talk to the neighbours'),
  p('When I was little I wanted to become ____.', 'When they were little, {name} wanted to become ____.', 'a horse', 'a bin collector', 'a famous drummer', 'a saint', 'a spy'),
  p('I once got lost in ____.', '{name} once got lost in ____.', 'their own school', 'a furniture shop', 'a field of corn', 'a hospital', 'a car park, for two hours'),
  p('My worst haircut looked like ____.', '{name}’s worst haircut looked like ____.', 'a mushroom', 'a sad lion', 'a bowling ball', 'their grandmother’s', 'a broom'),
  p('The food I could never give up is ____.', 'The one food {name} could never give up is ____.', 'pickles', 'mashed potato', 'cold pizza', 'cheese in a tube', 'gravy'),
  p('I am strangely good at ____.', '{name} is strangely good at ____.', 'folding maps', 'guessing people’s weight', 'imitating ducks', 'opening jars', 'skipping stones'),
  p('I am embarrassingly bad at ____.', '{name} is embarrassingly bad at ____.', 'whistling', 'clapping in time', 'parallel parking', 'telling left from right', 'catching things'),
  p('Something I broke and never told anybody about is ____.', '{name} once broke ____ and never told anybody.', 'a church window', 'a piano', 'the neighbour’s gnome', 'a museum bench', 'a borrowed car mirror'),
  p('The oddest place I have ever slept is ____.', 'The oddest place {name} has ever slept is ____.', 'a bathtub', 'a church', 'a wheelbarrow', 'a cinema toilet', 'under a snooker table'),
  p('If I had a boat, I would call it ____.', 'If {name} had a boat, it would be called ____.', 'Wet Regret', 'Barbara', 'The Soggy Biscuit', 'Not a Submarine', 'Mum’s Money'),
  p('A smell I secretly like is ____.', '{name} secretly likes the smell of ____.', 'petrol', 'wet dog', 'old books', 'shoe polish', 'the swimming pool'),
  p('My celebrity crush was ____.', '{name} once had a crush on ____.', 'a weather presenter', 'a cartoon fox', 'the man on the oats packet', 'a newsreader', 'a magician'),
  p('I talk to ____ when nobody is around.', '{name} talks to ____ when nobody is around.', 'the kettle', 'the plants', 'their own knees', 'the car', 'an imaginary audience'),
  p('The longest I have gone without a shower is ____.', '{name} once went without a shower for ____.', 'nine days', 'a whole festival', 'two weeks', 'a month at sea', 'thirty-six hours'),
  p('The thing in my home I would save from a fire is ____.', '{name} would save ____ from a fire first.', 'the coffee machine', 'a box of cables', 'a stuffed rabbit', 'the good scissors', 'their school photos'),
  p('My least favourite word is ____.', '{name} hates the word “____”.', 'moist', 'slacks', 'teamwork', 'nugget', 'chunky'),
  p('My secret talent as a child was ____.', 'As a child, {name} was known for ____.', 'burping the alphabet', 'eating chalk', 'catching frogs', 'falling out of trees', 'selling stones'),
  p('I would refuse to ____, even for a lot of money.', '{name} would never ____, not even for a lot of money.', 'hold a spider', 'sing alone in public', 'shave their eyebrows', 'eat an olive', 'go camping'),
  p('The last thing I looked up online was ____.', 'The last thing {name} looked up online was ____.', 'how to boil an egg', 'can ducks smile', 'cheap wigs', 'why is my elbow itchy', 'the height of a giraffe'),
  p('I still have ____ from when I was small.', '{name} still has ____ from when they were small.', 'a baby tooth', 'a cape', 'a threatening letter', 'one roller skate', 'a dead beetle'),
  p('A rule I made up for myself is ____.', '{name} has a rule for themselves: ____.', 'never sit on a warm chair', 'soup only on Mondays', 'no phone calls after seven', 'always greet magpies', 'two desserts at weddings'),
  p('In a zombie film I would die because of ____.', 'In a zombie film, {name} would die because of ____.', 'going back for a snack', 'bad shoes', 'trying to pet one', 'a loud sneeze', 'politeness'),
  p('The song I know every word of is ____.', '{name} knows every word of ____.', 'the Portuguese anthem', 'an advert for tyres', 'every sea shanty', 'one very rude song', 'the alphabet backwards'),
  p('The best lie I ever told was that ____.', '{name} once told people that ____.', 'they had a twin', 'they were allergic to work', 'their uncle was a pilot', 'they had met the queen', 'they could speak Danish'),
  p('My parents were called to school because of ____.', '{name}’s parents were called to school because of ____.', 'a frog', 'a small fire', 'a poem', 'a business with sweets', 'the piano incident'),
  p('If I were invisible for an hour, I would ____.', 'Invisible for an hour, {name} would ____.', 'move people’s hats', 'sit in the cockpit', 'eat in a bakery', 'read their file', 'scare the boss'),
  p('The oddest thing in my bag or pockets is ____.', '{name} is known to carry ____ around.', 'a spare sock', 'a tiny spoon', 'a shell', 'four lip balms', 'an old key to nothing'),
]
/** Ready-made pairs for previews: a truth and a lie. */
export const TALES: [string, string][] = [['I once won a goldfish at a fair', 'I have been bitten by a swan'], ['I can wiggle my ears', 'I have a twin'], ['I was once on local television', 'I have never eaten a banana'], ['I am afraid of moths', 'I once slept in an airport for two days'], ['I learned to swim last year', 'I have met a princess'], ['I failed my driving test twice', 'I own eleven hats']]
export const fill = (text: string, name: string) => text.replaceAll('{name}', name)
`;export{e as default};