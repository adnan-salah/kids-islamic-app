/* =========================================================
   Games: Measure It, Map Maker, Graph Detective, Shape Builder,
   Number Hunt and Fraction Line. They cover the parts of the NSW maths
   syllabus that Maths Fun does not: measurement, position,
   data and chance, shapes, and fractions on a line.
   The questions come from topic-bank.js and follow the child's
   maths level (see mathsStage in maths.js). Each question
   carries its syllabus code, which stats.js records.
   ========================================================= */
import { el } from '../core.js';
import { runQuiz, starsFrom } from '../quiz.js';
import { makeQuestions } from './topic-bank.js';
import { mathsStage } from './maths.js';

function picture(svg) {
  const box = el('div', { class: 'topic-pic-box' });
  box.innerHTML = svg; // built by topic-bank.js from numbers and fixed words only
  return box;
}

const game = (id, title, emoji, done, bands = ['little', 'explorer', 'champion']) => ({
  id, title, emoji, bands,
  start({ root, band, child, finish }) {
    const stage = mathsStage(child);
    const questions = makeQuestions(id, stage, band === 'little' ? 6 : 10)
      .map(q => (q.svg ? { ...q, picNode: picture(q.svg) } : q));
    runQuiz(root, questions, mistakes => finish(starsFrom(mistakes, band), done));
  },
});

export const measure = game('measure', 'Measure It', '📏', 'You measured it all!');
export const mapmaker = game('mapmaker', 'Map Maker', '🗺️', 'You found your way!');
export const graphs = game('graphs', 'Graph Detective', '📊', 'Case solved, detective!');
export const shapes = game('shapes', 'Shape Builder', '🔷', 'You know your shapes!');
export const numbers = game('numbers', 'Number Hunt', '🔍', 'You cracked every number!');
export const fractions = game('fractions', 'Fraction Line', '🍰', 'Fantastic fractions!', ['explorer', 'champion']);
