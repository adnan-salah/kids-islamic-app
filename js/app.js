/* =========================================================
   app.js: screens and navigation.
   Screens: Who's playing -> Subjects -> Games in a subject -> Game -> Well done
            plus My levels (levels, tiers, real rewards), the treasure chest, and a Parent area
            behind a hold-and-PIN lock.
   ========================================================= */
import { loadState, saveState, resetState, speak, stopSpeech, sayFirst, usePraise, sfx, el, pick, shuffle, toast, englishVoices, voiceSettings, setVoice, NATURAL, askGrownUp, hasPin, setPin, clearPin, pinPad, soundReady, makeBackup, restoreBackup, lastBackup, markBackedUp } from './core.js';
import { GAMES, SUBJECTS, suits } from './games/index.js';
import { WOODS_BANDS, woodsBand, ageFrom } from './games/woods/bands.js';
import { kasem, kasemSays, buddy, confetti, recordPlay, streakOf, gamesToday, chestReady, chestOpenedToday, openChest, GAMES_FOR_CHEST, CHEST_STARS, TREASURES } from './fun.js';
import { mathsLevelOf, mathsStage, MATHS_LEVELS } from './games/maths.js';
import { trackGame, totals, daysAgo, today, missedSince } from './stats.js';
import { OUTCOMES, SUBJECT_NAMES, STAGE_NAMES, COVERED, codesAt, targetStage } from './nesa.js';
import { levelOf, levelProgress, tierOf, tierInfo, titleFor, subjectLevel, starsIn, checkLevels, pendingRewards, rewardFor, DEFAULT_REWARDS, LEVELS_PER_TIER, starsForLevel } from './levels.js';

const app = document.getElementById('app');
let state = loadState();
const applyCalm = () => document.body.classList.toggle('calm', !!state.calm); // parent switch: no bobbing or pulsing
applyCalm();
migrate();

/* ---------- Ramadan and Eid themes ----------
   Automatic uses the expected dates below (they can be a day out, depending
   on the moon), or a parent picks one in the parent area. While a theme is
   on, the home screen is dressed up and the Ramadan & Eid game appears. */
const SEASONS = [ // [theme, first day, last day]
  ['ramadan', '2027-02-08', '2027-03-09'], ['eid', '2027-03-10', '2027-03-12'], ['eid', '2027-05-16', '2027-05-18'],
  ['ramadan', '2028-01-28', '2028-02-25'], ['eid', '2028-02-26', '2028-02-28'], ['eid', '2028-05-05', '2028-05-07'],
  ['ramadan', '2029-01-16', '2029-02-13'], ['eid', '2029-02-14', '2029-02-16'], ['eid', '2029-04-24', '2029-04-26'],
  ['ramadan', '2030-01-05', '2030-02-03'], ['eid', '2030-02-04', '2030-02-06'], ['eid', '2030-04-13', '2030-04-15'],
];
function themeNow() {
  const chosen = state.theme || 'auto';
  if (chosen !== 'auto') return chosen === 'off' ? null : chosen;
  const d = today();
  return SEASONS.find(([, a, b]) => d >= a && d <= b)?.[0] || null;
}
function applyTheme() {
  const t = themeNow();
  document.body.dataset.theme = t || '';
  GAMES.find(g => g.id === 'ramadan').bands = t ? ['little', 'explorer', 'champion'] : [];
}
applyTheme();

/* Older saves: work out level totals and tiers without giving
   rewards for stars earned before levels existed. */
function migrate() {
  for (const c of state.children) {
    for (const rec of Object.values(c.played || {})) rec.total ??= rec.best * rec.times;
    c.tierSeen ??= tierOf(levelOf(c.stars));
    c.rewardsEarned ??= [];
    // An Explorer with a birth month of 7+ years is the older Explorer (parent area can change it).
    if (c.band === 'explorer' && c.older === undefined && ageFrom(c.birth) !== null) c.older = ageFrom(c.birth) >= 7;
  }
  saveState(state);
}

const AVATARS = ['🌙', '⭐', '🌸', '🐣', '🦋', '🐢', '🦁', '🐪', '🌻', '🚀', '🐱', '🌈'];

/* A child's picture: their photo if a parent added one, else their emoji. */
function avatarEl(child, cls = 'emoji') {
  return child.photo
    ? el('img', { class: `avatar-photo ${cls}`, src: child.photo, alt: '' })
    : el('span', { class: cls }, child.avatar);
}

/* Let the parent frame a chosen photo: drag to move, pinch or use the
   slider to zoom, then save it as a small square (so it fits in tablet
   storage). Resolves with the picture, or null if they cancel.
   The photo stays on this tablet only. It is never uploaded anywhere. */
function cropPhoto(file, size = 320) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.onload = () => {
      const W = img.naturalWidth, H = img.naturalHeight;
      const view = el('div', { class: 'crop-view' });
      const pic = el('img', { class: 'crop-img', src: url, alt: '', draggable: 'false' });
      view.append(pic, el('div', { class: 'crop-ring' }));
      const slider = el('input', { type: 'range', min: '1', max: '4', step: '0.01', value: '1', class: 'crop-zoom', 'aria-label': 'Zoom' });
      let V = 0, zoom = 1, ox = 0, oy = 0;
      const scale = () => (V / Math.min(W, H)) * zoom;
      function clamp() {
        const s = scale();
        ox = Math.min(0, Math.max(V - W * s, ox));
        oy = Math.min(0, Math.max(V - H * s, oy));
      }
      function draw() {
        clamp();
        const s = scale();
        pic.style.width = `${W * s}px`;
        pic.style.height = `${H * s}px`;
        pic.style.transform = `translate(${ox}px, ${oy}px)`;
      }
      // Zoom around a point in the frame (the centre, or between two fingers).
      function zoomTo(z, cx = V / 2, cy = V / 2) {
        const s0 = scale();
        zoom = Math.min(4, Math.max(1, z));
        const s1 = scale();
        ox = cx - (cx - ox) * (s1 / s0);
        oy = cy - (cy - oy) * (s1 / s0);
        slider.value = String(zoom);
        draw();
      }
      slider.addEventListener('input', () => zoomTo(Number(slider.value)));
      const pts = new Map();
      let pinch = null;
      view.addEventListener('pointerdown', e => { view.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = null; });
      view.addEventListener('pointermove', e => {
        const prev = pts.get(e.pointerId);
        if (!prev) return;
        const now = { x: e.clientX, y: e.clientY };
        pts.set(e.pointerId, now);
        if (pts.size === 1) { ox += now.x - prev.x; oy += now.y - prev.y; draw(); return; }
        const [a, b] = [...pts.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const r = view.getBoundingClientRect();
        const mid = { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top };
        if (pinch) zoomTo(pinch.zoom * dist / pinch.dist, mid.x, mid.y);
        else pinch = { dist, zoom };
      });
      const up = e => { pts.delete(e.pointerId); pinch = null; };
      view.addEventListener('pointerup', up);
      view.addEventListener('pointercancel', up);
      view.addEventListener('wheel', e => { e.preventDefault(); zoomTo(zoom * (e.deltaY < 0 ? 1.1 : 0.9)); }, { passive: false });

      const close = result => { overlay.remove(); URL.revokeObjectURL(url); resolve(result); };
      const overlay = el('div', { class: 'crop-overlay' },
        el('div', { class: 'crop-box' },
          el('h2', {}, 'Move and zoom the photo'),
          el('p', { class: 'note' }, 'Drag to move. Pinch or use the slider to zoom.'),
          view,
          el('div', { class: 'crop-zoom-row' }, el('span', {}, '➖'), slider, el('span', {}, '➕')),
          el('div', { class: 'row' },
            el('button', { class: 'big-btn secondary', onclick: () => close(null) }, 'Cancel'),
            el('button', { class: 'big-btn', onclick: () => {
              const s = scale();
              const canvas = el('canvas', { width: size, height: size });
              canvas.getContext('2d').drawImage(img, -ox / s, -oy / s, V / s, V / s, 0, 0, size, size);
              close(canvas.toDataURL('image/jpeg', 0.85));
            } }, '✅ Use photo'))));
      document.body.append(overlay);
      requestAnimationFrame(() => {
        V = view.clientWidth;
        const s = scale();
        ox = (V - W * s) / 2; oy = (V - H * s) / 2;
        draw();
      });
    };
    img.src = url;
  });
}


/* Each screen sets a background picture (img/art/bg-*.jpg) via CSS. */
const setBg = name => { document.body.dataset.bg = name; };

/* Pop tiles in one after another. */
const stagger = (nodes, step = 60) => nodes.forEach((n, i) => { n.style.animationDelay = `${i * step}ms`; });

/* ---------- Screen 1: Who's playing? ---------- */
function showWho() {
  setBg('home');
  const tiles = state.children.map(child =>
    el('button', { class: 'tile pop-in', onclick: () => { sfx.tap(); showGames(child.id); } },
      avatarEl(child),
      el('span', { class: 'label' }, child.name),
      el('span', { class: 'sub' }, `${tierInfo(tierOf(levelOf(child.stars))).icon} Level ${levelOf(child.stars)}`, streakOf(child) > 1 ? `   🔥 ${streakOf(child)}` : ''),
      pendingRewards(child).length ? el('span', { class: 'badge-new' }, '🎁 Reward!') : null,
    ));
  stagger(tiles);
  app.replaceChildren(
    el('div', { class: 'topbar' },
      el('h1', {}, 'Who’s playing?'),
      parentButton(),
    ),
    kasemSays('hi', 'Hi! I’m Noor the Sea Turtle. Who’s playing today?', 'hero'),
    el('div', { class: 'tile-grid' }, tiles),
  );
}

