/* =========================================================
   topic-bank.js: question makers for the maths topic games
   (Measure It, Map Maker, Graph Detective, Shape Builder,
   Fraction Line). See maths-topics.js for the games.

   TOPICS[gameId][stage] is a list of makers. Each maker returns
     { code, prompt, answer, options, explain?, svg? | pic? }
   where code is the NSW syllabus outcome the question practises
   and svg is a picture drawn as an SVG string.
   Questions are made fresh each game, so they rarely repeat.
   They are read out by the tablet voice (no recorded clips).

   No imports: this file also runs in node (tools/topics-test.mjs).
   ========================================================= */

const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const pick = list => list[rand(0, list.length - 1)];
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const some = (list, n) => shuffle(list).slice(0, n);
const cap = s => s[0].toUpperCase() + s.slice(1);
const num = n => n.toLocaleString('en-AU');
const an = s => `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s}`;

/* A question: the right answer plus up to `n - 1` different wrong ones. */
function Q(code, prompt, answer, wrong, explain, extra = {}) {
  const right = String(answer);
  const n = extra.n || 4;
  const others = [...new Set(wrong.map(String))].filter(w => w !== right).slice(0, n - 1);
  const { n: _n, ...rest } = extra;
  return { code, prompt, answer: right, options: shuffle([right, ...others]), explain, ...rest };
}
/* Wrong numbers near the right one (never below min), with an optional unit. */
function near(answer, spread = 3, min = 0, unit = '') {
  const set = new Set();
  for (let guard = 0; set.size < 3 && guard < 200; guard++) {
    const x = answer + rand(-spread, spread);
    if (x >= min && x !== answer) set.add(x);
  }
  return [...set].map(x => x + unit);
}

/* ---------- pictures ---------- */
const INK = '#1f3a4d', GRID = '#b9c9d6';
const COLOURS = [['🔴 Red', '#e5484d'], ['🔵 Blue', '#3b82f6'], ['🟢 Green', '#30a46c'], ['🟡 Yellow', '#f5c400'], ['🟣 Purple', '#8e4ec6']];
const svg = (w, h, body, label) =>
  `<svg class="topic-pic" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><rect width="${w}" height="${h}" rx="14" fill="#fff"/>${body}</svg>`;
