/* =========================================================
   The list of games. To add a new game:
   1. Create js/games/my-game.js exporting { id, title, emoji, bands, start(ctx) }
   2. Import it here and add it to a subject in SUBJECTS.
   start(ctx) gets:
     ctx.root    - the element to draw the game into
     ctx.band    - 'little' | 'explorer' | 'champion'
     ctx.child   - the child playing
     ctx.finish(stars, message) - call once when the game is done
   ========================================================= */
import quran from './quran.js';
import wudu from './wudu.js';
import duas from './duas.js';
import manners from './manners.js';
import stories from './stories.js';
import pillars from './pillars.js';
import letters from './letters.js';
import maths from './maths.js';
import sports from './sports.js';
import { measure, mapmaker, graphs, shapes, numbers, fractions } from './maths-topics.js';
import { reading, wordbuilder, writers, life, planet, fairtest, codebot, timetravel, ancient, peoples, ozexplorer, civics } from './curriculum-games.js';
import jigsaw from './jigsaw.js';
import woods from './woods/index.js';
import words from './words.js';
import sounds from './sounds.js';
import world from './world.js';
import clock from './clock.js';
import memory from './memory.js';
import house from './house.js';
import balloons from './balloons.js';
import catchGame from './catch.js';
import globe from './globe-game.js';
import flags from './flags.js';
import worldQuiz from './world-quiz.js';
import grammar from './grammar.js';
import colouring from './colouring.js';
import drawing from './drawing.js';
import experiments from './experiments.js';
import sorting from './sorting.js';
import safety from './safety.js';
import lunchbox from './lunchbox.js';
import shop from './shop.js';
import storytime from './storytime.js';
import ramadan from './ramadan.js';
import riddles from './riddles.js';
import teasers from './teasers.js';

// The My games screen shows one section per subject, in this order.
export const SUBJECTS = [
  // bg: borrows another subject's background picture until Willow Woods has its own art.
  { id: 'woods', name: 'Salahs’ Smartspace', emoji: '🌳', sub: '6 friends to help', games: [woods] },
  // Not for the youngest (both games are explorer and champion only), so her screen stays at nine cards.
  { id: 'brain', name: 'Brain games', emoji: '🦉', bg: 'fun', games: [riddles, teasers] },
  { id: 'english', name: 'English', emoji: '📚', games: [sounds, words, grammar, storytime, reading, wordbuilder, writers] },
  { id: 'maths', name: 'Maths', emoji: '🔢', games: [maths, sports, clock, measure, mapmaker, graphs, shapes, numbers, fractions] },
  { id: 'geo', name: 'Geography', emoji: '🌍', games: [globe, flags, worldQuiz, ozexplorer] },
  { id: 'history', name: 'History', emoji: '🏛️', games: [timetravel, ancient, peoples, civics] },
  { id: 'world', name: 'Science & nature', emoji: '🔬', games: [world, experiments, sorting, life, planet, fairtest, codebot] },
  { id: 'life', name: 'Life skills', emoji: '🏡', games: [house, manners, safety, lunchbox, shop] },
  { id: 'islam', name: 'Islam', emoji: '🕌', games: [ramadan, quran, wudu, duas, pillars, stories, letters] },
  { id: 'art', name: 'Art & colour', emoji: '🎨', games: [colouring, drawing] },
  { id: 'fun', name: 'Puzzles & action', emoji: '🧩', games: [balloons, catchGame, jigsaw, memory] },
];

export const GAMES = SUBJECTS.flatMap(s => s.games);

/* Age check (15 Dec 2026). A game's `bands` say which age groups it has a version for.
   These are games that have a version for a child's group but still do not suit that
   child: too young for them, with nothing left to learn. Balloon Pop is the 3-year-old's
   only (see its bands). To put a game back for a child, take its id out of the list. */
const NOT_FOR = {
  nine: ['catch', 'storytime'],            // champion
  seven: ['house', 'sounds', 'storytime'], // the older explorer, who plays the harder versions
  six: [],
  three: [],
};
const who = child => (child.band === 'champion' ? 'nine' : child.band === 'little' ? 'three' : child.older ? 'seven' : 'six');
export const suits = (game, child) => game.bands.includes(child.band) && !NOT_FOR[who(child)].includes(game.id);