/* The top bar on a child's screens: back, name, streak, treasure progress, stars. */
function childBar(child, onBack, backIcon = '⬅️', backLabel = 'Back') {
  const streak = streakOf(child);
  const n = Math.min(gamesToday(child), GAMES_FOR_CHEST);
  const chest = chestReady(child)
    ? el('button', { class: 'chip chest-chip ready', onclick: () => showChest(child.id) }, '🎁 Open!')
    : el('button', { class: 'chip chest-chip', 'aria-label': 'Treasure chest', onclick: () => {
        // Tapping the gift says what it is for.
        const line = chestOpenedToday(child) ? 'You opened today’s treasure. Come back tomorrow!' : 'Play three games in one day to open the treasure chest!';
        sfx.tap(); toast(`🎁 ${line}`, 3200, 'low'); speak(line);
      } }, chestOpenedToday(child) ? '🎁 ✓' : `🎁 ${n}/${GAMES_FOR_CHEST}`);
  return el('div', { class: 'topbar' },
    el('button', { class: 'icon-btn', 'aria-label': backLabel, onclick: onBack }, backIcon),
    el('h1', { class: 'with-avatar' }, avatarEl(child, 'avatar-small'), child.name),
    streak > 1 ? el('span', { class: 'chip streak' }, `🔥 ${streak} days`) : null,
    chest,
    pendingRewards(child).length ? el('button', { class: 'chip reward-chip', onclick: () => showReward(child.id) }, '🎁 Reward!') : null,
    levelChip(child),
  );
}

/* ---------- Screen 2: pick a subject ---------- */
function showGames(childId) {
  const child = findChild(childId);
  run = null;
  document.body.dataset.band = child.band;
  setBg('home');
  const subjects = SUBJECTS.filter(s => s.games.some(g => suits(g, child)));
  const cards = subjects.map(subject => {
    const games = subject.games.filter(g => suits(g, child));
    const fresh = games.filter(g => !child.played[g.id]).length;
    return el('button', { class: `subject-card pop-in s-${subject.id}`, onclick: () => { sfx.tap(); games.length === 1 && subject.games.length === 1 ? playGame(childId, games[0].id) : showSubject(childId, subject.id); } },
      el('span', { class: 'subject-pic', style: `background-image:url(img/thumb/bg-${subject.bg || subject.id}.jpg)` }),
      el('span', { class: 'subject-emoji' }, subject.emoji),
      el('span', { class: 'label' }, subject.name),
      el('span', { class: 'sub' }, subject.sub || `${games.length} game${games.length > 1 ? 's' : ''}`),
      fresh && !subject.sub ? el('span', { class: 'badge-new' }, `${fresh} new`) : null);
  });
  stagger(cards, 70);
  app.replaceChildren(...[
    childBar(child, showWho, '👥', 'Change player'),
    el('div', { class: 'home-row' },
      kasemSays('hi', `Hi ${child.name}! What shall we learn?`),
      el('button', { class: 'play-btn pop-in', 'aria-label': 'Play', onclick: () => { sfx.tap(); startRun(childId); } },
        el('span', { class: 'play-icon', 'aria-hidden': 'true' }, '▶'), 'Play'),
      keepPlaying(child)),
    themeNow() ? el('div', { class: 'season-banner pop-in' }, themeNow() === 'ramadan' ? '🌙 Ramadan Mubarak!' : '🎉 Eid Mubarak!') : null,
    el('div', { class: 'subject-grid' }, cards),
  ].filter(Boolean));
  speak(['Tap Play, or pick a subject!']);
}

/* ---------- Play: a mixed run of games picked for this child ----------
   One big button, no choosing: 3 games from different subjects, the ones
   this child has played least first, always one Islam game. Subjects with
   their own world (Smartspace) or no end (Art) are left out, and so are
   games that open on a menu (noRun). */
const RUN_LENGTH = 3;
let run = null; // { ids, i } while a run is going
function pickRun(child) {
  const ok = GAMES.filter(g => suits(g, child) && !g.noRun && !['woods', 'art'].includes(subjectOf(g.id).id));
  const score = g => (child.played[g.id]?.times || 0) + Math.random() * 2;
  const sorted = ok.map(g => [g, score(g)]).sort((a, b) => a[1] - b[1]).map(([g]) => g);
  const out = [], used = new Set();
  const islam = sorted.find(g => subjectOf(g.id).id === 'islam');
  if (islam) { out.push(islam); used.add('islam'); }
  for (const g of sorted) {
    const sub = subjectOf(g.id).id;
    if (out.length < RUN_LENGTH && !used.has(sub)) { out.push(g); used.add(sub); }
  }
  return shuffle(out).map(g => g.id);
}
function startRun(childId) {
  run = { ids: pickRun(findChild(childId)), i: 0 };
  playGame(childId, run.ids[0]);
}
function nextInRun(childId) {
  run.i++;
  const go = () => playGame(childId, run.ids[run.i]);
  findChild(childId).band === 'little' ? showBreak(childId, go) : go();
}

/* ---------- Sticker break (age 3, between games in a run) ----------
   Nothing to get right: pick a sticker, tap the picture to stick it on. */
const STICKERS = ['⭐', '🌙', '🌸', '🐠', '🦋', '🎈', '🍓', '🌈', '🐢', '🌷'];
const SCENES = ['🏮', '🕌', '🌳', '🏖️'];
function showBreak(childId, then) {
  setBg('home');
  let sticker = STICKERS[0];
  const picks = STICKERS.slice(0, 6).map((st, i) => el('button', { class: `sticker-pick ${i ? '' : 'on'}`, 'aria-label': `Sticker ${st}`, onclick: e => {
    sfx.tap(); sticker = st;
    picks.forEach(b => b.classList.toggle('on', b === e.currentTarget));
  } }, st));
  const board = el('div', { class: 'sticker-board', 'aria-label': 'Tap to add a sticker' }, el('span', { class: 'sticker-scene' }, pick(SCENES)));
  board.addEventListener('pointerdown', e => {
    const r = board.getBoundingClientRect();
    if (board.children.length > 40) board.children[1].remove(); // keep it light
    board.append(el('span', { class: 'stuck pop-in', style: `left:${((e.clientX - r.left) / r.width) * 100}%;top:${((e.clientY - r.top) / r.height) * 100}%` }, sticker));
    sfx.pop();
  });
  app.replaceChildren(
    el('div', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: () => { run = null; showGames(childId); } }, '🏠'),
      el('h1', {}, '🎨 Sticker time!')),
    el('div', { class: 'sticker-break' },
      el('div', { class: 'sticker-row' }, picks),
      board,
      el('button', { class: 'big-btn', onclick: () => { sfx.tap(); then(); } }, el('span', { class: 'btn-pic' }, '▶️'), 'Next game')));
  speak('Sticker time! Tap to add stickers.');
}

/* ---------- Prizes: after each game the child picks one for their shelf ---------- */
const PRIZES = ['🏮', '🌙', '⭐', '🕌', '🌴', '🐪', '🌷', '🌻', '⚽', '🏎️', '🎈', '🧸', '🐠', '🦋', '🌈', '📚', '🍉', '🐢', '🚀', '🪁', '🦒', '🐬', '🍩', '🧁', '🏰', '🛶', '🌍', '🔭', '🪀', '👑'];
function prizePicker(child) {
  const have = new Set(child.prizes || []);
  const offer = shuffle(PRIZES.filter(p => !have.has(p))).slice(0, 3);
  if (!offer.length) return null; // the shelf is full
  const box = el('div', { class: 'prize-pick' }, el('span', { class: 'sub' }, '🎁 Pick a prize:'),
    offer.map(p => el('button', { class: 'prize-btn', 'aria-label': `Prize ${p}`, onclick: () => {
      sfx.right();
      (child.prizes ??= []).push(p);
      saveState(state);
      box.replaceChildren(el('span', { class: 'prize-got pop-in' }, p), el('span', { class: 'sub' }, 'Added to your shelf!'));
    } }, p)));
  return box;
}

/* The last two games this child played, one tap from the home screen. */
function keepPlaying(child) {
  const recent = (child.recent || []).map(id => GAMES.find(g => g.id === id)).filter(g => g && suits(g, child));
  if (!recent.length) return null;
  return el('div', { class: 'keep-playing' },
    el('span', { class: 'kp-label' }, '▶️ Keep playing'),
    recent.map(g => el('button', { class: 'kp-btn', 'aria-label': `Keep playing ${g.title}`, onclick: () => { sfx.tap(); playGame(child.id, g.id); } },
      el('span', { class: 'kp-emoji' }, g.emoji), el('span', { class: 'kp-title' }, g.title))));
}

/* ---------- Screen 2b: the games in one subject ---------- */
function showSubject(childId, subjectId) {
  const child = findChild(childId);
  const subject = SUBJECTS.find(s => s.id === subjectId);
  // A subject that is one game (Willow Woods) has no list to pick from.
  if (subject.games.length === 1) return showGames(childId);
  setBg(subject.bg || subject.id);
  const games = subject.games.filter(g => suits(g, child));
  const tiles = games.map(game =>
    el('button', { class: `tile pop-in ${child.played[game.id] ? '' : 'is-new'}`, onclick: () => { sfx.tap(); playGame(childId, game.id); } },
      el('span', { class: 'emoji' }, game.emoji),
      el('span', { class: 'label' }, game.title),
      el('span', { class: 'sub' }, starsFor(child, game.id)),
    ));
  stagger(tiles);
  app.replaceChildren(
    childBar(child, () => showGames(childId), '⬅️'),
    el('h2', { class: 'subject-heading' }, `${subject.emoji} ${subject.name}`),
    el('div', { class: 'tile-grid' }, tiles),
  );
  // Say the subject's name too, for a child who can't read the heading yet.
  speak([subject.name, 'Pick a game.']);
}