const text = (x, y, s, size = 18, more = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="${INK}" font-weight="700" ${more}>${s}</text>`;
const line = (x1, y1, x2, y2, c = INK, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

/* A grid of emoji. cells: rows of emoji ('' = empty). opts.cols / opts.rows: labels. */
function gridPic(cells, { cols, rows, size = 56, compass = false } = {}) {
  const R = cells.length, C = cells[0].length, pad = 34;
  const w = C * size + pad * 2 + (compass ? 60 : 0), h = R * size + pad * 2;
  let b = '';
  for (let r = 0; r <= R; r++) b += line(pad, pad + r * size, pad + C * size, pad + r * size, GRID, 2);
  for (let c = 0; c <= C; c++) b += line(pad + c * size, pad, pad + c * size, pad + R * size, GRID, 2);
  cells.forEach((row, r) => row.forEach((e, c) => { if (e) b += text(pad + c * size + size / 2, pad + r * size + size / 2, e, size * 0.6); }));
  cols?.forEach((l, c) => { b += text(pad + c * size + size / 2, pad + R * size + 17, l, 18); });
  rows?.forEach((l, r) => { b += text(17, pad + r * size + size / 2, l, 18); });
  if (compass) {
    const x = pad * 2 + C * size + 14;
    b += line(x, 78, x, 34) + `<path d="M${x - 9} 44 L${x} 26 L${x + 9} 44 Z" fill="${INK}"/>` + text(x, 96, 'N', 22);
  }
  return svg(w, h, b, 'A grid map');
}

/* A column graph. data: [[label, value]]. step: the gap between scale lines. */
function columnGraph(data, step, title) {
  const top = Math.ceil(Math.max(...data.map(d => d[1])) / step) * step;
  const w = 90 + data.length * 80, h = 290, x0 = 62, y0 = 232, H = 180;
  let b = text(w / 2, 20, title, 17);
  for (let v = 0; v <= top; v += step) {
    const y = y0 - (v / top) * H;
    b += line(x0, y, w - 16, y, GRID, 1.5) + text(x0 - 22, y, v, 15);
  }
  data.forEach(([label, v], i) => {
    const x = x0 + 18 + i * 80, bh = (v / top) * H;
    b += `<rect x="${x}" y="${y0 - bh}" width="46" height="${bh}" fill="${COLOURS[i % COLOURS.length][1]}" rx="4"/>` + text(x + 23, y0 + 24, label, 24);
  });
  b += line(x0, y0, w - 16, y0) + line(x0, y0, x0, y0 - H - 8);
  return svg(w, h, b, title);
}

/* A picture graph: one row of pictures for each thing. key: what one picture means. */
function pictureGraph(data, key) {
  const most = Math.max(...data.map(d => Math.ceil(d[2])));
  const w = Math.max(300, 50 + most * 44), rowH = 54, h = data.length * rowH + (key ? 46 : 12);
  let b = '';
  data.forEach(([e, , n], r) => {
    const y = 8 + r * rowH + rowH / 2;
    for (let i = 0; i < Math.floor(n); i++) b += text(40 + i * 44, y, e, 32);
    // Half a picture: the left half only.
    if (n % 1) b += `<svg x="${18 + Math.floor(n) * 44}" y="${y - 22}" width="22" height="44" viewBox="0 0 22 44">${text(22, 22, e, 32)}</svg>`;
    b += line(10, 8 + (r + 1) * rowH, w - 10, 8 + (r + 1) * rowH, GRID, 1.5);
  });
  if (key) b += text(w / 2, h - 20, key, 17);
  return svg(w, h, b, 'A picture graph');
}

/* A number line from 0 to `whole` wholes, cut into `d` parts each, with a dot at part k. */
function numberLine(whole, d, k) {
  const w = 520, x0 = 40, x1 = 480, y = 64, n = whole * d;
  let b = line(x0, y, x1, y);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (i / n) * (x1 - x0), big = i % d === 0;
    b += line(x, y - (big ? 16 : 9), x, y + (big ? 16 : 9), INK, big ? 3 : 2);
    if (big) b += text(x, y + 36, i / d, 20);
  }
  b += `<circle cx="${x0 + (k / n) * (x1 - x0)}" cy="${y}" r="11" fill="#e5484d" stroke="#fff" stroke-width="3"/>`;
  return svg(w, 120, b, 'A number line with a red dot');
}

/* A bar cut into d equal parts with the first k coloured. */
function fractionBar(d, k) {
  const w = 480, pw = 440 / d;
  let b = '';
  for (let i = 0; i < d; i++) b += `<rect x="${20 + i * pw}" y="24" width="${pw}" height="64" fill="${i < k ? '#f5a524' : '#fff'}" stroke="${INK}" stroke-width="3"/>`;
  return svg(w, 112, b, `A bar cut into ${d} equal parts`);
}

/* A ruler in whole centimetres with a coloured strip from 0 to n. */
function rulerPic(n, max = 12) {
  const w = 520, x0 = 30, u = 460 / max;
  let b = `<rect x="${x0}" y="20" width="${n * u}" height="26" rx="6" fill="#30a46c"/><rect x="${x0 - 12}" y="58" width="${max * u + 24}" height="58" rx="8" fill="#ffe9a8" stroke="${INK}" stroke-width="2"/>`;
  for (let i = 0; i <= max; i++) b += line(x0 + i * u, 58, x0 + i * u, 78, INK, 2) + text(x0 + i * u, 96, i, 16);
  return svg(w, 130, b, 'A ruler measuring a strip');
}

/* An angle of deg degrees. */
function anglePic(deg) {
  const cx = 150, cy = 170, r = 130, a = (deg * Math.PI) / 180;
  const x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
  const arc = `<path d="M${cx + 38} ${cy} A38 38 0 ${deg > 180 ? 1 : 0} 0 ${cx + 38 * Math.cos(a)} ${cy - 38 * Math.sin(a)}" fill="none" stroke="#e5484d" stroke-width="4"/>`;
  return svg(300, deg > 180 ? 320 : 200, arc + line(cx, cy, cx + r, cy, INK, 5) + line(cx, cy, x, y, INK, 5), 'An angle');
}

/* Flat shapes, drawn in a 200 x 160 box. */
const poly = (n, r = 66, turn = -90) => Array.from({ length: n }, (_, i) => {
  const a = ((turn + (i * 360) / n) * Math.PI) / 180;
  return `${(100 + r * Math.cos(a)).toFixed(1)},${(82 + r * Math.sin(a)).toFixed(1)}`;
}).join(' ');
const SHAPES = {
  circle: '<circle cx="100" cy="80" r="62"/>',
  square: '<rect x="42" y="22" width="116" height="116"/>',
  rectangle: '<rect x="20" y="42" width="160" height="78"/>',
  triangle: `<polygon points="${poly(3, 74)}"/>`,
  pentagon: `<polygon points="${poly(5)}"/>`,
  hexagon: `<polygon points="${poly(6, 68, 0)}"/>`,
  octagon: `<polygon points="${poly(8, 68, 22.5)}"/>`,
  rhombus: '<polygon points="100,14 160,80 100,146 40,80"/>',
  trapezium: '<polygon points="62,34 138,34 180,128 20,128"/>',
  parallelogram: '<polygon points="62,36 184,36 138,126 16,126"/>',
  kite: '<polygon points="100,12 148,62 100,150 52,62"/>',
};
const shapePic = (name, fill = '#7cc4f5') =>
  svg(200, 160, `<g fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${SHAPES[name]}</g>`, 'A flat shape');

/* Squares on a grid. cells(r, c) says which squares are coloured. */
function areaPic(R, C, cells, size = 34) {
  let b = '';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    b += `<rect x="${16 + c * size}" y="${16 + r * size}" width="${size}" height="${size}" fill="${cells(r, c) ? '#8fd6a3' : '#fff'}" stroke="${GRID}" stroke-width="1.5"/>`;
  }
  return svg(C * size + 32, R * size + 32, b, 'A shape on a square grid');
}

/* ---------- things to ask about ---------- */
const ANIMALS = [['🐱', 'cat'], ['🐶', 'dog'], ['🐰', 'rabbit'], ['🐢', 'turtle'], ['🐦', 'bird'], ['🐟', 'fish'], ['🐝', 'bee'], ['🦆', 'duck'], ['🐸', 'frog'], ['🐴', 'horse'], ['🐑', 'sheep'], ['🦋', 'butterfly']];
const FRUIT = [['🍎', 'apples'], ['🍌', 'bananas'], ['🍊', 'oranges'], ['🍓', 'strawberries'], ['🍇', 'grapes'], ['🍉', 'watermelons'], ['🍐', 'pears']];
const PLACES = [['🕌', 'mosque'], ['🏫', 'school'], ['🏠', 'house'], ['🌳', 'park'], ['🏪', 'shop'], ['⚽', 'soccer field'], ['🏥', 'hospital'], ['📚', 'library']];
const SURVEYS = [
  ['Favourite sport', [['⚽', 'soccer'], ['🏏', 'cricket'], ['🏀', 'basketball'], ['🏊', 'swimming'], ['🎾', 'tennis']]],
  ['Favourite fruit', [['🍎', 'apple'], ['🍌', 'banana'], ['🍊', 'orange'], ['🍓', 'strawberry'], ['🍇', 'grapes']]],
  ['Pets at home', [['🐱', 'cat'], ['🐶', 'dog'], ['🐟', 'fish'], ['🐦', 'bird'], ['🐰', 'rabbit']]],
  ['How we get to school', [['🚗', 'car'], ['🚌', 'bus'], ['🚲', 'bike'], ['🚶', 'walking'], ['🚆', 'train']]],
];
const both = ([e, name]) => `${e} ${cap(name)}`;
const different = (n, lo, hi) => some(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), n);

/* =========================================================
   Measure It: length, mass, capacity and angles
   ========================================================= */
const HEAVY = [[['🪶', 'feather'], ['🐜', 'ant'], ['🍃', 'leaf'], ['🎈', 'balloon'], ['📎', 'paper clip']],
  [['🐈', 'cat'], ['🍉', 'watermelon'], ['🪑', 'chair'], ['🎒', 'school bag'], ['🚲', 'bike']],
  [['🐘', 'elephant'], ['🚗', 'car'], ['🚌', 'bus'], ['🐋', 'whale'], ['🚜', 'tractor']]];
const HOLDS = [['🥄', 'spoon'], ['☕', 'cup'], ['🍶', 'bottle'], ['🪣', 'bucket'], ['🛁', 'bath'], ['🏊', 'swimming pool']];

function compareLengths() {
  const cols = some(COLOURS, 3), lens = different(3, 3, 10), longest = Math.random() < 0.5;
  const b = cols.map(([, c], i) => `<rect x="20" y="${18 + i * 44}" width="${lens[i] * 36}" height="26" rx="8" fill="${c}"/>`).join('');
  const want = longest ? Math.max(...lens) : Math.min(...lens);
  return Q('MAE-GM-02', `Which ribbon is the ${longest ? 'longest' : 'shortest'}?`, cols[lens.indexOf(want)][0], cols.map(c => c[0]), null,
    { svg: svg(400, 150, b, 'Three ribbons'), n: 3 });
}
function compareMass() {
  const three = HEAVY.map(pick), heaviest = Math.random() < 0.5;
  const right = three[heaviest ? 2 : 0];
  return Q('MAE-NSM-01', `Which is the ${heaviest ? 'heaviest' : 'lightest'}?`, both(right), three.map(both),
    `The ${right[1]} is the ${heaviest ? 'heaviest' : 'lightest'}.`, { pic: shuffle(three).map(t => t[0]).join(' '), n: 3 });
}
function compareCapacity() {
  const idx = different(3, 0, HOLDS.length - 1).sort((a, b) => a - b), most = Math.random() < 0.5;
  const right = HOLDS[idx[most ? 2 : 0]];
  return Q('MAE-3DS-02', `Which holds the ${most ? 'most' : 'least'} water?`, both(right), idx.map(i => both(HOLDS[i])),
    `The ${right[1]} holds the ${most ? 'most' : 'least'}.`, { pic: shuffle(idx).map(i => HOLDS[i][0]).join(' '), n: 3 });
}

const LONG_THINGS = [['a bus', 'metres'], ['a soccer field', 'metres'], ['a swimming pool', 'metres'], ['a house', 'metres'], ['a classroom', 'metres'],
  ['a pencil', 'centimetres'], ['your finger', 'centimetres'], ['a book', 'centimetres'], ['a spoon', 'centimetres'], ['a shoe', 'centimetres']];
function readRuler() {
  const n = rand(2, 11), thing = pick(['strip', 'ribbon', 'pencil', 'straw']);
  return Q('MA1-GM-02', `How long is the green ${thing}?`, `${n} cm`, near(n, 2, 1, ' cm'), `It ends at ${n} on the ruler, so it is ${n} centimetres long.`, { svg: rulerPic(n), n: 3 });
}
function lengthUnit() {
  const [thing, unit] = pick(LONG_THINGS);
  return Q('MA1-GM-02', `Which is best for measuring the length of ${thing}?`, cap(unit), ['Centimetres', 'Metres', 'Kilograms'],
    unit === 'metres' ? 'Metres are for long things.' : 'Centimetres are for small things.', { pic: '📏', n: 3 });
}
function balanceBlocks() {
  const [a, b] = some(FRUIT, 2), [x, y] = different(2, 3, 12);
  const one = n => n.replace(/(ies|s)$/, m => (m === 'ies' ? 'y' : ''));
  if (Math.random() < 0.5) {
    const right = x > y ? a : b;
    return Q('MA1-NSM-01', `The ${one(a[1])} balances ${x} blocks. The ${one(b[1])} balances ${y} blocks. Which is heavier?`,
      `${right[0]} ${cap(one(right[1]))}`, [a, b].map(t => `${t[0]} ${cap(one(t[1]))}`).concat('They are the same'),
      `${Math.max(x, y)} blocks is more than ${Math.min(x, y)} blocks.`, { pic: '⚖️', n: 3 });
  }
  return Q('MA1-NSM-01', `One ${one(a[1])} balances ${x} blocks. How many blocks balance 2 ${a[1]}?`, 2 * x, near(2 * x, 3, 1), `${x} + ${x} = ${2 * x}.`, { pic: `⚖️ ${a[0]}${a[0]}`, n: 3 });
}
function cupsCapacity() {
  const [x, y] = different(2, 2, 10).sort((p, q) => q - p);
  return pick([
    () => Q('MA1-3DS-02', `A jug fills ${x} cups. A bottle fills ${y} cups. How many more cups does the jug fill?`, x - y, near(x - y, 2, 0), `${x} − ${y} = ${x - y}.`, { pic: '🫗 🥤', n: 3 }),
    () => Q('MA1-3DS-02', `A teapot fills ${y} cups. How many cups do 2 teapots fill?`, 2 * y, near(2 * y, 3, 1), `${y} + ${y} = ${2 * y}.`, { pic: '🫖 🫖', n: 3 }),
    () => Q('MA1-3DS-02', `A bucket holds ${x} cups of water. A bowl holds ${y} cups. Which holds more?`, '🪣 Bucket', ['🪣 Bucket', '🥣 Bowl', 'They are the same'], `${x} cups is more than ${y} cups.`, { pic: '🪣 🥣', n: 3 }),
  ])();
}

function convertLength2() {
  return pick([
    () => { const n = rand(2, 30); return Q('MA2-GM-02', `${n} cm = ? mm`, `${n * 10} mm`, [`${num(n * 100)} mm`, `${n} mm`, `${n * 10 + 10} mm`, `${n + 10} mm`], 'There are 10 millimetres in 1 centimetre.', { pic: '📏' }); },
    () => { const n = rand(2, 9); return Q('MA2-GM-02', `${n} m = ? cm`, `${n * 100} cm`, [`${n * 10} cm`, `${num(n * 1000)} cm`, `${n + 100} cm`, `${n * 100 + 100} cm`], 'There are 100 centimetres in 1 metre.', { pic: '📏' }); },
    () => { const m = rand(1, 4), c = rand(1, 9) * 5 + rand(1, 4); return Q('MA2-GM-02', `A rope is ${m} m and ${c} cm long. How many centimetres is that?`, `${m * 100 + c} cm`, [`${m * 10 + c} cm`, `${m + c} cm`, `${num(m * 1000 + c)} cm`, `${m * 100 + c + 10} cm`], `${m} m is ${m * 100} cm, plus ${c} cm.`, { pic: '🪢' }); },
    () => { const n = rand(2, 20) * 10; return Q('MA2-GM-02', `${n} mm = ? cm`, `${n / 10} cm`, [`${n} cm`, `${num(n * 10)} cm`, `${n / 10 + 1} cm`, `${n / 10 + 10} cm`], '10 millimetres make 1 centimetre.', { pic: '📏' }); },
  ])();
}
const ABOUT_MASS = [['an apple', '150 g', ['15 kg', '2 g', '150 kg']], ['a newborn baby', '3 kg', ['3 g', '300 kg', '30 g']], ['a bag of rice', '1 kg', ['1 g', '100 kg', '10 g']],
  ['a pencil', '10 g', ['10 kg', '1 kg', '500 g']], ['a 9 year old child', '30 kg', ['30 g', '3 kg', '300 kg']], ['a loaf of bread', '700 g', ['7 g', '70 kg', '7 kg']],
  ['an egg', '60 g', ['6 kg', '600 g', '60 kg']], ['a watermelon', '5 kg', ['5 g', '50 g', '500 kg']]];
function mass2() {
  return pick([
    () => { const n = rand(2, 9); return Q('MA2-NSM-01', `${n} kg = ? g`, `${num(n * 1000)} g`, [`${n * 100} g`, `${n * 10} g`, `${num(n * 1000 + 1000)} g`, `${num(n * 10000)} g`], 'There are 1,000 grams in 1 kilogram.', { pic: '⚖️' }); },
    () => { const n = rand(1, 6); return Q('MA2-NSM-01', `How many grams is ${n} and a half kilograms?`, `${num(n * 1000 + 500)} g`, [`${n * 100 + 50} g`, `${num(n * 1000 + 50)} g`, `${num(n * 1000 + 5)} g`, `${num((n + 1) * 1000 + 500)} g`], `${n} kg is ${num(n * 1000)} g, and half a kilogram is 500 g.`, { pic: '⚖️' }); },
    () => { const k = rand(1, 4), g = pick([250, 500, 750, 1250, 1500, 2500, 3500, 4500].filter(x => x !== k * 1000)); const more = g > k * 1000; return Q('MA2-NSM-01', `Which is heavier: ${k} kg or ${num(g)} g?`, more ? `${num(g)} g` : `${k} kg`, [`${k} kg`, `${num(g)} g`, 'They are the same'], `${k} kg is ${num(k * 1000)} g.`, { pic: '⚖️', n: 3 }); },
    () => { const [thing, a, wrong] = pick(ABOUT_MASS); return Q('MA2-NSM-01', `About how heavy is ${thing}?`, a, wrong, null, { pic: '⚖️' }); },
  ])();
}
function capacity2() {
  return pick([
    () => { const n = rand(2, 9); return Q('MA2-3DS-02', `${n} L = ? mL`, `${num(n * 1000)} mL`, [`${n * 100} mL`, `${n * 10} mL`, `${num(n * 1000 + 1000)} mL`, `${num(n * 10000)} mL`], 'There are 1,000 millilitres in 1 litre.', { pic: '🧃' }); },
    () => { const [ml, n] = pick([[250, 4], [500, 2], [200, 5], [100, 10], [125, 8]]); return Q('MA2-3DS-02', `A cup holds ${ml} mL. How many cups fill a 1 litre jug?`, n, near(n, 3, 1), `${n} × ${ml} mL = 1,000 mL, which is 1 litre.`, { pic: '🥤' }); },
    () => { const l = rand(1, 3), ml = pick([1500, 2500, 750, 3500, 500, 1250].filter(x => x !== l * 1000)); const more = ml > l * 1000; return Q('MA2-3DS-02', `Which holds more: ${l} L or ${num(ml)} mL?`, more ? `${num(ml)} mL` : `${l} L`, [`${l} L`, `${num(ml)} mL`, 'They are the same'], `${l} L is ${num(l * 1000)} mL.`, { pic: '🧃', n: 3 }); },
  ])();
}
function rightAngle() {
  const d = pick([25, 40, 60, 75, 90, 90, 110, 130, 155]);
  const a = d < 90 ? 'Smaller than a right angle' : d === 90 ? 'A right angle' : 'Bigger than a right angle';
  return Q('MA2-GM-03', 'Look at this angle. Which one is it?', a, ['Smaller than a right angle', 'A right angle', 'Bigger than a right angle'],
    'A right angle is a square corner, like the corner of a book.', { svg: anglePic(d), n: 3 });
}

function length3() {
  return pick([
    () => { const k = rand(11, 95) / 10; return Q('MA3-GM-02', `${k} km = ? m`, `${num(k * 1000)} m`, [`${num(k * 100)} m`, `${num(k * 10)} m`, `${num(k * 10000)} m`, `${num(k * 1000 + 1000)} m`], 'There are 1,000 metres in 1 kilometre.', { pic: '🛣️' }); },
    () => { const m = rand(12, 98) * 100; return Q('MA3-GM-02', `${num(m)} m = ? km`, `${m / 1000} km`, [`${m / 100} km`, `${m / 10000} km`, `${m / 1000 + 1} km`, `${m / 10} km`], 'Divide by 1,000 to change metres to kilometres.', { pic: '🛣️' }); },
    () => { const s = rand(3, 25) / 2, sides = pick([[3, 'equilateral triangle'], [4, 'square'], [5, 'regular pentagon'], [6, 'regular hexagon']]); return Q('MA3-GM-02', `A ${sides[1]} has sides ${s} m long. What is its perimeter?`, `${s * sides[0]} m`, [`${s * sides[0] + s} m`, `${s * sides[0] - s} m`, `${s * s} m`, `${s + sides[0]} m`], `${sides[0]} equal sides: ${sides[0]} × ${s} = ${s * sides[0]} m.`, { pic: '📐' }); },
    () => { const laps = rand(3, 9), lap = pick([400, 250, 800, 1500]); return Q('MA3-GM-02', `A running track is ${num(lap)} m around. How far is ${laps} laps, in kilometres?`, `${(laps * lap) / 1000} km`, [`${(laps * lap) / 100} km`, `${(laps * lap) / 10000} km`, `${((laps + 1) * lap) / 1000} km`, `${num(laps * lap)} km`], `${laps} × ${num(lap)} = ${num(laps * lap)} m.`, { pic: '🏃' }); },
  ])();
}
const MASS_UNITS = [['a truck', 'Tonnes'], ['an elephant', 'Tonnes'], ['a ship', 'Tonnes'], ['a dog', 'Kilograms'], ['a bag of potatoes', 'Kilograms'], ['a bicycle', 'Kilograms'], ['a letter', 'Grams'], ['a strawberry', 'Grams'], ['a teaspoon of sugar', 'Grams']];
function mass3() {
  return pick([
    () => { const k = rand(11, 95) / 10; return Q('MA3-NSM-01', `${k} kg = ? g`, `${num(k * 1000)} g`, [`${num(k * 100)} g`, `${num(k * 10)} g`, `${num(k * 10000)} g`, `${num(k * 1000 + 100)} g`], 'Multiply by 1,000 to change kilograms to grams.', { pic: '⚖️' }); },
    () => { const g = rand(3, 98) * 50; return Q('MA3-NSM-01', `${num(g)} g = ? kg`, `${g / 1000} kg`, [`${g / 100} kg`, `${g / 10} kg`, `${g / 1000 + 1} kg`, `${g / 10000} kg`], 'Divide by 1,000 to change grams to kilograms.', { pic: '⚖️' }); },
    () => { const t = rand(2, 12); return Q('MA3-NSM-01', `${t} tonnes = ? kg`, `${num(t * 1000)} kg`, [`${num(t * 100)} kg`, `${t * 10} kg`, `${num(t * 10000)} kg`, `${num(t * 1000 + 1000)} kg`], 'There are 1,000 kilograms in 1 tonne.', { pic: '🚛' }); },
    () => { const [thing, unit] = pick(MASS_UNITS); return Q('MA3-NSM-01', `Which unit is best for the mass of ${thing}?`, unit, ['Tonnes', 'Kilograms', 'Grams', 'Litres'], null, { pic: '⚖️' }); },
  ])();
}
function volume3() {
  return pick([
    () => { const [l, w, h] = [rand(2, 9), rand(2, 6), rand(2, 5)]; return Q('MA3-3DS-02', `A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`, `${l * w * h} cm³`, [`${l + w + h} cm³`, `${l * w} cm³`, `${l * w * h + l} cm³`, `${2 * (l * w + w * h + l * h)} cm³`], `Volume = length × width × height = ${l} × ${w} × ${h} = ${l * w * h} cubic centimetres.`, { pic: '📦' }); },
    () => { const ml = rand(5, 95) * 50; return Q('MA3-3DS-02', `${num(ml)} mL = ? L`, `${ml / 1000} L`, [`${ml / 100} L`, `${ml / 10} L`, `${ml / 10000} L`, `${ml / 1000 + 1} L`], 'Divide by 1,000 to change millilitres to litres.', { pic: '🧃' }); },
    () => { const n = rand(2, 9) * 50; return Q('MA3-3DS-02', `A box with a volume of ${n} cm³ is filled with water. How many millilitres does it hold?`, `${n} mL`, [`${num(n * 10)} mL`, `${n / 10} mL`, `${num(n * 1000)} mL`, `${num(n * 100)} mL`], '1 cubic centimetre holds exactly 1 millilitre.', { pic: '🧊' }); },
    () => { const per = pick([250, 200, 500, 125]), l = rand(2, 5); return Q('MA3-3DS-02', `How many ${per} mL glasses can you fill from a ${l} L bottle?`, (l * 1000) / per, near((l * 1000) / per, 4, 1), `${l} L is ${num(l * 1000)} mL. ${num(l * 1000)} ÷ ${per} = ${(l * 1000) / per}.`, { pic: '🥛' }); },
  ])();
}
const ANGLE_NAMES = ['Acute', 'Right', 'Obtuse', 'Straight', 'Reflex'];
const angleName = d => (d < 90 ? 'Acute' : d === 90 ? 'Right' : d < 180 ? 'Obtuse' : d === 180 ? 'Straight' : 'Reflex');
function angles3() {
  return pick([
    () => { const d = pick([20, 35, 50, 65, 80, 90, 100, 115, 140, 165, 180, 200, 250, 300]); return Q('MA3-GM-03', `What kind of angle is ${d}°?`, angleName(d), ANGLE_NAMES, 'Acute is less than 90°. Obtuse is between 90° and 180°. Reflex is more than 180°.', { svg: anglePic(d) }); },
    () => { const a = rand(4, 32) * 5; return Q('MA3-GM-03', `Two angles sit together on a straight line. One is ${a}°. What is the other?`, `${180 - a}°`, [`${90 - a > 0 ? 90 - a : a + 10}°`, `${360 - a}°`, `${180 - a + 10}°`, `${a}°`], `Angles on a straight line add to 180°. 180 − ${a} = ${180 - a}.`, { pic: '📐' }); },
    () => { const a = rand(3, 16) * 5; return Q('MA3-GM-03', `Two angles make a right angle together. One is ${a}°. What is the other?`, `${90 - a}°`, [`${180 - a}°`, `${90 - a + 5}°`, `${90 + a}°`, `${a}°`].filter(x => x !== `${90 - a}°`), `A right angle is 90°. 90 − ${a} = ${90 - a}.`, { pic: '📐' }); },
    () => { const a = rand(6, 34) * 5; return Q('MA3-GM-03', `Angles around a point add to 360°. One angle is ${a}°. What is the rest of the turn?`, `${360 - a}°`, [`${180 - a > 0 ? 180 - a : a + 20}°`, `${360 - a - 10}°`, `${360 + a}°`, `${a}°`], `360 − ${a} = ${360 - a}.`, { pic: '🔄' }); },
  ])();
}

/* =========================================================
   Map Maker: position, grid maps and coordinates
   ========================================================= */
function stackPosition() {
  const three = some(ANIMALS, 3);
  const [where, i] = pick([['on top', 0], ['in the middle', 1], ['at the bottom', 2], ['on top', 0], ['at the bottom', 2]]);
  return Q('MAE-GM-01', `Which animal is ${where}?`, both(three[i]), three.map(both), `The ${three[i][1]} is ${where}.`,
    { svg: gridPic(three.map(a => [a[0]]), { size: 64 }), n: 3 });
}
function nextToPosition() {
  const three = some(ANIMALS, 3);
  const [word, from, to] = pick([['above', 1, 0], ['under', 1, 2], ['above', 2, 1], ['under', 0, 1]]);
  return Q('MAE-GM-01', `Which animal is just ${word} the ${three[from][1]}?`, both(three[to]), three.map(both), `The ${three[to][1]} is ${word} the ${three[from][1]}.`,
    { svg: gridPic(three.map(a => [a[0]]), { size: 64 }), n: 3 });
}

function grid3() {
  const nine = some(ANIMALS, 9), cells = [0, 1, 2].map(r => nine.slice(r * 3, r * 3 + 3).map(a => a[0]));
  const at = (r, c) => nine[r * 3 + c];
  return { nine, cells, at };
}
const MOVES = [['above', -1, 0], ['below', 1, 0], ['to the left of', 0, -1], ['to the right of', 0, 1]];
function neighbour() {
  const { nine, cells, at } = grid3();
  const [word, dr, dc] = pick(MOVES);
  let r, c;
  do { r = rand(0, 2); c = rand(0, 2); } while (r + dr < 0 || r + dr > 2 || c + dc < 0 || c + dc > 2);
  const right = at(r + dr, c + dc);
  return Q('MA1-GM-01', `What is just ${word} the ${at(r, c)[1]}?`, both(right), [right, ...some(nine.filter(a => a !== right && a !== at(r, c)), 3)].map(both),
    `The ${right[1]} is ${word} the ${at(r, c)[1]}.`, { svg: gridPic(cells) });
}
function followSteps() {
  const { nine, cells, at } = grid3();
  let r, c, dr, dc;
  do { r = rand(0, 2); c = rand(0, 2); dr = rand(-2, 2); dc = rand(-2, 2); } while (!dr || !dc || r + dr < 0 || r + dr > 2 || c + dc < 0 || c + dc > 2);
  const steps = n => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'square' : 'squares'}`;
  const right = at(r + dr, c + dc);
  return Q('MA1-GM-01', `Start at the ${at(r, c)[1]}. Go ${steps(dc)} ${dc > 0 ? 'right' : 'left'}, then ${steps(dr)} ${dr > 0 ? 'down' : 'up'}. What do you find?`,
    both(right), [right, ...some(nine.filter(a => a !== right && a !== at(r, c)), 3)].map(both), null, { svg: gridPic(cells) });
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
/* A 5 x 5 town map. Row 1 is at the bottom, like a real grid map. */
function town() {
  const spots = some(Array.from({ length: 25 }, (_, i) => i), 5), places = some(PLACES, 5);
  const cells = Array.from({ length: 5 }, () => Array(5).fill(''));
  const where = places.map((p, i) => { const r = Math.floor(spots[i] / 5), c = spots[i] % 5; cells[r][c] = p[0]; return { p, r, c, ref: LETTERS[c] + (5 - r) }; });
  return { where, pic: gridPic(cells, { cols: LETTERS, rows: [5, 4, 3, 2, 1], size: 50, compass: true }) };
}
const refOf = (r, c) => LETTERS[c] + (5 - r);
function gridRef() {
  const { where, pic } = town(), t = pick(where);
  const others = where.filter(x => x !== t);
  return Math.random() < 0.5
    ? Q('MA2-GM-01', `What is at ${t.ref} on the map?`, both(t.p), where.map(x => both(x.p)), `Find ${t.ref[0]} along the bottom, then go up to ${t.ref[1]}.`, { svg: pic })
    : Q('MA2-GM-01', `Where is the ${t.p[1]} on the map?`, t.ref, [...others.map(x => x.ref), refOf(t.c, 4 - (4 - t.r)), refOf(t.r, (t.c + 1) % 5)], 'Say the letter along the bottom first, then the number up the side.', { svg: pic });
}
const COMPASS = [['north', -1, 0], ['south', 1, 0], ['east', 0, 1], ['west', 0, -1]];
function compassWalk() {
  const { where, pic } = town(), t = pick(where);
  let dir, n;
  do { dir = pick(COMPASS); n = rand(1, 3); } while (t.r + dir[1] * n < 0 || t.r + dir[1] * n > 4 || t.c + dir[2] * n < 0 || t.c + dir[2] * n > 4);
  const r = t.r + dir[1] * n, c = t.c + dir[2] * n;
  return Q('MA2-GM-01', `Start at the ${t.p[1]}. Go ${n} ${n === 1 ? 'square' : 'squares'} ${dir[0]}. Where are you?`, refOf(r, c),
    [refOf(t.r - dir[1] * n < 0 || t.r - dir[1] * n > 4 ? t.r : t.r - dir[1] * n, t.c - dir[2] * n < 0 || t.c - dir[2] * n > 4 ? t.c : t.c - dir[2] * n), refOf((r + 1) % 5, c), refOf(r, (c + 1) % 5), t.ref],
    'North is up the map, south is down, east is right and west is left.', { svg: pic });
}
function compassFact() {
  const [q, a] = pick([['The sun rises in the east. Which way is the opposite of east?', 'West'], ['Which direction is opposite to north?', 'South'], ['On most maps, which direction is at the top?', 'North'],
    ['You face north and turn right. Which way are you facing now?', 'East'], ['You face north and turn left. Which way are you facing now?', 'West'], ['You face south and turn all the way around to face the other way. Which way now?', 'North']]);
  return Q('MA2-GM-01', q, a, ['North', 'South', 'East', 'West'], null, { pic: '🧭' });
}

/* A coordinate grid from lo to hi on both axes, with lettered points. */
function plane(lo, hi, points) {
  const n = hi - lo, size = 300, pad = 34, u = size / n, X = x => pad + (x - lo) * u, Y = y => pad + (hi - y) * u;
  let b = '';
  for (let i = lo; i <= hi; i++) {
    b += line(X(i), Y(lo), X(i), Y(hi), GRID, 1.5) + line(X(lo), Y(i), X(hi), Y(i), GRID, 1.5);
    if (i !== 0 || lo === 0) b += text(X(i), Y(lo < 0 ? 0 : lo) + 15, i, 13) + (i !== lo || lo < 0 ? text(X(lo < 0 ? 0 : lo) - 14, Y(i), i, 13) : '');
  }
  b += line(X(lo), Y(lo < 0 ? 0 : lo), X(hi), Y(lo < 0 ? 0 : lo)) + line(X(lo < 0 ? 0 : lo), Y(lo), X(lo < 0 ? 0 : lo), Y(hi));
  b += text(X(hi) + 16, Y(lo < 0 ? 0 : lo), 'x', 16, 'font-style="italic"') + text(X(lo < 0 ? 0 : lo), Y(hi) - 16, 'y', 16, 'font-style="italic"');
  points.forEach(([name, x, y], i) => { b += `<circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="${COLOURS[i][1]}" stroke="#fff" stroke-width="2"/>` + text(X(x) + 15, Y(y) - 14, name, 18); });
  return svg(size + pad * 2, size + pad * 2, b, 'A coordinate grid');
}
const pt = (x, y) => `(${x}, ${y})`;
function coords(lo, hi) {
  const pts = [];
  for (let guard = 0; pts.length < 4 && guard < 300; guard++) {
    const x = rand(lo, hi - (lo < 0 ? 0 : 1)), y = rand(lo, hi - (lo < 0 ? 0 : 1));
    // x and y differ so swapping them is a real wrong answer; keep points apart.
    if (x !== y && x !== lo && y !== lo && (lo === 0 || (x && y)) && !pts.some(p => Math.abs(p[1] - x) + Math.abs(p[2] - y) < 2 || (p[1] === y && p[2] === x))) pts.push(['ABCD'[pts.length], x, y]);
  }
  const t = pick(pts), pic = plane(lo, hi, pts);
  const why = 'Go across first (x), then up or down (y).';
  return pick([
    () => Q('MA3-GM-01', `What are the coordinates of point ${t[0]}?`, pt(t[1], t[2]), [pt(t[2], t[1]), pt(t[1] + 1, t[2]), pt(t[1], t[2] - 1), pt(t[2], t[1] + 1)], why, { svg: pic }),
    () => Q('MA3-GM-01', `Which point is at ${pt(t[1], t[2])}?`, t[0], pts.map(p => p[0]), why, { svg: pic }),
    () => {
      let dx, dy;
      do { dx = rand(-3, 3); dy = rand(-3, 3); } while (!dx || !dy || t[1] + dx < lo || t[1] + dx > hi || t[2] + dy < lo || t[2] + dy > hi);
      const nx = t[1] + dx, ny = t[2] + dy;
      return Q('MA3-GM-01', `Point ${t[0]} moves ${Math.abs(dx)} ${dx > 0 ? 'right' : 'left'} and ${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}. Where is it now?`, pt(nx, ny),
        [[ny, nx], [t[1] - dx, t[2] - dy], [nx, t[2]], [t[1], ny], [nx - 1, ny], [nx, ny + 1], [nx + 1, ny]].filter(p => p.every(v => v >= lo && v <= hi)).map(p => pt(...p)), `Start at ${pt(t[1], t[2])}. Go across to ${nx}, then ${dy > 0 ? 'up' : 'down'} to ${ny}.`, { svg: pic });
    },
  ])();
}

/* =========================================================
   Graph Detective: data and chance
   ========================================================= */
function survey(n, lo, hi, scale = 1) {
  const [title, things] = pick(SURVEYS), chosen = some(things, n), counts = different(n, lo, hi);
  return { title, rows: chosen.map((t, i) => [t[0], t[1], counts[i] * scale]) };
}
const most = (rows, big = true) => rows.reduce((a, b) => ((big ? b[2] > a[2] : b[2] < a[2]) ? b : a));
function littleGraph() {
  const counts = different(3, 2, 6), rows = some(FRUIT, 3).map((f, i) => [f[0], f[1], counts[i]]), t = pick(rows), pic = pictureGraph(rows);
  return pick([
    () => Q('MAE-DATA-01', 'Which row has the most?', both(most(rows)), rows.map(both), null, { svg: pic, n: 3 }),
    () => Q('MAE-DATA-01', 'Which row has the fewest?', both(most(rows, false)), rows.map(both), null, { svg: pic, n: 3 }),
    () => Q('MAE-DATA-01', `Count the ${t[0]} ${t[1]}. How many are there?`, t[2], near(t[2], 2, 1), `There are ${t[2]} ${t[1]}.`, { svg: pic, n: 3 }),
  ])();
}
function pictureGraph1() {
  const { title, rows } = survey(3, 2, 9), [a, b] = some(rows, 2), pic = pictureGraph(rows, `${title}: each picture is 1 child`);
  const total = rows.reduce((s, r) => s + r[2], 0);
  return pick([
    () => Q('MA1-DATA-01', `How many children chose ${a[0]} ${a[1]}?`, a[2], near(a[2], 2, 1), null, { svg: pic, n: 3 }),
    () => Q('MA1-DATA-02', `How many more chose ${a[2] > b[2] ? a[0] + ' ' + a[1] : b[0] + ' ' + b[1]} than ${a[2] > b[2] ? b[0] + ' ' + b[1] : a[0] + ' ' + a[1]}?`, Math.abs(a[2] - b[2]), near(Math.abs(a[2] - b[2]), 2, 0), `${Math.max(a[2], b[2])} − ${Math.min(a[2], b[2])} = ${Math.abs(a[2] - b[2])}.`, { svg: pic, n: 3 }),
    () => Q('MA1-DATA-02', 'How many children were asked altogether?', total, near(total, 3, 1), `${rows.map(r => r[2]).join(' + ')} = ${total}.`, { svg: pic, n: 3 }),
    () => Q('MA1-DATA-02', 'Which was chosen the most?', both(most(rows)), rows.map(both), null, { svg: pic, n: 3 }),
  ])();
}
const CHANCES = [
  ['After Monday comes Tuesday', 0], ['Ice melts in the hot sun', 0], ['A ball falls down when you drop it', 0], ['The day after Friday is Saturday', 0], ['A glass of water spills when you tip it over', 0],
  ['It rains tomorrow', 1], ['You see a dog today', 1], ['A coin lands on heads', 1], ['You roll a 6 on a dice', 1], ['Your friend wears blue tomorrow', 1], ['You have rice for dinner tonight', 1],
  ['A cow flies to the moon', 2], ['You grow taller than a house', 2], ['A fish walks to school', 2], ['It snows inside your bedroom', 2], ['Tomorrow has 30 hours', 2], ['You roll a 9 on a normal dice', 2]];
const WILL = ['It will happen', 'It might happen', 'It will not happen'];
function chance1() {
  const [s, i] = pick(CHANCES);
  return Q('MA1-CHAN-01', `${s}. Will it happen, might it happen, or will it not happen?`, WILL[i], WILL, null, { pic: '🤔', n: 3 });
}

function columns2() {
  const step = pick([2, 5, 10]), { title, rows } = survey(4, 1, 6, step), [a, b] = some(rows, 2), pic = columnGraph(rows.map(r => [r[0], r[2]]), step, title);
  const total = rows.reduce((s, r) => s + r[2], 0), hi = Math.max(a[2], b[2]), lo = Math.min(a[2], b[2]);
  return pick([
    () => Q('MA2-DATA-02', `How many chose ${a[0]} ${a[1]}?`, a[2], [a[2] + step, a[2] - step, a[2] + 2 * step, a[2] / step].filter(x => x > 0), `The scale goes up in ${step}s.`, { svg: pic }),
    () => Q('MA2-DATA-02', `How many more chose ${hi === a[2] ? a[0] + ' ' + a[1] : b[0] + ' ' + b[1]} than ${hi === a[2] ? b[0] + ' ' + b[1] : a[0] + ' ' + a[1]}?`, hi - lo, [hi - lo + step, hi + lo, (hi - lo) / step, hi - lo + 2 * step, lo], `${hi} − ${lo} = ${hi - lo}.`, { svg: pic }),
    () => Q('MA2-DATA-02', 'How many people were asked altogether?', total, [total + step, total - step, total + 2 * step, total / step], `${rows.map(r => r[2]).join(' + ')} = ${total}.`, { svg: pic }),
    () => Q('MA2-DATA-02', 'Which was the least popular?', both(most(rows, false)), rows.map(both), null, { svg: pic }),
  ])();
}
/* Columns that stop halfway between two scale lines. */
function betweenLines2() {
  const step = pick([2, 10]), { title, rows } = survey(4, 1, 5), half = step / 2;
  const data = rows.map((r, i) => [r[0], r[1], r[2] * step + (i % 2 ? 0 : half)]), t = pick(data.filter((_, i) => i % 2 === 0));
  return Q('MA2-DATA-01', `The scale goes up in ${step}s. How many chose ${t[0]} ${t[1]}?`, t[2], [t[2] - half, t[2] + half, t[2] + step, t[2] - step].filter(x => x > 0),
    `The column stops halfway between ${t[2] - half} and ${t[2] + half}.`, { svg: columnGraph(data.map(r => [r[0], r[2]]), step, title) });
}
const MARBLES = ['red', 'blue', 'green', 'yellow', 'purple'];
function bag2() {
  const cols = some(MARBLES, 3), counts = different(3, 1, 8), list = cols.map((c, i) => `${counts[i]} ${c}`);
  const bag = `A bag has ${list[0]}, ${list[1]} and ${list[2]} marbles. You take one without looking.`;
  const at = big => cap(cols[counts.indexOf(big ? Math.max(...counts) : Math.min(...counts))]);
  const missing = cap(MARBLES.find(c => !cols.includes(c)));
  return pick([
    () => Q('MA2-CHAN-01', `${bag} Which colour is most likely?`, at(true), [...cols.map(cap), 'All the same chance'], 'The colour with the most marbles is the most likely.', { pic: '👜' }),
    () => Q('MA2-CHAN-01', `${bag} Which colour is least likely?`, at(false), [...cols.map(cap), 'All the same chance'], 'The colour with the fewest marbles is the least likely.', { pic: '👜' }),
    () => Q('MA2-CHAN-01', `${bag} Which colour is impossible to pick?`, missing, [missing, ...cols.map(cap)], `There are no ${missing.toLowerCase()} marbles in the bag.`, { pic: '👜' }),
  ])();
}
function tally2() {
  const heads = rand(4, 16), tails = 20 - heads;
  return pick([
    () => Q('MA2-CHAN-01', `Zayd flips a coin 20 times. It lands on heads ${heads} times. How many times was it tails?`, tails, near(tails, 3, 0), `20 − ${heads} = ${tails}.`, { pic: '🪙' }),
    () => Q('MA2-CHAN-01', 'You flip a coin 100 times. About how many heads would you expect?', 'About 50', ['About 10', 'About 90', 'Exactly 100'], 'Heads and tails have the same chance, so about half.', { pic: '🪙' }),
    () => Q('MA2-CHAN-01', 'You roll a dice once. Which is true?', 'Each number has the same chance', ['6 is the hardest to roll', '1 is the most likely', 'You can never roll a 6'], 'A fair dice has 6 sides with the same chance each.', { pic: '🎲' }),
  ])();
}

function keyGraph3() {
  const key = pick([4, 10, 20]), { title, rows } = survey(3, 1, 5), halves = rows.map((r, i) => [r[0], r[1], r[2] + (i === 1 ? 0.5 : 0)]);
  const [a, b] = some(halves, 2), val = r => r[2] * key, pic = pictureGraph(halves, `${title}: each picture means ${key} people`);
  const hi = Math.max(val(a), val(b)), lo = Math.min(val(a), val(b));
  return pick([
    () => Q('MA3-DATA-01', `How many people chose ${halves[1][0]} ${halves[1][1]}?`, val(halves[1]), [halves[1][2] + 0.5, Math.ceil(halves[1][2]) * key, Math.floor(halves[1][2]) * key, val(halves[1]) + key], `Half a picture means ${key / 2}.`, { svg: pic }),
    () => Q('MA3-DATA-01', `How many more chose ${hi === val(a) ? a[0] + ' ' + a[1] : b[0] + ' ' + b[1]} than ${hi === val(a) ? b[0] + ' ' + b[1] : a[0] + ' ' + a[1]}?`, hi - lo, [Math.abs(a[2] - b[2]), hi - lo + key, hi + lo, hi - lo + key / 2], `${hi} − ${lo} = ${hi - lo}.`, { svg: pic }),
    () => { const n = rand(3, 9) * key + key / 2; return Q('MA3-DATA-01', `Each picture means ${key} people. How many pictures show ${n} people?`, `${n / key}`.replace('.5', ' and a half'), [`${Math.floor(n / key)}`, `${Math.ceil(n / key)}`, `${Math.ceil(n / key)} and a half`, `${n}`], `${n} ÷ ${key} = ${n / key}.`, { pic: '📊' }); },
  ])();
}
function lineGraphPic(times, temps) {
  const w = 480, h = 280, x0 = 56, y0 = 224, H = 180, top = 40, X = i => x0 + 24 + i * 72, Y = v => y0 - (v / top) * H;
  let b = text(w / 2, 20, 'Temperature during the day (°C)', 16);
  for (let v = 0; v <= top; v += 5) b += line(x0, Y(v), w - 16, Y(v), GRID, 1.5) + text(x0 - 20, Y(v), v, 14);
  times.forEach((t, i) => { b += text(X(i), y0 + 22, t, 14); });
  b += `<polyline points="${temps.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="#e5484d" stroke-width="4" stroke-linejoin="round"/>`;
  temps.forEach((v, i) => { b += `<circle cx="${X(i)}" cy="${Y(v)}" r="6" fill="#e5484d" stroke="#fff" stroke-width="2"/>`; });
  return svg(w, h, b + line(x0, y0, w - 16, y0) + line(x0, y0, x0, y0 - H - 8), 'A line graph of temperature');
}
function lineGraph3() {
  const times = ['6 am', '9 am', '12 pm', '3 pm', '6 pm', '9 pm'], start = rand(1, 2) * 5;
  // Up to a peak at 3 pm, then down; every step a different size so "biggest rise" has one answer.
  const ups = some([5, 10, 15], 3), downs = some([5, 10], 2);
  const temps = [start, start + ups[0], start + ups[0] + ups[1], start + ups[0] + ups[1] + ups[2]];
  temps.push(temps[3] - downs[0], temps[3] - downs[0] - downs[1]);
  const pic = lineGraphPic(times, temps), i = rand(0, 5), spans = [0, 1, 2].map(k => `${times[k]} to ${times[k + 1]}`);
  return pick([
    () => Q('MA3-DATA-02', `What was the temperature at ${times[i]}?`, `${temps[i]}°C`, near(temps[i] / 5, 2, 0).map(x => `${x * 5}°C`), null, { svg: pic }),
    () => Q('MA3-DATA-02', 'When was it hottest?', times[3], times, 'The highest point on the line is the hottest time.', { svg: pic }),
    () => Q('MA3-DATA-02', 'When did the temperature rise the fastest?', spans[ups.indexOf(15)], [...spans, `${times[3]} to ${times[4]}`], 'The steepest part of the line going up is the fastest rise.', { svg: pic }),
    () => Q('MA3-DATA-02', `How much warmer was it at 3 pm than at 6 am?`, `${temps[3] - temps[0]}°C`, [`${temps[3]}°C`, `${temps[3] - temps[0] - 5}°C`, `${temps[3] - temps[0] + 5}°C`, `${temps[3] + temps[0]}°C`], `${temps[3]} − ${temps[0]} = ${temps[3] - temps[0]}.`, { svg: pic }),
  ])();
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (a, b) => { const g = gcd(a, b); return `${a / g}/${b / g}`; };
const DICE = [['a 4', '1/6'], ['an even number', '1/2'], ['a number bigger than 4', '1/3'], ['a number less than 7', '1 (certain)'], ['a 7', '0 (impossible)'], ['a number less than 3', '1/3'], ['an odd number', '1/2'], ['a number less than 5', '2/3']];
function probability3() {
  return pick([
    () => {
      let a, b;
      do { a = rand(1, 7); b = rand(1, 7); } while (a === b || gcd(a, a + b) > 1);
      const [c1, c2] = some(MARBLES, 2);
      return Q('MA3-CHAN-01', `A bag has ${a} ${c1} and ${b} ${c2} marbles. You take one without looking. What is the chance it is ${c1}?`, `${a}/${a + b}`, [`${a}/${b}`, `${b}/${a + b}`, `1/${a + b}`, `${a}/${a + b + 1}`, `1/${a}`], `${a} of the ${a + b} marbles are ${c1}.`, { pic: '👜' });
    },
    () => { const [what, a] = pick(DICE); return Q('MA3-CHAN-01', `You roll a normal dice. What is the chance of rolling ${what}?`, a, some(['1/6', '1/3', '1/2', '2/3', '0 (impossible)', '1 (certain)'].filter(x => x !== a), 3), null, { pic: '🎲' }); },
    () => { const parts = pick([4, 5, 8, 10]), k = rand(1, parts - 1); return Q('MA3-CHAN-01', `A spinner has ${parts} equal parts. ${k} ${k === 1 ? 'is' : 'are'} red. What is the chance of landing on red?`, frac(k, parts), [frac(parts - k, parts), `1/${parts}`, `${k}/${parts + k}`, `${parts}/${k}`, frac(k + 1, parts + 1)], `${k} out of ${parts} parts are red.`, { pic: '🎡' }); },
    () => { const [pc, f] = pick([[50, '1/2'], [25, '1/4'], [10, '1/10'], [75, '3/4'], [20, '1/5']]); return Q('MA3-CHAN-01', `The weather report says a ${pc}% chance of rain. What is that as a fraction?`, f, ['1/2', '1/4', '1/10', '3/4', '1/5', '1/3'].filter(x => x !== f), `${pc}% means ${pc} out of 100.`, { pic: '🌧️' }); },
  ])();
}

/* =========================================================
   Shape Builder: flat shapes, solid objects and area
   ========================================================= */
const SIDES = { triangle: 3, square: 4, rectangle: 4, rhombus: 4, trapezium: 4, kite: 4, parallelogram: 4, pentagon: 5, hexagon: 6, octagon: 8 };
function nameShapeE() {
  const names = some(['circle', 'square', 'triangle', 'rectangle'], 3), t = names[0];
  return Q('MAE-2DS-01', 'What shape is this?', cap(t), names.map(cap), `It is a ${t}.`, { svg: shapePic(t, pick(COLOURS)[1]), n: 3 });
}
const ROLLS = [['⚽', 'ball'], ['🍊', 'orange'], ['🥫', 'can'], ['🏀', 'basketball'], ['🥚', 'egg']];
const FLAT = [['📦', 'box'], ['📕', 'book'], ['🎁', 'present'], ['🧱', 'brick'], ['🧊', 'ice cube'], ['🎲', 'dice']];
function rollsE() {
  const roll = Math.random() < 0.6, three = roll ? [pick(ROLLS), ...some(FLAT, 2)] : [pick(FLAT), ...some(ROLLS, 2)];
  return Q('MAE-3DS-01', roll ? 'Which one can roll?' : 'Which one can not roll?', both(three[0]), three.map(both),
    roll ? 'Round things can roll.' : `The ${three[0][1]} has flat sides, so it does not roll.`, { pic: shuffle(three).map(t => t[0]).join(' '), n: 3 });
}
function biggerAreaE() {
  const cols = some(COLOURS, 3), sizes = different(3, 2, 6), biggest = Math.random() < 0.5;
  let x = 14;
  const b = cols.map(([, c], i) => { const s = sizes[i] * 20, r = `<rect x="${x}" y="${134 - s}" width="${s}" height="${s}" rx="6" fill="${c}"/>`; x += s + 16; return r; }).join('');
  const want = biggest ? Math.max(...sizes) : Math.min(...sizes);
  return Q('MAE-2DS-02', `Which square is the ${biggest ? 'biggest' : 'smallest'}?`, cols[sizes.indexOf(want)][0], cols.map(c => c[0]), null, { svg: svg(x, 148, b, 'Three squares'), n: 3 });
}

function sides1() {
  const name = pick(Object.keys(SIDES)), n = SIDES[name];
  return Math.random() < 0.5
    ? Q('MA1-2DS-01', 'How many sides does this shape have?', n, near(n, 2, 3), `Count each straight side: ${n}.`, { svg: shapePic(name), n: 3 })
    : Q('MA1-2DS-01', 'How many corners does this shape have?', n, near(n, 2, 3), `A shape has the same number of corners as sides: ${n}.`, { svg: shapePic(name), n: 3 });
}
function nameShape1() {
  const t = pick(['pentagon', 'hexagon', 'octagon', 'rhombus', 'trapezium', 'kite', 'triangle', 'rectangle']);
  const others = some(Object.keys(SIDES).filter(s => s !== t && s !== 'parallelogram' && !(t === 'rhombus' && s === 'kite') && !(t === 'rhombus' && s === 'square')), 2);
  return Math.random() < 0.75
    ? Q('MA1-2DS-01', 'What is this shape called?', cap(t), [t, ...others].map(cap), `It is a ${t}.`, { svg: shapePic(t, '#f7b955'), n: 3 })
    : Q('MA1-2DS-01', 'What do we call any shape with 4 straight sides?', 'A quadrilateral', ['A quadrilateral', 'A pentagon', 'A triangle'], 'Quad means four.', { svg: shapePic(pick(['trapezium', 'kite', 'rectangle'])), n: 3 });
}
const SOLIDS1 = [['⚽', 'soccer ball', 'Sphere'], ['🥫', 'can of beans', 'Cylinder'], ['🎲', 'dice', 'Cube'], ['🥳', 'party hat', 'Cone'], ['🧱', 'brick', 'Rectangular prism'], ['🌍', 'globe', 'Sphere'], ['🧊', 'ice cube', 'Cube'], ['🕯️', 'candle', 'Cylinder'], ['📦', 'shoe box', 'Rectangular prism'], ['🍦', 'ice cream cone', 'Cone']];
function solids1() {
  if (Math.random() < 0.3) {
    const [q, a] = pick([['How many faces does a cube have?', 6], ['How many corners does a cube have?', 8], ['How many flat faces does a cylinder have?', 2], ['How many flat faces does a cone have?', 1]]);
    return Q('MA1-3DS-01', q, a, near(a, 2, 0), null, { pic: q.includes('cube') ? '🎲' : q.includes('cone') ? '🥳' : '🥫', n: 3 });
  }
  const [e, thing, a] = pick(SOLIDS1);
  return Q('MA1-3DS-01', `What shape is ${an(thing)}?`, a, [a, ...some(['Sphere', 'Cylinder', 'Cube', 'Cone', 'Rectangular prism'].filter(x => x !== a), 2)], `${cap(an(thing))} is a ${a.toLowerCase()}.`, { pic: e, n: 3 });
}
function rowsColumns1() {
  const r = rand(2, 5), c = rand(2, 6);
  return Q('MA1-2DS-02', 'How many squares cover the green rectangle?', r * c, [r + c, r * c + c, r * c - r, r * c + 1].filter(x => x !== r * c), `${r} rows of ${c} squares: ${r * c}.`, { svg: areaPic(r, c, () => true, 40), n: 3 });
}

const SHAPE_FACTS = [
  ['Which shape has exactly one pair of parallel sides?', 'Trapezium', ['Square', 'Rhombus', 'Rectangle'], 'trapezium'],
  ['Which shape has 4 equal sides but does not need square corners?', 'Rhombus', ['Rectangle', 'Trapezium', 'Kite'], 'rhombus'],
  ['Which shape has 4 right angles and opposite sides the same length?', 'Rectangle', ['Rhombus', 'Trapezium', 'Kite'], 'rectangle'],
  ['Which of these is NOT a quadrilateral?', 'Pentagon', ['Rhombus', 'Trapezium', 'Square'], 'pentagon'],
  ['A square is a special kind of which shape?', 'Rectangle', ['Triangle', 'Pentagon', 'Circle'], 'square'],
  ['Which shape has two pairs of parallel sides and no right angles?', 'Parallelogram', ['Trapezium', 'Kite', 'Square'], 'parallelogram'],
  ['Which shape has two pairs of equal sides that sit next to each other?', 'Kite', ['Rectangle', 'Trapezium', 'Parallelogram'], 'kite'],
];
const SYMMETRY = [['square', 4], ['rectangle', 2], ['rhombus', 2], ['kite', 1], ['parallelogram', 0], ['hexagon', 6], ['pentagon', 5], ['octagon', 8]];
function compare2() {
  if (Math.random() < 0.5) {
    const [q, a, wrong, shape] = pick(SHAPE_FACTS);
    return Q('MA2-2DS-01', q, a, wrong, null, { svg: shapePic(shape) });
  }
  const [shape, n] = pick(SYMMETRY);
  return Q('MA2-2DS-01', `How many lines of symmetry does this ${SIDES[shape] > 4 ? 'regular ' : ''}${shape} have?`, n, [0, 1, 2, 4, 5, 6, 8].filter(x => x !== n).sort(() => Math.random() - 0.5), 'A line of symmetry folds the shape into two matching halves.', { svg: shapePic(shape, '#c4a5f5') });
}
const JOINS = [
  ['You cut a square from corner to corner. What 2 shapes do you get?', '2 triangles', ['2 squares', '2 rectangles', '4 triangles'], 'square'],
  ['Two squares the same size are joined side by side. What shape do they make?', 'Rectangle', ['Square', 'Triangle', 'Hexagon'], 'rectangle'],
  ['6 equal triangles are joined around one point. What shape do they make?', 'Hexagon', ['Octagon', 'Pentagon', 'Square'], 'hexagon'],
  ['You cut a rectangle in half down the middle. What 2 shapes do you get?', '2 rectangles', ['2 triangles', '2 circles', '2 pentagons'], 'rectangle'],
  ['Two matching right-angled triangles are joined along their longest side. What can they make?', 'Rectangle', ['Pentagon', 'Hexagon', 'Circle'], 'rectangle'],
  ['You cut one corner off a square with a straight cut. How many sides does the big piece have?', '5', ['3', '4', '6'], 'pentagon'],
  ['A hexagon is cut in half through two opposite corners. What 2 shapes do you get?', '2 trapeziums', ['2 triangles', '2 squares', '2 pentagons'], 'hexagon'],
  ['Two matching trapeziums are joined along their longest sides. What shape do they make?', 'Hexagon', ['Octagon', 'Rectangle', 'Triangle'], 'trapezium'],
];
function join2() {
  const [q, a, wrong, shape] = pick(JOINS);
  return Q('MA2-2DS-02', q, a, wrong, null, { svg: shapePic(shape, '#8fd6a3') });
}
function area2() {
  const R = rand(3, 5), C = rand(4, 7);
  if (Math.random() < 0.5) {
    const w = rand(2, C - 1), h = rand(2, R - 1);
    return Q('MA2-2DS-03', 'Each square is 1 square centimetre. What is the area of the green shape?', `${w * h} cm²`, [`${2 * (w + h)} cm²`, `${w * h + w} cm²`, `${w + h} cm²`, `${w * h - 1} cm²`], `${h} rows of ${w} squares: ${w * h} square centimetres.`, { svg: areaPic(R, C, (r, c) => r < h && c < w) });
  }
  // An L shape: a rectangle with a corner cut out.
  const cw = rand(1, C - 2), ch = rand(1, R - 2), a = R * C - cw * ch;
  return Q('MA2-2DS-03', 'Each square is 1 square centimetre. What is the area of the green shape?', `${a} cm²`, [`${R * C} cm²`, `${a + 2} cm²`, `${a - 1} cm²`, `${2 * (R + C)} cm²`], `Count the green squares: ${a}.`, { svg: areaPic(R, C, (r, c) => !(r < ch && c >= C - cw)) });
}
const SOLIDS = [['cube', 6, 12, 8, '6 squares'], ['rectangular prism', 6, 12, 8, '6 rectangles'], ['triangular prism', 5, 9, 6, '2 triangles and 3 rectangles'], ['square pyramid', 5, 8, 5, '1 square and 4 triangles'], ['triangular pyramid', 4, 6, 4, '4 triangles']];
function nets2() {
  const s = pick(SOLIDS);
  return pick([
    () => Q('MA2-3DS-01', `A net is made of ${s[4]}. Which solid does it fold into?`, cap(s[0]), SOLIDS.map(x => cap(x[0])), 'A net is a flat pattern that folds up into a solid.', { pic: '📦' }),
    () => Q('MA2-3DS-01', `How many faces does a ${s[0]} have?`, s[1], near(s[1], 2, 3), null, { pic: '🔷' }),
    () => Q('MA2-3DS-01', `How many edges does a ${s[0]} have?`, s[2], near(s[2], 3, 4), 'An edge is where two faces meet.', { pic: '🔷' }),
    () => Q('MA2-3DS-01', `How many corners (vertices) does a ${s[0]} have?`, s[3], near(s[3], 2, 3), 'A vertex is a corner where edges meet.', { pic: '🔷' }),
  ])();
}

function triangles3() {
  return pick([
    () => {
      const kind = pick(['Equilateral', 'Isosceles', 'Scalene']), a = rand(4, 9);
      const sides = kind === 'Equilateral' ? [a, a, a] : kind === 'Isosceles' ? [a, a, a + pick([-2, -1, 1, 2, 3])] : [a, a + 1, a + 3];
      return Q('MA3-2DS-01', `A triangle has sides of ${sides[0]} cm, ${sides[1]} cm and ${sides[2]} cm. What kind of triangle is it?`, kind, ['Equilateral', 'Isosceles', 'Scalene', 'Right-angled'], 'Equilateral: 3 equal sides. Isosceles: 2 equal sides. Scalene: no equal sides.', { pic: '🔺' });
    },
    () => { const a = rand(4, 16) * 5, b = rand(4, Math.floor((170 - a) / 5)) * 5; return Q('MA3-2DS-01', `Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`, `${180 - a - b}°`, [`${360 - a - b}°`, `${180 - a - b + 10}°`, `${a + b}°`, `${180 - a}°`], `The angles of a triangle add to 180°. 180 − ${a} − ${b} = ${180 - a - b}.`, { pic: '🔺' }); },
    () => { const a = rand(13, 23) * 5, b = rand(13, 22) * 5, c = rand(10, 20) * 5; return Q('MA3-2DS-01', `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. What is the fourth?`, `${360 - a - b - c}°`, [`${180 - (a + b + c) % 180}°`, `${360 - a - b - c + 10}°`, `${360 - a - b}°`, `${Math.abs(360 - a - b - c - 20) + 5}°`], `The angles of a quadrilateral add to 360°.`, { pic: '🔷' }); },
    () => { const [a, b, c] = pick([[90, 45, 45], [60, 60, 60], [100, 40, 40], [30, 60, 90], [120, 30, 30], [70, 60, 50]]); const k = [a, b, c].includes(90) ? 'Right-angled' : Math.max(a, b, c) > 90 ? 'Obtuse-angled' : 'Acute-angled'; return Q('MA3-2DS-01', `A triangle has angles of ${a}°, ${b}° and ${c}°. What kind is it?`, k, ['Right-angled', 'Obtuse-angled', 'Acute-angled'], 'One 90° angle: right-angled. One angle over 90°: obtuse-angled. All under 90°: acute-angled.', { pic: '🔺', n: 3 }); },
  ])();
}
function rectArea3() {
  return pick([
    () => { const l = rand(4, 12), a = l * rand(3, 9); return Q('MA3-2DS-02', `A rectangle has an area of ${a} cm² and a length of ${l} cm. How wide is it?`, `${a / l} cm`, near(a / l, 3, 1, ' cm'), `Area ÷ length = width. ${a} ÷ ${l} = ${a / l}.`, { pic: '🟩' }); },
    () => { const l = rand(3, 9) + 0.5, w = rand(2, 8) * 2; return Q('MA3-2DS-02', `A room is ${l} m long and ${w} m wide. What is its area?`, `${l * w} m²`, [`${2 * (l + w)} m²`, `${l * w + w} m²`, `${l + w} m²`, `${Math.floor(l) * w} m²`], `Area = length × width = ${l} × ${w} = ${l * w} square metres.`, { pic: '🏠' }); },
    () => { const s = rand(4, 12); return Q('MA3-2DS-02', `A square has a perimeter of ${4 * s} cm. What is its area?`, `${s * s} cm²`, [`${4 * s} cm²`, `${s * 2} cm²`, `${s * s + s} cm²`, `${16 * s} cm²`], `Each side is ${4 * s} ÷ 4 = ${s} cm. ${s} × ${s} = ${s * s}.`, { pic: '🟩' }); },
  ])();
}
function triArea3() {
  const b = rand(2, 8) * 2, h = rand(3, 10);
  return Math.random() < 0.6
    ? Q('MA3-2DS-03', `A triangle has a base of ${b} cm and a height of ${h} cm. What is its area?`, `${(b * h) / 2} cm²`, [`${b * h} cm²`, `${b + h} cm²`, `${(b * h) / 2 + h} cm²`, `${(b * h) / 4} cm²`], `Half of base × height: half of ${b * h} is ${(b * h) / 2}.`, { pic: '🔺' })
    : Q('MA3-2DS-03', `A parallelogram has a base of ${b} cm and a height of ${h} cm. What is its area?`, `${b * h} cm²`, [`${(b * h) / 2} cm²`, `${2 * (b + h)} cm²`, `${b + h} cm²`, `${b * h + b} cm²`], `Base × height = ${b} × ${h} = ${b * h}.`, { svg: shapePic('parallelogram') });
}
const NGON = [[3, 'triangular'], [4, 'square'], [5, 'pentagonal'], [6, 'hexagonal'], [8, 'octagonal']];
function prisms3() {
  const [n, name] = pick(NGON), prism = Math.random() < 0.5;
  const solid = `${name === 'square' && prism ? 'rectangular' : name} ${prism ? 'prism' : 'pyramid'}`;
  const [f, e, v] = prism ? [n + 2, 3 * n, 2 * n] : [n + 1, 2 * n, n + 1];
  const why = prism ? `A prism has 2 matching ends joined by ${n} rectangles.` : `A pyramid has 1 base and ${n} triangles that meet at a point.`;
  return pick([
    () => Q('MA3-3DS-01', `How many faces does ${an(solid)} have?`, f, near(f, 2, 3), why, { pic: '🔷' }),
    () => Q('MA3-3DS-01', `How many edges does ${an(solid)} have?`, e, [e + n, e - n, e + 1, e - 2].filter(x => x > 0), why, { pic: '🔷' }),
    () => Q('MA3-3DS-01', `How many vertices (corners) does ${an(solid)} have?`, v, near(v, 3, 3), why, { pic: '🔷' }),
    () => Q('MA3-3DS-01', `A solid has ${f} faces, ${e} edges and ${v} vertices. Its ${prism ? 'two ends are' : 'base is a'} ${n}-sided ${prism ? 'shapes' : 'shape'}. What is it?`, cap(solid), [cap(solid), ...some(NGON.filter(x => x[0] !== n), 3).map(x => cap(`${x[1] === 'square' && prism ? 'rectangular' : x[1]} ${prism ? 'prism' : 'pyramid'}`))], why, { pic: '🔷' }),
  ])();
}

/* =========================================================
   Fraction Line: fractions as lengths and on a number line
   ========================================================= */
const PART = { 2: 'half', 4: 'quarter', 8: 'eighth' }, PARTS = { 2: 'halves', 4: 'quarters', 8: 'eighths' };
const COUNT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const words = (k, d) => `${cap(COUNT[k])} ${k === 1 ? PART[d] : PARTS[d]}`;
function bars1() {
  const d = pick([2, 4, 8]);
  return pick([
    () => Q('MA1-GM-03', 'How much of the bar is coloured?', words(1, d), [2, 4, 8].map(x => words(1, x)), `The bar has ${d} equal parts and 1 is coloured.`, { svg: fractionBar(d, 1), n: 3 }),
    () => { const dd = pick([4, 8]), k = rand(2, dd - 1); return Q('MA1-GM-03', 'How much of the bar is coloured?', words(k, dd), [words(k, dd), words(k + 1 > dd ? k - 1 : k + 1, dd), words(Math.min(k, 3), dd === 4 ? 8 : 4)].concat(words(k - 1, dd)), `${k} of the ${dd} equal parts are coloured.`, { svg: fractionBar(dd, k), n: 3 }); },
    () => Q('MA1-GM-03', `How many ${PARTS[d]} make one whole?`, d, [2, 3, 4, 8, 6].filter(x => x !== d), `${cap(COUNT[d])} ${PARTS[d]} make one whole.`, { svg: fractionBar(d, d), n: 3 }),
    () => Q('MA1-GM-03', `A ribbon is cut into ${d} equal pieces. What is each piece called?`, `A${d === 8 ? 'n' : ''} ${PART[d]}`, ['A half', 'A quarter', 'An eighth'], null, { svg: fractionBar(d, 0), n: 3 }),
    () => Q('MA1-GM-03', 'Which piece of the same ribbon is the longest?', 'One half', ['One half', 'One quarter', 'One eighth'], 'The fewer pieces you cut, the longer each piece is.', { svg: fractionBar(2, 1), n: 3 }),
    () => { const n = rand(2, 9) * 4; return Q('MA1-GM-03', `A path is ${n} metres long. How long is half of the path?`, `${n / 2} m`, [`${n / 4} m`, `${n * 2} m`, `${n / 2 + 2} m`], `Half of ${n} is ${n / 2}.`, { pic: '🛤️', n: 3 }); },
  ])();
}
function onLine2() {
  const d = pick([2, 3, 4, 5]);
  return pick([
    () => { const k = rand(1, d - 1); return Q('MA2-PF-01', 'What fraction is the red dot on?', `${k}/${d}`, [`${d}/${k}`, `${k}/${d + 1}`, `${k + 1}/${d + 1}`, `1/${d + k}`, `${k}/${d - 1 || 10}`].filter(x => x !== '1/1'), `The line from 0 to 1 is cut into ${d} equal parts. The dot is ${k} ${k === 1 ? 'part' : 'parts'} along.`, { svg: numberLine(1, d, k) }); },
    () => { const k = rand(1, d - 1); return Q('MA2-PF-01', 'What number is the red dot on?', `1 ${k}/${d}`, [`${k}/${d}`, `1 ${d}/${k}`, `2 ${k}/${d}`, `1 ${k}/${d + 1}`], `It is past 1, and ${k} of ${d} parts further.`, { svg: numberLine(2, d, d + k) }); },
    () => { const dd = pick([3, 4, 5]); const run = Array.from({ length: dd - 1 }, (_, i) => `${i + 1}/${dd}`).join(', '); return Q('MA2-PF-01', `Count on: ${run}, … What comes next?`, `${dd}/${dd} (one whole)`, [`${dd}/${dd + 1}`, `1/${dd + 1}`, `${dd + 1}/${dd + 1}`], `${dd} out of ${dd} parts is one whole.`, { svg: numberLine(1, dd, dd - 1) }); },
    () => { const [a, b] = different(2, 2, 6).map(x => (x === 6 ? 10 : x)); const big = Math.min(a, b); return Q('MA2-PF-01', `Which is bigger: 1/${a} or 1/${b}?`, `1/${big}`, [`1/${a}`, `1/${b}`, 'They are the same'], `Cutting into fewer parts makes bigger parts, so 1/${big} is bigger.`, { svg: fractionBar(big, 1), n: 3 }); },
    () => { const [n, dd, m] = pick([[1, 2, 2], [1, 2, 4], [1, 4, 2], [3, 4, 2], [1, 3, 2], [2, 3, 2], [1, 5, 2]]); return Q('MA2-PF-01', `Which fraction is the same size as ${n}/${dd}?`, `${n * m}/${dd * m}`, [`${n}/${dd * m}`, `${n * m}/${dd}`, `${n + m}/${dd + m}`, `${n * m + 1}/${dd * m}`], `Cut every part into ${m}: ${n}/${dd} = ${n * m}/${dd * m}.`, { svg: fractionBar(dd * m, n * m) }); },
  ])();
}
const SAME = [['1/2', '0.5', '50%'], ['1/4', '0.25', '25%'], ['3/4', '0.75', '75%'], ['1/5', '0.2', '20%'], ['2/5', '0.4', '40%'], ['3/5', '0.6', '60%'], ['4/5', '0.8', '80%'],
  ['1/10', '0.1', '10%'], ['3/10', '0.3', '30%'], ['7/10', '0.7', '70%'], ['9/10', '0.9', '90%'], ['1/100', '0.01', '1%'], ['1/20', '0.05', '5%']];
const KIND = ['fraction', 'decimal', 'percentage'];
function sameValue3() {
  const row = pick(SAME), [from, to] = different(2, 0, 2);
  return Q('MA3-RN-03', `Which ${KIND[to]} is the same as ${row[from]}?`, row[to], some(SAME.filter(r => r !== row), 4).map(r => r[to]), `${row[0]} = ${row[1]} = ${row[2]}.`, { pic: '🟰' });
}
function compare3() {
  return pick([
    () => {
      const b = pick([2, 3, 4, 5]), m = pick([2, 3]), a = rand(1, b - 1), c = Math.max(1, a * m + pick([-1, 0, 1]));
      const l = `${a}/${b}`, r = `${c}/${b * m}`, ans = a * m > c ? l : a * m < c ? r : 'They are equal';
      return Q('MA3-RQF-01', `Which is bigger: ${l} or ${r}?`, ans, [l, r, 'They are equal'], `${l} is the same as ${a * m}/${b * m}.`, { pic: '⚖️', n: 3 });
    },
    () => { const d = pick([2, 3, 4, 5]), w = rand(1, 3), k = rand(1, d - 1); return Q('MA3-RQF-01', `Which is the same as ${w} ${k}/${d}?`, `${w * d + k}/${d}`, [`${w + k}/${d}`, `${w * k}/${d}`, `${w * d + k}/${d * w + 1}`, `${w * d + k + 1}/${d}`, `${w}${k}/${d}`], `${w} ${w === 1 ? 'whole' : 'wholes'} is ${w * d}/${d}, plus ${k}/${d}.`, { svg: numberLine(w + 1, d, w * d + k) }); },
    () => { const d = pick([2, 3, 4, 5]); let kk; do { kk = rand(d + 1, 3 * d - 1); } while (gcd(kk % d, d) !== 1); return Q('MA3-RQF-01', 'What number is the red dot on?', `${Math.floor(kk / d)} ${kk % d}/${d}`, [`${kk % d}/${d}`, `${Math.floor(kk / d) + 1} ${kk % d}/${d}`, `${Math.floor(kk / d)} ${d}/${kk % d}`, `${Math.floor(kk / d)} ${kk % d}/${d + 1}`], `It is ${kk}/${d}: ${Math.floor(kk / d)} ${kk < 2 * d ? 'whole' : 'wholes'} and ${kk % d}/${d} more.`, { svg: numberLine(3, d, kk) }); },
    () => {
      const d = pick([8, 10, 12]), ks = different(3, 1, d - 1).sort((x, y) => x - y), list = ks.map(k => frac(k, d));
      const right = list.join(', '), wrong = [[2, 1, 0], [1, 0, 2], [0, 2, 1], [2, 0, 1]].map(o => o.map(i => list[i]).join(', '));
      return Q('MA3-RQF-01', 'Which list goes from smallest to biggest?', right, wrong, `Change them all to ${d}ths to compare: ${ks.map(k => `${k}/${d}`).join(', ')}.`, { pic: '📶' });
    },
  ])();
}

/* =========================================================
   Measure It, Kindergarten extras: half a length and time
   ========================================================= */
function halfLengthE() {
  const cols = some(COLOURS, 3);
  if (Math.random() < 0.5) {
    // Three ribbons, each with one cut. Only one cut is in the middle.
    const cuts = shuffle([0.5, pick([0.25, 0.3]), pick([0.7, 0.75])]);
    const b = cols.map(([, c], i) => {
      const y = 18 + i * 48, x = 20 + cuts[i] * 340;
      return `<rect x="20" y="${y}" width="340" height="28" rx="8" fill="${c}"/>` + line(x, y - 6, x, y + 34, '#fff', 7) + line(x, y - 6, x, y + 34, INK, 2);
    }).join('');
    return Q('MAE-GM-03', 'Which ribbon is cut into two halves the same size?', cols[cuts.indexOf(0.5)][0], cols.map(c => c[0]),
      'Halves are 2 pieces the same size, so the cut is right in the middle.', { svg: svg(380, 160, b, 'Three ribbons with cuts'), n: 3 });
  }
  // A long ribbon on top; which piece below is half of it?
  const parts = shuffle([0.5, 0.25, 0.8]);
  let b = `<rect x="20" y="16" width="360" height="26" rx="8" fill="#94a3b8"/>`;
  b += cols.map(([, c], i) => `<rect x="20" y="${66 + i * 42}" width="${parts[i] * 360}" height="26" rx="8" fill="${c}"/>`).join('');
  return Q('MAE-GM-03', 'The grey ribbon is on top. Which ribbon is half as long?', cols[parts.indexOf(0.5)][0], cols.map(c => c[0]),
    'Two of the half ribbon fit exactly along the grey one.', { svg: svg(400, 200, b, 'A grey ribbon and three shorter ribbons'), n: 3 });
}

/* A clock face drawn as an SVG string. */
function clockPic(h, m = 0) {
  let b = '<circle cx="100" cy="100" r="90" fill="#fff" stroke="#0f766e" stroke-width="8"/>';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    b += text((100 + 68 * Math.sin(a)).toFixed(1), (100 - 68 * Math.cos(a)).toFixed(1), i, 20);
  }
  const hand = (deg, len, w, c) => { const a = (deg * Math.PI) / 180; return line(100, 100, (100 + len * Math.sin(a)).toFixed(1), (100 - len * Math.cos(a)).toFixed(1), c, w); };
  b += hand(((h % 12) + m / 60) * 30, 44, 9, INK) + hand(m * 6, 54, 5, '#e5484d') + `<circle cx="100" cy="100" r="7" fill="${INK}"/>`;
  return svg(200, 200, b, 'A clock');
}
const STORIES = [
  ['Growing a flower', [['🫘', 'Plant the seed'], ['🌱', 'A shoot pops up'], ['🌻', 'The flower opens']]],
  ['A chick', [['🥚', 'An egg is laid'], ['🐣', 'The egg hatches'], ['🐔', 'It grows into a hen']]],
  ['Getting ready', [['😴', 'Wake up'], ['🪥', 'Brush your teeth'], ['🎒', 'Walk to school']]],
  ['A butterfly', [['🥚', 'A tiny egg'], ['🐛', 'A hungry caterpillar'], ['🦋', 'A butterfly']]],
  ['One day', [['🌅', 'Morning'], ['☀️', 'Lunchtime'], ['🌙', 'Night time']]],
  ['An ice block', [['🧊', 'A cold ice block'], ['☀️', 'It sits in the sun'], ['💧', 'It melts']]],
  ['Making a sandwich', [['🍞', 'Get the bread'], ['🧀', 'Add the cheese'], ['😋', 'Eat it up']]],
  ['A rainy day', [['☁️', 'Clouds come'], ['🌧️', 'Rain falls'], ['💦', 'Puddles to splash']]],
];
function timeE() {
  if (Math.random() < 0.5) {
    const h = rand(1, 12);
    const wrong = [h === 12 ? 6 : 12, h === 12 ? 1 : h + 1, h === 1 ? 2 : h - 1, (h + 5) % 12 + 1];
    return Q('MAE-NSM-02', 'What time is it?', `${h} o’clock`, wrong.map(x => `${x} o’clock`),
      `The long hand points to 12 and the short hand points to ${h}.`, { svg: clockPic(h), n: 3 });
  }
  const [what, steps] = pick(STORIES), [word, i] = pick([['first', 0], ['last', 2], ['first', 0], ['in the middle', 1]]);
  return Q('MAE-NSM-02', `${what}. What happens ${word}?`, both(steps[i]), steps.map(both),
    `${steps.map(s => s[1]).join(', then ')}.`, { pic: shuffle(steps).map(s => s[0]).join(' '), n: 3 });
}

/* =========================================================
   Number Hunt: numbers to 20, splitting numbers, patterns and
   sharing (Kindergarten); missing numbers in + − × ÷ number
   sentences (Years 1-6).
   ========================================================= */
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
/* Ten frames (rows of 5 boxes) holding n red dots. */
function tenFrames(n, frames = 2) {
  const s = 40, gap = 20;
  let b = '';
  for (let f = 0; f < frames; f++) for (let i = 0; i < 10; i++) {
    const x = 16 + f * (5 * s + gap) + (i % 5) * s, y = 16 + Math.floor(i / 5) * s;
    b += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    if (f * 10 + i < n) b += `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="14" fill="#e5484d"/>`;
  }
  return svg(32 + frames * 5 * s + (frames - 1) * gap, 32 + 2 * s, b, 'Ten frames with red dots');
}
/* A row of number boxes with one box showing "?". */
function numberTrack(from, len, hole) {
  const s = 56;
  let b = '';
  for (let i = 0; i < len; i++) {
    b += `<rect x="${12 + i * s}" y="12" width="${s - 6}" height="${s - 6}" rx="8" fill="${i === hole ? '#ffe9a8' : '#e8f4fd'}" stroke="${INK}" stroke-width="2"/>`;
    b += text(12 + i * s + (s - 6) / 2, 12 + (s - 6) / 2, i === hole ? '?' : from + i, 22);
  }
  return svg(len * s + 18, s + 18, b, 'A number track');
}
function numbersE() {
  const n = rand(11, 20);
  return pick([
    () => Q('MAE-RWN-02', 'How many red dots?', n, near(n, 2, 10), `One full ten frame is 10, and ${n - 10} more makes ${n}.`, { svg: tenFrames(n), n: 3 }),
    () => {
      const t = rand(11, 19), flip = (t % 10) * 10 + 1;
      return Q('MAE-RWN-02', `Which number is ${NUMBER_WORDS[t]}?`, t, [flip, t + 1, t - 1, t + 10].filter(x => x !== t), `${cap(NUMBER_WORDS[t])} is 1 ten and ${t - 10} ones: ${t}.`, { pic: '🔢', n: 3 });
    },
    () => {
      const t = rand(11, 19), after = Math.random() < 0.5, start = after ? t - 2 : t;
      const want = after ? t + 1 : t - 1;
      return Q('MAE-RWN-02', `What number comes ${after ? 'after' : 'before'} ${t}?`, want, [after ? t - 1 : t + 1, want + (after ? 1 : -1), t, want + 10],
        `Count ${after ? 'on' : 'back'} from ${t}: ${want}.`, { svg: numberTrack(start, 4, after ? 3 : 0), n: 3 });
    },
  ])();
}
function splitE() {
  if (Math.random() < 0.5) {
    const t = rand(4, 10), k = rand(1, t - 1), [e, name] = pick(ANIMALS.filter(a => !['bee', 'butterfly', 'fish'].includes(a[1])));
    return Q('MAE-CSQ-02', `There are ${t} ${name}s. ${k} ${k === 1 ? 'is' : 'are'} playing. How many are hiding behind the tree?`, t - k, near(t - k, 2, 1),
      `${k} and ${t - k} make ${t}.`, { pic: `${e.repeat(k)} 🌳`, n: 3 });
  }
  const k = rand(3, 9);
  return Q('MAE-CSQ-02', 'How many more dots to fill the ten frame?', 10 - k, near(10 - k, 2, 1), `${k} and ${10 - k} make 10.`, { svg: tenFrames(k, 1), n: 3 });
}
const PATTERN_SETS = [
  [['🍎', 'apple'], ['🍌', 'banana'], ['🍇', 'grapes'], ['🍊', 'orange']],
  [['🔴', 'red circle'], ['🟦', 'blue square'], ['🔺', 'red triangle'], ['⭐', 'star']],
  [['🐱', 'cat'], ['🐶', 'dog'], ['🐰', 'rabbit'], ['🐸', 'frog']],
  [['🌙', 'moon'], ['☀️', 'sun'], ['⭐', 'star'], ['☁️', 'cloud']],
];
const UNITS = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]];
function patternE() {
  const set = shuffle(pick(PATTERN_SETS)), unit = pick(UNITS);
  const len = unit.length * 2 + rand(0, unit.length - 1), shown = Array.from({ length: len }, (_, i) => set[unit[i % unit.length]]);
  const right = set[unit[len % unit.length]], used = [...new Set(unit)].map(i => set[i]);
  return Q('MAE-FG-01', 'What comes next in the pattern?', both(right), [...used, set[3]].map(both),
    `The pattern repeats: ${unit.map(i => set[i][1]).join(', ')}.`, { pic: `${shown.map(s => s[0]).join(' ')} ❓`, n: 3 });
}
const KIDS = ['👧', '👦', '🧒'];
function shareE() {
  const p = pick([2, 2, 3]), each = rand(2, p === 2 ? 5 : 3), t = p * each, [e, thing] = pick(TREATS);
  if (Math.random() < 0.6) {
    return Q('MAE-FG-02', `Share ${t} ${thing}s fairly between ${p} children. How many does each child get?`, each, [t, ...near(each, 2, 1)],
      `${p} groups of ${each} make ${t}, so each child gets ${each}.`, { pic: `${e.repeat(t)}  ${KIDS.slice(0, p).join('')}`, n: 3 });
  }
  return Q('MAE-FG-02', `${p} children each have ${each} ${thing}${each === 1 ? '' : 's'}. How many ${thing}s altogether?`, t, [p + each, ...near(t, 2, 1)],
    `${Array(p).fill(each).join(' + ')} = ${t}.`, { pic: KIDS.slice(0, p).map(k => k + e.repeat(each)).join('  '), n: 3 });
}

