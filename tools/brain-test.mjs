/* Self-check for Riddles and Brain Teasers: node tools/brain-test.mjs
   Makes thousands of teasers and checks every puzzle is answerable. */
import assert from 'node:assert/strict';
import { EXPLORER, CHAMPION } from '../js/games/riddle-bank.js';
import { makeTeasers } from '../js/games/teaser-bank.js';

for (const [name, bank] of [['explorer', EXPLORER], ['champion', CHAMPION]]) {
  assert.equal(new Set(bank.map(r => r.q)).size, bank.length, `${name}: duplicate riddle`);
  for (const r of bank) assert.equal(new Set(r.o).size, 4, `${name}: needs 4 different options: ${r.q}`);
  console.log(`${name}: ${bank.length} riddles`);
}

for (const band of ['explorer', 'champion']) {
  const all = new Set();
  for (let round = 0; round < 50; round++) {
    for (const q of makeTeasers(band, 120)) {
      all.add(q.prompt);
      assert.ok(q.options.includes(q.answer), `answer missing: ${q.prompt}`);
      assert.equal(new Set(q.options).size, q.options.length, `repeated option: ${q.prompt} ${q.options}`);
      assert.ok(q.options.length >= 3, `too few options: ${q.prompt}`);
      assert.ok(q.options.every(o => !/^-|NaN|undefined/.test(o)), `bad option: ${q.prompt} ${q.options}`);
    }
  }
  console.log(`${band}: ${all.size} different teasers in 6,000 made`);
}
