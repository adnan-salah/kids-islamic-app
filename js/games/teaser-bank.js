/* =========================================================
   The puzzle makers for Brain Teasers (teasers.js).
   Teaches: patterns, logic, sorting things into groups, word links
   and spelling. The puzzles are made up fresh each game from the lists
   below, so there are many thousands of different ones.
   Kinds:
     next   - number patterns (what comes next?)
     shapes - picture patterns (explorer only)
     odd    - odd one out (3 from one group, 1 from a close group)
     pair   - "cat is to kitten as dog is to ..."
     jumble - unscramble the letters
   Bands: explorer 10 puzzles, champion 12 harder ones.
   Only a few fixed lines are spoken (SAY and the explain lines), so the
   puzzles themselves need no voice clips: the child reads them on screen.
   ========================================================= */
// Own tiny helpers, so this file also runs in node (tools/brain-test.mjs).
const pick = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const SAY = {
  next: 'What number comes next?',
  shapes: 'What comes next in the pattern?',
  odd: 'Which one is the odd one out?',
  pair: 'Finish the pair.',
  jumble: 'Unscramble the letters. Which word is it?',
};

const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---------- Number patterns ---------- */
// Each maker returns { seq: [...shown], ans, why } or null.
const NEXT = {
  explorer: [
    () => { const d = pick([2, 3, 4, 5, 10]), s = rand(1, 30); return { seq: [0, 1, 2, 3, 4].map(i => s + i * d), ans: s + 5 * d, why: `Each number goes up by ${d}.` }; },
    () => { const d = pick([2, 5, 10]), s = rand(60, 100); return { seq: [0, 1, 2, 3, 4].map(i => s - i * d), ans: s - 5 * d, why: `Each number goes down by ${d}.` }; },
    () => { const d = pick([6, 7, 8, 9]), s = rand(0, 10); return { seq: [0, 1, 2, 3].map(i => s + i * d), ans: s + 4 * d, why: `Each number goes up by ${d}.` }; },
    () => { const s = pick([1, 2, 3, 5]); return { seq: [0, 1, 2, 3].map(i => s * 2 ** i), ans: s * 16, why: 'Each number is doubled.' }; },
  ],
  champion: [
    () => { const d = pick([6, 7, 8, 9, 11, 12, 15, 25]), s = rand(1, 40); return { seq: [0, 1, 2, 3, 4].map(i => s + i * d), ans: s + 5 * d, why: `Each number goes up by ${d}.` }; },
    () => { const d = pick([3, 4, 6, 7, 8, 9, 11]), s = rand(80, 150); return { seq: [0, 1, 2, 3, 4].map(i => s - i * d), ans: s - 5 * d, why: `Each number goes down by ${d}.` }; },
    () => { const s = rand(1, 7); return { seq: [0, 1, 2, 3, 4].map(i => s * 2 ** i), ans: s * 32, why: 'Each number is doubled.' }; },
    () => { const s = rand(1, 4); return { seq: [0, 1, 2, 3].map(i => s * 3 ** i), ans: s * 81, why: 'Each number is multiplied by 3.' }; },
    () => { const k = rand(1, 6); return { seq: [0, 1, 2, 3, 4].map(i => (k + i) ** 2), ans: (k + 5) ** 2, why: 'They are square numbers.' }; },
    () => { const s = rand(1, 20), g = rand(1, 3); const seq = [s]; for (let i = 0; i < 4; i++) seq.push(seq[i] + g + i); return { seq, ans: seq[4] + g + 4, why: 'The gap grows by one each time.' }; },
    () => { const a = rand(1, 4), b = rand(a, a + 4); const seq = [a, b]; while (seq.length < 6) seq.push(seq.at(-1) + seq.at(-2)); return { seq, ans: seq[4] + seq[5], why: 'Each number is the two numbers before it added together.' }; },
    () => { const s = pick([64, 96, 128, 160, 192, 320, 640]); const seq = [s, s / 2, s / 4, s / 8]; return { seq, ans: s / 16, why: 'Each number is halved.' }; },
  ],
};

