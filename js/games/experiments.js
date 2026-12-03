/* =========================================================
   Game: Experiment Lab
   Hands-on science, like real experiments:
     1. Guess what will happen (predict).
     2. Tap "Test it!" and watch the experiment.
     3. See if the guess was right, and hear why it happened.
   A wrong guess is a wrong answer: the older children lose a heart
   (3 wrong = start again). The 3-year-old never loses.
   Bands:
     little   - sink or float, magnets and colours, 2 choices, 4 per game.
     explorer - experiment-bank.js EXPLORER_LAB (about age 8-9), 8 per game.
     champion - experiment-bank.js CHAMPION_LAB (about age 10-12), 10 per game.
   Each child gets experiments they have not done lately first.
   ========================================================= */
import { el, speak, speakThen, sfx, toast, shuffle, wiggle, praiseFor } from '../core.js';
import { confetti } from '../fun.js';
import { freshPick } from '../fresh.js';
import { starsFrom } from '../quiz.js';
import { EXPLORER_LAB, CHAMPION_LAB } from './experiment-bank.js';

/* The 3-year-old's experiments. options[0] is the right answer; lvl 2 ones are not used. */
export const EXPERIMENTS = [
  // Sink or float
  ...[
    ['🍎', 'apple', 'Float', 'Apples have lots of air inside, so they float.'],
    ['🪨', 'rock', 'Sink', 'A rock is heavy for its size, so it sinks.'],
    ['🦆', 'rubber duck', 'Float', 'The duck is full of air, so it floats.'],
    ['🪙', 'coin', 'Sink', 'A coin is small but heavy metal, so it sinks.'],
    ['🍃', 'leaf', 'Float', 'A leaf is very light and flat, so it floats.'],
    ['🔑', 'key', 'Sink', 'Keys are made of metal, so they sink.'],
    ['🪵', 'block of wood', 'Float', 'Wood is lighter than water, so it floats.'],
    ['🍊', 'orange', 'Float', 'The peel is full of tiny air pockets, like a life jacket!'],
    ['🧊', 'ice cube', 'Float', 'Ice is lighter than water, so ice cubes float.'],
    ['🥄', 'metal spoon', 'Sink', 'A metal spoon sinks to the bottom.'],
    ['🥚', 'fresh egg', 'Sink', 'A fresh egg sinks. In very salty water it would float!'],
    ['⚽', 'ball', 'Float', 'A ball is full of air, so it floats.'],
  ].map(([pic, name, right, why], i) => ({ id: `float${i}`, kind: 'float', lvl: 1, pic, q: `Will the ${name} sink or float?`, options: [right, right === 'Float' ? 'Sink' : 'Float'], why })),
  // Magnets
  ...[
    ['📎', 'paperclip', true, 'Paperclips are made of steel, and magnets attract steel.'],
    ['🔩', 'iron nail', true, 'Magnets attract iron, so the nail sticks.'],
    ['✏️', 'pencil', false, 'Pencils are wood, and magnets do not attract wood.'],
    ['🥤', 'plastic cup', false, 'Magnets do not attract plastic.'],
    ['🥫', 'drink can', false, 'Drink cans are made of aluminium, which is not magnetic.', 2],
    ['🪙', 'Australian coin', false, 'Australian coins are not magnetic, even though they are metal!', 2],
    ['🧦', 'sock', false, 'Magnets do not attract cloth.'],
    ['🪛', 'steel screwdriver', true, 'The steel end of a screwdriver sticks to a magnet.'],
    ['🧷', 'safety pin', true, 'Safety pins are steel, so they stick.'],
    ['🍌', 'banana', false, 'Food is not magnetic.'],
  ].map(([pic, name, sticks, why, lvl = 1], i) => ({ id: `mag${i}`, kind: 'magnet', lvl, pic, q: `Will the magnet pick up the ${name}?`, options: sticks ? ['Yes, it sticks', 'No'] : ['No', 'Yes, it sticks'], sticks, why })),
  // Mixing colours
  ...[
    ['red', 'yellow', 'Orange', ['Green', 'Purple'], '#ef4444', '#facc15', '#f97316'],
    ['blue', 'yellow', 'Green', ['Orange', 'Pink'], '#3b82f6', '#facc15', '#22c55e'],
    ['red', 'blue', 'Purple', ['Green', 'Brown'], '#ef4444', '#3b82f6', '#8b5cf6'],
    ['red', 'white', 'Pink', ['Orange', 'Grey'], '#ef4444', '#ffffff', '#f9a8d4'],
    ['black', 'white', 'Grey', ['Pink', 'Blue'], '#111827', '#ffffff', '#9ca3af'],
    ['blue', 'white', 'Light blue', ['Purple', 'Green'], '#3b82f6', '#ffffff', '#93c5fd'],
  ].map(([a, b, right, wrong, ca, cb, cmix], i) => ({ id: `mix${i}`, kind: 'mix', lvl: 1, q: `What colour will ${a} and ${b} make?`, options: [right, ...wrong], ca, cb, cmix, why: `${a[0].toUpperCase() + a.slice(1)} and ${b} make ${right.toLowerCase()}.` })),
];