function starsFor(child, gameId) {
  const rec = child.played[gameId];
  if (!rec) return 'New!';
  return rec.best ? '⭐'.repeat(rec.best) : '☆';
}

/* The level chip in the top bar: a mini progress bar. Tap for My levels. */
function levelChip(child) {
  const { level, frac } = levelProgress(child.stars);
  const tier = tierInfo(tierOf(level));
  return el('button', { class: 'level-chip', onclick: () => showLevels(child.id), 'aria-label': `Level ${level}. My levels` },
    el('span', { class: 'level-badge', style: `--tc:${tier.colour}` }, String(level)),
    el('span', { class: 'level-mini' }, el('span', { style: `width:${Math.round(frac * 100)}%` })),
    el('span', { class: 'level-stars' }, `⭐ ${child.stars}`));
}

/* A progress bar. */
const bar = (frac, cls = '') => el('div', { class: `bar ${cls}` }, el('span', { style: `width:${Math.max(3, Math.round(frac * 100))}%` }));

/* ---------- My levels ----------
   Replaces the sticker book: overall level, the tier path with its real
   rewards, a knowledge level for every subject, and treasures. */
function showLevels(childId) {
  const child = findChild(childId);
  setBg('home');
  const { level, frac, toNext } = levelProgress(child.stars);
  const tier = tierOf(level);
  const nextTierLevel = (tier + 1) * LEVELS_PER_TIER;
  const subjects = SUBJECTS.filter(s => s.games.some(g => suits(g, child)));
  const path = [];
  for (let t = 1; t <= Math.max(6, tier + 2); t++) {
    const info = tierInfo(t), got = t <= tier;
    const r = (child.rewardsEarned || []).find(x => x.tier === t);
    path.push(el('div', { class: `tier-step ${got ? 'got' : ''}`, style: `--tc:${info.colour}` },
      el('span', { class: 'tier-icon' }, got ? info.icon : '🔒'),
      el('strong', {}, info.name),
      el('span', { class: 'sub' }, `Level ${t * LEVELS_PER_TIER}`),
      el('span', { class: 'tier-reward' }, r?.given ? '✅ Reward given' : got ? '🎁 Show Mum or Dad!' : `🎁 ${rewardFor(state, t)}`)));
  }
  const found = child.treasures || [];
  app.replaceChildren(
    el('div', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: () => showGames(childId) }, '⬅️'),
      el('h1', {}, `${child.name}’s levels`),
    ),
    el('div', { class: 'book levels' },
      el('div', { class: 'level-hero' },
        el('div', { class: 'level-big', style: `--tc:${tierInfo(tier).colour}` },
          el('span', { class: 'n' }, String(level)), el('span', { class: 'l' }, 'LEVEL')),
        el('div', { class: 'level-text' },
          el('h2', {}, `${tierInfo(tier).icon} ${titleFor(level, child.band)}`),
          bar(frac, 'big'),
          el('p', {}, `⭐ ${toNext} more stars to reach level ${level + 1}.`),
          el('p', { class: 'sub' }, `Reach level ${nextTierLevel} for a real reward: ${rewardFor(state, tier + 1)}`))),
      el('h2', { class: 'book-title' }, '🏆 Reward path'),
      el('div', { class: 'tier-path' }, path),
      el('h2', { class: 'book-title' }, '🧠 What I know'),
      el('div', { class: 'subject-levels' }, subjects.map(sub => {
        const st = starsIn(child, sub.games);
        const sl = subjectLevel(st);
        return el('div', { class: 'subject-level' },
          el('span', { class: 'emoji' }, sub.emoji),
          el('div', {}, el('strong', {}, `${sub.name}: ${sl.icon} ${sl.name}`), bar(sl.frac),
            el('span', { class: 'sub' }, sl.toNext ? `${sl.toNext} star${sl.toNext === 1 ? '' : 's'} to the next level` : 'Top level!')));
      })),
      el('p', { class: 'book-line small' }, `🌍 Countries found on the globe: ${(child.found || []).length}`),
      el('h2', { class: 'book-title' }, `🎁 Treasures found: ${found.length} of ${TREASURES.length}`),
      el('p', { class: 'book-line small' }, 'Play 3 games in a day to open the treasure chest.'),
      el('div', { class: 'sticker-grid small' }, TREASURES.map(t =>
        el('div', { class: `sticker ${found.includes(t) ? '' : 'locked'}` }, found.includes(t) ? t : '❔'))),
      el('h2', { class: 'book-title' }, `🧸 My shelf: ${(child.prizes || []).length} of ${PRIZES.length}`),
      el('p', { class: 'book-line small' }, 'Pick a prize after every game.'),
      el('div', { class: 'sticker-grid small' }, PRIZES.map(p =>
        el('div', { class: `sticker ${child.prizes?.includes(p) ? '' : 'locked'}` }, child.prizes?.includes(p) ? p : '❔')))),
  );
  speak('Here are your levels! Keep earning stars to level up.');
}

/* ---------- Real-life reward ----------
   The child shows this to a grown-up, who gives the reward and
   marks it as given (behind the PIN). */
function showReward(childId) {
  const child = findChild(childId);
  const r = pendingRewards(child)[0];
  if (!r) return showGames(childId);
  setBg('home');
  const info = tierInfo(r.tier);
  setTimeout(() => confetti({ count: 200 }), 200);
  sfx.win();
  app.replaceChildren(
    el('div', { class: 'done-screen reward-screen' },
      el('img', { class: 'big-kasem jump-in', src: 'img/art/noor-trophy.png', alt: '' }),
      el('h2', {}, `${info.icon} ${info.name} reward!`),
      el('p', { class: 'done-msg' }, `${child.name} reached level ${r.tier * LEVELS_PER_TIER}!`),
      el('div', { class: 'reward-card', style: `--tc:${info.colour}` },
        el('span', { class: 'sub' }, 'Your real reward:'),
        el('strong', {}, rewardFor(state, r.tier))),
      el('p', { class: 'big-note' }, '👋 Show this to Mum or Dad!'),
      el('div', { class: 'row' },
        el('button', { class: 'big-btn', onclick: () => askGrownUp('Grown-up: did you give the reward?').then(ok => {
          if (!ok) return showReward(childId);
          r.given = true;
          r.givenDate = new Date().toLocaleDateString('en-CA');
          saveState(state);
          toast('Reward given ✅', 2000);
          pendingRewards(child).length ? showReward(childId) : goOn(childId);
        }) }, '✅ Grown-up: reward given'),
        el('button', { class: 'big-btn secondary', onclick: () => goOn(childId) }, 'Later'))));
  speak([`Amazing! You reached the ${info.name} level!`, 'You earned a real reward!', 'Show this to Mum or Dad!']);
}

/* After the chest or a reward: carry on with a Play run if one is going, else home. */
function goOn(childId) {
  run && run.i + 1 < run.ids.length ? nextInRun(childId) : showGames(childId);
}

/* ---------- Treasure chest ---------- */
function showChest(childId) {
  const child = findChild(childId);
  if (!chestReady(child)) return showGames(childId);
  setBg('home');
  const chest = el('button', { class: 'chest-btn wobble', 'aria-label': 'Open the treasure chest' },
    el('img', { src: 'img/art/chest.png', alt: '' }));
  const msg = el('p', { class: 'chest-msg' }, 'Tap the treasure chest to open it!');
  chest.addEventListener('click', () => {
    if (chest.disabled) return;
    chest.disabled = true;
    const before = child.stars;
    const found = openChest(child);
    const lv = checkLevels(child, before);
    saveState(state);
    if (lv.newTier) setTimeout(() => showReward(childId), 3500);
    sfx.chest();
    chest.classList.remove('wobble');
    chest.classList.add('opened');
    const r = chest.getBoundingClientRect();
    confetti({ from: { x: r.left + r.width / 2, y: r.top + r.height / 3 }, count: 200 });
    chest.replaceChildren(el('span', { class: 'treasure' }, found));
    msg.textContent = `You found a treasure! Plus ${CHEST_STARS} bonus stars!`;
    speak(['You found a treasure!', `Plus ${CHEST_STARS} bonus stars!`]);
    app.querySelector('.after-chest').hidden = false;
  });
  app.replaceChildren(
    el('div', { class: 'done-screen' },
      el('h2', {}, 'Treasure time!'),
      el('div', { class: 'chest-row' }, kasem('cheer', 'bob big-kasem'), chest),
      msg,
      el('div', { class: 'row after-chest', hidden: true },
        el('button', { class: 'big-btn', onclick: () => goOn(childId) }, run && run.i + 1 < run.ids.length ? '▶️ Next game' : 'More games'),
        el('button', { class: 'big-btn secondary', onclick: () => showLevels(childId) }, '🏆 My levels'))));
  speak('Tap the treasure chest to open it!');
}

