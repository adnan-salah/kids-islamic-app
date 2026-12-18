/* =========================================================
   banks.js: every written question bank in one place, with no
   other imports, so the tests (tools/banks-test.mjs) and the
   School topics page (nesa.js) can read them.
   ========================================================= */
import { PASSAGES, READING, WORDS, WRITING } from './english-bank.js';
import { LIFE, PLANET, TESTING, DESIGN } from './science-bank.js';
import { TIME, ANCIENT, PEOPLES, OZ, CIVICS } from './hsie-bank.js';
import * as E2 from './english-bank-more.js';
import * as S2 from './science-bank-more.js';
import * as H2 from './hsie-bank-more.js';
import * as E3 from './english-bank-3.js';
import * as S3 from './science-bank-3.js';
import * as H3 from './hsie-bank-3.js';

// Each stage's list is the first bank's rows, then the "more" file's, then the "-3" file's.
const join = (...banks) => Object.fromEntries([...new Set(banks.flatMap(b => Object.keys(b || {})))].map(k => [k, banks.flatMap(b => (b || {})[k] || [])]));

export const BANKS = { reading: join(READING, E2.READING, E3.READING), wordbuilder: join(WORDS, E2.WORDS, E3.WORDS), writers: join(WRITING, E2.WRITING, E3.WRITING),
  life: join(LIFE, S2.LIFE, S3.LIFE), planet: join(PLANET, S2.PLANET, S3.PLANET), fairtest: join(TESTING, S2.TESTING, S3.TESTING), codebot: join(DESIGN, S2.DESIGN, S3.DESIGN),
  timetravel: join(TIME, H2.TIME, H3.TIME), ancient: join(ANCIENT, H2.ANCIENT, H3.ANCIENT), peoples: join(PEOPLES, H2.PEOPLES), ozexplorer: join(OZ, H2.OZ, H3.OZ), civics: join(CIVICS, H2.CIVICS, H3.CIVICS) };
export const ALL_PASSAGES = { ...PASSAGES, ...E2.PASSAGES, ...E3.PASSAGES };
export const BANK_CODES = [...new Set(Object.values(BANKS).flatMap(b => Object.values(b).flat().map(r => r[0])))];
