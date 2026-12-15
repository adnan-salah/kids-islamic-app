/* =========================================================
   bank-games.js: quiz games that run from a bank of written
   questions, one list per NSW syllabus stage (E, 1, 2, 3).
   Used by the English, Science and History & Australia games
   added for the curriculum (english-bank.js, science-bank.js,
   hsie-bank.js).

   A bank row is  [code, question, right answer, [wrong answers], why?, picture?]
   - code is the syllabus outcome it practises (see nesa.js).
   - picture is an emoji, or { read: 'key' } to show a passage
     from the bank's `passages` to read first.
   Each child gets questions they have not seen first (fresh.js).
   A stage with no list of its own uses the nearest one below.
   ========================================================= */
import { el } from '../core.js';
import { freshPick } from '../fresh.js';
import { runQuiz, starsFrom } from '../quiz.js';
import { stageOf } from '../nesa.js';

const ORDER = ['E', '1', '2', '3'];
export const rowsFor = (bank, stage) => {
  for (let i = ORDER.indexOf(stage); i >= 0; i--) if (bank[ORDER[i]]) return bank[ORDER[i]];
  return Object.values(bank)[0];
};

export function bankGame({ id, title, emoji, done, bank, passages = {}, extra }) {
  const bands = bank.E ? ['little', 'explorer', 'champion'] : ['explorer', 'champion'];
  return {
    id, title, emoji, bands,
    start({ root, band, child, finish }) {
      const stage = stageOf(child, band);
      const n = stage === 'E' ? 6 : 10;
      // Questions made fresh each game (Code Bot grids, timeline order). Their pictures are SVG built from fixed words.
      const made = (extra ? extra(stage, Math.floor(n / 2)) : []).map(q => {
        if (!q.svg) return q;
        const picNode = el('div', { class: 'topic-pic-box' });
        picNode.innerHTML = q.svg;
        return { ...q, picNode };
      });
      const rows = freshPick(child, `${id}-${stage}`, rowsFor(bank, stage), n - made.length, r => r[1] + r[2]);
      const questions = [...rows.map(([code, prompt, answer, wrong, explain, pic]) => {
        const q = { code, prompt, answer, options: [answer, ...wrong].slice(0, stage === 'E' ? 3 : 4), explain };
        if (pic?.read) { q.read = pic.read; q.picNode = el('div', { class: 'passage' }, passages[pic.read]); }
        else if (pic) q.pic = pic;
        return q;
      }), ...made].sort(() => Math.random() - 0.5);
      // Questions about the same passage stay together.
      questions.sort((a, b) => (b.read || '').localeCompare(a.read || ''));
      runQuiz(root, questions, mistakes => finish(starsFrom(mistakes, band), done));
    },
  };
}