/* ---------- Screen 3: a game ---------- */
const gameTitle = id => GAMES.find(g => g.id === id)?.title || '';
function subjectOf(gameId) {
  return SUBJECTS.find(s => s.games.some(g => g.id === gameId));
}

function playGame(childId, gameId) {
  const child = findChild(childId);
  const game = GAMES.find(g => g.id === gameId);
  const subject = subjectOf(gameId);
  child.recent = [gameId, ...(child.recent || []).filter(id => id !== gameId)].slice(0, 2);
  // Opening a game is enough to take its "new" label off, even if it is never finished.
  child.played[gameId] ??= { best: 0, times: 0, total: 0 };
  saveState(state);
  setBg(subject.bg || subject.id);
  usePraise(subject.id === 'islam');
  const root = el('div', { class: 'stage' });
  document.body.dataset.band = child.band;
  missed = [];
  let finished = false;
  // Once a child has started playing, the back arrow asks before it quits.
  let touches = 0;
  root.addEventListener('pointerdown', () => { touches++; });
  const leave = () => {
    finished = true; lives = null; trackGame(null); stopSpeech();
    if (run) { run = null; showGames(childId); } else showSubject(childId, subject.id);
  };
  const askLeave = () => {
    if (touches < 3 || document.querySelector('.leave-ask')) return leave();
    const close = () => box.remove();
    const box = el('div', { class: 'leave-ask', role: 'dialog', 'aria-label': 'Stop playing?' },
      el('div', { class: 'leave-card pop-in' },
        kasem('think'),
        el('h2', {}, 'Stop playing?'),
        el('div', { class: 'row' },
          el('button', { class: 'big-btn', onclick: () => { sfx.tap(); close(); } }, el('span', { class: 'btn-pic' }, '▶️'), 'Keep playing'),
          el('button', { class: 'big-btn secondary', onclick: () => { close(); leave(); } }, el('span', { class: 'btn-pic' }, '🚪'), 'Stop'))));
    document.body.append(box);
    speak('Stop playing?');
  };
  // Hearts: the older children get 3 tries per game; the 3-year-old never loses.
  lives = child.band !== 'little' && !game.noLives
    ? { left: MAX_LIVES, box: el('div', { class: 'hearts', 'aria-label': `${MAX_LIVES} hearts` }), lose: () => {
        if (finished) return;
        finished = true;
        trackGame(null);
        if (adapts(child, subject, game)) { adaptLevel(child, subject.id, -1); saveState(state); }
        showLost(childId, gameId);
      } }
    : null;
  if (lives) drawHearts();

  app.replaceChildren(...[
    el('div', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: askLeave }, '⬅️'),
      el('h1', { class: 'game-title' }, `${game.emoji} ${game.title}`),
      lives ? lives.box : null,
    ),
    root,
    game.noBuddy ? null : buddy(),
  ].filter(Boolean));

  const band = playBand(child, subject, game);
  trackGame(child, game, state, contentStage(child, subject, game, band));
  if (!game.noFit) fitStage(root);
  if (child.band === 'little') sayFirst(game.title); // she can't read the tile
  game.start({
    root,
    child,
    band,
    harder: subject.id === 'maths' && child.band !== 'little' && mathsLevelOf(child) === 3,
    finish(stars, message) {
      if (finished) return; // child left the game early
      finished = true;
      lives = null;
      trackGame(null);
      // Save progress: add the stars, remember the best score for this game.
      const before = child.stars;
      child.stars += stars;
      const rec = child.played[gameId] || { best: 0, times: 0, total: 0 };
      rec.best = Math.max(rec.best, stars);
      rec.times += 1;
      rec.total = (rec.total || 0) + stars;
      const lv = checkLevels(child, before);
      if (adapts(child, subject, game)) adaptLevel(child, subject.id, stars === 3 ? 1 : 0);
      child.played[gameId] = rec;
      recordPlay(child);
      saveState(state);
      showDone(childId, gameId, stars, message, lv, before);
    },
  });
}

/* ---------- Hearts (older children only) ----------
   Every wrong answer in any game plays sfx.tryAgain(), which sends a
   'kasem' event with 'wrong'. Here that costs a heart. Three wrong
   answers and the game is lost, so the child starts it again. */
const MAX_LIVES = 3;
let lives = null;
const MISS_PAUSE_MS = 1500;
let missTimer = 0;
// What the child got wrong in this game, to go over on the out-of-hearts screen.
let missed = [];
document.addEventListener('answer', e => {
  const { ok, info } = e.detail;
  if (ok || info?.answer == null) return;
  const q = info.q || document.querySelector('.stage .prompt p')?.textContent;
  if (q && !missed.some(m => m.q === q)) missed.push({ q, answer: String(info.answer) });
});

/* Keep a game on one screen. If what a game draws is taller than the space
   under the top bar, shrink the whole game area just enough to fit (never
   below 70%), so no answer is ever below the fold. Runs again whenever the
   game changes what is on screen. Games that measure touches on a canvas
   opt out with noFit and size themselves. */
function fitStage(root) {
  let frame = 0, timers = [];
  const fit = () => {
    frame = 0;
    if (!root.isConnected) { watcher.disconnect(); removeEventListener('resize', ask); return; }
    root.style.zoom = '';
    const below = parseFloat(getComputedStyle(app).paddingBottom) + parseFloat(getComputedStyle(root).marginBottom);
    const space = innerHeight - (root.getBoundingClientRect().top + scrollY) - below - 2;
    const height = root.offsetHeight;
    if (height > space + 2) root.style.zoom = Math.max(0.7, space / height).toFixed(3);
  };
  const ask = () => { if (!frame) frame = requestAnimationFrame(fit); };
  const watcher = new MutationObserver(() => {
    ask();
    // Pictures and fonts can change the height a moment later.
    timers.forEach(clearTimeout);
    timers = [300, 1200].map(ms => setTimeout(ask, ms));
  });
  watcher.observe(root, { childList: true, subtree: true });
  addEventListener('resize', ask);
  requestAnimationFrame(ask);
}
function drawHearts() {
  if (!lives) return;
  lives.box.replaceChildren(...Array.from({ length: MAX_LIVES }, (_, i) =>
    el('span', { class: i < lives.left ? 'heart' : 'heart gone' }, '❤️')));
  lives.box.setAttribute('aria-label', `${lives.left} hearts left`);
}
document.addEventListener('kasem', e => {
  if (e.detail !== 'wrong' || !lives || !lives.box.isConnected) return;
  lives.left--;
  drawHearts();
  lives.box.classList.remove('hurt'); void lives.box.offsetWidth; lives.box.classList.add('hurt');
  // A short pause after a miss, so mashing buttons cannot burn all three hearts in a few seconds.
  const stage = document.querySelector('.stage');
  if (stage) {
    stage.classList.add('miss-pause');
    clearTimeout(missTimer);
    missTimer = setTimeout(() => stage.classList.remove('miss-pause'), MISS_PAUSE_MS);
  }
  if (lives.left <= 0) {
    const lose = lives.lose;
    lives = null;
    setTimeout(lose, 900);
  }
});

function showLost(childId, gameId) {
  window.scrollTo(0, 0);
  const subject = subjectOf(gameId);
  stopSpeech();
  app.replaceChildren(
    el('div', { class: 'done-screen lost-screen' },
      kasem('think', 'big-kasem jump-in'),
      el('h2', {}, 'Nearly there!'),
      // The hearts fill back up: a fresh start, not a score of zero.
      el('div', { class: 'stars refill' }, [1, 2, 3].map(n => el('span', { style: `animation-delay:${0.2 + n * 0.3}s` }, '❤️'))),
      el('p', { class: 'done-msg' }, 'Your hearts are full again. Have another go!'),
      missed.length ? el('div', { class: 'missed-list' },
        el('strong', {}, 'Remember these:'),
        missed.slice(-2).map(m => el('p', {}, el('span', { class: 'missed-q' }, m.q), el('span', { class: 'missed-a' }, `✅ ${m.answer}`)))) : null,
      el('div', { class: 'row' },
        el('button', { class: 'big-btn', onclick: () => playGame(childId, gameId) }, el('span', { class: 'btn-pic' }, '🔁'), 'Try again'),
        el('button', { class: 'big-btn secondary', onclick: () => { run = null; showSubject(childId, subject.id); } }, el('span', { class: 'btn-pic' }, '🎮'), 'More games'))));
  speak(['Nearly there!', 'Your hearts are full again. Have another go!']);
}

/* Each child has their own maths level (games/maths.js), which moves
   up and down by itself and can be set in the parent area. Maths Fun
   uses it directly; Sports Maths and Time & Money follow it too. */
function mathsBand(child, subject, gameId) {
  if (subject.id === 'maths' && child.band !== 'little' && gameId !== 'maths') return mathsLevelOf(child) >= 4 ? 'champion' : 'explorer';
  return child.band;
}

/* The NSW syllabus stage of the content a game is giving (see nesa.js):
   Maths by the child's maths level, everything else by the version played.
   A game without that version plays its hardest one. */
function contentStage(child, subject, game, band) {
  if (band === 'little') return 'E';
  if (subject.id === 'maths') return mathsStage(child);
  const b = game.bands?.includes(band) ? band : game.bands?.at(-1) ?? band;
  return b === 'little' ? 'E' : b === 'explorer' ? '1' : '3';
}

/* Every other subject moves each older child between the Explorer and
   Champion versions of its games by itself: 2 perfect games in a row
   (no mistakes) = up, 2 lost games in a row = down. child.shift[subject]
   is 0 (own age group) or +1 / -1. An older Explorer (the 7-year-old)
   starts one up. Changing the age group in the parent area resets it. */