function nextQ(band) {
  const p = pick(NEXT[band])();
  const near = [p.ans + 1, p.ans - 1, p.ans + 2, p.ans - 2, p.ans + 10, p.ans - 10, p.ans + (p.seq[1] - p.seq[0])]
    .filter(n => n >= 0 && n !== p.ans);
  const wrong = shuffle([...new Set(near)]).slice(0, 3);
  return { prompt: `What comes next?  ${p.seq.join(', ')}, …`, say: SAY.next, options: [p.ans, ...wrong].map(String), answer: String(p.ans), explain: p.why };
}

/* ---------- Picture patterns (explorer) ---------- */
const PICS = [['🔴', '🔵', '🟢', '🟡', '🟣'], ['⚽', '🏀', '🎾', '🏐'], ['🐟', '🐢', '🐬', '🦀', '🐙'], ['🍎', '🍌', '🍇', '🍓'],
  ['⭐', '🌙', '☀️', '☁️'], ['🚗', '🚌', '🚂', '✈️'], ['🌸', '🌻', '🌷', '🍀'], ['🔺', '🟦', '🟠', '🔷']];
const UNITS = ['ABC', 'AAB', 'ABB', 'ABCD', 'AABB', 'ABAC', 'ABCB'];

function shapesQ() {
  const unit = pick(UNITS), set = shuffle(pick(PICS));
  const letters = [...new Set(unit)];
  const map = Object.fromEntries(letters.map((l, i) => [l, set[i]]));
  const len = rand(unit.length * 2, unit.length * 2 + unit.length - 1);
  const seq = Array.from({ length: len }, (_, i) => map[unit[i % unit.length]]);
  const ans = map[unit[len % unit.length]];
  const others = shuffle(set.filter(x => x !== ans)).slice(0, 3);
  return { prompt: `${seq.join(' ')} ❓`, say: SAY.shapes, options: [ans, ...others], answer: ans, optionClass: 'flag-option' };
}

/* ---------- Odd one out ----------
   Groups in the same family make good odd ones out for each other
   (a vegetable hiding among fruit). Keep groups free of overlaps:
   no tomato, no orange (a colour and a fruit), no Australia among the
   continents (it is a country too), no Salah next to the prayer times. */
