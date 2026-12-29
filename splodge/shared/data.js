// Everything the shop sells and says. Sample products, prices, reviews and safety details for a made-up shop.
const P = (id, title, price, age, type, bg, alt, text, size, extra = {}) => ({ id, title, price, age, type, bg, image: `${id}.webp`, alt, text, size, made: 'Soft slow-rise foam in a stretchy skin, with nothing runny inside', batch: `SP-${String(2600 + id.length * 37 + price * 3)}`, ...extra });
export default {
  groups: [['all', 'Everything'], ['animal', 'Animals'], ['calm', 'Calm-down squishies'], ['set', 'Sets'], ['party', 'Party bags'], ['under10', 'Under £10']],
  products: [
    P('capybara', 'Capybara with an orange', 7, 3, ['animal', 'calm'], 'Sky', 'Round brown capybara squishy with a small orange on its head', 'The calmest animal there is, now squashable. The orange stays on, however hard you squeeze.', '9cm tall', { badge: 'Most wanted' }),
    P('cow', 'Highland cow', 8, 3, ['animal'], 'Lime', 'Ginger highland cow squishy with a long fringe and cream horns', 'Big fringe, bendy horns, no idea where it’s going. Flatten the fringe and it springs straight back.', '10cm tall', { badge: 'New' }),
    P('axolotl', 'Axolotl', 7, 3, ['animal'], 'Tangerine', 'Pink axolotl squishy with frilly gills and a wide smile', 'Six wobbly gills and a smile that gets wider the more you squash it.', '8cm tall'),
    P('dumpling', 'Dumpling', 6, 3, ['calm'], 'Bubblegum', 'Cream dumpling squishy with pleats and a tiny smile', 'The one everybody asks for. Pleated on top, soft all the way through, and no liquid inside to leak.', '7cm tall', { badge: 'Best seller' }),
    P('frog', 'Frog', 6, 3, ['animal'], 'Bubblegum', 'Bright green frog squishy with big eyes', 'Squash it flat, let go, watch it hop. Pond not included.', '7cm tall'),
    P('duck', 'Duck', 6, 3, ['animal'], 'Sky', 'Yellow duck squishy with an orange beak', 'A bath-duck shape with none of the bath. Its tuft pings when you flick it.', '9cm tall'),
    P('cloud', 'Sleepy cloud', 6, 3, ['calm'], 'Grape', 'White cloud squishy with closed eyes', 'For bedtime, long car journeys and big feelings. Very slow to rise, on purpose.', '7cm tall'),
    P('jumbo', 'Jumbo dumpling', 18, 3, ['calm'], 'Lime', 'Very large dumpling squishy with a small one sitting on top', 'As big as a cushion. Hug it, sit on it, or balance the little one on its head.', '28cm wide', { badge: 'Two-hander' }),
    P('pond', 'Pond pals', 17, 3, ['animal', 'set'], 'Bubblegum', 'Set of three squishies: frog, axolotl and duck', 'Frog, axolotl and duck in one box, ready to give. You save £2.', 'Three squishies, 7cm to 9cm'),
    P('calm', 'The calm corner', 17, 3, ['calm', 'set'], 'Tangerine', 'Set of three squishies: sleepy cloud, capybara and dumpling', 'Our three quietest squishies, for a classroom corner, a rucksack or a bedside table.', 'Three squishies, 7cm to 9cm', { badge: 'Gift set' }),
    P('party', 'Twelve minis for party bags', 20, 3, ['party', 'set'], 'Sky', 'Pile of twelve mini squishies of different animals', 'One each for twelve guests, and nobody goes home with a whistle.', 'Twelve squishies, 4cm tall'),
    P('kit', 'Dunk your own kit', 16, 6, ['set'], 'Lime', 'Plain white dumpling squishy with three pots of colour', 'A plain squishy and three pots of water-based colour made to be safe on it. Dunk, drip, dry overnight. Please don’t use nail varnish, which can split the skin.', 'One squishy, three 60ml pots', { badge: 'Messy' }),
  ],
  checks: [
    ['Look for the mark', 'UKCA or CE, printed on the toy or its label.'],
    ['Find a real address', 'A maker or importer with a name and address in the UK.'],
    ['Read the batch number', 'It’s how a toy gets traced if something goes wrong.'],
    ['Give it a sniff', 'A strong smell of petrol or glue means put it down.'],
    ['Ask what’s inside', 'The label should say what to do if it ever leaks.'],
  ],
  rules: [
    ['Never heat it up', 'Not in the microwave, the oven or the air fryer. Hot squishies can burst and burn.'],
    ['Never freeze it', 'Cold makes the skin crack. It would much rather be hugged.'],
    ['Keep nail varnish off', 'It can eat through the skin. Use the colours in our kit instead.'],
    ['If it splits, stop', 'Give it to a grown-up. They’ll bin it, and you wash your hands.'],
  ],
  moods: [
    { id: 'worried', label: 'Worried', toy: 'Cloud', product: 'cloud', bg: 'Sky', title: 'Breathe with the cloud', text: 'It puffs up as you breathe in and sinks as you breathe out. Try five.' },
    { id: 'wriggly', label: 'Wriggly', toy: 'Frog', product: 'frog', bg: 'Bubblegum', title: 'Give your hands a job', text: 'Squash, let go, hop. Good for queues, car seats and long assemblies.' },
    { id: 'bored', label: 'Bored', toy: 'Duck', product: 'duck', bg: 'Lime', title: 'Teach a duck to dance', text: 'Lean left, lean right, big squash. See who laughs first.' },
    { id: 'sleepy', label: 'Sleepy', toy: 'Capybara', product: 'capybara', bg: 'Tangerine', title: 'Slow right down', text: 'One long, slow squeeze at a time. Capybaras are never in a hurry.' },
  ],
  reviews: [
    { quote: 'I looked up the batch number before I handed it over. First toy shop that ever let me.', name: 'Firstname Surname', about: 'Parent of two, Town' },
    { quote: 'The capybara has been to school, to Grandma’s and through the hedge. Still squashes.', name: 'Firstname Surname', about: 'Parent, Town' },
    { quote: 'We keep the calm set in the reading corner. It gets borrowed every single day.', name: 'Firstname Surname', about: 'Teaching assistant, County' },
    { quote: 'Twelve party bags sorted in one click, and not one whistle.', name: 'Firstname Surname', about: 'Parent of three, Town' },
  ],
};
