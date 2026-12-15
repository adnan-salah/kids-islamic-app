/* =========================================================
   curriculum-games.js: the quiz games that run from the
   written question banks (see bank-games.js for how a bank
   row is laid out). One line per game.
   ========================================================= */
import { bankGame } from './bank-games.js';
import { BANKS as B, ALL_PASSAGES } from './banks.js';
import { codeBot } from './topic-bank.js';
import { timeline } from './hsie-bank.js';

export const reading = bankGame({ id: 'reading', title: 'Story Detective', emoji: '🕵️', done: 'Case closed, detective!', bank: B.reading, passages: ALL_PASSAGES });
export const wordbuilder = bankGame({ id: 'wordbuilder', title: 'Word Builder', emoji: '🧱', done: 'What a word builder!', bank: B.wordbuilder });
export const writers = bankGame({ id: 'writers', title: 'Writer’s Workshop', emoji: '✍️', done: 'You think like a writer!', bank: B.writers });


export const life = bankGame({ id: 'life', title: 'Life Cycle Lab', emoji: '🦋', done: 'You know how life grows!', bank: B.life });
export const planet = bankGame({ id: 'planet', title: 'Planet Protectors', emoji: '🌏', done: 'The planet thanks you!', bank: B.planet });
export const fairtest = bankGame({ id: 'fairtest', title: 'Fair Test', emoji: '🧪', done: 'You think like a scientist!', bank: B.fairtest });
// Half the questions are robot puzzles made fresh each game, so they never run out.
export const codebot = bankGame({ id: 'codebot', title: 'Code Bot', emoji: '🤖', done: 'Program complete!', bank: B.codebot,
  extra: (stage, n) => Array.from({ length: n }, () => codeBot(stage)) });

// History. Time Travellers and Ancient Worlds mix in "which happened first?" questions made from a list of dated events.
const dates = share => (stage, n) => (stage === 'E' ? [] : Array.from({ length: Math.ceil(n * share) }, () => timeline(stage)));
export const timetravel = bankGame({ id: 'timetravel', title: 'Time Travellers', emoji: '⏳', done: 'Back to the present, time traveller!', bank: B.timetravel, extra: dates(0.4) });
export const ancient = bankGame({ id: 'ancient', title: 'Ancient Worlds', emoji: '🏺', done: 'You know your history!', bank: B.ancient, extra: dates(0.4) });
export const peoples = bankGame({ id: 'peoples', title: 'First Peoples', emoji: '🪃', done: 'Deadly work!', bank: B.peoples });
export const ozexplorer = bankGame({ id: 'ozexplorer', title: 'Australia Explorer', emoji: '🦘', done: 'You know Australia!', bank: B.ozexplorer });
export const civics = bankGame({ id: 'civics', title: 'How Australia Works', emoji: '🗳️', done: 'You get my vote!', bank: B.civics });
