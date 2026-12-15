/* =========================================================
   nesa.js: links answers to the NSW (NESA) K-6 syllabus.
   Syllabuses: English K-10 (2022), Mathematics K-10 (2022),
   Science and Technology K-6 (2024), HSIE K-6 (2024).

   Stages: 'E' = Early Stage 1 (Kindergarten), '1' = Years 1-2,
   '2' = Years 3-4, '3' = Years 5-6.

   codeFor(gameId, stage, text) gives the outcome code an answer
   practises, from the game, the stage of the content played and the
   question on screen. Games themselves are not changed.
   Islam, life skills, riddles and art games have no NESA code.
   ========================================================= */

import { TOPIC_CODES } from './games/topic-bank.js';
import { BANK_CODES } from './games/banks.js';

export const SUBJECT_NAMES = { EN: '📚 English', MA: '🔢 Maths', ST: '🔬 Science & Technology', HS: '🌍 Geography & History (HSIE)' };
export const STAGE_NAMES = { E: 'Early Stage 1 (Kindergarten)', 1: 'Stage 1 (Years 1–2)', 2: 'Stage 2 (Years 3–4)', 3: 'Stage 3 (Years 5–6)' };

/* Every K-6 outcome, in plain words (shortened from the syllabus). */
export const OUTCOMES = {
  // English, Early Stage 1
  'ENE-OLC-01': 'Talks and listens politely with friends and adults',
  'ENE-VOCAB-01': 'Knows and uses everyday words',
  'ENE-PHOAW-01': 'Hears sounds in words: rhymes, syllables, first sounds',
  'ENE-PRINT-01': 'Knows how print works: left to right, top to bottom',
  'ENE-PHOKW-01': 'Knows letter sounds and simple sound pairs to read and write words',
  'ENE-REFLU-01': 'Reads simple books aloud smoothly',
  'ENE-RECOM-01': 'Understands simple texts they read',
  'ENE-CWT-01': 'Writes 2 linked ideas in simple sentences',
  'ENE-SPELL-01': 'Spells common words',
  'ENE-HANDW-01': 'Writes all small and capital letters',
  'ENE-UARL-01': 'Understands and responds to stories read aloud',
  // English, Stage 1
  'EN1-OLC-01': 'Speaks to share and build on ideas',
  'EN1-VOCAB-01': 'Uses everyday, topic and subject words',
  'EN1-PHOKW-01': 'Uses phonics, including vowel pairs (ai, ee) and trigraphs (igh)',
  'EN1-REFLU-01': 'Reads new texts smoothly and fixes own mistakes',
  'EN1-RECOM-01': 'Understands longer texts and checks meaning',
  'EN1-CWT-01': 'Plans, writes and fixes texts, including paragraphs',
  'EN1-SPELL-01': 'Uses spelling rules and patterns when writing',
  'EN1-HANDW-01': 'Writes neatly and quickly, and types',
  'EN1-UARL-01': 'Responds to stories by writing similar ones',
  // English, Stage 2
  'EN2-OLC-01': 'Talks, listens and presents to familiar audiences',
  'EN2-VOCAB-01': 'Builds vocabulary by reading, writing and studying words',
  'EN2-REFLU-01': 'Reads independently with good speed and expression',
  'EN2-RECOM-01': 'Reads and understands many kinds of texts',
  'EN2-CWT-01': 'Writes stories (imaginative texts) with good grammar and punctuation',
  'EN2-CWT-02': 'Writes information texts',
  'EN2-CWT-03': 'Writes persuasive texts',
  'EN2-SPELL-01': 'Chooses and explains spelling strategies',
  'EN2-HANDW-01': 'Writes in joined letters',
  'EN2-HANDW-02': 'Uses digital tools to create texts',
  'EN2-UARL-01': 'Explains how ideas are shown in stories, and uses them',
  // English, Stage 3
  'EN3-OLC-01': 'Presents to wide audiences and evaluates what they hear',
  'EN3-VOCAB-01': 'Uses precise words, word parts and definitions',
  'EN3-RECOM-01': 'Reads fluently and analyses how texts are built',
  'EN3-CWT-01': 'Writes for many purposes with strong grammar and punctuation',
  'EN3-SPELL-01': 'Spells automatically and explains how to spell new words',
  'EN3-HANDW-01': 'Keeps neat, fluent handwriting',
  'EN3-HANDW-02': 'Picks digital tools to suit the audience',
  'EN3-UARL-01': 'Analyses characters, imagery and symbols in stories',
  'EN3-UARL-02': 'Analyses genre, theme and argument in texts',

  // Maths, Early Stage 1
  'MAE-RWN-01': 'Knows how numbers show how many',
  'MAE-RWN-02': 'Reads and shows numbers to 20',
  'MAE-CSQ-01': 'Adds and takes away by joining and separating groups',
  'MAE-CSQ-02': 'Splits numbers up to 10 into parts',
  'MAE-FG-01': 'Continues repeating patterns',
  'MAE-FG-02': 'Makes equal groups by sharing',
  'MAE-GM-01': 'Describes position and follows directions',
  'MAE-GM-02': 'Compares lengths',
  'MAE-GM-03': 'Finds half a length',
  'MAE-2DS-01': 'Names and sorts flat shapes',
  'MAE-2DS-02': 'Compares areas',
  'MAE-3DS-01': 'Sorts and describes solid objects',
  'MAE-3DS-02': 'Compares volumes',
  'MAE-NSM-01': 'Compares masses (heavier, lighter)',
  'MAE-NSM-02': 'Orders events and reads o’clock times',
  'MAE-DATA-01': 'Reads simple picture graphs',
  // Maths, Stage 1
  'MA1-RWN-01': 'Place value: reads, writes and orders numbers to 999',
  'MA1-RWN-02': 'Works with numbers to 1000 by splitting them up',
  'MA1-CSQ-01': 'Number bonds; adding and taking away to solve problems',
  'MA1-FG-01': 'Equal groups: simple times and sharing',
  'MA1-GM-01': 'Describes where things are',
  'MA1-GM-02': 'Measures length in metres and centimetres',
  'MA1-GM-03': 'Halves, quarters and eighths of a length',
  'MA1-2DS-01': 'Shapes including quadrilaterals',
  'MA1-2DS-02': 'Measures area in rows and columns',
  'MA1-3DS-01': 'Describes solid objects',
  'MA1-3DS-02': 'Measures capacity and volume with informal units',
  'MA1-NSM-01': 'Measures mass with informal units',
  'MA1-NSM-02': 'Durations; half and quarter past times',
  'MA1-DATA-01': 'Collects data in lists, tables and picture graphs',
  'MA1-DATA-02': 'Reads and explains data displays',
  'MA1-CHAN-01': 'Chance in everyday events',
  // Maths, Stage 2
  'MA2-RN-01': 'Place value to tens of thousands',
  'MA2-RN-02': 'Decimals to 2 places',
  'MA2-AR-01': 'Adds and takes away 2- and 3-digit numbers',
  'MA2-AR-02': 'Missing numbers in + and − number sentences',
  'MA2-MR-01': 'Times tables to 10 × 10 and division',
  'MA2-MR-02': 'Missing numbers in × and ÷ number sentences',
  'MA2-PF-01': 'Fractions on a number line (halves, thirds, quarters, fifths)',
  'MA2-GM-01': 'Grid maps and directions',
  'MA2-GM-02': 'Length in m, cm and mm',
  'MA2-GM-03': 'Angles compared to a right angle',
  'MA2-2DS-01': 'Compares flat shapes',
  'MA2-2DS-02': 'Combines and splits shapes',
  'MA2-2DS-03': 'Area in square centimetres and metres',
  'MA2-3DS-01': 'Nets of prisms and pyramids',
  'MA2-3DS-02': 'Capacity in litres and millilitres',
  'MA2-NSM-01': 'Mass in kilograms and grams',
  'MA2-NSM-02': 'Analog and digital time',
  'MA2-DATA-01': 'Makes graphs with a scale',
  'MA2-DATA-02': 'Reads tables, dot plots and column graphs',
  'MA2-CHAN-01': 'Records chance experiments',
  // Maths, Stage 3
  'MA3-RN-01': 'Properties of numbers: place value, factors, primes',
  'MA3-RN-02': 'Decimals to 3 places',
  'MA3-RN-03': 'Percentages and matching fractions and decimals',
  'MA3-AR-01': 'Strategies for adding and taking away',
  'MA3-MR-01': 'Strategies for multiplying and dividing',
  'MA3-MR-02': 'Number sentences and order of operations',
  'MA3-RQF-01': 'Compares and orders fractions',
  'MA3-GM-01': 'Points on a coordinate grid',
  'MA3-GM-02': 'Length, distance and perimeter',
  'MA3-GM-03': 'Measures and draws angles',
  'MA3-2DS-01': 'Classifies triangles and quadrilaterals',
  'MA3-2DS-02': 'Area of rectangles',
  'MA3-2DS-03': 'Area of parallelograms and triangles',
  'MA3-3DS-01': 'Draws and builds prisms and pyramids',
  'MA3-3DS-02': 'Volume and capacity',
  'MA3-NSM-01': 'Measures mass with the right unit',
  'MA3-NSM-02': '12- and 24-hour time, am and pm',
  'MA3-DATA-01': 'Makes graphs with many-to-one scales',
  'MA3-DATA-02': 'Reads timelines and line graphs',
  'MA3-CHAN-01': 'Works out probability',

  // Science & Technology
  'STE-SCI-01': 'Living things, materials and movement',
  'STE-PQU-01': 'Asks questions and observes',
  'STE-DDT-01': 'Makes simple things for a need',
  'ST1-SCI-01': 'Changes in living things, materials, forces, Earth and sky',
  'ST1-PQU-01': 'Asks questions about cause and effect',
  'ST1-DAT-01': 'Collects and shows data to find patterns',
  'ST1-DDT-01': 'Designs and makes products',
  'ST2-SCI-01': 'Solar system and energy in living and physical things',
  'ST2-PQU-01': 'Plans fair tests',
  'ST2-DAT-01': 'Reads data to find patterns',
  'ST2-DDT-01': 'Uses a design process',
  'ST2-DDT-02': 'Algorithms, data and digital systems (coding)',
  'ST3-SCI-01': 'Uses science for sustainable living',
  'ST3-PQU-01': 'Variables and fair tests',
  'ST3-DAT-01': 'Uses data to support explanations',
  'ST3-DDT-01': 'Designs, tests and improves solutions',
  'ST3-DDT-02': 'Creates and fixes code to control devices',
  'ST3-CWT-01': 'Writes to explain science and technology',

  // HSIE
  'HSE-ACH-01': 'How Aboriginal Peoples connect with Country, Culture and Community',
  'HSE-GEO-01': 'Finds places people connect with, using maps',
  'HSE-HIS-01': 'Daily life and transport in the past',
  'HS1-ACH-01': 'How Aboriginal Peoples and Country interact',
  'HS1-GEO-01': 'How people care for places, water and each other',
  'HS1-HIS-01': 'The ancient past and how communication changed',
  'HS2-ACH-01': 'Aboriginal Peoples’ responsibilities to Country',
  'HS2-GEO-01': 'Caring for Australia’s environments and taking part in society',
  'HS2-HIS-01': 'Life in the past, navigation and the Sydney Cove settlement',
  'HS3-ACH-01': 'Aboriginal ways of caring for Country, and Languages revival',
  'HS3-GEO-01': 'Global citizenship and looking after the environment',
  'HS3-HIS-01': 'The Australian colonies and becoming a nation',
  'HS3-DEM-01': 'How Australia’s democracy and laws work',
  'HS3-CWT-01': 'Writes about people, places and events past and present',
};

