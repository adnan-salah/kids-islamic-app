/* =========================================================
   Game: Ramadan & Eid
   Only shows while the Ramadan or Eid theme is on (app.js sets
   its bands). Mainstream Sunni basics about fasting and the two Eids.
   ========================================================= */
import { freshPick } from '../fresh.js';
import { runQuiz, starsFrom } from '../quiz.js';

export const LITTLE = [
  { pic: '🌙', prompt: 'Ramadan starts when we see the new…', options: ['🌙 Moon', '☀️ Sun', '🌧️ Rain'], answer: '🌙 Moon' },
  { pic: '🏮', prompt: 'Which one is a lantern?', options: ['🏮 Lantern', '🚗 Car', '🍌 Banana'], answer: '🏮 Lantern' },
  { pic: '🎉', prompt: 'On Eid we say…', options: ['Eid Mubarak', 'Good night', 'Goodbye'], answer: 'Eid Mubarak' },
  { pic: '🌴', prompt: 'Many people break their fast with…', options: ['🌴 Dates', '🧊 Ice', '🧦 Socks'], answer: '🌴 Dates' },
  { pic: '🤲', prompt: 'In Ramadan we do lots of…', options: ['🤲 Dua', '😠 Shouting', '🛌 Sleeping all day'], answer: '🤲 Dua' },
];

export const OLDER = [
  { prompt: 'When do Muslims fast in Ramadan?', options: ['From dawn until sunset', 'From lunch until dinner', 'All night'], answer: 'From dawn until sunset' },
  { prompt: 'What is the meal before dawn called?', options: ['Suhoor', 'Iftar', 'Eid'], answer: 'Suhoor' },
  { prompt: 'What is the meal that breaks the fast called?', options: ['Iftar', 'Suhoor', 'Hajj'], answer: 'Iftar' },
  { prompt: 'The Prophet ﷺ liked to break his fast with…', say: 'The Prophet, peace be upon him, liked to break his fast with…', options: ['Dates and water', 'Cake', 'Chips'], answer: 'Dates and water' },
  { prompt: 'Which book was first revealed in Ramadan?', options: ['The Quran', 'A story book', 'A maths book'], answer: 'The Quran' },
  { prompt: 'Which night is better than a thousand months?', options: ['Laylat al-Qadr', 'New Year’s Eve', 'Friday night'], answer: 'Laylat al-Qadr' },
  { prompt: 'Ramadan is which month of the Islamic year?', options: ['The 9th', 'The 1st', 'The 12th'], answer: 'The 9th' },
  { prompt: 'Which Eid comes right after Ramadan?', options: ['Eid al-Fitr', 'Eid al-Adha', 'There is no Eid'], answer: 'Eid al-Fitr' },
  { prompt: 'What charity is given before the Eid al-Fitr prayer?', options: ['Zakat al-Fitr', 'A birthday present', 'Pocket money'], answer: 'Zakat al-Fitr' },
  { prompt: 'Eid al-Adha remembers which Prophet’s sacrifice?', options: ['Ibrahim', 'Yunus', 'Nuh'], answer: 'Ibrahim' },
  { prompt: 'Eid al-Adha comes in the month of Hajj. What is it called?', options: ['Dhul Hijjah', 'Ramadan', 'Muharram'], answer: 'Dhul Hijjah' },
  { prompt: 'Fasting in Ramadan is one of the…', options: ['Five Pillars of Islam', 'Seven seas', 'Ten numbers'], answer: 'Five Pillars of Islam' },
];

export default {
  id: 'ramadan',
  title: 'Ramadan & Eid',
  emoji: '🌙',
  bands: [], // switched on by the theme

  start(ctx) {
    const { root, band, child } = ctx;
    const bank = band === 'little' ? LITTLE : OLDER;
    const questions = freshPick(child, 'ramadan', bank, band === 'little' ? 4 : band === 'explorer' ? 6 : 8, q => q.prompt);
    runQuiz(root, questions, mistakes => ctx.finish(starsFrom(mistakes, band), 'MashaAllah! You know so much about Ramadan and Eid!'));
  },
};
