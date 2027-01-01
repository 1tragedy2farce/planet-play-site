var e=`/** What the shepherd can test. The flock gets the first of each pair, a wolf the second. All written for this game. */
export type Kind = 'write' | 'draw' | 'choose' | 'agree'
export const KINDS: Record<Kind, { title: string; how: string }> = {
  write: { title: 'Bleat it', how: 'Write a short answer.' },
  draw: { title: 'Muddy hoof', how: 'Draw what you are told.' },
  choose: { title: 'Which hay?', how: 'Choose one of four.' },
  agree: { title: 'Nod or shake', how: 'Say how much you agree.' },
}
export const WRITE: [string, string][] = [
  ['What would you do with a free afternoon?', 'What would you do with a full moon?'], ['Name something you would knit.', 'Name something you would chew.'], ['What is the best thing about the farm?', 'What is the best thing about the woods?'], ['What do you say to the farmer in the morning?', 'What do you say to a stranger at night?'], ['What are you afraid of?', 'What annoys you most?'], ['What would you hide in your wool?', 'What would you hide in a cave?'], ['What smells wonderful?', 'What smells suspicious?'], ['What do you count to fall asleep?', 'What do you think about before dinner?'], ['What is your favourite sound?', 'What sound wakes you up?'], ['What is behind the barn?', 'What is under your bed?'], ['What do you do when it rains?', 'What do you do when you are hungry?'], ['What would you take on a picnic?', 'What would you take on a hunt?'], ['Name a good reason to run.', 'Name a good reason to stay very quiet.'], ['What is the secret of a happy life?', 'What is the secret of a good meal?'],
]
export const DRAW: [string, string][] = [
  ['a wedding cake', 'a castle'], ['a snowman', 'a bowling pin'], ['the farmer', 'a scarecrow'], ['a cloud', 'a bush'], ['a bicycle', 'a pair of glasses'], ['a birthday party', 'a camp fire'], ['a haircut', 'a storm'], ['a tractor', 'a train'], ['a sunflower', 'the sun'], ['a hat', 'a volcano'], ['a sausage dog', 'a crocodile'], ['a ladder', 'a railway line'], ['an umbrella', 'a mushroom'], ['a sleeping cat', 'a rock with moss on it'],
]
export const CHOOSE: { flock: string; wolf: string; options: [string, string, string, string] }[] = [
  { flock: 'What would you take to bed?', wolf: 'What would you throw at a burglar?', options: ['A boot', 'A teddy bear', 'A cheese sandwich', 'A lamp'] },
  { flock: 'Which would make the best pet?', wolf: 'Which would win a fight?', options: ['A swan', 'A hedgehog', 'An octopus', 'A very old horse'] },
  { flock: 'Which is the best gift for a grandmother?', wolf: 'Which would you rather lose in a lake?', options: ['A trumpet', 'A scarf', 'A fishing rod', 'A cactus'] },
  { flock: 'Where would you like to have a nap?', wolf: 'Where would you hide from the police?', options: ['In a hammock', 'In a library', 'In a wheelbarrow', 'In a church'] },
  { flock: 'What should there be more of?', wolf: 'What is too loud?', options: ['Dogs', 'Weddings', 'Mondays', 'Brass bands'] },
  { flock: 'What would you put in a soup?', wolf: 'What would you put in a pillow?', options: ['Feathers', 'Potatoes', 'Socks', 'Rice'] },
  { flock: 'What makes a good neighbour?', wolf: 'What makes a good thief?', options: ['Quiet feet', 'A big smile', 'A van', 'A ladder'] },
  { flock: 'Which would you wear to a wedding?', wolf: 'Which would you wear in a snowstorm?', options: ['A cape', 'Rubber boots', 'A ball gown', 'A helmet'] },
  { flock: 'Which is the most romantic?', wolf: 'Which is the most dangerous?', options: ['A candle', 'A mountain', 'A poem', 'A motorbike'] },
  { flock: 'What would you teach a child first?', wolf: 'What would you do in an empty house?', options: ['Whistling', 'Cooking an egg', 'Dancing', 'Opening a locked door'] },
  { flock: 'What is worth getting up early for?', wolf: 'What is worth lying about?', options: ['Breakfast', 'A sunrise', 'Money', 'A good book'] },
  { flock: 'What would you bring to a party?', wolf: 'What would you bring to a funeral?', options: ['Flowers', 'A salad', 'A guitar', 'Your cousin'] },
]
export const AGREE: [string, string][] = [
  ['Pineapple belongs on pizza.', 'Pineapple is a frightening fruit.'], ['I would jump out of a plane, with a parachute.', 'I would jump into a cold lake.'], ['Cats are better than dogs.', 'Cats are planning something.'], ['Money makes you happy.', 'Money makes you strange.'], ['I am good at keeping secrets.', 'I like telling secrets.'], ['Everybody should learn to cook.', 'Everybody should learn to fight.'], ['Mornings are the best time of the day.', 'Midnight is the best time of the day.'], ['I would eat a worm for a lot of money.', 'I would steal a cake if nobody saw it.'], ['Weddings are fun.', 'Weddings are too long.'], ['I would like to be famous.', 'I would like to be invisible.'], ['It is fine to talk during a film.', 'It is fine to bite somebody who talks during a film.'], ['Winter is better than summer.', 'Wool is itchy.'], ['I trust everybody in this room.', 'I could outrun everybody in this room.'], ['Birds sing beautifully.', 'Birds are delicious.'],
]
export const LEVELS = ['Not at all', 'Not really', 'Maybe', 'Mostly', 'Completely']
export const REPLIES = ['Run in circles', 'Something with cheese', 'I would rather not say', 'My grandmother', 'A good long stare', 'Grass', 'Mostly howling', 'Ask the farmer', 'Turnips', 'Wool, obviously']
`;export{e as default};