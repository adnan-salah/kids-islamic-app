/* =========================================================
   globe.js: a spinning 3D globe, like the one in Baba's office.
   Drag to spin, pinch or use + and − to zoom, tap a country.
   Uses d3-geo (vendor/d3-geo.js, ISC licence) and data/world.js.

   const g = createGlobe({ onTap(country), size })
     g.el                      - the element to put on the page
     g.spinTo(id, zoom)        - turn smoothly to face a country
     g.mark(id, kind)          - colour a country: 'target' | 'right' | 'wrong' | 'pick' | null
     g.clearMarks()
     g.label(id)               - show a name label on a country (null to hide)
     g.spot([lon, lat])        - a red ring on a spot, e.g. in an ocean (null to hide)
     g.continents(on)          - paint countries by continent and write the continent names
     g.spinTo([lon, lat])      - spinTo also takes a place instead of a country id
     g.autoSpin(on)            - slowly turn by itself
     g.look('real' | 'map')    - detailed globes only: satellite picture or bright map

   createGlobe({ detailed: true }) wraps a real picture of the Earth round
   the globe (NASA Blue Marble with borders, or a bright children's map, made
   by tools/build-globe.py), lit like a real globe and drawn with WebGL.
   Without WebGL 2 it falls back to the simple flat-coloured globe.
   ========================================================= */
import { geoOrthographic, geoPath, geoContains, geoCentroid, geoGraticule10, geoInterpolate, geoArea } from '../vendor/d3-geo.js';
import { COUNTRIES, CONTINENTS } from '../data/world.js';
import { CAPITAL_FIX } from '../data/geo-facts.js';
import { el } from './core.js';

for (const c of COUNTRIES) if (CAPITAL_FIX[c.id]) c.capital = CAPITAL_FIX[c.id];

/* Soft colours by continent, like a children's globe. */
const LAND = { AF: '#f6c453', AS: '#f59e7b', EU: '#9bd17a', NA: '#f7a8c9', OC: '#c9a7f5', SA: '#7fd3c4' };
const MARK = { target: '#ef2b5b', right: '#16a34a', wrong: '#94a3b8', pick: '#fde047' };
/* Where each continent's name is written when continents are shown. */
const CONT_AT = { AF: [20, 5], AS: [90, 48], EU: [18, 52], NA: [-100, 45], SA: [-60, -12], OC: [134, -25], AQ: [0, -80] };

/* GeoJSON features, made once and shared by every globe. */
let FEATURES = null;
export function features() {
  FEATURES ??= COUNTRIES.map(c => ({
    type: 'Feature', id: c.id, c,
    geometry: { type: 'MultiPolygon', coordinates: c.shape },
  }));
  return FEATURES;
}
export const byId = id => features().find(f => f.id === id);

/* Country name for use inside a sentence: "the United States", "the Netherlands". */
const NEEDS_THE = /^(United |Netherlands|Philippines|Bahamas|Gambia|Maldives)|Republic/;
export const theName = c => (NEEDS_THE.test(c.name) ? 'the ' + c.name : c.name);

/* Where to look to see a country well (its biggest piece, so France is
   not pulled into the ocean by its islands). */
export function centreOf(id) {
  const f = byId(id);
  if (!f) return [0, 0];
  let best = null, area = -1;
  for (const poly of f.c.shape) {
    const a = geoArea({ type: 'Polygon', coordinates: poly });
    if (a > area) { area = a; best = poly; }
  }
  return geoCentroid({ type: 'Polygon', coordinates: best });
}

