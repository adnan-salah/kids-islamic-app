/* Self-check for the NESA syllabus links: node tools/nesa-test.mjs */
import assert from 'node:assert/strict';
import { codeFor, mathsCode, COVERED, OUTCOMES, codesAt, targetStage } from '../js/nesa.js';
import { readFileSync } from 'node:fs';
// grammar.js needs a browser, so read its questions as text: EXPLORER_QS comes before CHAMPION_QS.
const src = readFileSync(new URL('../js/games/grammar.js', import.meta.url), 'utf8');
const qsIn = part => [...part.matchAll(/\bq: '((?:[^'\\]|\\.)*)'/g)].map(m => ({ q: m[1] }));
const [EXPLORER_QS, CHAMPION_QS] = src.split('export const CHAMPION_QS').map(qsIn);
assert.ok(EXPLORER_QS.length > 30 && CHAMPION_QS.length > 30, 'grammar questions found');

const eq = (got, want, why) => assert.equal(got, want, why);

// Maths: one sample per topic, at the stage its content is written for.
eq(mathsCode('1', '34 + 25 = ?'), 'MA1-CSQ-01');
eq(mathsCode('2', '7 × 8 = ?'), 'MA2-MR-01');
eq(mathsCode('3', '3 + 4 × 5 = ?'), 'MA3-MR-02');
eq(mathsCode('3', 'What is 25% of 80?'), 'MA3-RN-03');
eq(mathsCode('2', 'What is 1/4 of 20?'), 'MA2-PF-01');
eq(mathsCode('3', 'What is 3/5 of 40?'), 'MA3-RQF-01');
eq(mathsCode('2', 'A rectangle is 5 cm long and 3 cm wide. What is its perimeter (all the way around)?'), 'MA2-GM-02');
eq(mathsCode('3', 'A garden is 5 m long and 4 m wide. What is its area?'), 'MA3-2DS-02');
eq(mathsCode('2', 'Soccer training starts at 4:15 and lasts 30 minutes. What time does it finish?'), 'MA2-NSM-02');
eq(mathsCode('3', '3.4 + 2.5 = ?'), 'MA3-RN-02');
eq(mathsCode('3', 'Yusuf buys lunch for $4.50 and pays with a $20 note. How much change?'), 'MA3-AR-01', 'money is not a decimal question');
eq(mathsCode('1', 'In the number 452, what digit is in the tens place?'), 'MA1-RWN-01');
eq(mathsCode('2', '? + 12 = 30. What is the missing number?'), 'MA2-AR-02');
eq(mathsCode('E', 'How many apples?'), 'MAE-RWN-01');
eq(mathsCode('E', '3 ducks and 2 more. How many altogether?'), 'MAE-CSQ-01');
eq(mathsCode('2', 'There are seven cars'), 'MA2-AR-01', '"seven" is not "even"');

// Other games.
eq(codeFor('world', '3', 'anything'), 'ST3-SCI-01');
eq(codeFor('worldquiz', 'E', ''), 'HSE-GEO-01');
eq(codeFor('words', '1', 'Spell the word!'), 'EN1-SPELL-01');
eq(codeFor('words', '3', 'Put the words in the right order.'), 'EN3-CWT-01');
eq(codeFor('words', '1', 'Why did Sam go home?'), 'EN1-RECOM-01');
eq(codeFor('sounds', 'E', 'Which one does not rhyme?'), 'ENE-PHOAW-01');
eq(codeFor('sounds', '1', 'Which word has a silent letter?'), 'EN1-SPELL-01');
eq(codeFor('duas', '1', 'x'), null, 'Islam has no NESA code');
eq(codeFor('maths', null, '2 + 2'), null, 'no stage, no code');

// Every grammar question gets a real code at both stages.
for (const x of EXPLORER_QS) assert.ok(codeFor('grammar', '1', x.q), x.q);
for (const x of CHAMPION_QS) assert.ok(codeFor('grammar', '3', x.q), x.q);
eq(codeFor('grammar', '3', 'Which word is a synonym of “brave”?'), 'EN3-VOCAB-01');
eq(codeFor('grammar', '1', 'One fox, two …'), 'EN1-SPELL-01');
eq(codeFor('grammar', '3', 'Which word is a conjunction (joining word)?'), 'EN3-CWT-01');

// Lists hang together.
for (const c of COVERED) assert.ok(OUTCOMES[c], `covered code missing from OUTCOMES: ${c}`);
eq(Object.keys(OUTCOMES).length, 144); // every K-6 outcome in the 4 syllabuses
eq(codesAt('HS', '3').length, 5);
eq(codesAt('MA', 'E').length, 16);

for (const gap of ['MA2-AR-02', 'HS3-HIS-01', 'EN2-CWT-03', 'ST2-DDT-02', 'ENE-SPELL-01']) assert.ok(!COVERED.has(gap), `not in the app yet: ${gap}`);
for (const now of ['MA2-DATA-02', 'MA3-CHAN-01', 'MAE-GM-01']) assert.ok(COVERED.has(now), `should be in the app: ${now}`);

// Target stage: by age, else by age group.
eq(targetStage({ band: 'little' }, 3), 'E');
eq(targetStage({ band: 'explorer' }, 6), '1');
eq(targetStage({ band: 'explorer' }, 7), '2');
eq(targetStage({ band: 'champion' }, 9), '3');
eq(targetStage({ band: 'explorer', older: true }, null), '2');

console.log(`ok: ${Object.keys(OUTCOMES).length} outcomes, ${COVERED.size} practised somewhere in the app`);