export const GROUPS = {
  fruits: { fam: 'food', name: 'fruits', w: ['apple', 'banana', 'mango', 'grape', 'pear', 'peach', 'cherry', 'kiwi fruit', 'plum', 'watermelon', 'strawberry', 'pineapple', 'apricot'] },
  vegetables: { fam: 'food', name: 'vegetables', w: ['carrot', 'potato', 'broccoli', 'cabbage', 'onion', 'peas', 'lettuce', 'spinach', 'celery', 'cauliflower', 'pumpkin'] },
  colours: { fam: 'look', name: 'colours', w: ['red', 'blue', 'green', 'yellow', 'purple', 'pink', 'brown', 'white', 'black', 'grey'] },
  shapes: { fam: 'look', name: 'shapes', w: ['circle', 'square', 'triangle', 'rectangle', 'oval', 'hexagon', 'pentagon', 'diamond'] },
  vehicles: { fam: 'things', name: 'vehicles', w: ['car', 'bus', 'train', 'truck', 'bicycle', 'motorbike', 'tram', 'van', 'scooter', 'tractor'] },
  clothes: { fam: 'things', name: 'clothes', w: ['shirt', 'jumper', 'sock', 'hat', 'scarf', 'jacket', 'dress', 'glove', 'shorts'] },
  furniture: { fam: 'things', name: 'furniture', w: ['table', 'chair', 'sofa', 'bed', 'wardrobe', 'desk', 'bookshelf', 'stool'] },
  birds: { fam: 'animals', name: 'birds', w: ['eagle', 'parrot', 'owl', 'penguin', 'duck', 'ostrich', 'sparrow', 'emu', 'kookaburra', 'flamingo', 'pigeon'] },
  fish: { fam: 'animals', name: 'fish', w: ['salmon', 'tuna', 'goldfish', 'shark', 'trout', 'clownfish', 'barramundi', 'cod'] },
  insects: { fam: 'animals', name: 'insects', w: ['ant', 'bee', 'butterfly', 'beetle', 'ladybird', 'grasshopper', 'fly', 'mosquito', 'dragonfly'] },
  mammals: { fam: 'animals', name: 'mammals', champ: true, w: ['lion', 'whale', 'dolphin', 'bat', 'kangaroo', 'horse', 'elephant', 'mouse', 'camel', 'koala'] },
  reptiles: { fam: 'animals', name: 'reptiles', champ: true, w: ['snake', 'lizard', 'crocodile', 'turtle', 'tortoise', 'gecko', 'iguana'] },
  amphibians: { fam: 'animals', name: 'amphibians', champ: true, w: ['frog', 'toad', 'newt', 'salamander', 'axolotl'] },
  body: { fam: 'body', name: 'parts of the body', w: ['elbow', 'knee', 'ankle', 'wrist', 'shoulder', 'nose', 'chin', 'thumb', 'heel'] },
  weather: { fam: 'nature', name: 'kinds of weather', w: ['rain', 'snow', 'hail', 'wind', 'fog', 'thunder', 'sunshine', 'drizzle'] },
  sports: { fam: 'fun', name: 'sports', w: ['soccer', 'cricket', 'tennis', 'netball', 'rugby', 'swimming', 'basketball', 'golf', 'hockey'] },
  days: { fam: 'time', name: 'days of the week', w: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  months: { fam: 'time', name: 'months', w: ['January', 'February', 'March', 'April', 'June', 'July', 'August', 'October', 'December'] },
  seasons: { fam: 'time', name: 'seasons', w: ['summer', 'autumn', 'winter', 'spring'] },
  planets: { fam: 'space', name: 'planets', w: ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] },
  notPlanets: { fam: 'space', name: '', oddOnly: true, w: ['the Moon', 'the Sun', 'a comet', 'an asteroid'] },
  continents: { fam: 'world', name: 'continents', champ: true, w: ['Africa', 'Asia', 'Europe', 'Antarctica', 'North America', 'South America'] },
  countries: { fam: 'world', name: 'countries', champ: true, w: ['France', 'Egypt', 'Japan', 'Brazil', 'Canada', 'Kenya', 'India', 'Peru', 'Turkey', 'Malaysia', 'Spain', 'Mexico'] },
  capitals: { fam: 'world', name: 'capital cities', champ: true, w: ['Paris', 'Cairo', 'Tokyo', 'London', 'Canberra', 'Ottawa', 'Rome', 'Madrid', 'Jakarta', 'Ankara', 'Nairobi', 'Riyadh'] },
  prophets: { fam: 'islam', name: 'prophets', w: ['Prophet Adam', 'Prophet Nuh', 'Prophet Ibrahim', 'Prophet Musa', 'Prophet Isa', 'Prophet Yusuf', 'Prophet Yunus', 'Prophet Dawud', 'Prophet Sulaiman'] },
  companions: { fam: 'islam', name: 'companions of the Prophet', champ: true, w: ['Abu Bakr', 'Umar', 'Uthman', 'Ali', 'Bilal', 'Khalid ibn al-Walid'] },
  prayers: { fam: 'islamtime', name: 'prayer times', w: ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] },
  islamicMonths: { fam: 'islamtime', name: 'Islamic months', champ: true, w: ['Muharram', 'Safar', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhul Hijjah'] },
  pillars: { fam: 'islam', name: 'pillars of Islam', champ: true, w: ['Shahadah', 'Salah', 'Zakat', 'Sawm', 'Hajj'] },
  nouns: { fam: 'words', name: 'nouns', champ: true, w: ['pencil', 'river', 'teacher', 'city', 'garden', 'castle', 'elephant', 'window'] },
  verbs: { fam: 'words', name: 'verbs', champ: true, w: ['write', 'throw', 'carry', 'borrow', 'explain', 'choose', 'arrive', 'breathe'] },
  adjectives: { fam: 'words', name: 'adjectives', champ: true, w: ['happy', 'tall', 'shiny', 'brave', 'noisy', 'gentle', 'enormous', 'freezing'] },
};
// Number groups: made up as needed. explain says what the three have in common.
const NUM_GROUPS = {
  explorer: [
    { name: 'even numbers', is: n => n % 2 === 0, max: 99 },
    { name: 'odd numbers', is: n => n % 2 === 1, max: 99 },
    { name: 'multiples of 5', is: n => n % 5 === 0, max: 100 },
    { name: 'multiples of 10', is: n => n % 10 === 0, max: 200 },
  ],
  champion: [3, 4, 6, 7, 8, 9].map(k => ({ name: `multiples of ${k}`, is: n => n % k === 0, max: k * 12 }))
    .concat([{ name: 'square numbers', is: n => Number.isInteger(Math.sqrt(n)), max: 144 }]),
};
const oddWhy = name => `The others are all ${name}.`;

function oddQ(band) {
  const champ = band === 'champion';
  if (Math.random() < 0.2) {
    const g = pick(NUM_GROUPS[band]);
    const ins = [], outs = [];
    for (let n = 2; n <= g.max; n++) (g.is(n) ? ins : outs).push(n);
    // Odd and even never mixed (10, 15, 30, 44 would have two answers), unless odd/even is the group itself.
    let three, odd;
    for (let t = 0; t < 30; t++) {
      three = shuffle(ins).slice(0, 3);
      const p = three[0] % 2, same = three.every(n => n % 2 === p);
      const fits = outs.filter(n => n > Math.min(...three) / 2 && (!same || n % 2 === p));
      odd = pick(fits.length ? fits : outs.filter(n => n > Math.min(...three) / 2));
      if (same && odd % 2 === p) break;
    }
    return { prompt: `Which is the odd one out?  ${shuffle([...three, odd]).join(', ')}`, say: SAY.odd, options: [odd, ...three].map(String), answer: String(odd), explain: oddWhy(g.name) };
  }
  const ok = Object.entries(GROUPS).filter(([, g]) => champ || !g.champ);
  const [key, main] = pick(ok.filter(([, g]) => !g.oddOnly));
  const near = ok.filter(([k, g]) => k !== key && g.fam === main.fam);
  const [, other] = pick(near.length ? near : ok.filter(([k]) => k !== key));
  const three = shuffle(main.w).slice(0, 3), odd = pick(other.w);
  return { prompt: `Which is the odd one out?  ${shuffle([...three, odd]).join(', ')}`, say: SAY.odd, options: [odd, ...three], answer: odd, explain: oddWhy(main.name) };
}

/* ---------- Word pairs ---------- */
export const PAIRS = {
  explorer: {
    'baby animals': [['cat', 'kitten'], ['dog', 'puppy'], ['cow', 'calf'], ['sheep', 'lamb'], ['horse', 'foal'], ['duck', 'duckling'], ['kangaroo', 'joey'], ['frog', 'tadpole'], ['goat', 'kid'], ['bear', 'cub'], ['hen', 'chick']],
    'animal homes': [['bird', 'nest'], ['bee', 'hive'], ['rabbit', 'burrow'], ['spider', 'web'], ['dog', 'kennel'], ['horse', 'stable'], ['pig', 'sty'], ['fish', 'pond'], ['ant', 'anthill']],
    opposites: [['hot', 'cold'], ['up', 'down'], ['big', 'small'], ['fast', 'slow'], ['happy', 'sad'], ['open', 'closed'], ['light', 'dark'], ['early', 'late'], ['full', 'empty'], ['wet', 'dry'], ['loud', 'quiet'], ['young', 'old']],
    'animal sounds': [['dog', 'bark'], ['cat', 'meow'], ['cow', 'moo'], ['lion', 'roar'], ['duck', 'quack'], ['snake', 'hiss'], ['horse', 'neigh'], ['owl', 'hoot'], ['bee', 'buzz'], ['sheep', 'baa']],
    'where people work': [['teacher', 'school'], ['doctor', 'hospital'], ['chef', 'kitchen'], ['farmer', 'farm'], ['imam', 'mosque'], ['librarian', 'library'], ['pilot', 'cockpit'], ['baker', 'bakery']],
    senses: [['eyes', 'see'], ['ears', 'hear'], ['nose', 'smell'], ['tongue', 'taste'], ['skin', 'feel']],
    'tools': [['scissors', 'cut'], ['broom', 'sweep'], ['pen', 'write'], ['spade', 'dig'], ['needle', 'sew'], ['ruler', 'measure'], ['brush', 'paint']],
  },
  champion: {
    'past tense': [['run', 'ran'], ['swim', 'swam'], ['eat', 'ate'], ['go', 'went'], ['see', 'saw'], ['write', 'wrote'], ['think', 'thought'], ['catch', 'caught'], ['fly', 'flew'], ['buy', 'bought'], ['teach', 'taught'], ['bring', 'brought']],
    plurals: [['mouse', 'mice'], ['child', 'children'], ['foot', 'feet'], ['tooth', 'teeth'], ['man', 'men'], ['goose', 'geese'], ['leaf', 'leaves'], ['wolf', 'wolves'], ['knife', 'knives'], ['person', 'people'], ['cactus', 'cacti']],
    capitals: [['France', 'Paris'], ['Japan', 'Tokyo'], ['Egypt', 'Cairo'], ['Italy', 'Rome'], ['Turkey', 'Ankara'], ['Canada', 'Ottawa'], ['Australia', 'Canberra'], ['Malaysia', 'Kuala Lumpur'], ['Spain', 'Madrid'], ['Kenya', 'Nairobi'], ['Saudi Arabia', 'Riyadh'], ['Indonesia', 'Jakarta'], ['Pakistan', 'Islamabad']],
    'animal groups': [['lion', 'pride'], ['wolf', 'pack'], ['fish', 'school'], ['bird', 'flock'], ['cow', 'herd'], ['bee', 'swarm'], ['ant', 'colony']],
    synonyms: [['big', 'large'], ['quick', 'fast'], ['begin', 'start'], ['shut', 'close'], ['glad', 'happy'], ['tiny', 'little'], ['silent', 'quiet'], ['brave', 'bold'], ['finish', 'end']],
    opposites: [['ancient', 'modern'], ['generous', 'selfish'], ['expand', 'shrink'], ['victory', 'defeat'], ['include', 'exclude'], ['arrive', 'depart'], ['permanent', 'temporary'], ['shallow', 'deep'], ['rough', 'smooth'], ['brave', 'cowardly'], ['accept', 'refuse']],
    'baby animals': [['swan', 'cygnet'], ['goose', 'gosling'], ['deer', 'fawn'], ['owl', 'owlet'], ['eagle', 'eaglet'], ['kangaroo', 'joey'], ['horse', 'foal'], ['frog', 'tadpole']],
    'countries and continents': [['Kenya', 'Africa'], ['Japan', 'Asia'], ['France', 'Europe'], ['Brazil', 'South America'], ['Canada', 'North America'], ['Fiji', 'Oceania']],
  },
};

function pairQ(band) {
  const sets = Object.values(PAIRS[band]);
  const list = pick(sets);
  const [a, c] = shuffle(list).slice(0, 2);
  if (a[1] === c[1]) return pairQ(band); // e.g. two animals with the same baby name
  const wrong = shuffle([...new Set(list.map(p => p[1]).filter(x => x !== c[1] && x !== a[1]))]).slice(0, 3);
  return { prompt: `${cap(a[0])} is to ${a[1]} as ${c[0]} is to …`, say: SAY.pair, options: [c[1], ...wrong], answer: c[1] };
}
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- Mixed-up words ---------- */
export const JUMBLE = {
  explorer: ['plant', 'beach', 'horse', 'tiger', 'apple', 'bread', 'cloud', 'chair', 'green', 'house', 'snake', 'train', 'water', 'zebra', 'mouse', 'smile', 'light', 'sheep', 'table', 'river',
    'ocean', 'camel', 'eagle', 'lemon', 'mango', 'robot', 'shark', 'storm', 'sugar', 'tooth', 'whale', 'world', 'dream', 'ruler', 'clock', 'earth', 'fruit', 'money', 'night', 'queen',
    'stone', 'sweet', 'truck', 'bench', 'brick', 'candy', 'grass', 'juice', 'knife', 'paint', 'pizza', 'skirt', 'spoon', 'teeth', 'tower', 'wheel', 'shell', 'globe', 'turtle'],
  champion: ['planet', 'rainbow', 'giraffe', 'holiday', 'library', 'mountain', 'kitchen', 'dolphin', 'penguin', 'volcano', 'picture', 'captain', 'chicken', 'journey', 'science', 'history',
    'alphabet', 'elephant', 'umbrella', 'sandwich', 'lantern', 'crescent', 'compass', 'diamond', 'island', 'thunder', 'blanket', 'brother', 'pyramid', 'desert', 'kangaroo', 'teacher',
    'garden', 'rocket', 'triangle', 'hospital', 'football', 'cricket', 'treasure', 'question', 'computer', 'birthday', 'dinosaur', 'adventure', 'fraction', 'grateful', 'patience', 'honesty',
    'kindness', 'mosque', 'minaret', 'charity', 'calendar', 'tortoise', 'squirrel', 'champion', 'strength', 'sunshine', 'airport', 'scissors'],
};

function jumbleQ(band) {
  const list = JUMBLE[band];
  const word = pick(list);
  let mixed;
  do mixed = shuffle([...word]).join(''); while (mixed === word);
  const key = w => [...w].sort().join('');
  const same = list.filter(w => w.length === word.length && key(w) !== key(word)); // never another word made of the same letters
  const wrong = shuffle(same.length >= 3 ? same : list.filter(w => key(w) !== key(word))).slice(0, 3);
  return { prompt: `Unscramble:  ${mixed.toUpperCase().split('').join(' ')}`, say: SAY.jumble, options: [word, ...wrong], answer: word };
}

/* ---------- Making a batch ---------- */
const MAKERS = {
  explorer: [nextQ, shapesQ, oddQ, pairQ, jumbleQ],
  champion: [nextQ, oddQ, oddQ, pairQ, jumbleQ],
};

/** A batch of puzzles, at least n, with no two the same. */
export function makeTeasers(band, n) {
  const makers = MAKERS[band];
  const out = new Map();
  for (let i = 0; out.size < n && i < n * 20; i++) {
    const q = makers[i % makers.length](band);
    out.set(q.prompt, q);
  }
  return [...out.values()];
}


/* Every line Brain Teasers can speak, for recording (tools/voice-lines.js). */
export const TEASER_LINES = [
  ...Object.values(SAY),
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 25].map(d => `Each number goes up by ${d}.`),
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(d => `Each number goes down by ${d}.`),
  'Each number is doubled.', 'Each number is multiplied by 3.', 'They are square numbers.', 'The gap grows by one each time.',
  'Each number is the two numbers before it added together.', 'Each number is halved.',
  ...Object.values(GROUPS).filter(g => !g.oddOnly).map(g => oddWhy(g.name)),
  ...[...NUM_GROUPS.explorer, ...NUM_GROUPS.champion].map(g => oddWhy(g.name)),
  'Your brain is getting stronger!',
];
