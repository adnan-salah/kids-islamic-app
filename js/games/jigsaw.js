/* =========================================================
   Game: Jigsaw Fun
   Teaches: shapes, patience and problem solving.
   Pick a picture, then drag the pieces onto the board.
   A faint copy of the picture shows where each piece goes.
   Bands:
     little   - 9 pieces (3 x 3).
     explorer - 25 pieces (5 x 5).
     champion - 36 pieces (6 x 6).
   The pictures are original, made for this app, saved in
   img/puzzles/ (thumbnails in img/thumb/), in four sets (SETS).
   ========================================================= */
import { el, speak, sfx, toast, wiggle, shuffle, pick, PRAISE, loadState, saveState } from '../core.js';

// Each child gets a picture set that suits them. The 3-year-old only sees
// Little friends; the older children choose one of three sets (remembered in
// child.jigSet) and can swap any time with the tabs.
export const SETS = [
  { id: 'little', name: 'Little friends', emoji: '🐣', pics: [
    ['p01', 'Kitten house'], ['p02', 'Shark family'], ['p03', 'Masjid at night'], ['p04', 'Camel'],
    ['p05', 'Sea turtle'], ['p06', 'Bunny garden'], ['p07', 'Ducks'], ['p08', 'Elephant'],
    ['p09', 'Little red car'], ['p10', 'Puppy and kitten'], ['p11', 'Owl at night'], ['p12', 'Cat’s bedroom'],
    ['p13', 'Kittens baking'], ['p14', 'Whale and baby'], ['p15', 'Octopus and fish'], ['p16', 'Bubble bath kitten'],
    ['p17', 'Penguin family'], ['p18', 'Teddy picnic'], ['p19', 'Rainbow treehouse'], ['p20', 'Ladybird garden'],
    ['p21', 'Baby dinosaur'], ['p22', 'Giraffe and zebra'], ['p23', 'Busy digger'], ['p24', 'Fire engine'],
    ['p25', 'Rocket to the moon'], ['p26', 'Little blue train'], ['p27', 'Puppy football'], ['p28', 'Tractor farm']] },
  { id: 'sparkle', name: 'Sparkle', emoji: '✨', pics: [
    ['s01', 'Kitten dollhouse'], ['s02', 'Rainbow painter'], ['s03', 'Cat café'], ['s04', 'Castle in the clouds'],
    ['s05', 'Underwater palace'], ['s06', 'Blossom bike ride'], ['s07', 'Cake shop'], ['s08', 'Unicorn meadow'],
    ['s09', 'Bunny tea party'], ['s10', 'Reading fort'], ['s11', 'Star stage'], ['s12', 'Magic in the sky'],
    ['s13', 'Dance practice'], ['s14', 'Blossom walk']] },
  { id: 'speed', name: 'Sport & speed', emoji: '🏎️', pics: [
    ['r01', 'Race car'], ['r02', 'Pit stop'], ['r03', 'Supercar on the coast'], ['r04', 'Supercar garage'],
    ['r05', 'Goal save'], ['r06', 'Backyard soccer'], ['r07', 'Trophy win'], ['r08', 'Night race'],
    ['r09', 'Rally car'], ['r10', 'Monster truck'], ['r11', 'The red stadium'], ['r12', 'Winning goal'],
    ['r13', 'Champions'], ['r14', 'Dinosaur valley'], ['r15', 'Rocket launch'], ['r16', 'Dirt bike jump'],
    ['r17', 'Robot workshop'], ['r18', 'Whale shark dive']] },
  { id: 'style', name: 'Style & world', emoji: '🌍', pics: [
    ['c01', 'Best friends'], ['c02', 'Book lover’s library'], ['c03', 'Story comes alive'], ['c04', 'Design studio'],
    ['c05', 'Spelling champion'], ['c06', 'Istanbul sunset'], ['c07', 'Balloon valley'], ['c08', 'Moroccan courtyard'],
    ['c09', 'Northern lights'], ['c10', 'Dream bedroom'], ['c11', 'Concert night'], ['c12', 'City rooftop'],
    ['c13', 'Dance crew'], ['c14', 'Train across the sea'], ['c15', 'Alpine village'], ['c16', 'Uluru sunset'],
    ['c17', 'Great Barrier Reef'], ['c18', 'Lavender fields'], ['c19', 'Rainforest waterfall'], ['c20', 'Autumn lake']] },
].map(set => ({ ...set, pics: set.pics.map(([id, name]) => ({ id, name })) }));
export const PUZZLES = SETS.flatMap(set => set.pics);
const src = p => `img/puzzles/${p.id}.jpg`;

