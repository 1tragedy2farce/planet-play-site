var e=`/** A true and unlikely fact with its key words cut out. */
export interface Fact {
  /** The drawer label that players choose from. */
  drawer: string
  /** ____ marks the gap. */
  text: string
  truth: string
  /** Other ways to give the real answer. Nobody may enter one of these as a lie. */
  also?: string[]
  /** Ready-made lies. */
  lies: string[]
}
const f = (drawer: string, text: string, truth: string, lies: string[], also?: string[]): Fact => ({ drawer, text, truth, lies, ...(also ? { also } : {}) })

export const FACTS: Fact[] = [
  f('Highland Beasts', 'The national animal of Scotland is the ____.', 'unicorn', ['haggis', 'golden stag', 'otter', 'red squirrel', 'sea serpent', 'wild goat']),
  f('Pink Parties', 'A group of flamingos is called a ____.', 'flamboyance', ['blush', 'carnival', 'stilt', 'ballet', 'giggle', 'sunset']),
  f('Bush Geometry', 'Wombats are the only animals known to make droppings shaped like ____.', 'cubes', ['stars', 'doughnuts', 'commas', 'pyramids', 'hearts', 'coins'], ['cube', 'a cube', 'dice', 'blocks']),
  f('Failed Decorating', 'Before it was used for packing, bubble wrap was invented as a kind of ____.', 'wallpaper', ['shower curtain', 'mattress', 'raincoat', 'dance floor', 'toy', 'swimming aid'], ['wall covering']),
  f('Military Blunders', 'In 1932 the Australian army used machine guns against huge flocks of ____, and lost.', 'emus', ['cockatoos', 'pelicans', 'sheep', 'ibises', 'ostriches', 'black swans'], ['emu']),
  f('Tiny Punctuation', 'The dot on top of a small letter i is called a ____.', 'tittle', ['jotling', 'speckle', 'pippet', 'crumb', 'nib', 'dinkle']),
  f('Before the White House', 'Abraham Lincoln is honoured in the National ____ Hall of Fame.', 'Wrestling', ['Bowling', 'Chess', 'Beard', 'Fishing', 'Rowing', 'Barbecue'], ['wrestler', 'wrestlers']),
  f('State Business', 'Since 1962 the official state sport of Maryland has been ____.', 'jousting', ['crab racing', 'croquet', 'log rolling', 'duck herding', 'sword swallowing', 'hot-air ballooning'], ['joust']),
  f('Sleepy Swimmers', 'Sea otters are known to stay together while they sleep by ____.', 'holding hands', ['humming', 'tying their tails', 'sharing a pillow', 'biting an ear', 'taking turns to snore', 'spooning'], ['holding paws', 'hand holding', 'linking hands', 'hold hands']),
  f('Last Wishes', 'Fredric Baur, who designed the Pringles can, had some of his ashes buried in ____.', 'a Pringles can', ['a potato field', 'a tennis ball', 'a salt shaker', 'a rocket', 'a lunchbox', 'a snack machine'], ['pringles tin', 'pringles tube', 'pringles', 'a crisp can', 'a chip can']),
  f('Scots Words', 'Researchers in Glasgow counted more than 400 Scots words for ____.', 'snow', ['rain', 'soup', 'sheep', 'being annoyed', 'whisky', 'mud']),
  f('Lonely Pets', 'In Switzerland it is against the law to keep just one ____.', 'guinea pig', ['goose', 'goldfish bowl', 'cuckoo', 'cow', 'tortoise', 'donkey'], ['guinea pigs']),
  f('Early Game Studios', 'When Nintendo opened in 1889 it made ____.', 'playing cards', ['umbrellas', 'rice cookers', 'kites', 'wooden trains', 'chopsticks', 'lanterns'], ['cards', 'card games', 'hanafuda', 'hanafuda cards']),
  f('Beep!', 'The first product ever sold by scanning its barcode, in 1974, was a pack of ____.', 'chewing gum', ['batteries', 'bacon', 'toilet paper', 'light bulbs', 'cat food', 'playing cards'], ['gum', 'juicy fruit', 'wrigleys gum', 'juicy fruit gum']),
  f('Sweet Irony', 'One of the two inventors of the candyfloss machine worked as a ____.', 'dentist', ['beekeeper', 'barber', 'priest', 'plumber', 'wig maker', 'undertaker'], ['dental surgeon']),
  f('Fire, Out of Order', 'The first cigarette lighter was invented before the first friction ____.', 'match', ['candle', 'stove', 'firework', 'cigar', 'lamp', 'toaster'], ['matches']),
  f('Happy Farms', 'British researchers won an Ig Nobel Prize for showing that cows give more milk when they have ____.', 'names', ['music lessons', 'hats', 'a sea view', 'a best friend', 'bedtime stories', 'warm socks'], ['a name', 'been named']),
  f('Royal Technology', 'Bluetooth is named after a tenth-century king of ____.', 'Denmark', ['Scotland', 'Portugal', 'Iceland', 'Hungary', 'Cornwall', 'Finland'], ['norway', 'denmark and norway', 'the danes']),
  f('Pineapple Trouble', 'Hawaiian pizza was invented in ____.', 'Canada', ['Sweden', 'New Jersey', 'Germany', 'Australia', 'Naples', 'Belgium'], ['ontario', 'chatham ontario', 'chatham']),
  f('Forgotten Medals', 'From 1912 to 1948 the Olympic Games awarded medals for ____.', 'art', ['cooking', 'chess', 'moustaches', 'ballroom dancing', 'kite flying', 'good manners'], ['the arts', 'art competitions', 'artwork', 'fine art', 'painting', 'sculpture', 'music', 'architecture', 'literature', 'poetry', 'arts']),
  f('Spare Parts', 'An octopus has three ____.', 'hearts', ['tongues', 'stomachs', 'beaks', 'noses', 'shadows', 'skeletons'], ['heart']),
  f('Pointy Crowds', 'A group of porcupines is called a ____.', 'prickle', ['quiver', 'cactus', 'pincushion', 'jab', 'thicket', 'ouch']),
  f('Shoe Business', 'The small tip on the end of a shoelace is called an ____.', 'aglet', ['ouch', 'anklet', 'eyestem', 'inklet', 'ospit', 'ummel'], ['aiglet']),
  f('After the Storm', 'The pleasant smell of rain on dry ground is called ____.', 'petrichor', ['pluviance', 'mistral', 'terrabloom', 'drizzlement', 'aquarome', 'soggle']),
  f('Marathon Shortcuts', 'The first man over the line in the 1904 Olympic marathon was disqualified for doing much of the route by ____.', 'car', ['horse', 'tram', 'bicycle', 'hot-air balloon', 'canoe', 'his twin brother'], ['automobile', 'motor car', 'in a car', 'motorcar']),
  f('Salad Geography', 'The Caesar salad was invented in ____.', 'Mexico', ['Rome', 'Greece', 'Las Vegas', 'Egypt', 'Monaco', 'Corsica'], ['tijuana', 'tijuana mexico']),
  f('Brick Language', 'The name LEGO comes from two Danish words that mean ____.', 'play well', ['small bricks', 'watch out', 'good father', 'build again', 'happy house', 'bare foot']),
  f('Speedy Conflicts', 'The shortest war on record, between Britain and Zanzibar in 1896, lasted about ____.', '38 minutes', ['three days', 'nine hours', 'two weeks', 'four seconds', 'one lunch break', 'six hours'], ['40 minutes', '45 minutes', '38 mins', 'forty minutes', 'thirty eight minutes', 'half an hour', '38']),
  f('First of Its Kind', 'The first computer mouse was made of ____.', 'wood', ['cork', 'soap', 'brass', 'a sardine tin', 'leather', 'marble'], ['wooden']),
  f('Taste Test', 'Butterflies taste things with their ____.', 'feet', ['wings', 'antennae', 'eyelids', 'elbows', 'stomachs', 'knees'], ['foot', 'legs']),
  f('Holy Money', 'A cash machine in Vatican City can give its instructions in ____.', 'Latin', ['song', 'Hebrew', 'Morse code', 'rhyme', 'Swiss German', 'sign language']),
  f('Alphabet Soup', 'The only letter that appears in no US state name is ____.', 'Q', ['J', 'Z', 'X', 'B', 'F', 'P']),
  f('Gifts to the World', 'In 1959 Volvo let every other carmaker copy its design for the ____.', 'seat belt', ['cup holder', 'windscreen wiper', 'heated seat', 'glove box', 'child lock', 'ashtray'], ['three point seat belt', 'seatbelt', 'safety belt', '3 point seat belt']),
  f('Space Snacks', 'In 1965 astronaut John Young got into trouble for smuggling a ____ into space.', 'corned beef sandwich', ['harmonica', 'hamster', 'cheesecake', 'bottle of rum', 'pack of cards', 'hot dog'], ['sandwich', 'beef sandwich']),
  f('Dangerous Hills', 'Every spring people in Gloucestershire hurt themselves chasing a rolling ____ down a steep hill.', 'cheese', ['barrel', 'pumpkin', 'cartwheel', 'mayor', 'pork pie', 'giant egg'], ['wheel of cheese', 'cheese wheel', 'round of cheese']),
  f('Finnish Romance', 'Finland hosts a world championship race in which people carry their ____.', 'wives', ['mothers', 'sofas', 'boats', 'fridges', 'reindeer', 'neighbours'], ['wife', 'spouses', 'partners', 'spouse', 'partner']),
  f('Unusual Knights', 'Sir Nils Olav, honoured by the Norwegian King’s Guard, is a ____.', 'penguin', ['polar bear', 'salmon', 'snowplough', 'goat', 'seven-year-old boy', 'statue'], ['king penguin']),
  f('Local Politics', 'The people of Rabbit Hash, Kentucky, have elected several ____ as mayor.', 'dogs', ['rabbits', 'children', 'scarecrows', 'goats', 'twins', 'ghosts'], ['dog']),
  f('Twin Towns', 'The Scottish village of Dull is paired with a town in Oregon called ____.', 'Boring', ['Tedium', 'Grey', 'Beige', 'Drab', 'Nap', 'Yawn']),
  f('Wobbly Laws', 'In 2001 the state of Utah gave itself an official state snack: ____.', 'Jell-O', ['popcorn', 'beef jerky', 'celery', 'pickles', 'salted caramels', 'ice cubes'], ['jello', 'jelly', 'green jello', 'gelatin', 'gelatine', 'lime jello']),
  f('Big Birds', 'An ostrich’s eye is bigger than its ____.', 'brain', ['beak', 'heart', 'foot', 'egg', 'tongue', 'ego']),
  f('It’s Catching', 'In 1962 schools in Tanganyika had to close because of an epidemic of ____.', 'laughter', ['yawning', 'hiccups', 'sleepwalking', 'whistling', 'sneezing', 'poetry'], ['laughing', 'giggling', 'giggles']),
  f('Strange Plagues', 'In 1518 hundreds of people in Strasbourg could not stop ____.', 'dancing', ['singing', 'barking', 'eating soap', 'crying', 'marrying', 'counting'], ['dance']),
  f('Sticky Disasters', 'In 1919 part of Boston was wrecked by a huge wave of ____.', 'molasses', ['porridge', 'wet cement', 'clam chowder', 'glue', 'custard', 'melted butter'], ['treacle', 'syrup', 'black treacle']),
  f('Thirsty Streets', 'In 1814 a street in London was flooded with more than half a million litres of ____.', 'beer', ['milk', 'vinegar', 'ink', 'soup', 'gravy', 'perfume'], ['porter', 'ale', 'dark beer']),
  f('Field to Fast Lane', 'Before he built sports cars, Ferruccio Lamborghini made his money from ____.', 'tractors', ['ice cream', 'accordions', 'spaghetti', 'lawn chairs', 'church bells', 'toasters'], ['tractor', 'farm tractors']),
  f('Tidy Fruit', 'Farmers in Japan sell expensive ____ that have been grown into squares.', 'watermelons', ['apples', 'cabbages', 'oranges', 'peaches', 'pumpkins', 'onions'], ['watermelon', 'melons', 'melon']),
  f('First Class Passengers', 'The first passengers in a hot-air balloon, in 1783, were a sheep, a duck and a ____.', 'rooster', ['bishop', 'cat', 'pig', 'violinist', 'tortoise', 'monkey'], ['cockerel', 'chicken', 'cock', 'hen']),
  f('Dolls and Surnames', 'The Barbie doll’s full name is Barbara Millicent ____.', 'Roberts', ['Beach', 'Kensington', 'Malibu', 'Mattel', 'Perkins', 'Dreamhouse']),
  f('Feathered Security', 'Legend says that Britain will fall if the ____ ever leave the Tower of London.', 'ravens', ['swans', 'rats', 'guards', 'jewels', 'pigeons', 'ghosts'], ['raven', 'crows']),
  f('Second Careers', 'Late in life, Isaac Newton went undercover in London to catch ____.', 'counterfeiters', ['pickpockets', 'eels', 'apple thieves', 'ghosts', 'spies', 'cheating students'], ['forgers', 'coin forgers', 'counterfeiter', 'coin clippers', 'forger', 'fake coins']),
  f('Phone Manners', 'Alexander Graham Bell thought that people should answer the telephone with the word ____.', 'ahoy', ['speak', 'behold', 'greetings', 'proceed', 'yes', 'bell'], ['ahoy hoy', 'ahoy ahoy']),
  f('National Humming', 'The national anthem of Spain has no official ____.', 'words', ['ending', 'title', 'composer', 'tune', 'drums', 'recording'], ['lyrics', 'text', 'lyric']),
  f('Flag Corner', 'The flag of Nepal is the only national flag that is not ____.', 'four-sided', ['washable', 'coloured', 'symmetrical', 'made of cloth', 'the same on both sides', 'allowed indoors'], ['rectangular', 'a rectangle', 'rectangle', 'quadrilateral', 'a quadrilateral', 'square', 'four sided', 'oblong', 'square or rectangular']),
  f('Royal Overalls', 'During the Second World War the future Queen Elizabeth II trained as a ____.', 'mechanic', ['baker', 'parachutist', 'codebreaker', 'beekeeper', 'welder', 'dentist'], ['truck driver', 'driver', 'car mechanic', 'army mechanic', 'driver and mechanic', 'truck mechanic', 'lorry driver']),
  f('Bathroom Letters', 'The Q in Q-tips stands for ____.', 'quality', ['quick', 'quaint', 'quill', 'Quentin', 'quiet', 'question'], ['quality tips']),
  f('April in Paris', 'In France, people play tricks on the first of April and shout “April ____!”', 'fish', ['snail', 'onion', 'cheese', 'donkey', 'soup', 'moustache'], ['fishes']),
  f('Cold Hands', 'The German word for gloves literally means “hand ____”.', 'shoes', ['hats', 'socks', 'houses', 'blankets', 'trousers', 'friends'], ['shoe']),
  f('Owl Trouble', 'The Mandarin word for owl literally means “cat-headed ____”.', 'eagle', ['chicken', 'ghost', 'uncle', 'moon', 'clock', 'judge'], ['hawk', 'bird of prey', 'raptor']),
  f('Dutch Breakfast', 'The Dutch word for peanut butter literally means “peanut ____”.', 'cheese', ['paste', 'mud', 'jam', 'glue', 'cream', 'cement']),
  f('Doctor’s Orders', 'In the 1830s an American doctor sold tomato ketchup as a ____.', 'medicine', ['hair dye', 'paint', 'perfume', 'love potion', 'soap', 'shoe polish'], ['cure', 'pill', 'remedy', 'drug', 'pills', 'medicinal cure', 'medication']),
  f('Fizzy Moods', 'When 7Up was launched in 1929, one of its ingredients was ____.', 'lithium', ['coffee', 'seawater', 'garlic', 'mercury', 'sardine oil', 'gold dust'], ['lithium citrate']),
  f('Whiter Than White', 'Laundries in ancient Rome cleaned clothes with stale ____.', 'urine', ['wine', 'milk', 'bread', 'olive oil', 'fish sauce', 'beer'], ['pee', 'wee', 'piss']),
  f('Human Alarm Clocks', 'In 1930s London, Mary Smith was paid to wake people up by shooting ____ at their windows.', 'dried peas', ['arrows', 'marbles', 'water', 'sausages', 'rubber bands', 'breadcrumbs'], ['peas', 'pea']),
  f('Fluffy Names', 'A baby puffin is called a ____.', 'puffling', ['puffet', 'chub', 'billet', 'clownlet', 'muffin', 'beaklet']),
  f('Webcam History', 'The first webcam was set up in Cambridge to keep an eye on a ____.', 'coffee pot', ['fish tank', 'car park', 'tortoise', 'biscuit tin', 'sleeping professor', 'bus stop'], ['coffee machine', 'coffee maker', 'coffeepot', 'pot of coffee', 'coffee']),
  f('Going, Going, Gone', 'One of the first things sold on the site that became eBay was a broken ____.', 'laser pointer', ['accordion', 'toaster', 'surfboard', 'typewriter', 'garden gnome', 'heart'], ['laser', 'laser pen']),
  f('Day One Online', 'The first video uploaded to YouTube was filmed at a ____.', 'zoo', ['car wash', 'wedding', 'bowling alley', 'dentist', 'skate park', 'lighthouse'], ['san diego zoo']),
  f('Short Books', 'Dr. Seuss wrote Green Eggs and Ham after a bet that he could not write a book with only ____ different words.', 'fifty', ['nine', 'two hundred', 'seventeen', 'a thousand', 'eighty-eight', 'four'], ['50']),
  f('Pointy Countries', 'The country with the most ancient pyramids is ____.', 'Sudan', ['Peru', 'Egypt', 'Mexico', 'Iraq', 'Libya', 'Cambodia']),
  f('What Time Is It?', 'Counting all its territories, the country with the most time zones is ____.', 'France', ['Russia', 'the United States', 'Canada', 'China', 'Brazil', 'Australia']),
  f('Tight-Lipped', 'Crocodiles cannot stick out their ____.', 'tongues', ['tails', 'stomachs', 'elbows', 'teeth', 'chins', 'toes'], ['tongue']),
  f('Tough Bugs', 'A cockroach can live for a week or more without its ____.', 'head', ['legs', 'shell', 'stomach', 'family', 'antennae', 'home']),
  f('Bear Necessities', 'Koalas have ____ that are very hard to tell apart from ours.', 'fingerprints', ['snores', 'kneecaps', 'baby teeth', 'burps', 'signatures', 'eyebrows'], ['fingerprint', 'finger prints']),
  f('Winter Eyes', 'In winter a reindeer’s eyes shine in a different colour: they turn from gold to ____.', 'blue', ['red', 'white', 'green', 'black', 'silver', 'violet'], ['deep blue', 'dark blue']),
]

/** Facts with two gaps, for the last question. The parts of an answer are parted by " / ". */
export const DOUBLES: Fact[] = [
  { drawer: 'An unusual war', text: 'In 1932 the Australian army used ____ against ____.', truth: 'machine guns / emus', also: ['guns / emus'], lies: ['trumpets / rabbits', 'soap / sharks', 'cannons / termites', 'tear gas / kangaroos', 'kites / parrots'] },
  { drawer: 'A sticky end', text: 'In 1919 a huge wave of ____ rushed through the streets of ____.', truth: 'molasses / Boston', also: ['treacle / Boston', 'syrup / Boston'], lies: ['beer / Munich', 'glue / Paris', 'fish oil / Oslo', 'porridge / Glasgow', 'ink / Venice'] },
  { drawer: 'National pride', text: 'The national animal of ____ is the ____.', truth: 'Scotland / unicorn', lies: ['Wales / worm', 'Iceland / moth', 'Malta / lobster', 'Belgium / snail', 'Latvia / dodo'] },
  { drawer: 'School’s out', text: 'In 1962 schools in what is now ____ had to close because of an outbreak of ____.', truth: 'Tanzania / laughter', also: ['Tanzania / laughing', 'Tanzania / giggling'], lies: ['Peru / whistling', 'Finland / hiccups', 'Egypt / sleepwalking', 'Fiji / fainting', 'Nepal / rhyming'] },
  { drawer: 'Good morning', text: 'Before alarm clocks, some British workers were woken by somebody shooting ____ at their ____.', truth: 'peas / windows', also: ['dried peas / windows', 'peas / bedroom windows'], lies: ['arrows / doors', 'water / beds', 'gravel / chimneys', 'corks / roofs', 'carrots / dogs'] },
  { drawer: 'Can’t stop', text: 'In 1518 hundreds of people in ____ could not stop ____.', truth: 'Strasbourg / dancing', lies: ['Lisbon / sneezing', 'Cologne / yodelling', 'Ghent / hopping', 'Naples / clapping', 'Bern / apologising'] },
  { drawer: 'Lonely hearts', text: 'In Switzerland it is against the law to keep just one ____, because they get ____.', truth: 'guinea pig / lonely', also: ['guinea pigs / lonely'], lies: ['goldfish / bored', 'cow / jealous', 'parrot / loud', 'hamster / fat', 'goat / depressed'] },
  { drawer: 'Lift-off', text: 'The first animals sent into space were ____, in the year ____.', truth: 'fruit flies / 1947', also: ['flies / 1947'], lies: ['mice / 1951', 'frogs / 1939', 'worms / 1955', 'chickens / 1949', 'hamsters / 1960'] },
  { drawer: 'Rest in peace', text: 'The man who designed the tube for Pringles had some of his ____ buried in a ____.', truth: 'ashes / Pringles tube', also: ['ashes / Pringles can', 'ashes / tube', 'ashes / can'], lies: ['money / potato field', 'teeth / biscuit tin', 'letters / shoebox', 'hair / flower pot', 'recipes / wine bottle'] },
  { drawer: 'Summer growth', text: 'The Eiffel Tower gets about 15 centimetres ____ when it is ____.', truth: 'taller / hot', also: ['taller / summer', 'higher / hot', 'bigger / hot'], lies: ['shorter / raining', 'wider / windy', 'lower / snowing', 'thinner / dark', 'closer to the river / full of people'] },
  { drawer: 'Corner office', text: 'A ____ makes droppings in the shape of ____.', truth: 'wombat / cubes', also: ['wombat / dice', 'wombat / squares'], lies: ['koala / stars', 'llama / rings', 'badger / pyramids', 'sloth / spirals', 'puffin / hearts'] },
  { drawer: 'By a whisker', text: 'A ____ was once the honorary mayor of a town in ____ for about 20 years.', truth: 'cat / Alaska', lies: ['goat / Spain', 'pig / Ohio', 'goose / Holland', 'donkey / Greece', 'tortoise / Kent'] },
]
/** Two facts with the same missing words, for a last question in which one lie has to work for both. */
export const PAIRS: Fact[] = [
  { drawer: 'Rolling in it', text: 'Every year people in Gloucestershire chase ____ down a steep hill. A bank in Italy accepts ____ as security for a loan.', truth: 'cheese', also: ['a cheese', 'parmesan'], lies: ['barrels', 'pigs', 'old tyres', 'wine', 'a piano'] },
  { drawer: 'Handle with care', text: 'To a botanist, ____ are berries. By nature, ____ are very slightly radioactive.', truth: 'bananas', also: ['banana'], lies: ['walnuts', 'potatoes', 'carrots', 'coconuts', 'mushrooms'] },
  { drawer: 'It keeps', text: 'Pots of ____ were found in the tombs of ancient Egypt. An ancient army on the Black Sea was once defeated with ____.', truth: 'honey', lies: ['beer', 'mustard', 'perfume', 'fish soup', 'soap'] },
  { drawer: 'On a lead', text: 'The bladder of a ____ is in its head. A French poet is said to have taken a ____ for walks in Paris.', truth: 'lobster', also: ['crayfish'], lies: ['tortoise', 'goose', 'snail', 'ferret', 'giraffe'] },
  { drawer: 'Far from home', text: 'Bags of human waste were left behind on the ____. Every year the ____ gets about four centimetres further away.', truth: 'moon', lies: ['North Pole', 'Isle of Man', 'Matterhorn', 'Great Wall', 'Titanic'] },
  { drawer: 'Showing off', text: 'In the 18th century people in England rented a ____ to impress their guests. A fresh ____ slowly digests your mouth while you eat it.', truth: 'pineapple', lies: ['swan', 'cucumber', 'peacock', 'melon', 'lobster'] },
  { drawer: 'Yes, Your Majesty', text: 'A ____ called William Windsor was a lance corporal in the British army. A town in Ireland crowns a ____ as its king every summer.', truth: 'goat', lies: ['donkey', 'pigeon', 'sheepdog', 'pig', 'goose'] },
  { drawer: 'Roman habits', text: 'The emperor Vespasian put a tax on ____. The ancient Romans used ____ to wash their clothes.', truth: 'urine', also: ['pee', 'piss', 'wee'], lies: ['vinegar', 'sand', 'goat milk', 'snow', 'olives'] },
  { drawer: 'Slowly does it', text: 'In the 1830s ____ was sold in America as a medicine. One factory rejects any ____ that flows faster than about 45 metres an hour.', truth: 'ketchup', also: ['tomato ketchup', 'tomato sauce'], lies: ['glue', 'shampoo', 'gravy', 'paint', 'mustard'] },
  { drawer: 'Match day', text: 'An ____ has three hearts. During the World Cup of 2010, an ____ became famous for predicting who would win.', truth: 'octopus', lies: ['eel', 'elephant', 'owl', 'alpaca', 'oyster'] },
]
/** Reads as a sentence: the parts in their gaps. One part goes in all of them. */
export const inGaps = (text: string, answer: string) => { const p = answer.split(' / '); let i = 0; return text.replace(/____/g, () => p[p.length > 1 ? i++ : 0] ?? '____') }
`;export{e as default};