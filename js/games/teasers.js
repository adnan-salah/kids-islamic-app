/* =========================================================
   Game: Brain Teasers
   Teaches: patterns, logic, sorting things into groups, word links
   and spelling. Puzzles are made fresh each game (teaser-bank.js), so
   there are many thousands of different ones.
   Bands: explorer 10 puzzles, champion 12 harder ones.
   ========================================================= */
import { freshPick } from '../fresh.js';
import { runQuiz, starsFrom } from '../quiz.js';
import { makeTeasers } from './teaser-bank.js';

export default {
  id: 'teasers',
  title: 'Brain Teasers',
  emoji: '🧠',
  bands: ['explorer', 'champion'],

  start(ctx) {
    const { root, band, child } = ctx;
    const n = band === 'champion' ? 12 : 10;
    // Make plenty, then let fresh.js skip any this child has met before.
    const pool = makeTeasers(band, 120);
    const questions = freshPick(child, `teasers-${band}`, pool, n);
    runQuiz(root, questions, mistakes =>
      ctx.finish(starsFrom(mistakes, band), 'Your brain is getting stronger!'));
  },
};
