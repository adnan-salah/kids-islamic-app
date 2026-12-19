/* Service worker: lets Noor Learning install as an app and keep working with weak wifi.
   - Pages, code and data: try the network first (so updates arrive), fall back to the saved copy.
   - Voice clips, pictures and fonts: use the saved copy first, save new ones as they are used.
     Pictures are also refreshed in the background, so a replaced picture arrives next time.
   - Other websites (Quran recitation audio) are left alone. */
const CACHE = 'noor-v1';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'audio/voice.json',
  'data/geo-facts.js',
  'data/places.js',
  'data/quran.js',
  'data/world.js',
  'fonts/amiri-quran-arabic-400-normal.woff2',
  'fonts/fredoka-latin-400-normal.woff2',
  'fonts/fredoka-latin-600-normal.woff2',
  'fonts/fredoka-latin-700-normal.woff2',
  'img/globe/earth-map.jpg',
  'img/globe/earth-real.jpg',
  'img/thumb/bg-art.jpg',
  'img/thumb/bg-english.jpg',
  'img/thumb/bg-fun.jpg',
  'img/thumb/bg-geo.jpg',
  'img/thumb/bg-history.jpg',
  'img/thumb/bg-home.jpg',
  'img/thumb/bg-islam.jpg',
  'img/thumb/bg-life.jpg',
  'img/thumb/bg-maths.jpg',
  'img/thumb/bg-world.jpg',
  'img/thumb/p01.jpg',
  'img/thumb/p02.jpg',
  'img/thumb/p03.jpg',
  'img/thumb/p04.jpg',
  'img/thumb/p05.jpg',
  'img/thumb/p06.jpg',
  'img/thumb/p07.jpg',
  'img/thumb/p08.jpg',
  'img/thumb/p09.jpg',
  'img/thumb/p10.jpg',
  'img/thumb/p11.jpg',
  'img/thumb/p12.jpg',
  'img/thumb/p13.jpg',
  'img/thumb/p14.jpg',
  'img/thumb/p15.jpg',
  'img/thumb/p16.jpg',
  'img/thumb/p17.jpg',
  'img/thumb/p18.jpg',
  'img/thumb/p19.jpg',
  'img/thumb/p20.jpg',
  'img/thumb/p21.jpg',
  'img/thumb/p22.jpg',
  'img/thumb/p23.jpg',
  'img/thumb/p24.jpg',
  'img/thumb/p25.jpg',
  'img/thumb/p26.jpg',
  'img/thumb/p27.jpg',
  'img/thumb/p28.jpg',
  'img/thumb/s01.jpg',
  'img/thumb/s02.jpg',
  'img/thumb/s03.jpg',
  'img/thumb/s04.jpg',
  'img/thumb/s05.jpg',
  'img/thumb/s06.jpg',
  'img/thumb/s07.jpg',
  'img/thumb/s08.jpg',
  'img/thumb/s09.jpg',
  'img/thumb/s10.jpg',
  'img/thumb/s11.jpg',
  'img/thumb/s12.jpg',
  'img/thumb/s13.jpg',
  'img/thumb/s14.jpg',
  'img/thumb/r01.jpg',
  'img/thumb/r02.jpg',
  'img/thumb/r03.jpg',
  'img/thumb/r04.jpg',
  'img/thumb/r05.jpg',
  'img/thumb/r06.jpg',
  'img/thumb/r07.jpg',
  'img/thumb/r08.jpg',
  'img/thumb/r09.jpg',
  'img/thumb/r10.jpg',
  'img/thumb/r11.jpg',
  'img/thumb/r12.jpg',
  'img/thumb/r13.jpg',
  'img/thumb/r14.jpg',
  'img/thumb/r15.jpg',
  'img/thumb/r16.jpg',
  'img/thumb/r17.jpg',
  'img/thumb/r18.jpg',
  'img/thumb/c01.jpg',
  'img/thumb/c02.jpg',
  'img/thumb/c03.jpg',
  'img/thumb/c04.jpg',
  'img/thumb/c05.jpg',
  'img/thumb/c06.jpg',
  'img/thumb/c07.jpg',
  'img/thumb/c08.jpg',
  'img/thumb/c09.jpg',
  'img/thumb/c10.jpg',
  'img/thumb/c11.jpg',
  'img/thumb/c12.jpg',
  'img/thumb/c13.jpg',
  'img/thumb/c14.jpg',
  'img/thumb/c15.jpg',
  'img/thumb/c16.jpg',
  'img/thumb/c17.jpg',
  'img/thumb/c18.jpg',
  'img/thumb/c19.jpg',
  'img/thumb/c20.jpg',
  'img/art/bg-art.jpg',
  'img/art/bg-english.jpg',
  'img/art/bg-fun.jpg',
  'img/art/bg-geo.jpg',
  'img/art/bg-history.jpg',
  'img/art/bg-home.jpg',
  'img/art/bg-islam.jpg',
  'img/art/bg-life.jpg',
  'img/art/bg-maths.jpg',
  'img/art/bg-world.jpg',
  'img/art/chest.png',
  'img/art/noor-ball.png',
  'img/art/noor-car.png',
  'img/art/noor-cheer.png',
  'img/art/noor-globe.png',
  'img/art/noor-hi.png',
  'img/art/noor-oops.png',
  'img/art/noor-read.png',
  'img/art/noor-think.png',
  'img/art/noor-trophy.png',
  'img/art/noor.png',
  'js/app.js',
  'js/art.js',
  'js/core.js',
  'js/fresh.js',
  'js/fun.js',
  'js/games/balloons.js',
  'js/games/catch.js',
  'js/games/clock.js',
  'js/games/colouring-pics.js',
  'js/games/colouring.js',
  'js/games/drawing.js',
  'js/games/duas.js',
  'js/games/experiments.js',
  'js/games/experiment-bank.js',
  'js/games/flags.js',
  'js/games/globe-game.js',
  'js/games/grammar.js',
  'js/games/house.js',
  'js/games/index.js',
  'js/games/jigsaw.js',
  'js/games/woods/index.js',
  'js/games/woods/bands.js',
  'js/games/woods/bridge.js',
  'js/games/woods/bridge-puzzles.js',
  'js/games/woods/sfx.js',
  'img/art/woods-bunny.png',
  'img/art/woods-bear.png',
  'img/art/woods-duck.png',
  'img/art/woods-owl.png',
  'img/art/woods-hedgehog.png',
  'img/art/woods-garden.png',
  'img/art/woods-carrots.png',
  'img/art/bg-woods.jpg',
  'img/thumb/bg-woods.jpg',
  'audio/sfx/pop-bubble.wav',
  'audio/sfx/tap-light.wav',
  'audio/sfx/select-item.wav',
  'audio/sfx/whoosh-short.wav',
  'audio/sfx/success-warm-chime.wav',
  'js/games/letters.js',
  'js/games/lunchbox.js',
  'js/games/manners.js',
  'js/games/maths.js',
  'js/games/memory.js',
  'js/games/pillars.js',
  'js/games/quran.js',
  'js/games/safety.js',
  'js/games/shop.js',
  'js/games/sorting.js',
  'js/games/sounds.js',
  'js/games/sports.js',
  'js/games/stories.js',
  'js/games/storytime.js',
  'js/games/ramadan.js',
  'js/games/riddles.js',
  'js/games/riddle-bank.js',
  'js/games/teasers.js',
  'js/games/teaser-bank.js',
  'js/games/words.js',
  'js/games/world-quiz.js',
  'js/games/world.js',
  'js/games/wudu.js',
  'js/globe.js',
  'js/levels.js',
  'js/quiz.js',
  'js/stats.js',
  'js/nesa.js',
  'js/games/topic-bank.js',
  'js/games/maths-topics.js',
  'js/games/bank-games.js',
  'js/games/banks.js',
  'js/games/curriculum-games.js',
  'js/games/english-bank.js', 'js/games/english-bank-more.js', 'js/games/science-bank-more.js', 'js/games/hsie-bank-more.js',
  'js/games/english-bank-3.js', 'js/games/science-bank-3.js', 'js/games/hsie-bank-3.js',
  'js/games/science-bank.js',
  'js/games/hsie-bank.js',
  'vendor/d3-geo.js',
  'img/icons/icon-192.png',
];

/* Save the whole app up front (code, fonts, Kasem and the backgrounds), so it
   opens and plays with no wifi. One missing file must not stop the rest. */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.allSettled(CORE.map(f => c.add(f))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/\.(mp3|wav|png|jpe?g|webp|woff2?|ttf)$/i.test(url.pathname)) {
    // Always fetch and save the whole file. Sound asks for parts of it (see part() below).
    const fresh = () => fetch(req.url).then(res => {
      if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.url, copy)); }
      return res;
    });
    // Pictures: show the saved copy straight away, and quietly fetch a newer one for next time.
    const isPicture = /\.(png|jpe?g|webp)$/i.test(url.pathname);
    e.respondWith(caches.match(req.url).then(hit => {
      if (hit && isPicture) e.waitUntil(fresh().catch(() => {}));
      return hit || fresh();
    }).then(res => part(req, res)));
    return;
  }
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('./'))));
});

/* iPads and iPhones ask for sound a part at a time ("Range") and will not play
   an answer that sends the whole file, so cut out the part they asked for. */
async function part(req, res) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || res.status !== 200) return res;
  const buf = await res.arrayBuffer();
  const size = buf.byteLength, start = Number(m[1]);
  if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}