/* Wrong answers near `right` plus some common slips, all positive whole numbers. */
const slips = (right, ...more) => [...more, right + 10, right - 10, right + 1, right - 1, right + 2].filter(x => Number.isInteger(x) && x > 0 && x !== right);
const NAMES = ['Yusuf', 'Maryam', 'Zaid', 'Aisha', 'Omar', 'Hana', 'Ali', 'Sara', 'Bilal', 'Layla'];
const STUFF = ['marbles', 'stickers', 'footy cards', 'shells', 'stamps'];

function missing1() {
  const a = rand(11, 60), b = rand(5, 39), c = a + b;
  return pick([
    () => Q('MA1-CSQ-01', `? + ${b} = ${c}`, a, slips(a, c + b), `Take away: ${c} − ${b} = ${a}.`, { pic: '🔍' }),
    () => Q('MA1-CSQ-01', `${a} + ? = ${c}`, b, slips(b, c + a), `Count on from ${a} to ${c}: that is ${b}.`, { pic: '🔍' }),
    () => Q('MA1-CSQ-01', `${c} − ? = ${a}`, b, slips(b, c + a), `${a} + ${b} = ${c}, so ${b} was taken away.`, { pic: '🔍' }),
    () => { const n = pick([10, 20, 100]), x = rand(1, n - 1); return Q('MA1-CSQ-01', `${x} + ? = ${n}`, n - x, slips(n - x, n + x), `${x} and ${n - x} make ${n}.`, { pic: '🧩' }); },
  ])();
}
function groups1() {
  const g = rand(2, 5), s = pick([2, 5, 10, 3, 4]), t = g * s;
  return pick([
    () => Q('MA1-FG-01', `? groups of ${s} make ${t}. How many groups?`, g, [g + 1, g - 1, t - s, s].filter(x => x > 0), `Count by ${s}s: ${Array.from({ length: g }, (_, i) => s * (i + 1)).join(', ')}. That is ${g} groups.`, { pic: '🧺'.repeat(g), n: 3 }),
    () => Q('MA1-FG-01', `${g} rows with the same number in each row make ${t}. How many in each row?`, s, [s + 1, s - 1, t - g, g].filter(x => x > 0), `${g} rows of ${s} make ${t}.`, { pic: '🪑', n: 3 }),
  ])();
}
function split1() {
  const h = rand(1, 9), t = rand(0, 9), o = rand(1, 9), n = h * 100 + t * 10 + o;
  return pick([
    () => Q('MA1-RWN-02', `${h * 100} + ? + ${o} = ${n}`, t * 10, [t, t * 100, t * 10 + 10, t * 10 + o].filter(x => x > 0 && x !== t * 10), `${n} is ${h} hundreds, ${t} tens and ${o} ones.`, { pic: '🧱' }),
    () => Q('MA1-RWN-02', `${n} = ${h * 100} + ${t * 10} + ?`, o, [o * 10, o + 1, t, h].filter(x => x > 0 && x !== o), `${n} is ${h * 100} and ${t * 10} and ${o}.`, { pic: '🧱' }),
  ])();
}

