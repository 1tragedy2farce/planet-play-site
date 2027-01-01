var e=`/** Eight places at the start. \`fill\` provides runners when there are not enough answers. */
export interface Card {
  /** What everybody is asked. */
  ask: string
  /** What the race is really about. One title for a blind race, three for a triple blind one, none for an open one. */
  real: string[]
  fill: string[]
}
const c = (ask: string, real: string[], fill: string): Card => ({ ask, real, fill: fill.split(' / ') })

export const OPEN: Card[] = [
  c('The best excuse for being late', [], 'A goose had my keys / My clock is on holiday / Traffic, in my kitchen / I was early for tomorrow / The stairs were closed / I fell asleep standing up / My shoes disagreed / I took a scenic nap'),
  c('The worst thing to find in your soup', [], 'A smaller soup / Somebody’s glasses / A tiny lifeguard / The recipe / Applause / A phone, ringing / The chef’s hat / One suspicious noodle'),
  c('Something that would make football better', [], 'Trampolines / Two extra goats / A moat / Capes / Hot soup at half-time / A second, secret ball / Longer grass / Thunder'),
  c('The most useful animal to have as a friend', [], 'A tall horse / An honest crow / A bear who drives / Several bees / An octopus with a pen / A quiet moose / A goat lawyer / One loyal duck'),
  c('The best thing to shout before jumping into a pool', [], 'Soup time! / Tell my story! / I am the anchor! / For the ducks! / Sorry in advance! / Is it deep? / Geronimo’s cousin! / Lunch!'),
  c('A terrible name for a pet', [], 'Kevin’s Lawyer / Doorbell / Sit / Lunch / The Former Mayor / Gravel / My Ex / Password123'),
  c('The hardest thing to explain to an alien', [], 'Karaoke / Neckties / Golf / Mondays / Garden gnomes / Small talk / Bagpipes / Why we clap'),
  c('Something you should never do in a lift', [], 'Start a band / Cook fish / Hold a meeting / Whisper “finally” / Pitch a tent / Face everybody / Practise the trombone / Sell carpets'),
  c('The best way to spend a rainy day', [], 'Building a fort / Arguing with a cat / Soup, then more soup / Learning the spoons / Naming the puddles / Under four blankets / Pretending to clean / Baking something flat'),
  c('What everybody secretly wants for their birthday', [], 'A day off / Better knees / A crown / A very small train / Cash in a sandwich / Silence / Somebody to sing it properly / More birthday'),
  c('The least scary haunted place', [], 'A haunted bakery / The ghost bus / A cursed ball pit / A spooky shoe shop / A haunted tent, outdoors, at noon / The phantom salad bar / A howling library / A ghost’s garage sale'),
  c('A superpower you would use every day', [], 'Finding parking / Instant socks / Warm hands / Talking to bread / Un-spilling / Perfect toast / Skipping Tuesdays / Being believed'),
  c('The best thing about being a wizard', [], 'The hat / No lines at the bank / Turning bills into frogs / Flying in slippers / The beard discount / Doors fear you / Staff parties / Free owls'),
  c('Something that should have wheels but does not', [], 'Sofas / Trees / The dog / Grandma’s house / Pianos / Mondays / Cows / Beds'),
]
export const BLIND: Card[] = [
  c('Name something you find in a kitchen', ['The best weapon in a zombie attack'], 'A whisk / The cheese grater / A wet sponge / The big spoon / Old batteries / An oven glove / The fridge / One lonely fork'),
  c('Name a kind of food', ['The best name for a wrestler'], 'Gravy / The Dumpling / Cold pizza / Beetroot / Cheddar / Pancakes / A single olive / Hot mustard'),
  c('Name an animal', ['The worst choice for a babysitter'], 'A goose / A hippo / Wasps / A sloth / A raccoon / A crab / A peacock / A horse'),
  c('Name something people say on the phone', ['The worst thing to say at a funeral'], 'Can you hear me now? / Who is this? / I’ll put you on speaker / Is it a bad time? / You’re breaking up / Wrong number / Call me back / Hold, please'),
  c('Name a hobby', ['The most suspicious thing to do at midnight'], 'Gardening / Baking bread / Knitting / Bird-watching / Juggling / Metal detecting / Fishing / Folding paper'),
  c('Name something you wear', ['The best sail for a pirate ship'], 'Pyjamas / A bow tie / Tights / Dad’s jeans / A bathrobe / One sock / A raincoat / A big hat'),
  c('Name something in a classroom', ['The best thing to throw into a volcano'], 'The homework / A globe / Chalk / The bell / A maths book / The skeleton / Plastic chairs / The class hamster’s wheel'),
  c('Name a job', ['Who you would trust least with your secrets'], 'A dentist / A clown / A baker / A postman / A judge / A magician / A taxi driver / A barber'),
  c('Name something loud', ['The worst thing to wake up next to'], 'A tuba / A chainsaw / My uncle / Fireworks / A seagull / Bagpipes / A stadium / The blender'),
  c('Name something you would pack for a holiday', ['The best present for a king who has everything'], 'Sunscreen / Clean underpants / A towel / A phone charger / Snacks / Swimming goggles / A map / Flip-flops'),
  c('Name something round', ['The best thing to put on top of a palace'], 'A meatball / The Moon / A wheel of cheese / A bald head / A doughnut / An orange / A drum / A hedgehog, frightened'),
  c('Name something that is always cold', ['The best nickname for a teacher'], 'The bathroom floor / Leftover chips / A penguin’s feet / Metal chairs / Grandma’s hands / The North Pole / Ice cream / The deep end'),
]
export const TRIPLE: Card[] = [
  c('Name something small', ['The best thing to find in a cereal box', 'The worst thing to find in your ear', 'What really runs the government'], 'A pea / An ant / A button / A baby tooth / A crumb / A thimble / A screw / A very short man'),
  c('Name something in the sky', ['The best thing to ride to work', 'The worst thing to fall on your car', 'The best name for a baby'], 'A cloud / The Moon / A kite / A pigeon / A rainbow / Thunder / A comet / Somebody’s balloon'),
  c('Name something old', ['The best thing to buy at a market', 'The worst thing to kiss', 'What should be on the national flag'], 'A castle / Cheese / My knees / A pyramid / The sofa / A tortoise / Grandpa’s car / Dust'),
  c('Name something you find at the beach', ['The best thing to stuff a pillow with', 'The worst thing to serve at a wedding', 'The next world champion'], 'A crab / Sand / Seaweed / A deckchair / A lost shoe / Ice cream, dropped / A seagull / A sunburned dad'),
  c('Name something with legs', ['The best partner for a dance contest', 'The worst thing to share a tent with', 'Who should play you in a film'], 'A table / A spider / A flamingo / Trousers / A piano / A centipede / A camping chair / A foal'),
  c('Name something from a garage', ['The best thing to give your grandmother', 'The worst thing to use as a hat', 'The secret of a happy marriage'], 'A ladder / Old paint / A rake / Jump leads / A flat tyre / The dead lawnmower / A toolbox / Mysterious cables'),
  c('Name something that makes you happy', ['The best thing to shout in a sword fight', 'The worst thing to be arrested for', 'What is written on the oldest stone in the world'], 'Fresh bread / Friday / Puppies / A cancelled meeting / Clean sheets / Snow / Finding money / Naps'),
  c('Name something you would see at a circus', ['The best thing to have in your garden', 'The worst thing to see in your doctor’s hand', 'What is hiding under the bed'], 'A unicycle / Juggling balls / A cannon / A strongman / Popcorn / The big top / A sad clown / Hoops of fire'),
  c('Name a drink', ['The best fuel for a rocket', 'The worst thing to wash your hair with', 'The name of the villain in the next spy film'], 'Hot chocolate / Lemonade / Pickle juice / Warm milk / Espresso / Tomato juice / Fizzy water / Soup, technically'),
  c('Name something that spins', ['The best thing to have on your roof', 'The worst thing to put on your head', 'What the world leaders really talk about'], 'A ceiling fan / A ballerina / The washing machine / A top / A windmill / The Earth / A dizzy dog / A record'),
]
`;export{e as default};