export default {
  id: 'experiments',
  title: 'Experiment Lab',
  emoji: '🧪',
  bands: ['little', 'explorer', 'champion'],
  noBuddy: true, // needs the whole screen

  start(ctx) {
    const { root, band, child } = ctx;
    const little = band === 'little';
    const list = little ? littleList(child) : freshPick(child, `lab-${band}`, band === 'champion' ? CHAMPION_LAB : EXPLORER_LAB, band === 'champion' ? 10 : 8, x => x.id);
    let i = 0, mistakes = 0;
    next();

    function next() {
      const x = list[i];
      const stage = el('div', { class: `lab lab-${x.kind}` });
      draw(x, stage);
      const box = el('div', { class: 'options lab-options' });
      const shown = little ? x.options.slice(0, 2) : x.options;
      box.append(...shuffle(shown).map(opt => {
        const b = el('button', { class: 'option', onclick: () => guess(opt, b) }, opt);
        return b;
      }));
      const testBtn = el('button', { class: 'big-btn lab-test', disabled: true }, '🧪 Test it!');
      const step = el('p', { class: 'lab-step' }, `Experiment ${i + 1} of ${list.length}: first, make a guess!`);
      root.replaceChildren(
        el('div', { class: 'prompt' },
          el('button', { class: 'icon-btn', 'aria-label': 'Say it again', onclick: () => speak(x.q) }, '🔊'),
          el('p', {}, x.q)),
        step,
        stage, el('div', { class: 'lab-act' }, box, testBtn));
      speak(x.q);

      function guess(opt, b) {
        if (box.dataset.locked) return;
        box.dataset.locked = '1';
        b.classList.add('chosen');
        testBtn.disabled = false;
        testBtn.classList.add('pulse');
        speak('Now tap Test it, and see what happens!');
        testBtn.onclick = () => {
          testBtn.disabled = true; testBtn.classList.remove('pulse');
          run(x, stage).then(() => {
            if (!root.isConnected) return;
            // Only now, after the test, is the guess marked right or wrong.
            const ok = opt === x.options[0];
            const info = { q: x.q, answer: x.options[0] };
            for (const btn of box.children) if (btn.textContent === x.options[0]) btn.classList.add('right');
            if (ok) { sfx.right(info); confetti({ count: 50 }); }
            else { mistakes++; b.classList.add('wrong'); wiggle(b); sfx.tryAgain(info); } // costs a heart (not for the little band)
            step.textContent = x.why; step.classList.add('lab-why');
            const head = ok ? praiseFor(x.q) : 'Not quite!';
            toast(ok ? `${head} You guessed right!` : `Not quite! The answer is: ${x.options[0]}`, 2600);
            speakThen([head, x.why], 1500).then(() => {
              if (!root.isConnected) return; // out of hearts, or the child left
              testBtn.replaceWith(el('button', { class: 'big-btn lab-test', onclick: () => { i++; i < list.length ? next() : done(); } }, i + 1 < list.length ? 'Next experiment ➡️' : 'Finish ✅'));
            });
          });
        };
      }
    }

    function done() {
      ctx.finish(starsFrom(mistakes, band), `You did ${list.length} experiments. You are a real scientist!`);
    }
  },
};

/* The 3-year-old gets 4 experiments, a mix of sink or float, magnets and colours. */
function littleList(child) {
  const pool = EXPERIMENTS.filter(x => x.lvl === 1);
  const kinds = shuffle([...new Set(pool.map(x => x.kind))]);
  const list = [];
  for (let i = 0; list.length < 4 && i < 20; i++) {
    const k = kinds[i % kinds.length];
    const got = freshPick(child, `exp-${k}`, pool.filter(x => x.kind === k), 1, x => x.id)[0];
    if (got && !list.includes(got)) list.push(got);
  }
  return list;
}

/* ---------- The experiment pictures ---------- */
function draw(x, stage) {
  if (x.kind === 'obs') {
    stage.append(el('div', { class: 'bench' },
      el('span', { class: 'setup' }, x.setup),
      el('span', { class: 'arrow' }, '➡️'),
      el('span', { class: 'result' }, '❓')));
  } else if (x.kind === 'float') {
    stage.append(el('div', { class: 'tank' }, el('div', { class: 'water' }), el('div', { class: 'thing' }, x.pic)));
  } else if (x.kind === 'magnet') {
    stage.append(el('div', { class: 'magnet-row' }, el('span', { class: 'magnet' }, '🧲'), el('span', { class: 'thing' }, x.pic)));
  } else if (x.kind === 'mix') {
    stage.append(el('div', { class: 'mix-row' },
      el('span', { class: 'pot', style: `--c:${x.ca}` }), el('span', { class: 'plus' }, '+'),
      el('span', { class: 'pot', style: `--c:${x.cb}` }), el('span', { class: 'plus' }, '='),
      el('span', { class: 'pot bowl', style: '--c:#f1f5f9' }, '?')));
  }
}

/* Play the experiment. Resolves when the animation has finished. */
function run(x, stage) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => stage.querySelector(s);
  if (x.kind === 'obs') {
    $('.setup').classList.add('testing');
    sfx.pop();
    return wait(1400).then(() => { const r = $('.result'); r.textContent = x.result; r.classList.add('pop-in', 'shown'); return wait(700); });
  }
  if (x.kind === 'float') {
    $('.thing').classList.add(x.options[0] === 'Float' ? 'floats' : 'sinks');
    sfx.pop();
    return wait(1800);
  }
  if (x.kind === 'magnet') {
    if (x.sticks) $('.thing').classList.add('pulled'); else $('.thing').classList.add('wobble');
    return wait(1400);
  }
  if (x.kind === 'mix') {
    for (const p of stage.querySelectorAll('.pot:not(.bowl)')) p.classList.add('pour');
    return wait(900).then(() => { const b = $('.bowl'); b.style.setProperty('--c', x.cmix); b.textContent = ''; b.classList.add('filled'); return wait(900); });
  }
  return wait(500);
}