const STEPS = ['explorer', 'champion'];
const adapts = (child, subject, game) =>
  subject.id !== 'maths' && subject.id !== 'woods' && child.band !== 'little' && !game.noLives && !game.noStats;
function shiftOf(child, subjectId) {
  child.shift ??= {};
  return (child.shift[subjectId] ??= child.band === 'explorer' && child.older ? 1 : 0);
}
const stepBand = (child, subjectId) =>
  STEPS[Math.max(0, Math.min(STEPS.length - 1, STEPS.indexOf(child.band) + shiftOf(child, subjectId)))];
const playBand = (child, subject, game) =>
  adapts(child, subject, game) ? stepBand(child, subject.id) : mathsBand(child, subject, game.id);
/* result: +1 perfect game, -1 lost game, 0 anything else (breaks a run). */
function adaptLevel(child, subjectId, result) {
  child.trend ??= {};
  const prev = child.trend[subjectId] || 0;
  const t = result && Math.sign(prev) === result ? prev + result : result;
  const home = STEPS.indexOf(child.band);
  const now = home + shiftOf(child, subjectId);
  if (Math.abs(t) >= 2 && now + result >= 0 && now + result < STEPS.length) {
    child.shift[subjectId] += result;
    child.trend[subjectId] = 0;
    return result;
  }
  child.trend[subjectId] = t;
  return 0;
}

/* ---------- Screen 4: Well done! ---------- */
function showDone(childId, gameId, stars, message, lv = {}, before = 0) {
  window.scrollTo(0, 0);
  const child = findChild(childId);
  const subject = subjectOf(gameId);
  const praise = pick(subject.id === 'islam' ? ['MashaAllah!', 'Well done!', 'Great job!'] : ['Well done!', 'Great job!', 'Amazing!']);
  const ready = chestReady(child);
  sfx.win();
  setTimeout(() => confetti(), 150);
  speak([praise, message, `You got ${stars} star${stars === 1 ? '' : 's'}.`,
    lv.levelUp ? `Level up! You are now on level ${lv.levelUp}!` : null,
    lv.newTier ? 'You earned a real reward!' : null,
    ready ? 'The treasure chest is ready! Tap it to open.' : null]);
  // Level bar fills from where it was to where it is now.
  const p0 = levelProgress(before), p1 = levelProgress(child.stars);
  const fill = el('span', { style: `width:${Math.round((lv.levelUp ? 0 : p0.frac) * 100)}%` });
  setTimeout(() => { fill.style.width = `${Math.max(3, Math.round(p1.frac * 100))}%`; }, 900);
  if (lv.levelUp) setTimeout(() => { sfx.chest(); confetti({ count: 160 }); }, 1600);
  const left = GAMES_FOR_CHEST - gamesToday(child);
  app.replaceChildren(
    el('div', { class: 'done-screen' },
      kasem('cheer', 'big-kasem jump-in'),
      el('h2', {}, praise),
      el('div', { class: 'stars' }, [1, 2, 3].map(n =>
        el('span', { class: n <= stars ? '' : 'dim', style: `animation-delay:${0.3 + n * 0.25}s` }, '⭐'))),
      el('p', { class: 'done-msg' }, message),
      el('div', { class: `done-level ${lv.levelUp ? 'up' : ''}` },
        el('span', { class: 'level-badge', style: `--tc:${tierInfo(tierOf(p1.level)).colour}` }, String(p1.level)),
        el('div', { class: 'bar big' }, fill),
        lv.levelUp ? el('strong', { class: 'level-up' }, '⬆️ LEVEL UP!') : el('span', { class: 'sub' }, `${p1.toNext} ⭐ to level ${p1.level + 1}`)),
      lv.newTier ? el('button', { class: 'big-btn reward-btn', onclick: () => showReward(childId) }, `🎁 You earned a real reward! Tap here`) : null,
      ready
        ? el('button', { class: 'chest-btn small wobble', 'aria-label': 'Open the treasure chest', onclick: () => showChest(childId) },
          el('img', { src: 'img/art/chest.png', alt: '' }), el('span', {}, 'Open the treasure chest!'))
        : left > 0 && !chestOpenedToday(child)
          ? el('p', { class: 'note big-note' }, `🎁 ${left} more game${left > 1 ? 's' : ''} today to open the treasure chest!`)
          : null,
      prizePicker(child),
      run ? el('div', { class: 'row' },
        run.i + 1 < run.ids.length
          ? el('button', { class: 'big-btn', onclick: () => nextInRun(childId) }, el('span', { class: 'btn-pic' }, '▶️'), `Next: ${gameTitle(run.ids[run.i + 1])}`)
          : el('button', { class: 'big-btn', onclick: () => startRun(childId) }, el('span', { class: 'btn-pic' }, '▶️'), 'Play more'),
        el('button', { class: 'big-btn secondary', onclick: () => { run = null; showGames(childId); } }, el('span', { class: 'btn-pic' }, '🏠'), 'Home'))
      : el('div', { class: 'row' },
        el('button', { class: 'big-btn', onclick: () => playGame(childId, gameId) }, el('span', { class: 'btn-pic' }, '🔁'), 'Play again'),
        el('button', { class: 'big-btn secondary', onclick: () => showSubject(childId, subject.id) }, el('span', { class: 'btn-pic' }, '🎮'), 'More games'),
      ),
    ),
  );
}

/* ---------- Parent area ----------
   Locked: hold the ⚙️ button for 2 seconds, then enter the parent PIN
   (or answer a sum, if no PIN has been set yet). */
