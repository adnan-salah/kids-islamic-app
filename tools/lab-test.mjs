/* Self-check for the Experiment Lab bank: node tools/lab-test.mjs */
import assert from 'node:assert/strict';
import { EXPLORER_LAB, CHAMPION_LAB } from '../js/games/experiment-bank.js';

const all = [...EXPLORER_LAB, ...CHAMPION_LAB];
assert.equal(new Set(all.map(x => x.q)).size, all.length, 'duplicate question');
for (const x of all) {
  assert.equal(x.options.length, 4, `needs 4 options: ${x.q}`);
  assert.equal(new Set(x.options).size, 4, `repeated option: ${x.q}`);
  assert.ok(x.setup && x.result && x.why, `missing setup/result/why: ${x.q}`);
}
console.log(`explorer: ${EXPLORER_LAB.length} experiments, champion: ${CHAMPION_LAB.length}`);