function missingAdd2() {
  const a = rand(100, 480), b = rand(25, 299), c = a + b, [who, stuff] = [pick(NAMES), pick(STUFF)];
  return pick([
    () => Q('MA2-AR-02', `? + ${b} = ${c}`, a, slips(a, c + b), `Work backwards: ${c} − ${b} = ${a}.`, { pic: '🔍' }),
    () => Q('MA2-AR-02', `${a} + ? = ${c}`, b, slips(b, c + a), `${c} − ${a} = ${b}.`, { pic: '🔍' }),
    () => Q('MA2-AR-02', `${c} − ? = ${a}`, b, slips(b, c + a), `${a} + ${b} = ${c}, so ${b} was taken away.`, { pic: '🔍' }),
    () => Q('MA2-AR-02', `? − ${b} = ${a}`, c, slips(c, a > b ? a - b : null), `Add it back: ${a} + ${b} = ${c}.`, { pic: '🔍' }),
    () => { const d = rand(20, 90), x = rand(d + 10, 300), y = rand(10, 200); return Q('MA2-AR-02', `${x} + ${y} = ? + ${d}. What number balances it?`, x + y - d, slips(x + y - d, x + y + d, x + y), `${x} + ${y} = ${x + y}, and ${x + y} − ${d} = ${x + y - d}.`, { pic: '⚖️' }); },
    () => Q('MA2-AR-02', `${who} had some ${stuff}, then got ${b} more. Now ${who} has ${c}. How many at the start?`, a, slips(a, c + b), `? + ${b} = ${c}, so ${c} − ${b} = ${a}.`, { pic: '🎁' }),
  ])();
}
/* Numbers that can be made from two different pairs in the times tables, e.g. 24 = 4 × 6 = 3 × 8. */
const PAIRS = [12, 16, 18, 20, 24, 30, 36, 40].map(p => [p, Array.from({ length: 9 }, (_, i) => i + 2).filter(x => p % x === 0 && p / x <= 10 && x <= p / x).map(x => [x, p / x])]);
function missingTimes2() {
  const a = rand(3, 10), b = rand(3, 10), p = a * b;
  return pick([
    () => Q('MA2-MR-02', `${a} × ? = ${p}`, b, slips(b, p - a, a === b ? null : a), `${p} ÷ ${a} = ${b}.`, { pic: '🔍' }),
    () => Q('MA2-MR-02', `? × ${b} = ${p}`, a, slips(a, p - b, a === b ? null : b), `${p} ÷ ${b} = ${a}.`, { pic: '🔍' }),
    () => Q('MA2-MR-02', `${p} ÷ ? = ${b}`, a, slips(a, p - b, a === b ? null : b), `${a} × ${b} = ${p}.`, { pic: '🔍' }),
    () => Q('MA2-MR-02', `? ÷ ${a} = ${b}`, p, slips(p, a + b, p + a, p - a), `Multiply back: ${a} × ${b} = ${p}.`, { pic: '🔍' }),
    () => {
      const [n, pairs] = pick(PAIRS), [[w, x], [y, z]] = some(pairs, 2);
      return Q('MA2-MR-02', `${w} × ${x} = ${y} × ?`, z, slips(z, w + x - y), `${w} × ${x} = ${n}, and ${y} × ${z} = ${n}.`, { pic: '⚖️' });
    },
    () => { const [e, thing] = pick([['🌴', 'dates'], ['🍪', 'biscuits'], ['🍓', 'strawberries'], ['🍬', 'lollies']]); return Q('MA2-MR-02', `Mum shared some ${thing} equally between ${a} children. Each child got ${b}. How many ${thing} were there?`, p, slips(p, a + b, p - a), `? ÷ ${a} = ${b}, so ${a} × ${b} = ${p}.`, { pic: e.repeat(3) }); },
  ])();
}