function parentButton() {
  let timer;
  const btn = el('button', { class: 'icon-btn', 'aria-label': 'Parent area (hold)', style: 'touch-action:none' }, '⚙️');
  // A ring fills around the gear while it is held, so a grown-up can see it working.
  const start = e => { e.preventDefault(); btn.classList.add('holding'); timer = setTimeout(() => { btn.classList.remove('holding'); showGate(); }, 2000); };
  const stop = () => { clearTimeout(timer); btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('contextmenu', e => e.preventDefault());
  return btn;
}

function showGate() {
  askGrownUp('Grown-ups only').then(ok => (ok ? showParent() : showWho()));
}

function showParent() {
  setBg('none');
  app.replaceChildren(
    el('div', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Done', onclick: () => { saveState(state); showWho(); } }, '✅'),
      el('h1', {}, 'Parent area'),
    ),
    hasPin() ? null : el('p', { class: 'pin-nudge' }, '🔒 No parent PIN is set yet, so this area is only protected by a sum. Set a PIN below to keep the children out.'),
    el('p', { class: 'note' }, 'Tap a picture to add a photo. Change names and age groups here too. Changes save straight away. Photos and progress stay on this tablet only.'),
    overviewPanel(),
    el('div', { class: 'parent-list' }, state.children.map(child => {
      // Tap the picture to choose a photo (camera or gallery).
      const file = el('input', { type: 'file', accept: 'image/*', style: 'display:none' });
      const avatarBtn = el('button', { class: 'avatar-btn', 'aria-label': 'Choose a photo', onclick: () => file.click() }, avatarEl(child));
      file.addEventListener('change', async () => {
        if (!file.files[0]) return;
        const old = child.photo;
        try {
          const picked = await cropPhoto(file.files[0]);
          file.value = '';
          if (!picked) return; // cancelled: keep the old picture
          child.photo = picked;
          saveState(state);
          showParent();
        } catch {
          child.photo = old;
          toast('Sorry, that photo didn’t work. Try another one.', 2500);
        }
      });
      // Or use an emoji: each tap shows the next one, and removes the photo.
      const emojiBtn = el('button', { class: 'big-btn secondary small-btn', onclick: () => {
        if (child.photo) delete child.photo;
        else child.avatar = AVATARS[(AVATARS.indexOf(child.avatar) + 1) % AVATARS.length];
        saveState(state);
        showParent();
      } }, child.photo ? 'Use emoji' : `Next emoji`);
      const name = el('input', { value: child.name, maxlength: 20, 'aria-label': 'Name' });
      name.addEventListener('input', () => { child.name = name.value.trim() || 'Child'; saveState(state); });
      // Explorers is split in two: the 7-year-old starts a step harder than the 6-year-old.
      const groups = [['little', 'Little Stars (age 3)'], ['explorer', 'Explorers (age 6)'], ['explorer+', 'Explorers (age 7)'], ['champion', 'Champions (age 9)']];
      const current = child.band === 'explorer' && child.older ? 'explorer+' : child.band;
      const band = el('select', { 'aria-label': 'Age group' },
        groups.map(([id, label]) => {
          const o = el('option', { value: id }, label);
          if (id === current) o.selected = true;
          return o;
        }));
      band.addEventListener('change', () => {
        child.band = band.value.replace('+', '');
        child.older = band.value === 'explorer+';
        delete child.shift; delete child.trend; // levels start again for the new group
        saveState(state); showParent();
      });
      const maths = el('select', { 'aria-label': 'Maths level' },
        child.band === 'little' ? [el('option', { value: '1' }, 'Maths: Little Stars')] : Object.entries(MATHS_LEVELS).map(([id, label]) => {
          const o = el('option', { value: id }, `Maths now: ${label}`);
          if (+id === mathsLevelOf(child)) o.selected = true;
          return o;
        }));
      if (child.band === 'little') maths.disabled = true;
      maths.addEventListener('change', () => { child.mathsLevel = +maths.value; child.mathsTrend = 0; saveState(state); });
      // Birth month and year: Willow Woods works out the child's version from it, so they move up as they grow.
      const birth = el('input', { type: 'month', value: child.birth || '', max: new Date().toISOString().slice(0, 7), 'aria-label': 'Birth month and year' });
      const woodsSel = el('select', { 'aria-label': 'Smartspace version' },
        el('option', { value: '' }, `Smartspace: by age (${WOODS_BANDS[woodsBand({ ...child, woodsBand: '' })].name})`),
        Object.entries(WOODS_BANDS).map(([id, b]) => {
          const o = el('option', { value: id }, `Smartspace: ${b.name}`);
          if (id === child.woodsBand) o.selected = true;
          return o;
        }));
      birth.addEventListener('change', () => { child.birth = birth.value; saveState(state); showParent(); });
      woodsSel.addEventListener('change', () => { child.woodsBand = woodsSel.value; saveState(state); });
      return el('div', { class: 'parent-row' },
        avatarBtn, file, name, band, maths, el('label', { class: 'note' }, 'Born ', birth), woodsSel, emojiBtn,
        el('button', { class: 'big-btn small-btn', onclick: () => showProgress(child.id) }, '📊 Progress'),
        el('button', { class: 'big-btn small-btn', onclick: () => showTopics(child.id) }, '🏫 School topics'),
        el('span', { class: 'note' }, `⭐ ${child.stars} · Level ${levelOf(child.stars)}`));
    })),
    rewardsPanel(),
    backupPanel(),
    pinPanel(),
    voicePanel(),
    calmPanel(),
    themePanel(),
    el('div', {},
      el('button', { class: 'big-btn secondary', onclick: () => {
        if (confirmReset()) { resetState(); state = loadState(); showParent(); }
      } }, 'Reset all progress')),
  );
}

/* ---------- Progress report (parent area) ----------
   Right and wrong answers counted by stats.js, per game and per day.
   "Right" is answers right, "mistakes" is wrong taps, so accuracy is
   right / (right + mistakes). Only games with right/wrong answers count. */
const pct = (r, w) => (r + w ? Math.round((100 * r) / (r + w)) : null);
const sum = obj => Object.values(obj).reduce((t, [r, w, p]) => [t[0] + r, t[1] + w, t[2] + p], [0, 0, 0]);
const gameName = id => { const g = GAMES.find(x => x.id === id); return g ? `${g.emoji} ${g.title}` : id; };

function showProgress(childId) {
  const child = findChild(childId);
  const now = today();
  const thisWeek = totals(child, daysAgo(6), now);
  const lastWeek = totals(child, daysAgo(13), daysAgo(7));
  const month = totals(child, daysAgo(27), now);
  const [tr, tw, tp] = sum(thisWeek), [lr, lw, lp] = sum(lastWeek);
  const tPct = pct(tr, tw), lPct = pct(lr, lw);

  const card = (label, value, sub) => el('div', { class: 'stat-card' },
    el('div', { class: 'stat-label' }, label), el('div', { class: 'stat-value' }, value), sub ? el('div', { class: 'note' }, sub) : null);
  let trend = 'Not enough to compare yet';
  if (tPct != null && lPct != null) {
    const d = tPct - lPct;
    trend = d >= 3 ? `⬆️ Up ${d}% on last week` : d <= -3 ? `⬇️ Down ${-d}% on last week` : '➡️ About the same as last week';
  }
  const summary = el('div', { class: 'stat-cards' },
    card('This week: questions right', String(tr), `${tw} mistakes · ${tp} games played`),
    card('This week: accuracy', tPct == null ? '–' : `${tPct}%`, trend),
    card('Last week', lPct == null ? '–' : `${lPct}%`, `${lr} right · ${lw} mistakes · ${lp} games`));

  // Needs practice / doing well, from the last 4 weeks (games with at least 10 answers).
  const ranked = Object.entries(month).map(([g, [r, w]]) => ({ g, r, w, p: pct(r, w) }))
    .filter(x => x.r + x.w >= 10).sort((a, b) => a.p - b.p);
  const weak = ranked.filter(x => x.p < 80).slice(0, 3);
  const strong = ranked.filter(x => x.p >= 90).reverse().slice(0, 3);
  const chips = (list, cls) => list.map(x => el('span', { class: `chip ${cls}` }, `${gameName(x.g)} ${x.p}%`));
  const focus = el('div', { class: 'parent-row report-box' },
    el('h2', {}, '🎯 Needs practice'),
    el('div', { class: 'chips' }, weak.length ? chips(weak, 'weak') : el('span', { class: 'note' }, ranked.length ? 'Nothing under 80%. Great work!' : 'Needs a few more games first (10+ answers in a game).')),
    el('h2', {}, '🌟 Doing well'),
    el('div', { class: 'chips' }, strong.length ? chips(strong, 'strong') : el('span', { class: 'note' }, 'Nothing at 90% or above yet.')));

  // Each subject and game: last 4 weeks, this week, last week.
  const bar = p => el('div', { class: 'bar' }, el('span', { style: `width:${p ?? 0}%;background:${p == null ? '#cbd5e1' : p >= 85 ? 'var(--green)' : p >= 70 ? 'var(--gold)' : '#ef4444'}` }));
  const cell = (r, w) => { const p = pct(r, w); return p == null ? '–' : `${p}%`; };
  // Traffic light: green = got it, yellow = getting there, red = needs help. Needs 10+ answers.
  const light = (r, w) => {
    const p = pct(r, w);
    const [cls, word] = r + w < 10 ? ['grey', 'Too early'] : p >= 85 ? ['green', 'Got it'] : p >= 70 ? ['yellow', 'Getting there'] : ['red', 'Needs help'];
    return el('td', {}, el('span', { class: `light ${cls}`, 'aria-hidden': 'true' }), word);
  };
  // Which version of the games each subject is giving this child right now (it moves by itself).
  const levelNow = sub => child.band === 'little' || sub.id === 'woods' ? ''
    : sub.id === 'maths' ? MATHS_LEVELS[mathsLevelOf(child)]
    : stepBand(child, sub.id) === 'champion' ? 'Age 9 games' : 'Age 6–7 games';
  const rows = [];
  for (const sub of SUBJECTS) {
    const ids = sub.games.filter(g => !g.noStats).map(g => g.id);
    const m = ids.map(id => month[id] || [0, 0, 0]);
    const [mr, mw, mp] = m.reduce((t, x) => [t[0] + x[0], t[1] + x[1], t[2] + x[2]], [0, 0, 0]);
    if (!mp && !mr && !mw) continue;
    const tw2 = ids.map(id => thisWeek[id] || [0, 0]).reduce((t, x) => [t[0] + x[0], t[1] + x[1]], [0, 0]);
    const lw2 = ids.map(id => lastWeek[id] || [0, 0]).reduce((t, x) => [t[0] + x[0], t[1] + x[1]], [0, 0]);
    rows.push(el('tr', { class: 'subject-row' }, el('td', {}, `${sub.emoji} ${sub.name}`, levelNow(sub) ? el('div', { class: 'note' }, `Now: ${levelNow(sub)}`) : null), light(mr, mw), el('td', {}, String(mr + mw)),
      el('td', {}, bar(pct(mr, mw)), cell(mr, mw)), el('td', {}, cell(...tw2)), el('td', {}, cell(...lw2))));
    for (const id of ids) {
      const [r, w, p] = month[id] || [0, 0, 0];
      if (!r && !w && !p) continue;
      rows.push(el('tr', {}, el('td', { class: 'game-cell' }, gameName(id)), light(r, w), el('td', {}, String(r + w)),
        el('td', {}, bar(pct(r, w)), cell(r, w)), el('td', {}, cell(...(thisWeek[id] || [0, 0]))), el('td', {}, cell(...(lastWeek[id] || [0, 0])))));
    }
  }
  const table = el('div', { class: 'parent-row report-box' },
    el('h2', {}, '📚 By subject and game (last 4 weeks)'),
    rows.length ? el('table', { class: 'report' },
      el('thead', {}, el('tr', {}, ...['', 'Status', 'Answers', 'Accuracy', 'This week', 'Last week'].map(h => el('th', {}, h)))),
      el('tbody', {}, rows)) : el('p', { class: 'note' }, 'No games played yet.'));

  // Week by week, last 4 weeks.
  const weeks = [0, 1, 2, 3].map(i => {
    const from = daysAgo(7 * i + 6), to = daysAgo(7 * i);
    const [r, w, p] = sum(totals(child, from, to));
    const label = i === 0 ? 'This week' : i === 1 ? 'Last week' : `${i} weeks ago`;
    return el('tr', {}, el('td', {}, label), el('td', {}, String(p)), el('td', {}, String(r)), el('td', {}, String(w)), el('td', {}, bar(pct(r, w)), cell(r, w)));
  });
  const weekly = el('div', { class: 'parent-row report-box' },
    el('h2', {}, '📅 Week by week'),
    el('table', { class: 'report' },
      el('thead', {}, el('tr', {}, ...['', 'Games', 'Right', 'Mistakes', 'Accuracy'].map(h => el('th', {}, h)))),
      el('tbody', {}, weeks)));

  // Questions missed most (last 4 weeks).
  const missed = missedSince(child, daysAgo(27)).slice(0, 12);
  const missedBox = el('div', { class: 'parent-row report-box' },
    el('h2', {}, '❌ Questions missed most (last 4 weeks)'),
    missed.length ? el('table', { class: 'report' },
      el('thead', {}, el('tr', {}, ...['Question', 'Right answer', 'Missed', 'Game'].map(h => el('th', {}, h)))),
      el('tbody', {}, missed.map(m => el('tr', {}, el('td', {}, m.q), el('td', {}, m.answer ?? '–'), el('td', {}, `${m.n}×`), el('td', { class: 'game-cell' }, gameName(m.gameId))))))
      : el('p', { class: 'note' }, 'No missed questions yet.'));

  app.replaceChildren(
    el('div', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: showParent }, '⬅️'),
      el('h1', {}, `📊 ${child.name}'s progress`),
    ),
    el('p', { class: 'note' }, 'Counts every right answer and every mistake in games with questions (not colouring, drawing, jigsaw or memory). Kept on this tablet only.'),
    summary, focus, table, weekly, missedBox,
  );
  app.scrollTop = 0; window.scrollTo(0, 0);
}

