/* Self-check for the maths topic games: node tools/topics-test.mjs */
import assert from 'node:assert/strict';
import { TOPICS, TOPIC_CODES, makeQuestions } from '../js/games/topic-bank.js';
import { OUTCOMES } from '../js/nesa.js';

const codes = new Set();
let made = 0;
for (const [game, stages] of Object.entries(TOPICS)) for (const [stage, makers] of Object.entries(stages)) for (const make of makers) {
  for (let i = 0; i < 400; i++) {
    const q = make(), where = `${game} ${stage} ${make.name}: ${q.prompt} ${JSON.stringify(q.options)}`;
    made++;
    assert.ok(OUTCOMES[q.code], `unknown code ${q.code}: ${where}`);
    assert.equal(q.code.slice(0, 3), 'MA' + stage, `code from another stage: ${where}`);
    assert.ok(q.options.includes(q.answer), `answer missing: ${where}`);
    assert.equal(new Set(q.options).size, q.options.length, `repeated option: ${where}`);
    assert.ok(q.options.length >= 3 && q.options.length <= 5, `needs 3 to 5 options: ${where}`);
    const all = [q.prompt, q.explain || '', ...q.options].join(' | ');
    assert.ok(!/undefined|NaN|null|Infinity|\d\.\d{4,}|-\d/.test(all) || /\(-?\d+, -?\d+\)/.test(all), `bad text: ${where} ${q.explain}`);
    assert.ok(q.svg || q.pic, `no picture: ${where}`);
    if (q.svg) assert.ok(!/NaN|undefined/.test(q.svg), `bad picture: ${where}`);
    codes.add(q.code);
  }
}
for (const [game, stages] of Object.entries(TOPICS)) for (const stage of Object.keys(stages)) {
  assert.equal(makeQuestions(game, stage, stage === 'E' ? 6 : 10).length, stage === 'E' ? 6 : 10, `${game} ${stage}: not enough different questions`);
}
assert.deepEqual([...codes].sort(), [...TOPIC_CODES].sort(), 'TOPIC_CODES is out of date');
console.log(`ok: ${made} questions made, ${codes.size} outcomes practised`);