export function createGlobe({ onTap, size = 520, controls = true, detailed = false } = {}) {
  const canvas = el('canvas', { class: 'globe-canvas', 'aria-label': 'Globe. Drag to spin it.' });
  const earth = detailed ? earthLayer() : null;
  const wrap = el('div', { class: `globe-wrap${earth ? ' detailed' : ''}` }, earth?.canvas, canvas);
  if (earth) earth.onReady = () => draw();
  const ctx = canvas.getContext('2d');
  const proj = geoOrthographic().clipAngle(90).precision(0.6);
  const path = geoPath(proj, ctx);
  const grat = geoGraticule10();
  const feats = features();

  let rot = [-134, 25, 0]; // start looking at Australia and Asia
  let zoom = 1, spin = false, labelId = null, spotLL = null, alive = true, contOn = false;
  let vel = 0; // spin speed after a flick (degrees per frame)
  const marks = new Map();
  let w = size, dpr = 1;

  function resize() {
    w = Math.max(220, Math.min(wrap.clientWidth || size, size));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = w * dpr;
    canvas.style.width = canvas.style.height = `${w}px`;
    earth?.size(w, dpr);
    draw();
  }

  function draw() {
    const r = (w / 2 - 6) * zoom;
    proj.scale(r).translate([w / 2, w / 2]).rotate(rot);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, w);
    if (earth?.ready) return drawDetailed(r);
    // Ocean with a soft light from the top left.
    const g = ctx.createRadialGradient(w / 2 - r * 0.35, w / 2 - r * 0.35, r * 0.1, w / 2, w / 2, r);
    g.addColorStop(0, '#7cc8f8'); g.addColorStop(1, '#1e6fbf');
    ctx.beginPath(); ctx.arc(w / 2, w / 2, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); path(grat); ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.stroke();
    for (const f of feats) {
      ctx.beginPath(); path(f);
      const m = marks.get(f.id);
      ctx.fillStyle = MARK[m] || LAND[f.c.cont] || '#ddd';
      ctx.fill();
      ctx.strokeStyle = m === 'target' ? '#fff' : 'rgba(80,60,40,0.45)';
      ctx.lineWidth = m === 'target' ? 2.5 : 0.6;
      ctx.stroke();
    }
    ringSmallMarks();
    drawSpot();
    if (contOn) drawContNames();
    // Shine on the edge, so it looks round.
    const s = ctx.createRadialGradient(w / 2, w / 2, r * 0.75, w / 2, w / 2, r);
    s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,20,60,0.25)');
    ctx.beginPath(); ctx.arc(w / 2, w / 2, r, 0, Math.PI * 2); ctx.fillStyle = s; ctx.fill();
    if (labelId) drawLabel(labelId);
  }

  // Small countries are hard to see: give marked ones a ring.
  function ringSmallMarks() {
    for (const [id, m] of marks) {
      const f = byId(id);
      if (!f || !MARK[m] || m === 'pick') continue; // a whole continent picked would be all rings
      const [[x0, y0], [x1, y1]] = path.bounds(f);
      if (!isFinite(x0) || (x1 - x0) * (y1 - y0) > 400) continue;
      const p = proj(centreOf(id));
      if (!p || !visible(centreOf(id))) continue;
      ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, Math.PI * 2);
      ctx.strokeStyle = MARK[m]; ctx.lineWidth = 4; ctx.stroke();
    }
  }
  // A red ring on a spot in the sea (for "find the ocean" hints).
  function drawSpot() {
    if (spotLL && visible(spotLL)) {
      const p = proj(spotLL);
      ctx.beginPath(); ctx.arc(p[0], p[1], 26, 0, Math.PI * 2);
      ctx.strokeStyle = MARK.target; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.fillStyle = MARK.target; ctx.fill();
    }
  }

  /* The picture globe: the Earth itself is drawn by WebGL underneath;
     this canvas only adds the marks, names and labels on top. */
  function drawDetailed(r) {
    earth.draw(rot, r);
    // Continents mode: paint each country in its continent's colour.
    // A picked continent keeps its colour and the others fade.
    const anyPick = [...marks.values()].includes('pick');
    if (contOn) for (const f of feats) {
      ctx.beginPath(); path(f);
      ctx.fillStyle = (LAND[f.c.cont] || '#ddd') + (marks.get(f.id) === 'pick' ? 'ff' : anyPick ? '40' : 'cc'); ctx.fill();
    }
    for (const [id, m] of marks) {
      const f = byId(id);
      if (!f) continue;
      ctx.beginPath(); path(f);
      if (m === 'pick') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); continue; }
      ctx.fillStyle = (MARK[m] || '#fff') + '99'; ctx.fill();
      ctx.strokeStyle = m === 'target' ? '#fff' : MARK[m]; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (labelId && byId(labelId)) {
      // The country the child tapped: a glowing gold outline.
      ctx.beginPath(); path(byId(labelId));
      ctx.save(); ctx.shadowColor = '#fde047'; ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(253,224,71,0.28)'; ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    }
    if (contOn) drawContNames(); else if (zoom >= 1.5) drawNames();
    ringSmallMarks();
    drawSpot();
    if (labelId) drawLabel(labelId);
  }

  /* Zoomed in, every country big enough shows its name, so children can browse. */
  function drawNames() {
    const taken = [];
    const fs = Math.round(Math.min(17, 11 + zoom * 1.2));
    ctx.font = `600 ${fs}px Fredoka, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const f of feats) {
      if (f.id === labelId) continue;
      const c = centreOf(f.id);
      if (!visible(c)) continue;
      const [[x0], [x1]] = path.bounds(f);
      const tw = ctx.measureText(f.c.name).width;
      if (!(x1 - x0 > tw * 0.9)) continue;
      const [x, y] = proj(c);
      const box = [x - tw / 2 - 4, y - fs / 2 - 3, x + tw / 2 + 4, y + fs / 2 + 3];
      if (box[2] < 0 || box[0] > w || box[3] < 0 || box[1] > w) continue;
      if (taken.some(b => b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3])) continue;
      taken.push(box);
      ctx.strokeStyle = 'rgba(15,23,42,0.75)'; ctx.lineWidth = 3.5; ctx.strokeText(f.c.name, x, y);
      ctx.fillStyle = '#fff'; ctx.fillText(f.c.name, x, y);
    }
    ctx.textAlign = 'start';
  }

  /* Big continent names, so children can see where each one is. */
  function drawContNames() {
    const fs = Math.round(Math.min(26, 15 + zoom * 3));
    ctx.font = `700 ${fs}px Fredoka, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const [id, ll] of Object.entries(CONT_AT)) {
      if (!visible(ll)) continue;
      const name = CONTINENTS[id] || 'Antarctica';
      const half = ctx.measureText(name).width / 2 + 4;
      const [px, y] = proj(ll);
      const x = Math.max(half, Math.min(w - half, px)); // names near the edge stay whole
      ctx.strokeStyle = 'rgba(15,23,42,0.8)'; ctx.lineWidth = 5; ctx.strokeText(name, x, y);
      ctx.fillStyle = '#fff'; ctx.fillText(name, x, y);
    }
    ctx.textAlign = 'start';
  }

  const visible = ll => {
    const [l, p] = [-rot[0], -rot[1]];
    const rad = Math.PI / 180;
    const cos = Math.sin(p * rad) * Math.sin(ll[1] * rad) + Math.cos(p * rad) * Math.cos(ll[1] * rad) * Math.cos((ll[0] - l) * rad);
    return cos > 0.05;
  };

  function drawLabel(id) {
    const f = byId(id);
    const c = centreOf(id);
    if (!f || !visible(c)) return;
    const [x, y] = proj(c);
    const text = `${f.c.flag} ${f.c.name}`;
    ctx.font = '600 18px Fredoka, sans-serif';
    const tw = ctx.measureText(text).width + 20;
    const bx = Math.max(4, Math.min(w - tw - 4, x - tw / 2)), by = Math.max(4, y - 46);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(bx, by, tw, 32, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + 10, by + 16);
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = '#1e293b'; ctx.fill();
  }

  /* ---------- Touch: drag to spin, pinch to zoom, tap to pick ---------- */
  const pts = new Map();
  let start = null, moved = 0, pinch = null, lastX = 0, lastT = 0;
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    spin = false; vel = 0; anim = null;
    if (pts.size === 1) { start = { x: e.offsetX, y: e.offsetY, rot: [...rot] }; moved = 0; lastX = e.offsetX; lastT = performance.now(); }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom }; }
  });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()];
      setZoom(pinch.zoom * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d);
      moved = 99;
      return;
    }
    if (!start) return;
    const dx = e.offsetX - start.x, dy = e.offsetY - start.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    const k = 180 / ((w / 2) * zoom * Math.PI) * 1.1;
    rot = [start.rot[0] + dx * k, Math.max(-80, Math.min(80, start.rot[1] - dy * k)), 0];
    const now = performance.now();
    vel = (e.offsetX - lastX) * k / Math.max(8, now - lastT) * 16;
    lastX = e.offsetX; lastT = now;
    draw();
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 0) {
      if (moved < 8 && start) tap(e.offsetX, e.offsetY);
      else if (Math.abs(vel) > 0.3) coast();
      start = null;
    }
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  function tap(x, y) {
    const ll = proj.invert([x, y]);
    const r = (w / 2 - 6) * zoom;
    if (!ll || Math.hypot(x - w / 2, y - w / 2) > r) return;
    let hit = feats.find(f => geoContains(f, ll));
    // Tiny countries (a few pixels on screen): accept a tap close to them.
    if (!hit) {
      let best = 16;
      for (const f of feats) {
        const c = centreOf(f.id);
        if (!visible(c)) continue;
        const [[x0, y0], [x1, y1]] = path.bounds(f);
        if ((x1 - x0) * (y1 - y0) > 250) continue;
        const p = proj(c);
        const d = Math.hypot(p[0] - x, p[1] - y);
        if (d < best) { best = d; hit = f; }
      }
    }
    onTap?.(hit ? hit.c : null, ll);
  }

  /* ---------- Movement ---------- */
  let anim = null;
  function coast() {
    const step = () => {
      if (!alive || anim || pts.size) return;
      vel *= 0.95;
      rot = [rot[0] + vel, rot[1], 0];
      draw();
      if (Math.abs(vel) > 0.05) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function spinTo(id, toZoom = zoom) {
    const [lon, lat] = Array.isArray(id) ? id : centreOf(id);
    const from = [-rot[0], -rot[1]];
    const interp = geoInterpolate(from, [lon, lat]);
    const z0 = zoom, t0 = performance.now(), ms = 1200;
    spin = false; vel = 0;
    return new Promise(done => {
      const a = anim = {};
      const step = now => {
        if (anim !== a || !alive) return done();
        const t = Math.min(1, (now - t0) / ms);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const [l, p] = interp(e);
        rot = [-l, -Math.max(-70, Math.min(70, p)), 0];
        zoom = z0 + (toZoom - z0) * e;
        draw();
        if (t < 1) requestAnimationFrame(step); else { anim = null; done(); }
      };
      requestAnimationFrame(step);
    });
  }

  // The picture globe stays sharp up to about 4x.
  function setZoom(z) { zoom = Math.max(0.8, Math.min(earth ? 4.5 : 6, z)); draw(); }

  let seen = false; // stops once the globe has been on screen and is then removed
  function loop() {
    if (!alive) return;
    if (wrap.isConnected && !seen) { seen = true; resize(); }
    if (!wrap.isConnected && seen) { alive = false; earth?.free(); window.removeEventListener('resize', resize); return; }
    if (spin && !pts.size && !anim) { rot = [rot[0] + 0.15, rot[1], 0]; draw(); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(() => { resize(); loop(); });
  window.addEventListener('resize', resize);

  if (controls) {
    wrap.append(el('div', { class: 'globe-zoom' },
      el('button', { class: 'icon-btn', 'aria-label': 'Zoom in', onclick: () => setZoom(zoom * 1.4) }, '➕'),
      el('button', { class: 'icon-btn', 'aria-label': 'Zoom out', onclick: () => setZoom(zoom / 1.4) }, '➖'),
      earth ? el('button', { class: 'icon-btn globe-look', 'aria-label': 'Map or real Earth', onclick: e => {
        earth.setLook(earth.lookName === 'real' ? 'map' : 'real');
        e.currentTarget.textContent = earth.lookName === 'real' ? '🗺️' : '🛰️';
      } }, '🗺️') : null));
  }

  return {
    el: wrap,
    spinTo,
    mark(id, kind) { if (kind) marks.set(id, kind); else marks.delete(id); draw(); },
    clearMarks() { marks.clear(); draw(); },
    label(id) { labelId = id; draw(); },
    spot(ll) { spotLL = ll; draw(); },
    continents(on) { contOn = on; draw(); },
    autoSpin(on) { spin = on; },
    zoom: setZoom,
    look(name) { earth?.setLook(name); },
    get zoomLevel() { return zoom; },
    redraw: draw,
  };
}


/* ---------- The picture Earth (WebGL 2) ----------
   One full-screen triangle; for every pixel inside the circle the shader
   works out which latitude and longitude it shows (the same maths as
   d3's orthographic projection, run backwards) and reads that spot of the
   world picture. Soft sunlight from the top left, a little shine on the
   sea, and a blue glow of air round the edge. */
const LOOKS = { real: 'img/globe/earth-real.jpg', map: 'img/globe/earth-map.jpg' };
const pictures = {}; // decoded once, shared by every globe
function picture(name) {
  return (pictures[name] ??= new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img); img.onerror = fail;
    img.src = LOOKS[name];
  }));
}
let lastLook = 'real';

