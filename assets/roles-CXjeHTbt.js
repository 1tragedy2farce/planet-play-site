var e=`/** Six parts to hand out in each picture. All written for this game. */
export const PICTURES: { title: string; parts: string[] }[] = ([
  ['Breakfast', 'Burnt Toast|Strong Coffee|Soft-boiled Egg|Loud Cereal|Last Pancake|Fancy Jam'],
  ['The heist', 'Mastermind|Getaway Driver|Safe Cracker|Person Who Trips the Alarm|Lookout Who Falls Asleep|One Who Tells Everybody'],
  ['Things in a shed', 'Rusty Saw|Garden Gnome|Tangled Hose|Brand New Drill|Spider|Half a Bag of Cement'],
  ['Weather', 'Thunderstorm|Light Drizzle|Heatwave|Thick Fog|Sudden Hail|Perfect Spring Morning'],
  ['A long car trip', 'Driver|Snack Supplier|DJ|Backseat Singer|Map Reader|One Who Needs the Toilet'],
  ['The zoo', 'Sloth|Peacock|Honey Badger|Otter|Grumpy Camel|Escaped Monkey'],
  ['The school play', 'Lead|Tree Number Two|Prompter|Overacting Villain|Costume Genius|Proud Parent Filming'],
  ['Shoes', 'Flip-flop|Tap Shoe|Muddy Boot|Golden Heel|Fluffy Slipper|Missing Left Sock'],
  ['The castle', 'Monarch|Jester|Dungeon Keeper|Dragon|Royal Taster|Ghost in the Tower'],
  ['A wedding', 'Uncle on the Dance Floor|Person Who Cries First|Speech That Runs Long|Cake Thief|Bouquet Catcher|Planner With a Headset'],
  ['Kitchen drawer', 'Bread Knife|Whisk|Bent Spoon|Tin Opener|Chopstick|Mystery Key'],
  ['Desert island', 'Raft Builder|Coconut Chef|Person Who Talks to the Crab|Leader Nobody Chose|First One Eaten|One Who Loves It Here'],
  ['Musical instruments', 'Triangle|Tuba|Drum Kit|Solo Violin|Kazoo|Church Organ'],
  ['The ghost story', 'One Who Says “Let’s Split Up”|First to Scream|Ghost|Brave One|One Who Was the Ghost All Along|Cat That Knew'],
  ['Office life', 'Broken Printer|Boss|Biscuit Inspector|Meeting That Could Be an Email|Plant Nobody Waters|Person Who Fixes Everything'],
  ['Desserts', 'Wobbly Jelly|Dark Chocolate|Fruit Salad|Triple Fudge Cake|Lemon Tart|Sprinkles'],
  ['The space trip', 'Captain|Robot|Alien in Disguise|Engineer|Person Who Pressed the Button|Stowaway'],
  ['Morning people', 'Alarm Clock|Snooze Button|Cold Shower|Birdsong|Five More Minutes|Jogger'],
  ['The fairy tale', 'Hero|Talking Frog|Wicked Stepsibling|Wise Old Owl|Magic Mirror|Wolf'],
  ['Furniture', 'Throne|Beanbag|Wobbly Stool|Grand Piano|Sofa Bed|Lamp With Opinions'],
  ['A day at the beach', 'Sandcastle Architect|Seagull|Sunburn|Lifeguard|Jellyfish|Person Under the Umbrella'],
  ['The talent show', 'Judge|Magician|Juggler|Surprise Winner|Singer Who Will Not Stop|Dog That Counts'],
  ['Cheese', 'Extra Mature|Mild and Sliced|Very Blue|String Cheese|Smoked|All Holes'],
  ['The western', 'Sheriff|Outlaw|Piano Player|Horse|Stranger in Town|Tumbleweed'],
  ['Board game night', 'Rule Reader|Sore Loser|Smug Winner|Banker With Sticky Fingers|One Who Plays by Heart|One Who Flips the Table'],
  ['At the hospital', 'Surgeon|Nurse Who Runs the Place|Perfectly Healthy Patient|Skeleton in the Corner|Tea Trolley|Person Who Searched It Online'],
] as [string, string][]).map(([title, parts]) => ({ title, parts: parts.split('|') }))
/** For anybody the group could not place. */
export const EXTRAS = ['Mysterious Stranger', 'Third Passer-by', 'Voice Off Screen', 'Hand in Scene Four', 'Name in the Small Print', 'Shadow on the Wall']
`;export{e as default};