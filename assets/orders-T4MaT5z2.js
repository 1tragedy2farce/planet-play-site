var e=`/** Things with one right order. Each is \`name=value\`, in order, then \`/\` and two that do not belong. All written for this game. */
export interface Order { ask: string; /** What the left and the right end mean. */ from: string; to: string; jars: { text: string; value: string }[]; strays: string[] }
const RAW = [
  'Planets by their distance from the Sun|Nearest|Farthest|Mercury=58 million km;Venus=108 million km;Earth=150 million km;Mars=228 million km;Jupiter=778 million km;Saturn=1.4 billion km;Uranus=2.9 billion km;Neptune=4.5 billion km/The Moon;Titan',
  'Inventions and firsts by year|Oldest|Newest|Printing press=about 1440;Telescope=1608;Hot-air balloon flight=1783;Telephone patent=1876;Powered aeroplane=1903;Moon landing=1969;First website=1991;iPhone=2007/Time machine;Invisible paint',
  'Mountains by height|Lowest|Highest|Mount Fuji=3,776 m;Mont Blanc=4,806 m;Kilimanjaro=5,895 m;Denali=6,190 m;Aconcagua=6,961 m;Annapurna=8,091 m;K2=8,611 m;Everest=8,849 m/Loch Ness;Sahara',
  'American presidents by when they took office|First|Last|Washington=1789;Jefferson=1801;Lincoln=1861;Theodore Roosevelt=1901;Franklin Roosevelt=1933;Kennedy=1961;Reagan=1981;Obama=2009/Benjamin Franklin;Alexander Hamilton',
  'Things by their speed|Slowest|Fastest|Garden snail=0.05 km/h;Person walking=5 km/h;Sprinting Usain Bolt=44 km/h;Cheetah=about 100 km/h;Formula 1 car=about 350 km/h;Airliner=about 900 km/h;Sound in air=1,235 km/h;Space station=28,000 km/h/Eiffel Tower;Monday',
  'Rivers by length|Shortest|Longest|Thames=346 km;Seine=777 km;Rhine=1,230 km;Danube=2,850 km;Volga=3,530 km;Mississippi=3,770 km;Yangtze=6,300 km;Nile=6,650 km/Lake Victoria;Suez Canal',
  'Films by year|Oldest|Newest|Snow White=1937;The Wizard of Oz=1939;Psycho=1960;Star Wars=1977;E.T.=1982;Jurassic Park=1993;Titanic=1997;Avatar=2009/Friends;Seinfeld',
  'Elements by atomic number|Lowest|Highest|Hydrogen=1;Helium=2;Carbon=6;Oxygen=8;Iron=26;Silver=47;Gold=79;Uranium=92/Steel;Water',
  'Animals by their number of legs|Fewest|Most|Snake=0;Ostrich=2;Cat=4;Ant=6;Spider=8;Crab=10;Woodlouse=14;House centipede=30/Milking stool;Coat stand',
  'Sports by players on the field for one team|Fewest|Most|Beach volleyball=2;Curling=4;Basketball=5;Ice hockey=6;Netball=7;Baseball=9;Football (soccer)=11;Rugby union=15/Jigsaw puzzle;Hide and seek',
  'Ages of history|Earliest|Latest|Stone Age=before 3300 BC;Bronze Age=from about 3300 BC;Iron Age=from about 1200 BC;Roman Empire=from 27 BC;Viking Age=from about 790;Renaissance=from about 1400;Industrial Revolution=from about 1760;Space Age=from 1957/Ice Cream Age;Dishwasher Age',
  'Animals by how long they live|Shortest|Longest|Mayfly=a day;Housefly=a month;Mouse=2 years;Dog=12 years;Horse=27 years;Elephant=65 years;Giant tortoise=over 150 years;Greenland shark=over 270 years/Teaspoon;Snowman',
  'Animals by weight|Lightest|Heaviest|Hummingbird=4 g;Mouse=20 g;House cat=4 kg;Lion=190 kg;Polar bear=450 kg;White rhino=2,300 kg;African elephant=6,000 kg;Blue whale=140,000 kg/Anvil;Feather duster',
  'Buildings by height|Lowest|Highest|Tower of Pisa=56 m;Statue of Liberty=93 m;Great Pyramid=139 m;Washington Monument=169 m;Eiffel Tower=330 m;Empire State Building=443 m;Shanghai Tower=632 m;Burj Khalifa=828 m/Grand Canyon;Mariana Trench',
  'Pictures by when they were made|Oldest|Newest|Mona Lisa=about 1503;The Night Watch=1642;Girl with a Pearl Earring=about 1665;The Great Wave=about 1831;The Starry Night=1889;The Scream=1893;Guernica=1937;Campbell’s Soup Cans=1962/Michelangelo’s David;The Thinker',
  'How hot it has to be|Coldest|Hottest|Water freezes=0 °C;Human body=37 °C;Water boils=100 °C;Paper burns=about 230 °C;Lead melts=327 °C;Gold melts=1,064 °C;Iron melts=1,538 °C;Surface of the Sun=5,500 °C/Hot gossip;A cold shoulder',
  'Groups of musicians by size|Smallest|Largest|Soloist=1;Duo=2;Trio=3;Quartet=4;Quintet=5;Sextet=6;Septet=7;Octet=8/Applause;Music stand',
  'Websites and apps by launch|Oldest|Newest|Amazon=1995;Google=1998;Wikipedia=2001;Facebook=2004;YouTube=2005;Twitter=2006;Instagram=2010;Snapchat=2011/Fax machine;Carrier pigeon',
  'Game consoles by release|Oldest|Newest|Atari 2600=1977;Game Boy=1989;PlayStation=1994;Nintendo 64=1996;Dreamcast=1998;Xbox=2001;Wii=2006;Nintendo Switch=2017/Tetris;Tamagotchi',
  'Parts of a whole|Smallest|Largest|One eighth=0.125;One fifth=0.2;One quarter=0.25;One third=0.33;Two fifths=0.4;One half=0.5;Two thirds=0.67;Three quarters=0.75/Half asleep;Third wheel',
  'Stretches of time|Shortest|Longest|Second=1 s;Minute=60 s;Hour=60 minutes;Day=24 hours;Fortnight=14 days;Month=about 30 days;Decade=10 years;Century=100 years/Light year;Mile',
  'Old units of length|Shortest|Longest|Inch=2.5 cm;Foot=30 cm;Yard=91 cm;Fathom=1.8 m;Furlong=201 m;Mile=1.6 km;Nautical mile=1.85 km;League=4.8 km/Pint;Acre',
  'Roman numerals|Smallest|Largest|IV=4;IX=9;XX=20;XL=40;XC=90;CD=400;CM=900;MM=2,000/OK;ABC',
  'Steps into space|Earliest|Latest|Sputnik=1957;Gagarin’s flight=1961;First Moon landing=1969;Skylab=1973;First Space Shuttle=1981;Hubble telescope=1990;Space station begins=1998;James Webb telescope=2021/Star Trek;The War of the Worlds',
  'Instruments by number of strings|Fewest|Most|Erhu=2;Balalaika=3;Violin=4;Bluegrass banjo=5;Guitar=6;Mandolin=8;Concert harp=47;Piano=about 230/Flute;Tambourine',
  'Countries by area|Smallest|Largest|Vatican City=0.5 km²;Monaco=2 km²;Malta=316 km²;Luxembourg=2,586 km²;Switzerland=41,000 km²;France=550,000 km²;Australia=7.7 million km²;Russia=17 million km²/Africa;Texas',
  'Colours of the rainbow|Outside|Inside|Red=1st;Orange=2nd;Yellow=3rd;Green=4th;Blue=5th;Indigo=6th;Violet=7th/Brown;Pink',
  'Poker hands|Weakest|Strongest|High card=1st;One pair=2nd;Two pairs=3rd;Three of a kind=4th;Straight=5th;Flush=6th;Full house=7th;Four of a kind=8th/Royal pardon;Full moon',
  'The Greek alphabet|First|Later|Alpha=1st;Beta=2nd;Gamma=3rd;Delta=4th;Epsilon=5th;Zeta=6th;Eta=7th;Theta=8th/Alfalfa;Pitta',
  'Wedding anniversaries|First|Last|Paper=1 year;Tin=10 years;Crystal=15 years;China=20 years;Silver=25 years;Pearl=30 years;Ruby=40 years;Gold=50 years/Plastic;Chewing gum',
  'The zodiac, starting with the ram|First|Later|Aries=1st;Taurus=2nd;Gemini=3rd;Cancer=4th;Leo=5th;Virgo=6th;Libra=7th;Scorpio=8th/Orion;The Big Dipper',
  'Novels by year|Oldest|Newest|Don Quixote=1605;Robinson Crusoe=1719;Pride and Prejudice=1813;Moby-Dick=1851;Dracula=1897;The Great Gatsby=1925;The Hobbit=1937;The Da Vinci Code=2003/Citizen Kane;Phone book',
  'Hit songs by year|Oldest|Newest|Heartbreak Hotel=1956;Hey Jude=1968;Bohemian Rhapsody=1975;Billie Jean=1983;Smells Like Teen Spirit=1991;Wannabe=1996;Crazy in Love=2003;Gangnam Style=2012/Swan Lake;The Magic Flute',
  'Peppers by how hot they are|Mildest|Hottest|Bell pepper=0;Poblano=about 1,500;Jalapeño=about 5,000;Serrano=about 15,000;Cayenne=about 40,000;Bird’s eye=about 75,000;Habanero=about 200,000;Carolina Reaper=about 1,600,000/Peppermint;Salt shaker',
  'Kings and queens of England by when they began|First|Last|William the Conqueror=1066;King John=1199;Henry VIII=1509;Elizabeth I=1558;Charles I=1625;Victoria=1837;George VI=1936;Elizabeth II=1952/King Kong;Robin Hood',
  'Computer storage|Smallest|Largest|Bit=a 0 or a 1;Byte=8 bits;Kilobyte=1,000 bytes;Megabyte=1,000 kB;Gigabyte=1,000 MB;Terabyte=1,000 GB;Petabyte=1,000 TB;Exabyte=1,000 PB/Kilogram;Megaphone',
]
export const ORDERS: Order[] = RAW.map((r) => {
  const [ask, from, to, rest] = r.split('|') as [string, string, string, string]
  // The list of strays follows the last slash. Units such as km/h have slashes too.
  const cut = rest.lastIndexOf('/')
  return { ask, from, to, jars: rest.slice(0, cut).split(';').map((j) => { const at = j.indexOf('='); return { text: j.slice(0, at), value: j.slice(at + 1) } }), strays: rest.slice(cut + 1).split(';') }
})
`;export{e as default};