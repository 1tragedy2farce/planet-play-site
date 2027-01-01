var e=`/** What a clue has to hit. \`{}\` becomes the place on the scale. All written for this game. */
export interface Prompt { text: string; /** What the two ends of the scale mean. */ low: string; high: string }
const p = (s: string): Prompt => { const [text, low, high] = s.split('|') as [string, string, string]; return { text, low, high } }
export const DRAW: Prompt[] = [
  'an animal that is {} dangerous|cuddly|deadly', 'a hat that is {} ridiculous|sensible|absurd', 'a house that is {} haunted|cosy|cursed', 'a vehicle that is {} fast|parked|a blur', 'a sandwich that is {} delicious|inedible|divine',
  'a monster that is {} scary|adorable|terrifying', 'a machine that is {} useful|pointless|essential', 'a present that is {} disappointing|perfect|a lump of coal', 'a dance that is {} embarrassing|cool|shameful', 'a haircut that is {} brave|ordinary|heroic',
  'a boat that is {} likely to sink|unsinkable|already sinking', 'a villain who is {} evil|misunderstood|pure evil', 'a holiday that is {} relaxing|exhausting|bliss', 'a shoe that is {} comfortable|torture|a cloud', 'a plant that is {} alive|dead|thriving',
  'a superhero who is {} useless|mighty|hopeless', 'weather that is {} bad|glorious|the end of the world', 'a chair that is {} royal|a stump|a throne', 'a birthday cake that is {} over the top|a bun|nine floors', 'a pet that is {} high maintenance|a stone|a full-time job',
  'a garden that is {} out of control|tidy|a jungle', 'a smell that is {} awful|lovely|unbearable', 'a robot that is {} friendly|hostile|your best friend', 'a fish that is {} suspicious|innocent|clearly guilty', 'a breakfast that is {} healthy|all sugar|all leaves',
].map(p)
export const WRITE: Prompt[] = [
  'an excuse for being late that is {} believable|nonsense|watertight', 'a first line for a date that is {} romantic|a disaster|a sonnet', 'a name for a dog that is {} posh|plain|aristocratic', 'a smell that is {} awful|lovely|unbearable', 'a superpower that is {} useful|pointless|world-saving',
  'a job that is {} dangerous|safe|deadly', 'a thing to say to your boss that is {} rude|polite|the end of your career', 'a wedding gift that is {} generous|stingy|a castle', 'a pizza topping that is {} acceptable|a crime|a classic', 'a reason to call the fire brigade that is {} good|silly|urgent',
  'a fear that is {} reasonable|odd|very wise', 'a sentence on a postcard that is {} dramatic|dull|an opera', 'a thing to find in your pocket that is {} alarming|normal|run!', 'a compliment that is {} sincere|an insult|from the heart', 'a hobby that is {} exciting|sleepy|thrilling',
  'a way to spend a million that is {} sensible|insane|dull but wise', 'a house rule that is {} strict|relaxed|tyranny', 'a thing grandma would say that is {} shocking|sweet|unrepeatable', 'a name for a band that is {} cool|tragic|legendary', 'a thing to shout in a library that is {} forgivable|unforgivable|fine, really',
  'a last meal that is {} fancy|crumbs|a banquet', 'a secret that is {} juicy|dry|explosive', 'a snack that is {} healthy|pure sugar|a leaf', 'a New Year promise that is {} realistic|hopeless|already done', 'a weather report that is {} poetic|dry|a masterpiece',
].map(p)
/** Two things to blend in the last round. */
export const MIX: [string, string][] = [
  ['cat', 'dragon'], ['banana', 'telephone'], ['grandma', 'rocket'], ['shark', 'sofa'], ['snowman', 'cowboy'], ['penguin', 'helicopter'], ['cactus', 'ballerina'], ['teapot', 'elephant'], ['pirate', 'pineapple'], ['spider', 'umbrella'],
  ['robot', 'chicken'], ['castle', 'cupcake'], ['vampire', 'hedgehog'], ['guitar', 'crocodile'], ['bicycle', 'giraffe'], ['mermaid', 'lorry'], ['wizard', 'hot dog'], ['octopus', 'lamp'], ['horse', 'submarine'], ['baby', 'volcano'],
  ['snail', 'racing car'], ['king', 'carrot'], ['whale', 'shoe'], ['bee', 'piano'], ['ghost', 'toaster'],
]
/** Clues for previews, and for the kitchen when a phone stays silent. */
export const SAMPLES = ['My cousin Dave', 'Two wet socks', 'A bear in a good mood', 'Nearly fine', 'Ask me tomorrow', 'The bees are coming', 'Tuesday', 'A very small trumpet']
`;export{e as default};