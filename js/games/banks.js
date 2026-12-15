/* =========================================================
   banks.js: every written question bank in one place, with no
   other imports, so the tests (tools/banks-test.mjs) and the
   School topics page (nesa.js) can read them.
   ========================================================= */
import { PASSAGES, READING, WORDS, WRITING } from './english-bank.js';
import { LIFE, PLANET, TESTING, DESIGN } from './science-bank.js';

export const BANKS = { reading: READING, wordbuilder: WORDS, writers: WRITING,
  life: LIFE, planet: PLANET, fairtest: TESTING, codebot: DESIGN };
export const ALL_PASSAGES = { ...PASSAGES };
export const BANK_CODES = [...new Set(Object.values(BANKS).flatMap(b => Object.values(b).flat().map(r => r[0])))];