const VERT = `#version 300 es
in vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uR; uniform vec2 uRot; uniform float uLod; uniform sampler2D uTex;
out vec4 o;
void main() {
  vec2 p = (gl_FragCoord.xy - uRes * 0.5) / uR;
  float d2 = dot(p, p);
  float edge = 1.5 / uR;
  float glow = clamp(1.0 - (sqrt(d2) - 1.0) / 0.08, 0.0, 1.0);
  vec4 air = vec4(0.5, 0.78, 1.0, 1.0) * glow * glow * 0.6;
  if (d2 >= 1.0) { o = air; return; }
  float D = sqrt(1.0 - d2);
  float cp = cos(uRot.y), sp = sin(uRot.y);
  float x = D * cp + p.y * sp, z = -D * sp + p.y * cp, y = p.x;
  float lon = atan(y, x) - uRot.x, lat = asin(clamp(z, -1.0, 1.0));
  vec2 uv = vec2(fract(lon / 6.2831853 + 0.5), 0.5 - lat / 3.1415927);
  vec3 c = textureLod(uTex, uv, uLod).rgb;
  vec3 n = vec3(p, D), L = normalize(vec3(-0.45, 0.55, 0.75));
  float diff = max(dot(n, L), 0.0);
  c *= 0.55 + 0.6 * diff;
  float blue = clamp((c.b - max(c.r, c.g)) * 4.0, 0.0, 1.0); // the sea gets a soft shine
  c += pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 60.0) * 0.35 * blue;
  c = mix(c, vec3(0.62, 0.84, 1.0), pow(1.0 - D, 2.5) * 0.6);
  float inside = clamp((1.0 - sqrt(d2)) / edge, 0.0, 1.0);
  o = mix(air, vec4(c, 1.0), inside);
}`;

