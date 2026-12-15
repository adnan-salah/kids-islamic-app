/* =========================================================
   curriculum-games.js: the quiz games that run from the
   written question banks (see bank-games.js for how a bank
   row is laid out). One line per game.
   ========================================================= */
import { bankGame } from './bank-games.js';
import { BANKS as B, ALL_PASSAGES } from './banks.js';

export const reading = bankGame({ id: 'reading', title: 'Story Detective', emoji: '🕵️', done: 'Case closed, detective!', bank: B.reading, passages: ALL_PASSAGES });
export const wordbuilder = bankGame({ id: 'wordbuilder', title: 'Word Builder', emoji: '🧱', done: 'What a word builder!', bank: B.wordbuilder });
export const writers = bankGame({ id: 'writers', title: 'Writer’s Workshop', emoji: '✍️', done: 'You think like a writer!', bank: B.writers });