const pre = (subj, stage) => subj + stage; // 'MA' + 'E' = 'MAE', 'MA' + '2' = 'MA2'

/* Maths topics, by stage. Values are the area part of the code. */
const MATHS = {
  time:      { E: 'NSM-02', 1: 'NSM-02', 2: 'NSM-02', 3: 'NSM-02' },
  percent:   { E: 'CSQ-02', 1: 'GM-03', 2: 'PF-01', 3: 'RN-03' },
  area:      { E: '2DS-02', 1: '2DS-02', 2: '2DS-03', 3: '2DS-02' },
  perimeter: { E: 'GM-02', 1: 'GM-02', 2: 'GM-02', 3: 'GM-02' },
  orderOps:  { E: 'FG-02', 1: 'FG-01', 2: 'MR-02', 3: 'MR-02' },
  fraction:  { E: 'GM-03', 1: 'GM-03', 2: 'PF-01', 3: 'RQF-01' },
  decimal:   { E: 'RWN-02', 1: 'RWN-02', 2: 'RN-02', 3: 'RN-02' },
  place:     { E: 'RWN-02', 1: 'RWN-01', 2: 'RN-01', 3: 'RN-01' },
  missing:   { E: 'CSQ-02', 1: 'CSQ-01', 2: 'AR-02', 3: 'MR-02' },
  multiply:  { E: 'FG-02', 1: 'FG-01', 2: 'MR-01', 3: 'MR-01' },
  pattern:   { E: 'FG-01', 1: 'RWN-02', 2: 'MR-01', 3: 'MR-01' },
  count:     { E: 'RWN-01', 1: 'RWN-01', 2: 'RN-01', 3: 'RN-01' },
  add:       { E: 'CSQ-01', 1: 'CSQ-01', 2: 'AR-01', 3: 'AR-01' },
};
/* First match wins, so the more specific topics come first. */
const MATHS_RULES = [
  ['time', /\d:\d\d|o[’']clock|minutes|(quarter|half) (past|to)|what time/],
  ['percent', /%/],
  ['area', /\barea\b/],
  ['perimeter', /perimeter/],
  ['orderOps', /\d\s*[+−-]\s*\d+\s*×/],
  ['fraction', /\d\/\d|quarter|half|fraction|third/],
  ['decimal', /(^|[^$\d])\d+\.\d/],
  ['place', /digit|round|place|factor|prime|°c|negative/],
  ['missing', /missing|\?\s*[+−×÷]/],
  ['multiply', /[×÷]|times|share|each|packs|groups|double|left over|wheels|rows|\beven\b|\bodd\b/],
  ['pattern', /comes next|count on/],
  ['count', /^how many [a-z ]+\?$/],
];
export function mathsCode(stage, text = '') {
  const t = text.toLowerCase();
  const topic = MATHS_RULES.find(([, re]) => re.test(t))?.[0] || 'add';
  return `${pre('MA', stage)}-${MATHS[topic][stage]}`;
}

function grammarArea(t) {
  if (/plural|^one .* two|spell|prefix|suffix|choose the right word/.test(t)) return 'SPELL';
  if (/synonym|antonym|opposite|means|called|simile|metaphor/.test(t)) return 'VOCAB';
  return 'CWT';
}
function soundsArea(stage, t) {
  if (stage !== 'E' && /silent/.test(t)) return 'SPELL';
  if (stage === 'E' && /rhyme|clap|syllable|beat|odd one/.test(t)) return 'PHOAW';
  return stage === 'E' || stage === '1' ? 'PHOKW' : 'SPELL';
}

/* Each game: (stage, text) => code, or null when it practises no NESA outcome. */
const GAMES = {
  maths: mathsCode, sports: mathsCode, clock: mathsCode, shop: mathsCode,
  grammar: (s, t) => `${pre('EN', s)}-${grammarArea(t)}-01`,
  words: (s, t) => `${pre('EN', s)}-${/spell/.test(t) ? 'SPELL' : /order/.test(t) ? 'CWT' : 'RECOM'}-01`,
  sounds: (s, t) => `${pre('EN', s)}-${soundsArea(s, t)}-01`,
  storytime: s => `${pre('EN', s)}-UARL-01`,
  catch: (s, t) => (s === 'E' ? null : s === '1' ? 'EN1-PHOKW-01' : mathsCode(s, t)),
  balloons: s => (s === 'E' ? null : s === '1' ? 'ENE-PHOKW-01' : 'MA2-MR-01'),
  world: s => `${pre('ST', s)}-SCI-01`,
  sorting: s => `${pre('ST', s)}-SCI-01`,
  experiments: s => `${pre('ST', s)}-PQU-01`,
  globe: s => `${pre('HS', s)}-GEO-01`,
  flags: s => `${pre('HS', s)}-GEO-01`,
  worldquiz: s => `${pre('HS', s)}-GEO-01`,
};

export function codeFor(gameId, stage, text = '') {
  const f = GAMES[gameId];
  if (!f || !stage) return null;
  const code = f(stage, String(text).toLowerCase());
  return code && OUTCOMES[code] ? code : null;
}

/* The stages each game's content is actually written for (see contentStage in app.js). */
const STAGES = { sounds: 'E1', grammar: '13', words: '13' }; // others: 'E13'
/* The maths topics Maths Fun, Sports Maths and Time & Money really ask at each stage. */
const MATHS_TOPICS = {
  E: ['count', 'add'],
  1: ['add', 'multiply', 'missing', 'fraction', 'place', 'pattern', 'time'],
  2: ['add', 'multiply', 'fraction', 'perimeter', 'time', 'place', 'area', 'decimal', 'pattern'],
  3: ['add', 'multiply', 'fraction', 'decimal', 'percent', 'area', 'place', 'orderOps', 'pattern', 'time'],
};

/* Every code some game really records, to tell "not started" from "not in the app yet". */
const SAMPLES = ['plural', 'synonym', 'noun', 'spell the word', 'put the words in the right order', 'story',
  'rhyme', 'silent letter', 'which starts with b'];
export const COVERED = new Set([...TOPIC_CODES, ...BANK_CODES]); // the topic games and question banks name their own outcomes
for (const [s, topics] of Object.entries(MATHS_TOPICS)) for (const t of topics) COVERED.add(`${pre('MA', s)}-${MATHS[t][s]}`);
for (const id of Object.keys(GAMES)) {
  if (GAMES[id] === mathsCode) continue;
  for (const s of STAGES[id] || 'E13') for (const t of SAMPLES) {
    const c = codeFor(id, s, t);
    if (c && !c.startsWith('MA')) COVERED.add(c);
  }
}

/** All outcome codes for a subject ('EN', 'MA', 'ST', 'HS') at a stage. */
export const codesAt = (subj, stage) => Object.keys(OUTCOMES).filter(c => c.startsWith(pre(subj, stage) + '-'));

/** The stage a child should be working at: 1-2 years ahead of their age. */
export function targetStage(child, age) {
  if (age == null) return child.band === 'little' ? 'E' : child.band === 'champion' ? '3' : child.older ? '2' : '1';
  return age <= 4 ? 'E' : age <= 6 ? '1' : age <= 8 ? '2' : '3';
}

/** The stage of content to give a child in a game with one question bank per stage
    (see games/bank-games.js). band is the version the app chose for this game: it is
    one step up or down from the child's own when a subject has adjusted itself. */
export function stageOf(child, band) {
  if (child.band === 'little' || band === 'little') return 'E';
  const base = child.band === 'champion' ? 3 : child.older ? 2 : 1;
  const usual = child.band === 'champion' || child.older ? 'champion' : 'explorer';
  const step = band === usual ? 0 : band === 'champion' ? 1 : -1;
  return String(Math.max(1, Math.min(3, base + step)));
}