function missing3() {
  const a = rand(3, 9), x = rand(4, 12), c = rand(2, 19);
  return pick([
    () => Q('MA3-MR-02', `${a} × ? + ${c} = ${a * x + c}`, x, slips(x, a * x, (a * x + c) - a), `Take away ${c} first: ${a * x}. Then ${a * x} ÷ ${a} = ${x}.`, { pic: '🔍' }),
    () => { const y = rand(3, 9), z = y + c; return Q('MA3-MR-02', `(? − ${c}) × ${a} = ${a * y}`, z, slips(z, y, a * y + c), `The brackets must equal ${a * y} ÷ ${a} = ${y}, so ? = ${y} + ${c} = ${z}.`, { pic: '🔍' }); },
    () => { const r = rand(2, 9), c2 = rand(1, 9), n = (r + c2) * a; return Q('MA3-MR-02', `? ÷ ${a} − ${c2} = ${r}`, n, slips(n, r > c2 ? (r - c2) * a : null, r * a + c2, n + a), `Add ${c2} back: ${r + c2}. Then ${r + c2} × ${a} = ${n}.`, { pic: '🔍' }); },
    () => { const b = rand(4, 12), y = rand(2, a * b - 2); return Q('MA3-MR-02', `${a} × ${b} − ? = ${a * b - y}`, y, slips(y, a * b + (a * b - y)), `${a} × ${b} = ${a * b}, and ${a * b} − ${y} = ${a * b - y}.`, { pic: '🔍' }); },
    () => {
      const p = rand(2, 9), q = rand(2, 9), r = rand(2, 6);
      return Q('MA3-MR-02', 'Which number sentence is true?', `${p} + ${q} × ${r} = ${p + q * r}`,
        [`${p} + ${q} × ${r} = ${(p + q) * r}`, `(${p} + ${q}) × ${r} = ${p + q * r}`, `${p} × ${q} + ${r} = ${p * (q + r)}`],
        `Multiply before you add: ${q} × ${r} = ${q * r}, then + ${p} = ${p + q * r}.`, { pic: '✅' });
    },
    () => { const n = rand(5, 9), each = rand(8, 15), loose = rand(2, 9), who = pick(NAMES); return Q('MA3-MR-02', `${who} has ${n} full boxes of pencils and ${loose} loose pencils: ${n * each + loose} pencils in all. How many pencils are in each box?`, each, slips(each, n * each), `${n * each + loose} − ${loose} = ${n * each}, and ${n * each} ÷ ${n} = ${each}.`, { pic: '✏️📦' }); },
  ])();
}

