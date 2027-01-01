var e=`/* The beasts that live in the margins of our manuscript, and the Special Powers they can come with. */
export const RACES = ['geese', 'moles', 'cats', 'snails', 'goats', 'rabbits', 'hens', 'boars', 'mice', 'frogs', 'foxes', 'otters', 'hedgehogs', 'owls'] as const
export type Race = (typeof RACES)[number]
/** \`tokens\` come with the banner, \`all\` is how many exist. */
export const RACE: Record<Race, { name: string; tokens: number; all: number; text: string }> = {
  geese: { name: 'Geese', tokens: 6, all: 15, text: 'Four extra tokens that only attack. They leave the land at the end of your turn and come back for the next.' },
  moles: { name: 'Moles', tokens: 3, all: 8, text: '+1 coin for each Mine Region, even In Decline.' },
  cats: { name: 'Cats', tokens: 6, all: 11, text: 'Nine lives: you lose no token when a Region is conquered.' },
  snails: { name: 'Snails', tokens: 5, all: 10, text: 'In Decline all of them stay, and they go on conquering at the start of your turns.' },
  goats: { name: 'Goats', tokens: 6, all: 11, text: 'Regions next to a Mountain you hold cost 1 token less.' },
  rabbits: { name: 'Rabbits', tokens: 6, all: 11, text: 'Enter anywhere. Your first two Regions get a Burrow and cannot be attacked.' },
  hens: { name: 'Hens', tokens: 5, all: 10, text: '+1 coin for each Farmland Region.' },
  boars: { name: 'Boars', tokens: 5, all: 10, text: '+1 coin for each non-empty Region you conquered this turn.' },
  mice: { name: 'Mice', tokens: 8, all: 13, text: 'No gift but their number.' },
  frogs: { name: 'Frogs', tokens: 6, all: 20, text: 'One new token for every two non-empty Regions you conquered this turn.' },
  foxes: { name: 'Foxes', tokens: 5, all: 18, text: 'Once a turn for each opponent, turn a lone Active token next to you into a Fox.' },
  otters: { name: 'Otters', tokens: 6, all: 11, text: 'Regions at a Sea or Lake cost 1 token less.' },
  hedgehogs: { name: 'Hedgehogs', tokens: 5, all: 10, text: 'A Den in each of your Regions defends as 1 token, even In Decline.' },
  owls: { name: 'Owls', tokens: 5, all: 10, text: '+1 coin for each Magic Region.' },
}
export const POWERS = ['goldmaking', 'reckless', 'camping', 'fierce', 'diplomatic', 'dragon', 'flying', 'forest', 'fortified', 'heroic', 'hill', 'merchant', 'mounted', 'plundering', 'seafaring', 'haunting', 'stout', 'swamp', 'burrowing', 'rich'] as const
export type Power = (typeof POWERS)[number]
export const POWER: Record<Power, { name: string; tokens: number; text: string }> = {
  goldmaking: { name: 'Goldmaking', tokens: 4, text: '+2 coins a turn while Active.' },
  reckless: { name: 'Reckless', tokens: 4, text: 'You may roll the die before every conquest.' },
  camping: { name: 'Camping', tokens: 5, text: 'Five Encampments, each worth 1 token of defence. Move them every turn.' },
  fierce: { name: 'Fierce', tokens: 4, text: 'Every Region costs 1 token less.' },
  diplomatic: { name: 'Diplomatic', tokens: 5, text: 'At the end of your turn make peace with an opponent whose Active race you did not attack.' },
  dragon: { name: 'Dragon-Keeping', tokens: 5, text: 'Once a turn conquer any Region with a single token. The Dragon guards it.' },
  flying: { name: 'Flying', tokens: 5, text: 'Conquer any Region but water. It need not be adjacent.' },
  forest: { name: 'Forest', tokens: 4, text: '+1 coin for each Forest Region.' },
  fortified: { name: 'Fortified', tokens: 3, text: 'Build a Fortress each turn: +1 defence, and +1 coin while Active.' },
  heroic: { name: 'Heroic', tokens: 5, text: 'Two Heroes. The Regions they stand in cannot be attacked.' },
  hill: { name: 'Hill', tokens: 4, text: '+1 coin for each Hill Region.' },
  merchant: { name: 'Merchant', tokens: 2, text: '+1 coin for every Region.' },
  mounted: { name: 'Mounted', tokens: 5, text: 'Hill and Farmland cost 1 token less.' },
  plundering: { name: 'Plundering', tokens: 5, text: '+1 coin for each non-empty Region you conquered this turn.' },
  seafaring: { name: 'Seafaring', tokens: 5, text: 'You may conquer the Seas and the Lake, and keep them In Decline.' },
  haunting: { name: 'Haunting', tokens: 5, text: 'In Decline they stay on the land, whatever else goes In Decline later.' },
  stout: { name: 'Stout', tokens: 4, text: 'You may go In Decline at the end of a normal turn.' },
  swamp: { name: 'Swamp', tokens: 4, text: '+1 coin for each Swamp Region.' },
  burrowing: { name: 'Burrowing', tokens: 5, text: 'Caverns cost 1 token less, and all of them count as adjacent.' },
  rich: { name: 'Rich', tokens: 4, text: '+7 coins at the end of your first turn, once.' },
}
`;export{e as default};