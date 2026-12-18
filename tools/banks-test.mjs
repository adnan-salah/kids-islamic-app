// Checks every written question bank. Run: node tools/banks-test.mjs
import { OUTCOMES } from '../js/nesa.js';
import { BANKS, ALL_PASSAGES } from '../js/games/banks.js';

const codes = new Set(Array.isArray(OUTCOMES) ? OUTCOMES.map(o => o.code || o[0]) : Object.keys(OUTCOMES));
const STAGE = { E: 'E', 1: '1', 2: '2', 3: '3' };
let bad = 0, total = 0;
const fail = (where, msg) => { bad++; console.log('FAIL', where, msg); };
for (const [game, bank] of Object.entries(BANKS)) {
  let tell = 0, tall = 0; // rows where the right answer stands out as the longest
  for (const [stage, rows] of Object.entries(bank)) {
    const seen = new Set();
    if (rows.length < (stage === 'E' ? 22 : 40)) fail(`${game}/${stage}`, `only ${rows.length} questions`);
    for (const r of rows) {
      total++;
      const [code, q, right, wrong, why, pic] = r;
      const at = `${game}/${stage}: ${q}`;
      if (!codes.has(code)) fail(at, `unknown code ${code}`);
      else if (code[2] !== STAGE[stage]) fail(at, `code ${code} is not stage ${stage}`);
      if (!q || !right || !Array.isArray(wrong)) { fail(at, 'missing part'); continue; }
      if (wrong.length < (stage === 'E' ? 2 : 3)) fail(at, 'too few wrong answers');
      const opts = [right, ...wrong].map(s => String(s).trim());
      if (new Set(opts).size !== opts.length) fail(at, 'repeated answer');
      if (seen.has(q + right)) fail(at, 'repeated question');
      seen.add(q + right);
      if (stage !== 'E') { tall++; if (wrong.every(w => String(right).length > String(w).length + 3)) tell++; }
      if (pic?.read && !ALL_PASSAGES[pic.read]) fail(at, `no passage ${pic.read}`);
      if (/undefined|NaN/.test(JSON.stringify(r))) fail(at, 'undefined text');
      if (why !== undefined && why !== null && typeof why !== 'string') fail(at, 'why is not text');
    }
    console.log(`${game} stage ${stage}: ${rows.length}`);
  }
  // Children spot "the longest answer is right" quickly, so keep it rare.
  if (tell / tall > 0.3) fail(game, `right answer is the longest in ${Math.round(100 * tell / tall)}% of questions`);
  console.log(`${game}: right answer longest in ${Math.round(100 * tell / tall)}%`);
}
console.log(bad ? `${bad} problems` : `ok: ${total} questions`);
process.exit(bad ? 1 : 0);