function missingAdd2Up() {
  const a = rand(1200, 8900), b = rand(350, 4800), c = a + b, who = pick(NAMES);
  return pick([
    () => Q('MA3-AR-01', `? + ${num(b)} = ${num(c)}`, num(a), slips(a, c + b, a + 100, a - 100).map(num), `${num(c)} − ${num(b)} = ${num(a)}.`, { pic: '🔍' }),
    () => Q('MA3-AR-01', `${num(c)} − ? = ${num(a)}`, num(b), slips(b, c + a, b + 100, b - 100).map(num), `${num(a)} + ${num(b)} = ${num(c)}.`, { pic: '🔍' }),
    () => Q('MA3-AR-01', `${who} is saving for a bike that costs $${num(c)}. ${who} has saved $${num(a)}. How much more is needed?`, `$${num(b)}`, slips(b, c + a, b + 100, b - 100).map(x => `$${num(x)}`), `$${num(c)} − $${num(a)} = $${num(b)}.`, { pic: '🚲' }),
  ])();
}
function missingTimes2Up() {
  const a = rand(11, 25), b = rand(4, 12), p = a * b;
  return pick([
    () => Q('MA3-MR-01', `${a} × ? = ${p}`, b, slips(b, p - a), `${p} ÷ ${a} = ${b}.`, { pic: '🔍' }),
    () => Q('MA3-MR-01', `${p} ÷ ? = ${a}`, b, slips(b, p - a), `${a} × ${b} = ${p}.`, { pic: '🔍' }),
    () => Q('MA3-MR-01', `? ÷ ${b} = ${a}`, p, slips(p, a + b, p + b, p - b), `${a} × ${b} = ${p}.`, { pic: '🔍' }),
    () => { const t = b * 10; return Q('MA3-MR-01', `A bus seats ${a} people. How many buses for ${a * t} people?`, t, slips(t, b, a * t - a), `${a * t} ÷ ${a} = ${t}.`, { pic: '🚌' }); },
  ])();
}