function earthLayer() {
  const canvas = el('canvas', { class: 'globe-earth', 'aria-hidden': 'true' });
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = name => gl.getUniformLocation(prog, name);
  const [uRes, uR, uRot, uLod] = ['uRes', 'uR', 'uRot', 'uLod'].map(u);
  const tex = gl.createTexture();
  let w = 0, dpr = 1, texW = 4096;

  const layer = {
    canvas, ready: false, lookName: lastLook, onReady: null,
    size(cssW, ratio) { w = cssW; dpr = ratio; canvas.width = canvas.height = w * dpr; canvas.style.width = canvas.style.height = `${w}px`; },
    setLook(name) {
      layer.lookName = lastLook = name;
      picture(name).then(img => {
        if (gl.isContextLost() || layer.lookName !== name) return;
        let src = img;
        const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        if (img.width > max) { // older tablets: shrink the picture to fit
          src = document.createElement('canvas'); src.width = max; src.height = max / 2;
          src.getContext('2d').drawImage(img, 0, 0, max, max / 2);
        }
        texW = src.width;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        layer.ready = true;
        layer.onReady?.();
      }).catch(() => { /* no picture (offline, not saved yet): the simple globe stays */ });
    },
    draw(rot, r) {
      const R = r * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uR, R);
      gl.uniform2f(uRot, rot[0] * Math.PI / 180, rot[1] * Math.PI / 180);
      // Pick the picture's sharpness by hand: the date line would otherwise show as a seam.
      gl.uniform1f(uLod, Math.max(0, Math.log2(texW / (2 * Math.PI * R)) + 0.2));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  layer.setLook(lastLook);
  return layer;
}