export default {
  noRun: true, // opens on a menu, so Play leaves it out
  id: 'jigsaw',
  noFit: true, // sizes itself; touches are measured on its own surface
  title: 'Jigsaw Fun',
  emoji: '🧩',
  noStats: true, // no right or wrong answers to count
  noLives: true, // a misplaced piece is not a wrong answer
  noBuddy: true, // board and pieces need the whole width
  bands: ['little', 'explorer', 'champion'],

  start(ctx) {
    const { root, band, child } = ctx;
    const N = { little: 3, explorer: 5, champion: 6 }[band];
    menu();

    function menu() {
      // The 3-year-old has one set; the 9-year-old starts on hers; an explorer picks once.
      const older = band !== 'little';
      const current = SETS.find(x => x.id === (older ? child.jigSet : 'little')) || (band === 'champion' ? SETS[3] : null);
      const choose = set => {
        sfx.tap();
        child.jigSet = set.id;
        // Save the choice now, even if they leave before finishing a puzzle.
        const st = loadState(), me = st.children.find(c => c.id === child.id);
        if (me) { me.jigSet = set.id; saveState(st); }
        menu();
      };
      const thumb = (p, onclick, label) => el('button', { class: 'puzzle-thumb', 'aria-label': label || p.name, onclick },
        el('img', { src: `img/puzzles/${p.id}.jpg`, alt: '', loading: 'lazy' }), // full picture: sharp at the bigger size
        label ? el('span', { class: 'puzzle-set-name' }, label) : null);
      root.replaceChildren(...[
        el('div', { class: 'prompt' },
          el('button', { class: 'icon-btn', 'aria-label': 'Say it again', onclick: () => speak('Pick a picture!') }, '🔊'),
          el('p', {}, 'Pick a picture!')),
        older ? el('div', { class: 'chips puzzle-sets' }, SETS.slice(1).map(set =>
          el('button', { class: `chip${set === current ? ' on' : ''}`, onclick: () => choose(set) }, `${set.emoji} ${set.name}`))) : null,
        current
          ? el('div', { class: `puzzle-pick big${older ? '' : ' little'}` }, current.pics.map(p => thumb(p, () => { sfx.tap(); play(p); })))
          // No set yet: show each set's first picture as a big choice.
          : el('div', { class: 'puzzle-pick sets' }, SETS.slice(1).map(set => thumb(set.pics[0], () => choose(set), `${set.emoji} ${set.name}`))),
      ].filter(Boolean));
      speak('Pick a picture!');
    }

    function play(p) {
      let placed = 0, mistakes = 0;
      const url = `url("${src(p)}")`;
      const tile = i => ({
        backgroundImage: url,
        backgroundSize: `${N * 100}% ${N * 100}%`,
        backgroundPosition: `${(i % N) * 100 / (N - 1)}% ${Math.floor(i / N) * 100 / (N - 1)}%`,
      });

      // The board: faint picture behind, one empty cell per piece.
      const cells = Array.from({ length: N * N }, (_, i) => el('div', { class: 'jig-cell', 'data-i': i }));
      const ghostPic = el('div', { class: 'jig-ghost' });
      ghostPic.style.backgroundImage = url;
      // Only the 3-year-old gets the faint finished picture as a guide. The older children asked for none.
      const board = el('div', { class: 'jig-board', style: `grid-template-columns:repeat(${N},1fr)` }, band === 'little' ? ghostPic : null, cells);

      // The tray: the same pieces, mixed up.
      const pieces = shuffle(cells.map((_, i) => i)).map(i => {
        const piece = el('div', { class: 'jig-piece', 'data-i': i });
        Object.assign(piece.style, tile(i));
        piece.addEventListener('pointerdown', e => drag(e, piece));
        return piece;
      });
      const tray = el('div', { class: `jig-tray n${N}` }, pieces);

      root.replaceChildren(
        el('div', { class: 'prompt' },
          el('button', { class: 'icon-btn', 'aria-label': 'Say it again', onclick: () => speak('Put the pieces in the right places.') }, '🔊'),
          el('p', {}, 'Put the pieces in the right places.')),
        el('div', { class: 'jig-area' }, board, tray));
      speak('Put the pieces in the right places.');

      function drag(e, piece) {
        if (piece.classList.contains('placed')) return;
        e.preventDefault();
        piece.setPointerCapture(e.pointerId);
        const size = board.getBoundingClientRect().width / N; // drag at board size
        const ghost = piece.cloneNode();
        Object.assign(ghost.style, { position: 'fixed', width: `${size}px`, height: `${size}px`, zIndex: 30, pointerEvents: 'none' });
        ghost.classList.add('dragging');
        document.body.append(ghost);
        piece.classList.add('lifted');
        const move = ev => {
          ghost.style.left = `${ev.clientX - size / 2}px`;
          ghost.style.top = `${ev.clientY - size / 2}px`;
        };
        move(e);
        const up = ev => {
          piece.removeEventListener('pointermove', move);
          piece.removeEventListener('pointerup', up);
          piece.removeEventListener('pointercancel', up);
          ghost.remove();
          piece.classList.remove('lifted');
          const target = document.elementsFromPoint(ev.clientX, ev.clientY).find(n => n.classList?.contains('jig-cell'));
          if (!target) return; // dropped elsewhere: piece goes back to the tray
          if (target.dataset.i === piece.dataset.i && !target.firstChild) {
            sfx.right();
            const done = el('div', { class: 'jig-fill' });
            Object.assign(done.style, tile(Number(piece.dataset.i)));
            target.append(done);
            piece.classList.add('placed');
            placed++;
            if (placed === N * N) finish();
            else if (placed % 3 === 0) toast(pick(PRAISE));
          } else {
            mistakes++;
            sfx.tryAgain();
            wiggle(piece);
          }
        };
        piece.addEventListener('pointermove', move);
        piece.addEventListener('pointerup', up);
        piece.addEventListener('pointercancel', up);
      }

      function finish() {
        board.classList.add('complete');
        sfx.win();
        setTimeout(() => ctx.finish(band === 'little' || mistakes <= N * N ? 3 : 2, /* no guide picture, so some trial and error is fair */ 'You finished the puzzle!'), 1800);
      }
    }
  },
};