/* ---------- School topics (parent area) ----------
   Every NSW syllabus outcome at one stage, with how this child is going
   in it, from the answers stats.js counted per outcome code (nesa.js).
   Opens at the stage the child should be working at (1-2 years ahead). */
function showTopics(childId, stage) {
  const child = findChild(childId);
  const target = targetStage(child, ageFrom(child.birth));
  stage ??= target;
  const codes = child.stats?.codes || {};
  const status = code => {
    const [r, w] = codes[code] || [0, 0];
    if (!COVERED.has(code) && !(r + w)) return ['none', 'Not in the app yet'];
    if (!(r + w)) return ['grey', 'Not started'];
    const p = pct(r, w);
    return r + w < 10 ? ['grey', 'Started'] : p >= 85 ? ['green', 'Strong'] : p >= 70 ? ['yellow', 'Getting there'] : ['red', 'Needs help'];
  };
  const row = code => {
    const [r, w] = codes[code] || [0, 0];
    const [cls, word] = status(code);
    return el('tr', { class: cls === 'none' ? 'not-yet' : '' },
      el('td', {}, OUTCOMES[code], el('div', { class: 'note' }, code)),
      el('td', {}, cls === 'none' ? null : el('span', { class: `light ${cls}`, 'aria-hidden': 'true' }), word),
      el('td', {}, String(r + w)),
      el('td', {}, r + w ? `${pct(r, w)}%` : '–'));
  };
  const head = () => el('thead', {}, el('tr', {}, ...['Outcome', 'Status', 'Answers', 'Right'].map(h => el('th', {}, h))));
  const tables = Object.entries(SUBJECT_NAMES).map(([subj, name]) => {
    const list = codesAt(subj, stage);
    const inApp = list.filter(c => COVERED.has(c)).length;
    return el('div', { class: 'parent-row report-box' },
      el('h2', {}, name),
      el('p', { class: 'note' }, `${inApp} of ${list.length} outcomes are in the app so far.`),
      el('table', { class: 'report' }, head(), el('tbody', {}, list.map(row))));
  });
  // Outcomes practised at other stages (e.g. harder games than the target).
  const others = Object.keys(codes).filter(c => OUTCOMES[c] && !codesAt(c.slice(0, 2), stage).includes(c)).sort();
  const otherBox = others.length ? el('div', { class: 'parent-row report-box' },
    el('h2', {}, '➕ Also practised at other stages'),
    el('table', { class: 'report' }, head(), el('tbody', {}, others.map(row)))) : null;
  const stageBtns = el('div', { class: 'row' }, ['E', '1', '2', '3'].map(id => [id, STAGE_NAMES[id]]).map(([id, label]) =>
    el('button', { class: `big-btn small-btn ${id === stage ? '' : 'secondary'}`, 'aria-pressed': String(id === stage), onclick: () => showTopics(childId, id) },
      id === target ? `${label} ⭐` : label)));
  app.replaceChildren(
    el('div', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: showParent }, '⬅️'),
      el('h1', {}, `🏫 ${child.name}'s school topics`),
    ),
    el('p', { class: 'note' }, `Linked to the NSW syllabus (NESA). ⭐ marks the stage ${child.name} should be working at, 1–2 years ahead of their age${child.birth ? '' : ' (add a birth month above for a better guess)'}. Counted from answers given since this page was added, on this tablet only.`),
    stageBtns, ...tables, otherBox,
  );
  app.scrollTop = 0; window.scrollTo(0, 0);
}

/* All the children side by side: this week against last week. Tap a row for the full report. */
function overviewPanel() {
  const now = today();
  const rows = state.children.map(child => {
    const [tr, tw, tp] = sum(totals(child, daysAgo(6), now));
    const [lr, lw] = sum(totals(child, daysAgo(13), daysAgo(7)));
    const tP = pct(tr, tw), lP = pct(lr, lw);
    const d = tP != null && lP != null ? tP - lP : null;
    const trend = d == null ? '–' : d >= 3 ? `⬆️ ${d}%` : d <= -3 ? `⬇️ ${-d}%` : '➡️ same';
    const weak = Object.entries(totals(child, daysAgo(27), now)).map(([g, [r, w]]) => ({ g, n: r + w, p: pct(r, w) }))
      .filter(x => x.n >= 10 && x.p < 80).sort((a, b) => a.p - b.p)[0];
    return el('tr', { class: 'overview-row', onclick: () => showProgress(child.id) },
      el('td', {}, el('strong', {}, child.name)), el('td', {}, String(tp)), el('td', {}, String(tr)),
      el('td', {}, tP == null ? '–' : `${tP}%`), el('td', {}, trend),
      el('td', { class: 'game-cell' }, weak ? `${gameName(weak.g)} ${weak.p}%` : '–'),
      el('td', {}, `Level ${levelOf(child.stars)}`));
  });
  return el('div', { class: 'parent-row report-box' },
    el('h2', {}, '👨‍👩‍👧‍👦 This week at a glance'),
    el('table', { class: 'report' },
      el('thead', {}, el('tr', {}, ...['', 'Games', 'Right', 'Accuracy', 'vs last week', 'Needs practice', ''].map(h => el('th', {}, h)))),
      el('tbody', {}, rows)),
    el('p', { class: 'note', style: 'margin:0' }, 'Last 7 days. Tap a row for the full report.'));
}

/* Calm mode: stops the bobbing, pulsing and wobbling for a child who finds it too much. */
function themePanel() {
  const sel = el('select', { 'aria-label': 'Ramadan and Eid theme' },
    [['auto', 'Automatic (expected dates)'], ['ramadan', 'Ramadan on now'], ['eid', 'Eid on now'], ['off', 'Off']].map(([v, label]) => {
      const o = el('option', { value: v }, label);
      if (v === (state.theme || 'auto')) o.selected = true;
      return o;
    }));
  sel.addEventListener('change', () => { state.theme = sel.value; saveState(state); applyTheme(); });
  return el('div', { class: 'parent-row', style: 'flex-direction:column;align-items:stretch' },
    el('strong', { style: 'font-size:1.4rem' }, '🌙 Ramadan and Eid theme'),
    el('label', { style: 'display:flex;align-items:center;gap:.8rem;font-size:1.2rem' }, sel,
      'Dresses up the home screen and adds the Ramadan & Eid game. Automatic dates can be a day out, so switch it by hand after the moon sighting.'));
}

function calmPanel() {
  const box = el('input', { type: 'checkbox', style: 'width:1.8rem;height:1.8rem' });
  box.checked = !!state.calm;
  box.addEventListener('change', () => { state.calm = box.checked; saveState(state); applyCalm(); });
  return el('div', { class: 'parent-row', style: 'flex-direction:column;align-items:stretch' },
    el('strong', { style: 'font-size:1.4rem' }, '🧘 Calm mode'),
    el('label', { style: 'display:flex;align-items:center;gap:.8rem;font-size:1.2rem' }, box, 'Turn off bobbing, pulsing and wobbling on every screen'));
}

/* Real-life rewards: what each tier earns, and who is waiting for theirs. */
function rewardsPanel() {
  state.rewards ??= [];
  const rows = DEFAULT_REWARDS.map((_, i) => {
    const t = i + 1, info = tierInfo(t);
    const input = el('input', { value: rewardFor(state, t), maxlength: 60, 'aria-label': `${info.name} reward`, style: 'flex:1;min-width:12rem' });
    input.addEventListener('input', () => { state.rewards[i] = input.value.trim(); saveState(state); });
    return el('label', { class: 'reward-row' }, el('span', {}, `${info.icon} ${info.name} (level ${t * LEVELS_PER_TIER})`), input);
  });
  const waiting = state.children.flatMap(c => pendingRewards(c).map(r => ({ c, r })));
  return el('div', { class: 'parent-row', style: 'flex-direction:column;align-items:stretch' },
    el('strong', { style: 'font-size:1.4rem' }, '🎁 Real-life rewards'),
    el('p', { class: 'note', style: 'margin:0' }, `Stars build up levels. Every ${LEVELS_PER_TIER} levels is a new tier, and the child earns the reward you set here. Level 5 takes about a week of daily play, level 10 about 3 weeks, level 15 about 6 weeks.`),
    ...rows,
    waiting.length
      ? el('div', {}, el('strong', {}, 'Waiting for their reward:'), ...waiting.map(({ c, r }) =>
        el('div', { class: 'row', style: 'justify-content:space-between' },
          el('span', {}, `${c.name}: ${tierInfo(r.tier).icon} ${rewardFor(state, r.tier)} (earned ${r.date})`),
          el('button', { class: 'big-btn small-btn', onclick: () => { r.given = true; r.givenDate = new Date().toLocaleDateString('en-CA'); saveState(state); showParent(); } }, 'Mark given'))))
      : el('p', { class: 'note', style: 'margin:0' }, 'No rewards waiting right now.'));
}

