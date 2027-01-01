var e=`/** What a caller may have in mind, with words that fit. Written for this game. */
export type Kind = 'person' | 'place' | 'thing' | 'story'
export interface Secret { name: string; kind: Kind; also: string[]; how: string[]; thing: string[]; where: string[]; to: string[] }

// name = other accepted answers | what it is like | what it has to do with | where | what is done
const LINES: Record<Kind, string> = {
  person: \`
Santa Claus = Father Christmas, Santa, St Nicholas | jolly, generous, round | a sack, reindeer, a beard | at the North Pole, up a chimney | give presents, laugh loudly
Cleopatra = | royal, ancient, glamorous | a snake, a crown, milk | in Egypt, on a river | rule a country, fall in love
Robin Hood = | brave, wanted, green | arrows, a forest, rich people | in the woods, up a tree | steal things, help the poor
A pirate = pirates | rough, greedy, salty | a parrot, treasure, a flag | on a ship, on an island | steal things, bury gold
A dentist = dentists | careful, clean, feared | teeth, a drill, a chair | in a small room, near a big lamp | look in your mouth, give you a sticker
Sherlock Holmes = Sherlock | clever, observant, proud | a pipe, a violin, footprints | in London, at a crime scene | solve mysteries, explain everything
A magician = magicians, a wizard, a conjurer | mysterious, quick, showy | a rabbit, a top hat, cards | on a stage, at a party | fool people, make things vanish
Leonardo da Vinci = Da Vinci, Leonardo | inventive, old, artistic | a smile, a notebook, wings | in Italy, in a museum | paint, invent things
A lifeguard = lifeguards | alert, sunburnt, fit | a whistle, a tower, waves | on a beach, at a pool | save people, shout
Dracula = Count Dracula, a vampire | pale, thirsty, old | blood, a bat, garlic | in a castle, in a coffin | bite people, sleep all day
A babysitter = babysitters, a nanny | patient, tired, cheap | bedtime, small people, snacks | on a sofa, in someone else’s house | read stories, look after somebody
An astronaut = astronauts, a cosmonaut, spaceman | brave, weightless, far away | a helmet, a rocket, stars | in space, on the moon | float, press buttons
A librarian = librarians | quiet, helpful, tidy | books, a stamp, silence | behind a desk, among shelves | say shh, lend things
Mozart = Wolfgang Amadeus Mozart | musical, young, gifted | a wig, a piano, an opera | in Vienna, in a concert hall | write music, show off
The tooth fairy = tooth fairy | tiny, secret, magical | a coin, teeth, wings | under a pillow, in a bedroom | visit at night, swap things
A goalkeeper = goalkeepers, a goalie | lonely, tall, muddy | gloves, a net, a ball | on a field, between two posts | jump sideways, stop things\`,
  place: \`
The Eiffel Tower = Eiffel Tower | tall, romantic, metal | a view, a queue, lights | in Paris, by a river | climb, take photos
The North Pole = North Pole | cold, white, remote | ice, a compass, bears | at the top of the world, far from everybody | plant a flag, freeze
A supermarket = supermarkets, a grocery store | bright, useful, busy | a trolley, a list, tins | in every town, near a car park | buy things, stand in line
The Great Wall of China = Great Wall, Great Wall of China | long, ancient, stony | bricks, soldiers, steps | in Asia, over the mountains | walk, keep people out
A swimming pool = swimming pools, a pool | wet, blue, noisy | a towel, chlorine, a slide | at a hotel, behind a fence | swim, splash
The dentist’s waiting room = a waiting room, waiting room | boring, quiet, tense | old magazines, plastic chairs, a clock | behind a door, next to a small room | wait, worry
Venice = | romantic, watery, sinking | masks, boats, bridges | in Italy, on the sea | float, get lost
A haunted house = haunted houses | scary, dusty, dark | a ghost, cobwebs, creaky stairs | on a hill, at a fair | scream, run away
The Sahara = Sahara desert, a desert, the desert | dry, hot, enormous | sand, camels, thirst | in Africa, under the sun | get lost, dream of water
An airport = airports | large, stressful, bright | suitcases, passports, planes | outside a city, near a runway | wait, say goodbye
The bathroom = a bathroom, bathroom, the toilet | private, tiled, steamy | a mirror, soap, a duck | in every house, behind a locked door | wash, sing
A volcano = volcanoes | hot, dangerous, angry | lava, smoke, ash | in Hawaii, over a village | explode, watch from far away
Stonehenge = | ancient, mysterious, round | big rocks, the sun, druids | in England, in a field | wonder, take photos
A circus = circuses | colourful, loud, travelling | a clown, a tent, a trapeze | in a field, under canvas | gasp, juggle
A graveyard = a cemetery, cemetery, graveyards | quiet, sad, mossy | stones, flowers, names | behind a church, under the trees | remember somebody, walk slowly
A cinema = cinemas, a movie theater, a movie theatre, the movies | dark, comfortable, sticky | popcorn, a screen, tickets | in town, in a long row | watch something, whisper\`,
  thing: \`
An umbrella = umbrellas | useful, foldable, easily lost | rain, wind, a handle | on a train, by the front door | stay dry, poke somebody
A banana = bananas | yellow, soft, curved | a peel, monkeys, a bunch | in a fruit bowl, in a jungle | eat, slip
A mirror = mirrors | flat, honest, breakable | your face, bad luck, glass | on a wall, in a bathroom | look at yourself, check your hair
A piano = pianos | heavy, musical, expensive | keys, black and white, a stool | in a living room, on a stage | play a tune, annoy the neighbours
A sandwich = sandwiches | quick, tasty, square | bread, cheese, lunch | in a lunchbox, at a picnic | eat, cut in two
A snowman = snowmen | cold, round, short-lived | a carrot, a scarf, buttons | in the garden, in winter | build with friends, watch it melt
A lawnmower = lawnmowers, a lawn mower | loud, sharp, green | grass, petrol, Sunday morning | in a shed, in the garden | cut things, wake the neighbours
A trampoline = trampolines | bouncy, round, risky | springs, socks, a net | in the garden, in a gym | jump, break a leg
A toothbrush = toothbrushes | small, minty, personal | bristles, paste, teeth | in a glass, in a bathroom | clean something, use it twice a day
A cactus = cacti, cactuses | prickly, green, patient | spines, sand, a pot | in a desert, on a windowsill | forget to water it, regret touching it
A rollercoaster = rollercoasters, a roller coaster | fast, high, scary | screams, a loop, a track | at a theme park, up in the air | scream, feel sick
An alarm clock = alarm clocks | annoying, punctual, loud | morning, bells, a button | next to a bed, in a bedroom | wake up, hit it
A pillow = pillows, a cushion | soft, warm, plump | feathers, dreams, a fight | on a bed, under your head | sleep, hit your brother
A kite = kites | light, colourful, high | string, wind, a tail | on a beach, in the sky | run, let go by mistake
A candle = candles | warm, small, slow | wax, a flame, a cake | on a birthday cake, in a church | see in the dark, make a wish
A submarine = submarines | deep, secret, metal | a periscope, bubbles, water | under the sea, in a harbour | hide, look at fish\`,
  story: \`
Cinderella = | magical, unfair, romantic | a shoe, a pumpkin, midnight | at a ball, in a kitchen | dance, be home on time
Little Red Riding Hood = Red Riding Hood | dangerous, short, hungry | a wolf, a basket, a grandmother | in the woods, in a small cottage | visit somebody, get eaten
Romeo and Juliet = Romeo & Juliet | tragic, romantic, famous | poison, a balcony, two families | in Italy, at night | fall in love, die
The Three Little Pigs = Three Little Pigs | windy, simple, rural | straw, bricks, a wolf | in three houses, down a chimney | blow, build something
Frankenstein = Frankenstein’s monster | scary, scientific, stormy | a monster, lightning, body parts | in a laboratory, in the mountains | make somebody, run from a mob
Noah’s Ark = Noah, Noah and the ark, The flood | wet, ancient, crowded | animals, a boat, a dove | on the water, on a mountain | bring two of each, wait for it to stop raining
Moby Dick = Moby-Dick | long, salty, obsessive | a whale, one leg, a captain | on the sea, on a ship | chase something, hold a grudge
Goldilocks and the Three Bears = Goldilocks, The Three Bears, Three Bears | rude, sleepy, hungry | porridge, chairs, bears | in the woods, in somebody’s bed | break things, try everything
Alice in Wonderland = Alice’s Adventures in Wonderland, Alice | odd, dreamy, confusing | a rabbit, tea, a queen | down a hole, at a tea party | grow, play croquet
The Tortoise and the Hare = Tortoise and the Hare, The Hare and the Tortoise | slow, wise, sporty | a race, a nap, a shell | on the road, at a finishing line | win slowly, show off
Snow White = Snow White and the Seven Dwarfs | jealous, poisonous, crowded | an apple, a mirror, seven people | in the woods, in a glass box | clean a house, fall asleep
Aladdin = | magical, shiny, adventurous | a lamp, three wishes, a flying rug | in a cave, in a palace | rub something, marry a princess
Jack and the Beanstalk = Jack and the Bean Stalk | tall, greedy, green | beans, a giant, a cow | up in the clouds, on a farm | climb, sell something badly
The Ugly Duckling = Ugly Duckling | sad, feathery, hopeful | a swan, an egg, a mirror | on a pond, on a farm | grow up, look different
Pinocchio = | wooden, naughty, dishonest | a nose, strings, a cricket | inside a whale, in a workshop | lie, become real
Around the World in Eighty Days = Around the World in 80 Days | hurried, daring, worldwide | a bet, an elephant, a clock | on a train, in every country | travel, win a bet\`,
}
const list = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)
export const SECRETS: Secret[] = (Object.keys(LINES) as Kind[]).flatMap((kind) =>
  LINES[kind].trim().split('\\n').map((l) => {
    const [head, how, thing, where, to] = l.split('|') as [string, string, string, string, string]
    const [name, also] = head.split('=') as [string, string]
    return { name: name.trim(), kind, also: list(also), how: list(how), thing: list(thing), where: list(where), to: list(to) }
  }))

export type Slot = 'very' | 'how' | 'thing' | 'where' | 'to' | 'like' | 'guess'
export const FIXED: Record<'very' | 'like', string[]> = {
  very: ['very', 'rather', 'a little', 'not at all', 'famously', 'surprisingly'],
  like: ['a lot like', 'a bit like', 'nothing like', 'bigger than', 'smaller than', 'older than', 'more dangerous than', 'the opposite of', 'often seen with'],
}
const NOUN: Record<Kind, string> = { person: 'This person', place: 'This place', thing: 'This thing', story: 'This story' }
/** Sentences for each kind of secret. Each \`[slot]\` is filled from a short list. */
export const SENTENCES: Record<Kind, string[]> = Object.fromEntries((Object.keys(NOUN) as Kind[]).map((k) => [k, [
  \`\${NOUN[k]} is [very] [how].\`,
  { person: 'I would expect this person to have [thing].', place: 'When I think of this place, I think of [thing].', thing: 'It makes me think of [thing].', story: 'There is something in it about [thing].' }[k],
  { person: 'You might meet this person [where].', place: 'You will find this place [where].', thing: 'You might see one [where].', story: 'Part of it happens [where].' }[k],
  { person: 'This person is known to [to].', place: 'People go there to [to].', thing: 'You can expect to [to].', story: 'Somebody in it has to [to].' }[k],
  \`\${NOUN[k]} is [how] and [how], with [thing].\`,
  \`\${NOUN[k]} is [like] “[guess]”.\`,
]])) as Record<Kind, string[]>
export const slotsOf = (sentence: string) => [...sentence.matchAll(/\\[(\\w+)\\]/g)].map((m) => m[1] as Slot)
export const fill = (sentence: string, words: string[]) => { let i = 0; return sentence.replace(/\\[\\w+\\]/g, () => words[i++]!) }
`;export{e as default};