/* =========================================================
   The makers each game uses at each stage
   ========================================================= */
export const TOPICS = {
  measure: {
    E: [compareLengths, compareMass, compareCapacity, halfLengthE, timeE],
    1: [readRuler, lengthUnit, balanceBlocks, cupsCapacity],
    2: [convertLength2, mass2, capacity2, rightAngle],
    3: [length3, mass3, volume3, angles3],
  },
  mapmaker: {
    E: [stackPosition, nextToPosition],
    1: [neighbour, followSteps],
    2: [gridRef, compassWalk, gridRef, compassFact],
    3: [() => coords(0, 7), () => coords(0, 7), () => coords(-4, 4)],
  },
  graphs: {
    E: [littleGraph],
    1: [pictureGraph1, pictureGraph1, chance1],
    2: [columns2, betweenLines2, bag2, tally2],
    3: [keyGraph3, lineGraph3, probability3],
  },
  shapes: {
    E: [nameShapeE, rollsE, biggerAreaE],
    1: [sides1, nameShape1, solids1, rowsColumns1],
    2: [compare2, join2, area2, nets2],
    3: [triangles3, rectArea3, triArea3, prisms3],
  },
  numbers: {
    E: [numbersE, splitE, patternE, shareE],
    1: [missing1, groups1, split1, missing1],
    2: [missingAdd2, missingTimes2],
    3: [missing3, missingTimes2Up, missingAdd2Up],
  },
  fractions: {
    1: [bars1],
    2: [onLine2],
    3: [compare3, sameValue3],
  },
};

