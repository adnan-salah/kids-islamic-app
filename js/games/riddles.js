/* =========================================================
   Game: Riddles
   Teaches: thinking carefully, word play, general knowledge and Islam.
   Bands:
     explorer - riddles for about age 8 (riddle-bank.js EXPLORER). 10 a game.
     champion - trickier riddles, logic and number puzzles (CHAMPION). 12 a game.
   Each child gets riddles they have not seen first (fresh.js), so with
   about 200 riddles per level a riddle only comes back after 17 or more games.
   ========================================================= */
import { freshPick } from '../fresh.js';
import { runQuiz, starsFrom } from '../quiz.js';
import { EXPLORER, CHAMPION } from './riddle-bank.js';

export default {
  id: 'riddles',
  title: 'Riddles',
  emoji: '🦉',
  bands: ['explorer', 'champion'],

  start(ctx) {
    const { root, band, child } = ctx;
    const champ = band === 'champion';
    const questions = freshPick(child, `riddles-${band}`, champ ? CHAMPION : EXPLORER, champ ? 12 : 10)
      .map(r => ({ prompt: r.q, options: r.o, answer: r.o[0] }));
    runQuiz(root, questions, mistakes =>
      ctx.finish(starsFrom(mistakes, band), 'What a clever riddle solver!'));
  },
};