/* Parent PIN: set, change or remove the 4-digit PIN for the parent area. */
function pinPanel() {
  const choose = () => {
    let first = null;
    let overlay;
    const box = pinPad('Enter a new 4-digit PIN', async pin => {
      if (!first) { first = pin; box.setMessage('Enter the same PIN again'); return false; }
      if (pin !== first) { first = null; box.setMessage('They didn’t match. Enter a new 4-digit PIN'); return false; }
      await setPin(pin);
      overlay.remove();
      toast('PIN saved', 2000);
      showParent();
      return true;
    }, () => overlay.remove());
    overlay = el('div', { class: 'overlay' }, box);
    document.body.append(overlay);
  };
  return el('div', { class: 'parent-row', style: 'flex-direction:column;align-items:stretch' },
    el('strong', { style: 'font-size:1.4rem' }, '🔒 Parent PIN'),
    el('p', { class: 'note', style: 'margin:0' }, hasPin()
      ? 'A PIN is set. It is needed to open this area and to give surah badges.'
      : 'No PIN yet, so a times-tables question is used instead. Set a PIN to keep the older kids out.'),
    el('div', { class: 'row', style: 'justify-content:flex-start' },
      el('button', { class: 'big-btn small-btn', onclick: choose }, hasPin() ? 'Change PIN' : 'Set PIN'),
      hasPin() ? el('button', { class: 'big-btn secondary small-btn', onclick: () => {
        if (confirmReset('Tap again to remove the PIN')) { clearPin(); toast('PIN removed', 2000); showParent(); }
      } }, 'Remove PIN') : null));
}

/* Voice settings: pick any English voice on the tablet, plus speed and pitch. */
function voicePanel() {
  const SAMPLE = 'Assalamu alaikum! Let’s learn together. MashaAllah, great job!'; // also recorded as a clip
  const voices = englishVoices();
  // Android loads its voices a moment after the page opens: redraw when ready.
  if (!voices.length && 'speechSynthesis' in window) {
    speechSynthesis.addEventListener('voiceschanged', () => document.querySelector('[aria-label=Voice]') && showParent(), { once: true });
  }
  const current = voices.find(v => v.name === voiceSettings.name)?.name
    || voices.find(v => v.lang === 'en-AU')?.name || voices[0]?.name;
  const nice = v => `${v.name.replace(/^(Google|Samsung|Microsoft)\s*/i, '')} (${v.lang})`;
  const natural = el('option', { value: NATURAL }, 'Miriam (natural voice, recommended)');
  if (voiceSettings.name === NATURAL) natural.selected = true;
  const select = el('select', { 'aria-label': 'Voice' }, natural,
    voices.map(v => {
      const o = el('option', { value: v.name }, `Tablet voice: ${nice(v)}`);
      if (voiceSettings.name !== NATURAL && v.name === current) o.selected = true;
      return o;
    }));
  select.addEventListener('change', () => { setVoice({ name: select.value }); speak(SAMPLE); });

  const slider = (label, key, min, max) => {
    const input = el('input', { type: 'range', min, max, step: 0.05, value: voiceSettings[key], style: 'flex:1;min-width:8rem' });
    input.addEventListener('change', () => { setVoice({ [key]: Number(input.value) }); speak(SAMPLE); });
    return el('label', { style: 'display:flex;align-items:center;gap:.6rem;flex:1;font-size:1.2rem' }, label, input);
  };

  return el('div', { class: 'parent-row', style: 'flex-direction:column;align-items:stretch' },
    el('strong', { style: 'font-size:1.4rem' }, '🔊 Voice for instructions'),
    el('div', { style: 'display:flex;gap:.8rem;flex-wrap:wrap;align-items:center' },
      select,
      el('button', { class: 'big-btn secondary', style: 'padding:.6rem 1.4rem;font-size:1.3rem', onclick: () => speak(SAMPLE) }, '▶️ Test')),
    el('div', { style: 'display:flex;gap:1.5rem;flex-wrap:wrap' },
      slider('Speed', 'rate', 0.6, 1.3),
      slider('Pitch', 'pitch', 0.7, 1.5)),
    el('p', { class: 'note', style: 'margin:0' },
      'Speed and pitch change tablet voices only. Maths questions always use a tablet voice. More tablet voices: on a Samsung tablet this is usually Settings › General management › Text-to-speech › Preferred engine (Google) › ⚙️ › Install voice data › English. Then reopen this page.'));
}

/* Backup: save everything to a file (share sheet, so it can go to Drive or
   email), and load it back on this or a new tablet. */
function backupPanel() {
  const when = lastBackup();
  const days = when ? Math.floor((Date.now() - Date.parse(when)) / 864e5) : null;
  const save = async () => {
    const name = `noor-backup-${new Date().toLocaleDateString('en-CA')}.json`;
    const file = new File([makeBackup()], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Noor Learning backup' });
      else {
        const a = el('a', { href: URL.createObjectURL(file), download: name });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      }
      markBackedUp();
      toast('Backup made ✅', 2000);
      showParent();
    } catch (e) {
      if (e.name !== 'AbortError') toast('Sorry, the backup didn’t save. Try again.', 2500);
    }
  };
  const file = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
  file.addEventListener('change', async () => {
    const f = file.files[0];
    file.value = '';
    if (!f) return;
    try {
      restoreBackup(await f.text());
      toast('Progress restored ✅', 2000);
      setTimeout(() => location.reload(), 1200);
    } catch {
      toast('That file isn’t a Noor Learning backup. Nothing was changed.', 3000);
    }
  });
  return el('div', { class: 'parent-row', style: 'flex-direction:column;align-items:stretch' },
    el('strong', { style: 'font-size:1.4rem' }, '💾 Back up progress'),
    el('p', { class: 'note', style: 'margin:0' }, days == null
      ? 'Not backed up yet. Progress only lives on this tablet, so if it breaks or is reset, everything is lost. Make a backup and save it to Google Drive or email it to yourself.'
      : `Last backup: ${days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}. Make a new one every month or so.`),
    days == null || days > 30 ? el('p', { class: 'pin-nudge', style: 'margin:0' }, '💾 Time for a backup.') : null,
    el('div', { class: 'row', style: 'justify-content:flex-start' },
      el('button', { class: 'big-btn small-btn', onclick: save }, 'Make a backup'),
      el('button', { class: 'big-btn secondary small-btn', onclick: () => {
        if (confirmReset('Restoring replaces all progress on this tablet. Tap again to choose the file')) file.click();
      } }, 'Restore from a backup'), file),
    el('p', { class: 'note', style: 'margin:0' }, 'The parent PIN is not in the backup. Set it again after restoring on a new tablet.'));
}

/* A two-tap reset, so nobody wipes the stars by accident.
   (Avoids a browser pop-up, which can freeze a kiosk-style tablet app.) */
let resetArmed = 0;
function confirmReset(message = 'Tap again to reset everything') {
  if (Date.now() - resetArmed < 4000) { resetArmed = 0; return true; }
  resetArmed = Date.now();
  toast(message, 2500);
  return false;
}

function findChild(id) {
  return state.children.find(c => c.id === id);
}

/* Forgot the PIN? Open the app with #forgot-pin on the end of the address.
   That removes the PIN. Stars and photos are kept. */
function checkForgotPin() {
  if (location.hash !== '#forgot-pin') return;
  history.replaceState(null, '', location.pathname);
  clearPin();
  toast('PIN removed. Set a new one in the parent area.', 3500);
}
checkForgotPin();
window.addEventListener('hashchange', checkForgotPin);

/* ---------- Opening screen ----------
   Noor rises out of the sea with a wave and a stream of bubbles.
   Tablets often only allow sound after the first tap, so the wave plays
   straight away when allowed, otherwise on the tap. Any tap skips ahead:
   Noor dives back under and says salam on the next screen. No music. */
function showSplash() {
  setBg('home');
  const title = 'Noor Learning'.split('').map((ch, i) =>
    el('span', { class: 'splash-letter', style: `animation-delay:${0.9 + i * 0.06}s` }, ch === ' ' ? '\u00a0' : ch));
  const go = el('button', { class: 'big-btn splash-go', 'aria-label': 'Start' }, '▶ Play');
  const screen = el('div', { class: 'splash', onclick: start },
    el('div', { class: 'splash-bubbles' }, Array.from({ length: 16 }, (_, i) =>
      el('span', { style: `left:${(i * 37) % 100}%;--s:${0.6 + (i % 4) * 0.35};animation-delay:${(i % 8) * 0.45}s` }))),
    kasem('hi', 'splash-kasem'),
    el('h1', { class: 'splash-title' }, title),
    go,
    el('div', { class: 'splash-sea' }, el('i'), el('i')));
  app.replaceChildren(screen);
  let started = false, heard = soundReady();
  if (heard) sfx.intro(state.calm);
  function start() {
    if (started) return;
    started = true;
    if (!heard) sfx.intro(state.calm);
    screen.classList.add('leaving');
    setTimeout(() => { showWho(); speak('Assalamu alaikum! Who’s playing today?'); }, 900);
  }
}

showSplash();

// Two fingers on the screen must never zoom the app (the 3 year old kept getting stuck zoomed in).
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
