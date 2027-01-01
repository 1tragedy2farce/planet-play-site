var e=`/* Our own questions, written for this game. One line each: question | answer. Other right answers follow a slash, extra information stands in brackets. */
export const CATEGORIES = ['People & Places', 'Arts & Entertainment', 'History', 'Science & Nature', 'Sports & Leisure', 'Wild Card'] as const

const PEOPLE = \`
What is the longest river in South America? | The Amazon
Which country has the city of Timbuktu? | Mali
What is the capital of Australia? | Canberra
Which European capital stands on the river Liffey? | Dublin
What is the smallest country in the world by area? | Vatican City / The Vatican
Which desert covers much of Mongolia? | The Gobi
What is the capital of Canada? | Ottawa
On which continent would you find the country of Suriname? | South America
Which mountain range separates France from Spain? | The Pyrenees
What is the highest mountain in Africa? | Kilimanjaro
Which Italian city is famous for its canals and gondolas? | Venice
What is the capital of New Zealand? | Wellington
Which two countries share the island of Hispaniola? | Haiti and the Dominican Republic
Which American state is made up entirely of islands? | Hawaii
What is the largest island in the Mediterranean? | Sicily
In which country is the ancient city of Petra? | Jordan
Which river flows through Vienna, Budapest and Belgrade? | The Danube
What is the capital of Turkey? | Ankara
Which strait separates Europe from Africa? | The Strait of Gibraltar / Gibraltar
Which country is shaped like a boot? | Italy
What is the capital of Iceland? | Reykjavik
Which ocean lies between Africa and Australia? | The Indian Ocean / Indian
Which country has the most time zones, counting its overseas territories? | France
What is the capital of Egypt? | Cairo
Which is the largest of the Great Lakes? | Lake Superior / Superior
Which city did people once call Constantinople? | Istanbul
In which country would you find Angkor Wat? | Cambodia
What is the capital of Brazil? | Brasília
Which sea has no coast at all? | The Sargasso Sea / Sargasso
Which country do the Galápagos Islands belong to? | Ecuador
What do you call a person from Glasgow? | A Glaswegian
Which landlocked country lies between Spain and France? | Andorra
In which city is the Brandenburg Gate? | Berlin
What is the longest river in Europe? | The Volga
Which African country beat an Italian army at Adwa in 1896? | Ethiopia
What is the capital of Vietnam? | Hanoi
Which American state has the longest coastline? | Alaska
Which two countries meet on the Khyber Pass road? | Pakistan and Afghanistan
In which country do the Maori have their home? | New Zealand
Which city is known as the Big Apple? | New York / New York City
What is the capital of Kenya? | Nairobi
Which canal joins the Mediterranean and the Red Sea? | The Suez Canal / Suez
Which people of the far north of Scandinavia traditionally herd reindeer? | The Sami
Which country's flag shows a red maple leaf? | Canada
In which ocean are the Maldives? | The Indian Ocean / Indian
What is the capital of Argentina? | Buenos Aires
Which lake, in Siberia, is the deepest in the world? | Lake Baikal / Baikal
Which country is home to the fjords of Geiranger and Sogn? | Norway
What is the currency of Japan? | The yen
Which city stands at the mouth of the river Tagus? | Lisbon
Which waterfall lies on the border of Zambia and Zimbabwe? | Victoria Falls
What is the capital of Morocco? | Rabat
Which Scottish lake is said to hide a monster? | Loch Ness
Which country has a flag that is not a rectangle? | Nepal
In which country is Machu Picchu? | Peru
What is the largest country in Africa by area? | Algeria
Which island group includes Tenerife and Lanzarote? | The Canary Islands / Canaries
Which city holds the Prado museum? | Madrid
Which country has more people than any other in Africa? | Nigeria
What is the capital of Finland? | Helsinki
\`
const ARTS = \`
Who painted the Mona Lisa? | Leonardo da Vinci / Leonardo
In which play does a prince speak to a skull? | Hamlet
Who wrote Pride and Prejudice? | Jane Austen
How many strings does a violin have? | Four / 4
Who composed the Four Seasons? | Antonio Vivaldi
Which Dutch painter cut off part of his own ear? | Vincent van Gogh
What is the name of the whale hunter captain in Moby-Dick? | Captain Ahab
In which Dickens novel does Miss Havisham appear? | Great Expectations
Who wrote The War of the Worlds as a novel? | H. G. Wells / Wells
Which instrument has 88 keys? | The piano
Who carved the famous statue of David in Florence? | Michelangelo
What is the name of Don Quixote's squire? | Sancho Panza
Which Russian composed Swan Lake? | Pyotr Tchaikovsky
In which book does Alice meet Humpty Dumpty? | Through the Looking-Glass
Who painted The Starry Night? | Vincent van Gogh
What do you call a poem of fourteen lines with a fixed pattern of rhymes? | A sonnet
Which composer went deaf but still wrote his ninth symphony? | Ludwig van Beethoven
Who wrote Frankenstein? | Mary Shelley
What is the name of the girl who travels to Oz? | Dorothy (Gale)
Which film of 1927 is known as the first full-length talkie? | The Jazz Singer
Who created the detective Hercule Poirot? | Agatha Christie
Which art style is Claude Monet known for? | Impressionism
In ballet, what is the name for a full turn on one foot? | A pirouette
Who wrote the play A Doll's House? | Henrik Ibsen
What is the highest singing voice of a woman? | Soprano
Which Shakespeare play has the witches saying "Double, double toil and trouble"? | Macbeth
Who painted the ceiling of the Sistine Chapel? | Michelangelo
Which opera by Bizet is set in Seville? | Carmen
What is the first name of Sherlock Holmes's friend Dr Watson? | John
Who wrote The Three Musketeers? | Alexandre Dumas
Which Spanish artist painted Guernica? | Pablo Picasso
Which family of instruments does the saxophone belong to? | Woodwind
What does a film's "foley artist" make? | Sound effects
Who wrote Gulliver's Travels? | Jonathan Swift
What is the name of the city where Romeo and Juliet live? | Verona
Which Austrian composer wrote The Magic Flute? | Wolfgang Amadeus Mozart
Which novel begins with "Call me Ishmael"? | Moby-Dick
What is the Japanese art of folding paper? | Origami
Who wrote Crime and Punishment? | Fyodor Dostoevsky
Who painted Girl with a Pearl Earring? | Johannes Vermeer
In the story by Carlo Collodi, what happens to Pinocchio when he lies? | His nose grows
Which silent film star played the Little Tramp? | Charlie Chaplin
What is a painting of an arrangement of objects, such as fruit, called? | A still life
Who wrote the epic poem The Odyssey? | Homer
How many lines does a musical staff have? | Five / 5
Which Norwegian painted The Scream? | Edvard Munch
Who wrote The Time Machine? | H. G. Wells / Wells
Which composer wrote the Messiah, with its Hallelujah chorus? | George Frideric Handel
What is the name of the boy who never grows up in J. M. Barrie's play? | Peter Pan
What does "a cappella" mean in music? | Without instruments / Without accompaniment / Unaccompanied
Which fairy tale has a cottage made of sweets and a wicked witch? | Hansel and Gretel
Who wrote Treasure Island? | Robert Louis Stevenson
Which instrument did Niccolò Paganini play? | The violin
Which play by Oscar Wilde features a baby left in a handbag? | The Importance of Being Earnest
Which Italian word tells a musician to play slowly? | Adagio / Lento / Largo
Which city is the home of the opera house La Scala? | Milan
Who wrote the stories of the Little Mermaid and the Ugly Duckling? | Hans Christian Andersen
Which film award is a golden statue nicknamed Oscar? | The Academy Award
In which century was William Shakespeare born? | The 16th / Sixteenth
What is the name of Captain Nemo's submarine? | The Nautilus
\`
const HISTORY = \`
In which year did the First World War begin? | 1914
Who was the first person to walk on the Moon? | Neil Armstrong
Which wall came down in November 1989? | The Berlin Wall
Who was the first president of the United States? | George Washington
Which Egyptian queen was loved by both Julius Caesar and Mark Antony? | Cleopatra
In which year did Columbus first reach the Americas? | 1492
Which ship sank on its first voyage in April 1912? | The Titanic
Who led India to independence through peaceful protest? | Mahatma Gandhi
Which French emperor lost at Waterloo? | Napoleon Bonaparte
Which empire did Genghis Khan found? | The Mongol Empire / Mongol
In which year did the Second World War end? | 1945
Which volcano buried Pompeii? | Vesuvius
Who was the first woman to win a Nobel Prize? | Marie Curie
Which king of England had six wives? | Henry VIII / Henry the Eighth
What was the name of the plague that swept Europe in the 14th century? | The Black Death
Which document did King John seal in 1215? | Magna Carta
Who was the South African leader freed in 1990 after 27 years in prison? | Nelson Mandela
In which city was President Kennedy shot? | Dallas
Which ancient people built Machu Picchu? | The Inca / Incas
What was the name of the first artificial satellite? | Sputnik
Which explorer's expedition was the first to sail around the world? | Ferdinand Magellan
Who was the teenage heroine burned at the stake in Rouen? | Joan of Arc
Which Roman emperor is said to have fiddled while Rome burned? | Nero
In which year did the French Revolution begin? | 1789
Which queen reigned over Britain for most of the 19th century? | Queen Victoria
Who was the first person in space? | Yuri Gagarin
Which stone made it possible to read hieroglyphs? | The Rosetta Stone
Which city-state was the great rival of ancient Athens? | Sparta
What did the Wright brothers do first in 1903? | Fly a powered aeroplane / Fly a plane / Fly
Who nailed his 95 theses to a church door in Wittenberg, so the story goes? | Martin Luther
Which country gave the Statue of Liberty to the United States? | France
Which trade route carried silk from China to the West? | The Silk Road
Who was the last tsar of Russia? | Nicholas II / Nicholas the Second
Which war was fought between the North and the South of the United States? | The Civil War / American Civil War
Which Carthaginian general crossed the Alps with elephants? | Hannibal
In which year did the United States declare independence? | 1776
Which Chinese emperor was buried with an army of clay soldiers? | The First Emperor (Qin Shi Huang) / Qin Shi Huang
Which young pharaoh's tomb did Howard Carter open in 1922? | Tutankhamun / Tutankhamen
Who was prime minister of Britain for most of the Second World War? | Winston Churchill
Which Viking is said to have reached North America around the year 1000? | Leif Erikson / Leif Eriksson
Which people built the city of Tenochtitlan? | The Aztecs
What was the code name of the landings in Normandy in June 1944? | Operation Overlord / Overlord / D-Day
Which American woman refused to give up her bus seat in 1955? | Rosa Parks
Who invented the movable type printing press in Europe? | Johannes Gutenberg
Which king did the English put on trial and behead in 1649? | Charles I / Charles the First
Which treaty ended the First World War with Germany? | The Treaty of Versailles / Versailles
What did people rush to California to find in 1849? | Gold
Which nurse was known as the Lady with the Lamp? | Florence Nightingale
Which Greek philosopher taught Alexander the Great? | Aristotle
Which country did Bismarck unite in 1871? | Germany
Who was the first emperor of Rome? | Augustus / Octavian
What was thrown into Boston harbour as a protest in 1773? | Tea
Which pair reached the top of Everest first, in 1953? | Edmund Hillary and Tenzing Norgay / Hillary and Tenzing
Who won the race to the South Pole in 1911? | Roald Amundsen
Which Scottish queen was executed in 1587? | Mary, Queen of Scots / Mary Stuart
Which empire did Suleiman the Magnificent rule? | The Ottoman Empire / Ottoman
In which century did the Battle of Hastings take place? | The 11th / Eleventh (1066)
Which pilot was the first woman to fly solo across the Atlantic? | Amelia Earhart
Which disease was the first to be wiped out by vaccination? | Smallpox
Which wall did the Romans build across the north of England? | Hadrian's Wall
\`
const SCIENCE = \`
What is the chemical symbol for gold? | Au
Which planet is closest to the Sun? | Mercury
How many legs does a spider have? | Eight / 8
What gas do plants take in from the air to make food? | Carbon dioxide
What is the largest animal that has ever lived? | The blue whale
What is the hardest natural substance? | Diamond
Which planet has the most visible rings? | Saturn
How many bones does an adult human have? | 206
What is the largest organ of the human body? | The skin
Which metal is liquid at room temperature? | Mercury
What is the fastest land animal? | The cheetah
What does DNA stand for? | Deoxyribonucleic acid
At what temperature in Celsius does water boil at sea level? | 100 (degrees)
Which scientist wrote the theory of general relativity? | Albert Einstein
What do you call a baby kangaroo? | A joey
Which part of the eye gives it its colour? | The iris
What is the most common gas in the air we breathe? | Nitrogen
How many hearts does an octopus have? | Three / 3
Which vitamin do we get from sunlight? | Vitamin D / D
What is the nearest star to Earth? | The Sun
Which bird can fly backwards? | The hummingbird
What is the chemical symbol for iron? | Fe
Who wrote On the Origin of Species? | Charles Darwin
What kind of animal is a Komodo dragon? | A lizard
What do we call molten rock once it reaches the surface? | Lava
Which planet is known as the Red Planet? | Mars
What instrument measures air pressure? | A barometer
How many chambers does the human heart have? | Four / 4
Which force keeps the planets going round the Sun? | Gravity
What is a group of lions called? | A pride
Which mammal lays eggs and has a beak like a duck's? | The platypus
Which blood cells carry oxygen? | Red blood cells / Red
What is the smallest planet in our solar system? | Mercury
Which scale measures how hard a mineral is? | The Mohs scale / Mohs
What do caterpillars turn into? | Butterflies or moths / Butterflies / Moths
What is the study of earthquakes called? | Seismology
Which gas makes balloons float and voices squeak? | Helium
What is the tallest animal? | The giraffe
Which scientist is said to have watched an apple fall? | Isaac Newton
What is H2O better known as? | Water
Which organ makes insulin? | The pancreas
What is the only mammal that can truly fly? | The bat
How long does light from the Sun take to reach Earth: about 8 seconds, 8 minutes or 8 hours? | 8 minutes / Minutes
What is the name of our galaxy? | The Milky Way
Which tree grows from an acorn? | The oak
What is the centre of an atom called? | The nucleus
Which bear lives wild in the Arctic? | The polar bear
What is the largest planet in the solar system? | Jupiter
Which animals are studied by an ornithologist? | Birds
What is the largest living species of bird? | The ostrich
Which element does the letter K stand for? | Potassium
What is the name for an animal that eats only plants? | A herbivore
Where in the body is the cochlea? | In the ear / Ear
What is the boiling point of water in Fahrenheit? | 212 (degrees)
Which insect makes silk for clothes? | The silkworm (a moth)
What do bees collect and turn into honey? | Nectar
Which sea creature has five arms and can grow one back? | The starfish / Sea star
Which scientist discovered penicillin? | Alexander Fleming
What is the longest bone in the human body? | The femur / Thigh bone
What kind of cloud is a thunder cloud? | Cumulonimbus
\`
const SPORTS = \`
How many players does a football (soccer) team have on the field? | Eleven / 11
In which sport do you try to score a "birdie"? | Golf
How many rings are on the Olympic flag? | Five / 5
Which game uses the words "check" and "castling"? | Chess
In which country did judo begin? | Japan
What is the highest possible score with three darts? | 180
How long is a marathon, to the nearest mile? | 26 miles / 26
In tennis, what is a score of zero called? | Love
Which sport is played at Wimbledon? | Tennis
How many points is a touchdown worth in American football, before the extra point? | Six / 6
Which board game lets you build words on coloured squares and has two blank tiles? | Scrabble
What is the national sport of Japan, with very large wrestlers? | Sumo
How many pins do you try to knock down in tenpin bowling? | Ten / 10
In which sport might you perform a slam dunk? | Basketball
What colour jersey does the leader of the Tour de France wear? | Yellow
How many squares are there on a chessboard? | 64
In which city did the first modern Olympic Games take place, in 1896? | Athens
What do you call three strikes in a row in bowling? | A turkey
Which swimming stroke is done on the back? | Backstroke
How many cards are in a standard pack, without jokers? | 52
In which sport would you use a shuttlecock? | Badminton
Which country won the first football World Cup, in 1930? | Uruguay
What is the bullseye worth in darts? | 50
Which card game has a "royal flush" as its best hand? | Poker
How many holes are played in a full round of golf? | 18
In which sport do teams sweep the ice in front of a stone? | Curling
How many players does a volleyball team have on court? | Six / 6
Which winter sport combines cross-country skiing and shooting? | Biathlon
What is the only chess piece that can jump over others? | The knight
In rugby union, how many points is a try worth? | Five / 5
Which martial art's name means "empty hand"? | Karate
Which sport uses the terms "spare" and "gutter"? | Bowling
What is the hobby of a philatelist? | Collecting stamps / Stamp collecting
In baseball, how many strikes make an out? | Three / 3
How many dots are there on a pair of dice altogether? | 42
Which sport did Muhammad Ali take part in? | Boxing
Which yarn craft uses a single hooked needle? | Crochet
In which sport can you be "leg before wicket"? | Cricket
How many events are there in a decathlon? | Ten / 10
What do you call the rubber disc in ice hockey? | The puck
In snooker, how many points is the black ball worth? | Seven / 7
Which country does flamenco dancing come from? | Spain
Which classic puzzle cube was invented in Hungary? | Rubik's Cube
How many minutes does a football (soccer) match last, without added time? | 90
In which sport do athletes use a springboard and a 10 metre platform? | Diving
Which race is run over 110 metres with barriers? | The hurdles
In poker, how many cards make a full house? | Five / 5
Which swimmer won eight gold medals in Beijing in 2008? | Michael Phelps
What is the nickname of New Zealand's rugby team? | The All Blacks
How many bases are there on a baseball diamond, counting home plate? | Four / 4
In which game do you shout "Fore!"? | Golf
What is the French game played with heavy metal balls and a small wooden one? | Pétanque / Boules
Which Jamaican ran 100 metres in 9.58 seconds? | Usain Bolt
Which horse gait is the fastest? | The gallop
What kind of race has four runners passing on a baton? | A relay
What do anglers do for fun? | Fish / Fishing
How many pieces does each player start with in backgammon? | 15
Which sport has a "pommel horse"? | Gymnastics
How many pockets does a pool table have? | Six / 6
In bridge, how many cards does each player get? | 13
\`
const WILD = \`
Which word is spelled incorrectly in every dictionary? | Incorrectly
What do you call the day before Christmas? | Christmas Eve
How many minutes are there in a full day? | 1440 / 1,440
Which colour do you get when you mix blue and yellow paint? | Green
How many sides does a hexagon have? | Six / 6
What is the main ingredient of guacamole? | Avocado
Which month has the fewest days? | February
What is the Roman numeral for 50? | L
Which fruit is dried to make a raisin? | A grape
What is the next number: 1, 1, 2, 3, 5, 8? | 13
Which letter comes most often in English? | E
Which kitchen tool rolls out the dough for a pie? | A rolling pin
What does a cartographer make? | Maps
How many is a baker's dozen? | 13
Which nut is used to make marzipan? | The almond
What is the opposite side to port on a ship? | Starboard
What do you call a word that reads the same backwards, such as "level"? | A palindrome
How many degrees are there in a right angle? | 90
Which spice gives paella its yellow colour? | Saffron
How many zeros are there in a million? | Six / 6
Which birthstone belongs to July? | The ruby
Which bird is a symbol of peace? | The dove
What is the square root of 144? | 12
What do you call the fear of spiders? | Arachnophobia
Which day of the week is named after Thor? | Thursday
Which flower gives us vanilla? | An orchid
How many years are there in a century and a half? | 150
What is the name for a shape with eight sides? | An octagon
Which metal are most drinks cans made of? | Aluminium / Aluminum
What is the first letter of the Greek alphabet? | Alpha
Which drink is made from fermented honey? | Mead
What is the plural of "ox"? | Oxen
Which pasta's name means "little worms"? | Vermicelli
What is a half of a half of a half? | An eighth / One eighth
Which fruit keeps the doctor away, if you eat one a day? | An apple
What is the word for an animal that is active by day, the opposite of nocturnal? | Diurnal
Which zodiac sign is a pair of scales? | Libra
What colour is an amethyst? | Purple / Violet
How many seconds are there in an hour? | 3600 / 3,600
What does the "www" in a web address stand for? | World Wide Web
Which vegetable makes you cry when you cut it? | The onion
What is sushi usually wrapped in? | Seaweed / Nori
In the phonetic alphabet, which word stands for T? | Tango
Which sauce is made with basil, pine nuts and olive oil? | Pesto
How many letters are there in the English alphabet? | 26
What is a young swan called? | A cygnet
What is the name for a bread baked in a tandoor and torn by hand? | Naan
Which animal is on the Chinese calendar right after the rat? | The ox
What is the word for a triangle with three equal sides? | Equilateral
What does a sommelier know all about? | Wine
Which number is the same as its number of letters in English? | Four / 4
What did Little Jack Horner pull out of his pie? | A plum
How many blackbirds were baked in a pie? | 24 / Four and twenty
Which pie is eaten in America at Thanksgiving, made of a large orange squash? | Pumpkin pie / Pumpkin
What is the number pi, to two decimal places? | 3.14
Which tool has a bubble in a tube of liquid? | A spirit level / Level
What is the name for the fifth month of the year? | May
Which cheese is traditional in a Greek salad? | Feta
How many spots does a die have on the side opposite the three? | Four / 4
What is the traditional gift for a 50th wedding anniversary? | Gold
\`
export interface Question { q: string; a: string; also: string[] }
export const QUESTIONS: readonly (readonly Question[])[] = [PEOPLE, ARTS, HISTORY, SCIENCE, SPORTS, WILD].map((text) => text.trim().split('\\n').map((row) => { const [q, a] = row.split(' | ') as [string, string]; const [first, ...also] = a.split(' / ') as [string, ...string[]]; return { q, a: first, also } }))
`;export{e as default};