/* Every outcome the makers above practise (checked by tools/topics-test.mjs). */
export const TOPIC_CODES = [
  'MA1-2DS-01', 'MA1-2DS-02', 'MA1-3DS-01', 'MA1-3DS-02', 'MA1-CHAN-01', 'MA1-DATA-01', 'MA1-DATA-02', 'MA1-GM-01', 'MA1-GM-02', 'MA1-GM-03',
  'MA1-NSM-01', 'MA2-2DS-01', 'MA2-2DS-02', 'MA2-2DS-03', 'MA2-3DS-01', 'MA2-3DS-02', 'MA2-CHAN-01', 'MA2-DATA-01', 'MA2-DATA-02', 'MA2-GM-01',
  'MA2-GM-02', 'MA2-GM-03', 'MA2-NSM-01', 'MA2-PF-01', 'MA3-2DS-01', 'MA3-2DS-02', 'MA3-2DS-03', 'MA3-3DS-01', 'MA3-3DS-02', 'MA3-CHAN-01',
  'MA3-DATA-01', 'MA3-DATA-02', 'MA3-GM-01', 'MA3-GM-02', 'MA3-GM-03', 'MA3-NSM-01', 'MA3-RN-03', 'MA3-RQF-01', 'MAE-2DS-01', 'MAE-2DS-02',
  'MAE-3DS-01', 'MAE-3DS-02', 'MAE-DATA-01', 'MAE-GM-01', 'MAE-GM-02', 'MAE-NSM-01',
  'MAE-RWN-02', 'MAE-CSQ-02', 'MAE-FG-01', 'MAE-FG-02', 'MAE-GM-03', 'MAE-NSM-02', 'MA1-CSQ-01', 'MA1-FG-01', 'MA1-RWN-02',
  'MA2-AR-02', 'MA2-MR-02', 'MA3-MR-02', 'MA3-AR-01', 'MA3-MR-01',
];

/** n different questions for a game at a stage, taking turns through its makers. */
export function makeQuestions(gameId, stage, n) {
  const makers = shuffle(TOPICS[gameId][stage] || TOPICS[gameId][1]);
  const seen = new Set(), out = [];
  for (let i = 0; out.length < n && i < n * 30; i++) {
    const q = makers[i % makers.length]();
    const key = q.prompt + (q.svg || q.pic || '');
    if (!seen.has(key)) { seen.add(key); out.push(q); }
  }
  return out;
}

/* ---------- Code Bot (science and technology: algorithms) ---------- */
const TREATS = [['🍎', 'apple'], ['⭐', 'star'], ['🔑', 'key'], ['🎁', 'present'], ['🌸', 'flower'], ['🍪', 'biscuit'], ['💎', 'gem'], ['🎈', 'balloon']];
const DIRS = [[0, 1, '➡️'], [0, -1, '⬅️'], [-1, 0, '⬆️'], [1, 0, '⬇️']];
const BOT_CODE = { E: 'STE-DDT-01', 1: 'ST1-DDT-01', 2: 'ST2-DDT-02', 3: 'ST3-DDT-02' };
/* The robot follows arrows on a grid; the older stages use "repeat" loops.
   Which treat does it reach? Used by the Code Bot game through bank-games.js. */
export function codeBot(stage) {
  const size = { E: 3, 1: 4, 2: 4, 3: 5 }[stage];
  for (;;) {
    const loop = stage === '2' || stage === '3';
    const body = Array.from({ length: loop ? 2 : stage === 'E' ? 2 : rand(3, 4) }, () => pick(DIRS));
    const reps = loop ? rand(2, stage === '3' ? 3 : 2) : 1;
    const tail = stage === '3' ? [pick(DIRS)] : [];
    const moves = [...Array.from({ length: reps }, () => body).flat(), ...tail];
    let r = rand(0, size - 1), c = rand(0, size - 1);
    const start = [r, c], seen = new Set([`${r},${c}`]);
    const ok = moves.every(([dr, dc]) => {
      r += dr; c += dc;
      const key = `${r},${c}`;
      if (r < 0 || c < 0 || r >= size || c >= size || seen.has(key)) return false;
      return seen.add(key);
    });
    if (!ok || (loop && body[0] === body[1])) continue;
    const n = stage === 'E' ? 3 : 4, treats = some(TREATS, n);
    const free = shuffle(Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size])
      .filter(([a, b]) => !(a === r && b === c) && !(a === start[0] && b === start[1])));
    const cells = Array.from({ length: size }, () => Array(size).fill(''));
    cells[start[0]][start[1]] = '🤖';
    cells[r][c] = treats[0][0];
    treats.slice(1).forEach((t, i) => { cells[free[i][0]][free[i][1]] = t[0]; });
    const arrows = list => list.map(m => m[2]).join(' ');
    const prompt = loop
      ? `Repeat ${reps} times: ${arrows(body)}${tail.length ? `  Then: ${arrows(tail)}` : ''}  What does the robot reach?`
      : `Follow the arrows: ${arrows(moves)}  What does the robot reach?`;
    return Q(BOT_CODE[stage], prompt, both(treats[0]), treats.map(both),
      loop ? `The robot does ${arrows(body)} ${reps} times${tail.length ? `, then ${arrows(tail)}` : ''}.` : 'Move one square for each arrow.',
      { svg: gridPic(cells, { size: 60 }), n, say: loop ? 'Follow the code. What does the robot reach?' : 'Follow the arrows. What does the robot reach?' });
  }
}
