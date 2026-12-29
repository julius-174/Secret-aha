// Birthday site for Sheenu. Text, photos and music are set in config.js.
{
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp01 = v => Math.max(0, Math.min(1, v));
const ease = v => 1 - Math.pow(1 - clamp01(v), 3);
const T = CONFIG.text;

// =====================================================================
//  SOUND: music per page (with fades) + sound effects
// =====================================================================
let actx = null;
function audioCtx() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}

// a sound file that may or may not exist; play() returns false if it isn't there
function soundFile(src) {
  const a = new Audio();
  let ok = false;
  a.addEventListener('canplaythrough', () => { ok = true; }, { once: true });
  a.addEventListener('error', () => { ok = false; });
  a.preload = 'auto';
  if (src) a.src = src;
  return {
    play(vol = 1) {
      if (!ok) return false;
      const c = a.cloneNode();
      c.volume = vol;
      c.play().catch(() => {});
      return true;
    },
  };
}
const fx = { flashbang: soundFile(CONFIG.sounds.flashbang), splat: soundFile(CONFIG.sounds.splat) };

function noiseBuffer(c, seconds) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

// made-up splat sound, used when assets/sounds/splat.mp3 isn't there
function synthSplat() {
  const c = audioCtx(); if (!c) return;
  const t = c.currentTime, len = 0.28;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, len);
  const f = c.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(rand(1500, 2600), t); f.frequency.exponentialRampToValueAtTime(250, t + len);
  const g = c.createGain(); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  src.connect(f).connect(g).connect(c.destination); src.start(t);
  const o = c.createOscillator(); o.frequency.setValueAtTime(rand(120, 170), t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14);
  const og = c.createGain(); og.gain.setValueAtTime(0.4, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  o.connect(og).connect(c.destination); o.start(t); o.stop(t + 0.18);
}
let lastSplat = 0;
function playSplat() {
  const now = performance.now();
  if (now - lastSplat < 70) return;
  lastSplat = now;
  if (!fx.splat.play(0.7)) synthSplat();
}

// made-up flashbang: a bang, then the high-pitched ringing
function synthBang() {
  const c = audioCtx(); if (!c) return;
  const t = c.currentTime;
  const src = c.createBufferSource(); src.buffer = noiseBuffer(c, 1.6);
  const f = c.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(7000, t); f.frequency.exponentialRampToValueAtTime(180, t + 1.5);
  const g = c.createGain(); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
  src.connect(f).connect(g).connect(c.destination); src.start(t);
  const boom = c.createOscillator(); boom.frequency.setValueAtTime(90, t); boom.frequency.exponentialRampToValueAtTime(30, t + 0.6);
  const bg = c.createGain(); bg.gain.setValueAtTime(0.8, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
  boom.connect(bg).connect(c.destination); boom.start(t); boom.stop(t + 0.75);
  const ring = c.createOscillator(); ring.frequency.value = 3700;
  const rg = c.createGain(); rg.gain.setValueAtTime(0.0001, t); rg.gain.linearRampToValueAtTime(0.09, t + 0.25); rg.gain.exponentialRampToValueAtTime(0.0001, t + 6);
  ring.connect(rg).connect(c.destination); ring.start(t); ring.stop(t + 6.1);
}
// thunder: a sharp crack, then a long low rumble
function synthThunder() {
  const c = audioCtx(); if (!c) return;
  const t = c.currentTime;
  const crack = c.createBufferSource(); crack.buffer = noiseBuffer(c, 0.25);
  const hf = c.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 900;
  const cg = c.createGain(); cg.gain.setValueAtTime(0.5, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  crack.connect(hf).connect(cg).connect(c.destination); crack.start(t);
  const rum = c.createBufferSource(); rum.buffer = noiseBuffer(c, 2.6);
  const lf = c.createBiquadFilter(); lf.type = 'lowpass';
  lf.frequency.setValueAtTime(1100, t); lf.frequency.exponentialRampToValueAtTime(110, t + 2.4);
  const rg = c.createGain(); rg.gain.setValueAtTime(0.0001, t); rg.gain.linearRampToValueAtTime(0.85, t + 0.05);
  rg.gain.exponentialRampToValueAtTime(0.25, t + 0.7); rg.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
  rum.connect(lf).connect(rg).connect(c.destination); rum.start(t);
}
// sirens wailing from left, right and centre while the wrong-password line shows
function synthSirens(dur = 3.6) {
  const c = audioCtx(); if (!c) return;
  const t = c.currentTime;
  [[-0.85, 0.9, 620, 1250], [0.85, 1.15, 700, 1350], [0, 0.45, 560, 1050]].forEach(([pan, period, lo, hi]) => {
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(lo, t);
    for (let s = 0; s < dur; s += period) {
      o.frequency.linearRampToValueAtTime(hi, t + s + period / 2);
      o.frequency.linearRampToValueAtTime(lo, t + s + period);
    }
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.15);
    g.gain.setValueAtTime(0.06, t + dur - 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    let node = o.connect(f).connect(g);
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; node = node.connect(p); }
    node.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  });
}
function synthClink() {
  const c = audioCtx(); if (!c) return;
  const t = c.currentTime;
  [[2600, 0], [3300, 0.09]].forEach(([hz, d]) => {
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = hz;
    const g = c.createGain(); g.gain.setValueAtTime(0.18, t + d); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.25);
    o.connect(g).connect(c.destination); o.start(t + d); o.stop(t + d + 0.3);
  });
}

// background music: one looping track per page, crossfaded
function fadeVol(a, to, ms, done) {
  if (a._fade) clearInterval(a._fade);
  const from = a.volume, start = performance.now();
  a._fade = setInterval(() => {
    const k = Math.min(1, (performance.now() - start) / ms);
    a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
    if (k >= 1) { clearInterval(a._fade); a._fade = null; if (done) done(); }
  }, 40);
}
const music = {
  tracks: {}, current: null, unlocked: false,
  track(key) {
    if (!key || !CONFIG.music[key]) return null;
    if (!this.tracks[key]) {
      const a = new Audio(CONFIG.music[key]);
      a.loop = true; a.volume = 0; a.preload = 'auto';
      this.tracks[key] = a;
    }
    return this.tracks[key];
  },
  start(a) {
    // if the browser allows it, this plays straight away; if not, it plays on the first click or key press
    a.play().then(() => { this.unlocked = true; fadeVol(a, CONFIG.musicVolume, 1600); }).catch(() => {});
  },
  switchTo(key) {
    const next = this.track(key), prev = this.current;
    if (prev && prev !== next) fadeVol(prev, 0, 1100, () => prev.pause());
    this.current = next;
    if (next && next !== prev) this.start(next);
  },
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    audioCtx();
    if (this.current) this.start(this.current);
  },
};
// browsers only allow sound after the first click or key press
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => music.unlock(), { once: false, capture: true }));

// =====================================================================
//  PAGES + white fade transitions
// =====================================================================
const PAGE_MUSIC = { 'p-landing': 'landing', 'p-flash': null, 'p-scrap': 'scrapbook', 'p-full': 'fullscreen', 'p-choice': 'choice', 'p-note': 'note' };
const onEnter = {}, onLeave = {};
let currentPage = 'p-landing', busy = false;

// musicOnArrival: start the next page's music when that page appears, not when the button is clicked
function goTo(id, { outMs = 1100, inMs = 1300, instantWhite = false, musicOnArrival = false } = {}) {
  if (busy) return;
  busy = true;
  if (!musicOnArrival) music.switchTo(PAGE_MUSIC[id]);
  const fader = $('fader');
  fader.style.transition = instantWhite ? 'none' : `opacity ${outMs}ms ease`;
  fader.style.opacity = '1';
  fader.style.pointerEvents = 'auto';
  setTimeout(() => {
    if (onLeave[currentPage]) onLeave[currentPage]();
    $(currentPage).classList.remove('active');
    currentPage = id;
    $(id).classList.add('active');
    if (musicOnArrival) music.switchTo(PAGE_MUSIC[id]);
    if (onEnter[id]) onEnter[id]();
    setTimeout(() => {
      fader.style.transition = `opacity ${inMs}ms ease`;
      fader.style.opacity = '0';
      setTimeout(() => { fader.style.pointerEvents = 'none'; busy = false; }, inMs);
    }, 250);
  }, instantWhite ? 60 : outMs + 150);
}
document.querySelectorAll('.next').forEach(b => {
  b.textContent = T.next;
  b.addEventListener('click', () => goTo(b.dataset.next));
});

// =====================================================================
//  BUTTERFLY CURSOR
// =====================================================================
const cur = { el: $('cursor'), x: -100, y: -100, tx: -100, ty: -100, angle: 0 };
addEventListener('pointermove', e => { cur.tx = e.clientX; cur.ty = e.clientY; });
document.addEventListener('mouseleave', () => { cur.tx = -100; cur.ty = -100; });
(function moveCursor() {
  const dx = cur.tx - cur.x, dy = cur.ty - cur.y;
  cur.x += dx * 0.35; cur.y += dy * 0.35;
  const speed = Math.hypot(dx, dy);
  cur.angle += ((Math.max(-25, Math.min(25, dx * 0.8))) - cur.angle) * 0.15;
  cur.el.classList.toggle('fast', speed > 12);
  cur.el.style.transform = `translate(${cur.x - 23}px, ${cur.y - 18}px) rotate(${cur.angle}deg)`;
  requestAnimationFrame(moveCursor);
})();

// =====================================================================
//  FIREFLIES (pulsing glows), used on several pages
// =====================================================================
class Fireflies {
  constructor(canvas, { count = 45, colors = ['255,225,120'], size = [1.6, 3.4] } = {}) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.count = count; this.colors = colors; this.size = size; this.running = false; this.p = null;
    addEventListener('resize', () => this.running && this.resize());
  }
  resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.w = this.c.clientWidth; this.h = this.c.clientHeight;
    this.c.width = this.w * dpr; this.c.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!this.p) this.p = Array.from({ length: this.count }, () => this.make());
  }
  make() {
    return { x: Math.random() * this.w, y: Math.random() * this.h, a: rand(0, 6.28), sp: rand(6, 20), ph: rand(0, 6.28),
             f: rand(0.5, 1.4), r: rand(this.size[0], this.size[1]), col: pick(this.colors), wob: rand(0.3, 1) };
  }
  start() {
    if (this.running) return;
    this.running = true; this.resize(); this.last = performance.now();
    const loop = now => { if (!this.running) return; this.draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  stop() { this.running = false; }
  draw(now) {
    const t = now / 1000, dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.p) {
      p.a += Math.sin(t * p.wob + p.ph) * 0.02;
      p.x += Math.cos(p.a) * p.sp * dt;
      p.y += Math.sin(p.a) * p.sp * dt * 0.7;
      if (p.x < -20) p.x = this.w + 20; if (p.x > this.w + 20) p.x = -20;
      if (p.y < -20) p.y = this.h + 20; if (p.y > this.h + 20) p.y = -20;
      const glow = 0.08 + 0.92 * Math.pow(0.5 + 0.5 * Math.sin(t * p.f * 2 + p.ph), 3);
      const R = p.r * 8;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
      g.addColorStop(0, `rgba(${p.col},${0.9 * glow})`);
      g.addColorStop(0.18, `rgba(${p.col},${0.45 * glow})`);
      g.addColorStop(1, `rgba(${p.col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 6.29); ctx.fill();
      ctx.fillStyle = `rgba(255,255,240,${0.95 * glow})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, 6.29); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
}
const fliesLanding = new Fireflies($('flies-landing'), { count: 60, colors: ['220,255,140', '255,225,120', '255,240,170'] });
const fliesFull = new Fireflies($('flies-full'), { count: 40, colors: ['255,230,140', '255,210,170', '255,245,200'] });
const fliesNote = new Fireflies($('flies-note'), { count: 45, colors: ['255,140,150', '255,170,170', '230,215,120', '240,225,140'], size: [1.8, 3.6] });

// =====================================================================
//  PAGE 1: night path, blooming red flowers, password
// =====================================================================
// flower heads are drawn once into small images ("sprites"), then reused
function makeSprite(draw, size = 160) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); x.translate(size / 2, size / 2); draw(x, size * 0.45);
  return c;
}
function poppy(cols) {
  return (x, r) => {
    for (let i = 0; i < 5; i++) {
      x.save(); x.rotate(i * 2 * Math.PI / 5 + (i % 2) * 0.12);
      const g = x.createRadialGradient(0, 0, r * 0.05, 0, 0, r);
      g.addColorStop(0, cols[0]); g.addColorStop(0.45, cols[1]); g.addColorStop(1, cols[2]);
      x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0);
      x.bezierCurveTo(r * 0.35, -r * 0.78, r * 1.05, -r * 0.6, r * 0.98, 0);
      x.bezierCurveTo(r * 1.05, r * 0.6, r * 0.35, r * 0.78, 0, 0); x.fill();
      x.strokeStyle = 'rgba(70,0,10,.28)'; x.lineWidth = r * 0.02;
      x.beginPath(); x.moveTo(r * 0.15, 0); x.quadraticCurveTo(r * 0.5, r * 0.06, r * 0.86, 0); x.stroke();
      x.restore();
    }
    x.fillStyle = '#140505'; x.beginPath(); x.arc(0, 0, r * 0.2, 0, 7); x.fill();
    x.fillStyle = '#3d3214';
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28; x.beginPath(); x.arc(Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.27, r * 0.035, 0, 7); x.fill(); }
    x.fillStyle = '#4d6b22'; x.beginPath(); x.arc(0, 0, r * 0.09, 0, 7); x.fill();
  };
}
function tulip(cols) {
  return (x, r) => {
    x.translate(0, r * 0.25);
    const g = x.createLinearGradient(0, r * 0.6, 0, -r);
    g.addColorStop(0, cols[0]); g.addColorStop(0.6, cols[1]); g.addColorStop(1, cols[2]);
    x.fillStyle = g;
    x.beginPath(); x.moveTo(-r * 0.58, -r * 0.1);
    x.quadraticCurveTo(-r * 0.78, -r * 0.85, -r * 0.28, -r * 0.98);
    x.quadraticCurveTo(-r * 0.1, -r * 0.5, 0, -r * 0.78);
    x.quadraticCurveTo(r * 0.1, -r * 0.5, r * 0.28, -r * 0.98);
    x.quadraticCurveTo(r * 0.78, -r * 0.85, r * 0.58, -r * 0.1);
    x.quadraticCurveTo(r * 0.5, r * 0.58, 0, r * 0.58);
    x.quadraticCurveTo(-r * 0.5, r * 0.58, -r * 0.58, -r * 0.1); x.fill();
    const g2 = x.createLinearGradient(0, r * 0.5, 0, -r * 0.9);
    g2.addColorStop(0, cols[1]); g2.addColorStop(1, cols[3]);
    x.fillStyle = g2;
    x.beginPath(); x.moveTo(-r * 0.36, r * 0.42);
    x.quadraticCurveTo(-r * 0.48, -r * 0.5, 0, -r * 0.9);
    x.quadraticCurveTo(r * 0.48, -r * 0.5, r * 0.36, r * 0.42);
    x.quadraticCurveTo(0, r * 0.62, -r * 0.36, r * 0.42); x.fill();
    x.strokeStyle = 'rgba(255,220,220,.35)'; x.lineWidth = r * 0.04;
    x.beginPath(); x.moveTo(-r * 0.12, r * 0.3); x.quadraticCurveTo(-r * 0.22, -r * 0.3, -r * 0.04, -r * 0.7); x.stroke();
  };
}
function cosmos(cols) {
  return (x, r) => {
    for (let i = 0; i < 8; i++) {
      x.save(); x.rotate(i * Math.PI / 4);
      const g = x.createLinearGradient(0, 0, r, 0);
      g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
      x.fillStyle = g;
      x.beginPath(); x.moveTo(r * 0.1, -r * 0.08);
      x.quadraticCurveTo(r * 0.6, -r * 0.28, r * 0.98, -r * 0.16);
      x.lineTo(r * 0.9, -r * 0.05); x.lineTo(r * 1.0, 0); x.lineTo(r * 0.9, r * 0.05); x.lineTo(r * 0.98, r * 0.16);
      x.quadraticCurveTo(r * 0.6, r * 0.28, r * 0.1, r * 0.08); x.closePath(); x.fill();
      x.restore();
    }
    x.fillStyle = '#ffcf3a'; x.beginPath(); x.arc(0, 0, r * 0.2, 0, 7); x.fill();
    x.fillStyle = '#c98a10'; for (let i = 0; i < 10; i++) { x.beginPath(); x.arc(rand(-1, 1) * r * 0.12, rand(-1, 1) * r * 0.12, r * 0.03, 0, 7); x.fill(); }
  };
}
const SPRITES = {
  poppy: [poppy(['#4a0006', '#c4001c', '#ff4040']), poppy(['#5a0010', '#d6102a', '#ff5a4a']), poppy(['#3d0005', '#a8001a', '#e8243a'])],
  tulip: [tulip(['#5c0012', '#d4102e', '#ff4a50', '#ff6b6b']), tulip(['#4a000c', '#b8001e', '#f2283a', '#ff5260'])],
  cosmos: [cosmos(['#7a0020', '#e3204a']), cosmos(['#8a0a1c', '#ff3355'])],
};
let spritesReady = false;
function buildSprites() {
  if (spritesReady) return;
  for (const k in SPRITES) SPRITES[k] = SPRITES[k].map(fn => makeSprite(fn));
  spritesReady = true;
}

const L = { canvas: $('landing-canvas'), running: false };
function buildLanding() {
  buildSprites();
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight;
  L.W = W; L.H = H; L.dpr = dpr;
  L.canvas.width = W * dpr; L.canvas.height = H * dpr;
  L.ctx = L.canvas.getContext('2d'); L.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const hz = H * 0.46, cx = W / 2;
  L.hz = hz;
  const pathHalf = y => W * 0.012 + ((y - hz) / (H - hz)) * W * 0.2;

  // background: sky, glow, ground, path, grass
  const bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr;
  const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
  let g = b.createLinearGradient(0, 0, 0, hz);
  g.addColorStop(0, '#03040b'); g.addColorStop(0.6, '#0b1424'); g.addColorStop(1, '#1b2a36');
  b.fillStyle = g; b.fillRect(0, 0, W, hz + 2);
  for (let i = 0; i < 160; i++) { b.fillStyle = `rgba(255,255,255,${rand(0.2, 0.8)})`; b.fillRect(rand(0, W), rand(0, hz * 0.8), 1.2, 1.2); }
  g = b.createRadialGradient(cx, hz - H * 0.04, 0, cx, hz - H * 0.04, H * 0.55);
  g.addColorStop(0, 'rgba(190,205,255,.35)'); g.addColorStop(0.35, 'rgba(150,170,230,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  b.fillStyle = g; b.fillRect(0, 0, W, H);
  g = b.createLinearGradient(0, hz, 0, H);
  g.addColorStop(0, '#0f2116'); g.addColorStop(1, '#06110a');
  b.fillStyle = g; b.fillRect(0, hz, W, H - hz);
  // distant tree line
  b.fillStyle = '#08120c';
  b.beginPath(); b.moveTo(0, hz);
  for (let x = 0; x <= W; x += W / 60) b.lineTo(x, hz - rand(4, 26) * (1 - Math.abs(x - cx) / W));
  b.lineTo(W, hz); b.fill();
  // the path
  g = b.createLinearGradient(0, hz, 0, H);
  g.addColorStop(0, 'rgba(170,165,150,.35)'); g.addColorStop(1, 'rgba(120,112,98,.75)');
  b.fillStyle = g;
  b.beginPath(); b.moveTo(cx - pathHalf(hz), hz); b.lineTo(cx + pathHalf(hz), hz); b.lineTo(cx + pathHalf(H), H); b.lineTo(cx - pathHalf(H), H); b.fill();
  for (let k = 1; k < 16; k++) {
    const t = Math.pow(k / 16, 1.7), y = hz + (H - hz) * t, hw = pathHalf(y);
    b.fillStyle = `rgba(200,192,175,${0.12 + 0.25 * t})`;
    b.beginPath(); b.ellipse(cx + rand(-0.3, 0.3) * hw, y, hw * 0.55, hw * 0.12 + 1, 0, 0, 7); b.fill();
  }
  g = b.createLinearGradient(0, hz - 10, 0, hz + H * 0.12);
  g.addColorStop(0, 'rgba(200,210,255,.14)'); g.addColorStop(1, 'rgba(200,210,255,0)');
  b.fillStyle = g; b.fillRect(0, hz - 10, W, H * 0.13);
  // grass blades
  for (let i = 0; i < 1800; i++) {
    const t = Math.pow(Math.random(), 0.8), y = hz + (H - hz) * t;
    const side = Math.random() < 0.5 ? -1 : 1, hw = pathHalf(y);
    const x = side < 0 ? rand(-10, cx - hw) : rand(cx + hw, W + 10);
    const h = 3 + t * 26;
    b.strokeStyle = `rgba(${rand(20, 45)},${rand(60, 100)},${rand(30, 50)},${0.4 + 0.5 * t})`;
    b.lineWidth = 0.6 + t * 1.4;
    b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + rand(-3, 3), y - h * 0.6, x + rand(-6, 6), y - h); b.stroke();
  }
  L.bg = bg;

  // canopy: trees arching over the path
  const cn = document.createElement('canvas'); cn.width = W * dpr; cn.height = H * dpr;
  const c = cn.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.strokeStyle = '#050403'; c.lineCap = 'round';
  [[-1, 0], [1, W]].forEach(([s, x0]) => {
    c.lineWidth = W * 0.035;
    c.beginPath(); c.moveTo(x0 - s * W * 0.02, H); c.bezierCurveTo(x0 - s * W * 0.06, H * 0.6, x0 - s * W * 0.04, H * 0.2, cx - s * W * 0.06, H * 0.02); c.stroke();
    c.lineWidth = W * 0.008;
    for (let i = 0; i < 5; i++) {
      const y = H * rand(0.08, 0.55);
      c.beginPath(); c.moveTo(x0 - s * W * 0.06, y); c.quadraticCurveTo(x0 - s * W * rand(0.12, 0.2), y - H * 0.08, x0 - s * W * rand(0.18, 0.3), y - H * rand(0.02, 0.14)); c.stroke();
    }
  });
  for (let i = 0; i < 1500; i++) {
    let x, y;
    if (Math.random() < 0.55) { x = rand(0, W); const d = Math.abs(x - cx) / (W / 2); y = rand(-10, H * (0.05 + 0.2 * d * d)); }
    else { const s = Math.random() < 0.5 ? 0 : 1; x = s ? rand(W * 0.86, W + 10) : rand(-10, W * 0.14); y = rand(0, H * 0.75); }
    c.fillStyle = `rgba(${rand(8, 22)},${rand(26, 52)},${rand(14, 28)},${rand(0.75, 1)})`;
    c.beginPath(); c.ellipse(x, y, W * rand(0.006, 0.014), W * rand(0.003, 0.007), rand(0, 3.14), 0, 7); c.fill();
  }
  for (let i = 0; i < 90; i++) {
    let x = rand(0, W), d = Math.abs(x - cx) / (W / 2), y = rand(0, H * (0.04 + 0.18 * d * d));
    if (i % 3 === 0) { const s = Math.random() < 0.5; x = s ? rand(W * 0.88, W) : rand(0, W * 0.12); y = rand(0, H * 0.7); }
    const r = rand(2, 5);
    const gg = c.createRadialGradient(x, y, 0, x, y, r * 3);
    gg.addColorStop(0, 'rgba(255,70,90,.85)'); gg.addColorStop(0.4, 'rgba(200,20,50,.6)'); gg.addColorStop(1, 'rgba(200,20,50,0)');
    c.fillStyle = gg; c.beginPath(); c.arc(x, y, r * 3, 0, 7); c.fill();
  }
  L.canopy = cn;

  // the flowers
  const flowers = [];
  const n = Math.round(190 * Math.min(1.6, Math.max(0.7, (W * H) / (1440 * 900))));
  const types = ['poppy', 'poppy', 'poppy', 'tulip', 'tulip', 'cosmos'];
  const add = (x, y, t, s) => {
    const type = pick(types);
    flowers.push({ x, y, t, s, type, v: Math.floor(Math.random() * SPRITES[type].length), h: s * rand(1.8, 3), bend: rand(-0.6, 0.6) * s,
      rot: type === 'poppy' ? rand(0, 6.28) : rand(-0.15, 0.15), squash: type === 'tulip' ? 1 : rand(0.6, 0.9),
      ph: rand(0, 6.28), d: 0.5 + (1 - t) * 2.4 + rand(0, 0.7), leaf: Math.random() < 0.6 });
  };
  for (let i = 0; i < n; i++) {
    const t = Math.pow(Math.random(), 0.75), y = hz + 4 + (H - hz) * t, hw = pathHalf(y) + 4 + t * 18;
    const left = Math.random() < 0.5;
    const x = left ? rand(-W * 0.03, cx - hw) : rand(cx + hw, W * 1.03);
    add(x, y, t, 3 + t * t * 34 + rand(0, 5));
  }
  for (let i = 0; i < 16; i++) {
    const left = i % 2 === 0;
    add(left ? rand(-W * 0.02, W * 0.25) : rand(W * 0.75, W * 1.02), rand(H * 0.9, H * 1.04), 1, rand(36, 52));
  }
  flowers.sort((a, b2) => a.y - b2.y);
  L.flowers = flowers;
}
function drawLanding(now) {
  if (!L.running) return;
  const t = (now - L.t0) / 1000, ctx = L.ctx, W = L.W, H = L.H;
  ctx.drawImage(L.bg, 0, 0, W, H);
  for (const f of L.flowers) {
    const e = t - f.d; if (e <= 0) continue;
    const grow = ease(e / 1.4), bloom = ease((e - 1.05) / 1.25);
    const sway = Math.sin(t * 0.9 + f.ph) * f.s * 0.09 * grow;
    const hx = f.x + f.bend * grow + sway, hy = f.y - f.h * grow;
    ctx.strokeStyle = '#1b4a20'; ctx.lineWidth = Math.max(0.8, f.s * 0.07);
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo(f.x + f.bend * 0.15, f.y - f.h * 0.55 * grow, hx, hy); ctx.stroke();
    if (f.leaf && grow > 0.5) {
      const lx = f.x + f.bend * 0.1, ly = f.y - f.h * 0.35 * grow, ls = f.s * 0.55 * ease((grow - 0.5) * 2);
      ctx.fillStyle = '#21572a';
      ctx.beginPath(); ctx.ellipse(lx + ls * 0.6, ly, ls, ls * 0.28, -0.6, 0, 7); ctx.fill();
    }
    if (bloom > 0) {
      const size = (f.s / 0.45) * bloom;
      ctx.save(); ctx.translate(hx, hy);
      ctx.rotate(f.rot + sway * 0.01 + (1 - bloom) * 0.9);
      ctx.scale(1, f.squash);
      ctx.drawImage(SPRITES[f.type][f.v], -size / 2, -size / 2, size, size);
      ctx.restore();
    } else if (grow > 0.55) {
      ctx.fillStyle = '#2a6b2f';
      ctx.beginPath(); ctx.ellipse(hx, hy, f.s * 0.18, f.s * 0.3, 0, 0, 7); ctx.fill();
    }
  }
  ctx.drawImage(L.canopy, 0, 0, W, H);
  const v = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.35, W / 2, H * 0.55, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  requestAnimationFrame(drawLanding);
}
let resizeTimer;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (currentPage === 'p-landing') { const keep = L.t0; buildLanding(); L.t0 = keep - 99999; }
  }, 250);
});
// the opening screen: her tap starts the music (browsers need a tap first), then the flowers bloom
$('gate-btn').textContent = T.gate || 'tap because idk how to play music without a button pressing first haha';
onEnter['p-landing'] = () => {
  $('gate').classList.remove('gone');
  $('gate-btn').addEventListener('click', () => {
    music.unlock();
    $('gate').classList.add('gone');
    setTimeout(startLanding, 700);
  }, { once: true });
};
function startLanding() {
  buildLanding();
  L.t0 = performance.now(); L.running = true;
  requestAnimationFrame(drawLanding);
  fliesLanding.start();
  requestAnimationFrame(() => { $('blackout').style.opacity = '0'; });
  setTimeout(() => { $('pw-box').classList.add('show'); setTimeout(() => $('pw-input').focus(), 300); }, 5200);
}
onLeave['p-landing'] = () => { L.running = false; fliesLanding.stop(); };

// ---- password ----
$('pw-question').textContent = T.passwordQuestion;
$('angry').textContent = T.wrongPassword;
let locked = false;
$('pw-form').addEventListener('submit', e => {
  e.preventDefault();
  if (locked || busy) return;
  const guess = $('pw-input').value.trim().toLowerCase();
  if (!guess) return;
  if (guess === CONFIG.password.toLowerCase()) { $('pw-input').blur(); goTo('p-flash'); }
  else wrongPassword();
});

// ---- tomatoes ----
const tom = { c: $('tomato-canvas'), list: [], splats: [], running: false };
function wrongPassword() {
  locked = true;
  $('pw-input').value = ''; $('pw-input').disabled = true;
  const a = $('angry');
  a.classList.remove('hide'); void a.offsetWidth; a.classList.add('show');
  synthSirens();
  const dpr = Math.min(2, devicePixelRatio || 1);
  tom.W = innerWidth; tom.H = innerHeight;
  tom.c.width = tom.W * dpr; tom.c.height = tom.H * dpr;
  tom.ctx = tom.c.getContext('2d'); tom.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  tom.list = []; tom.splats = []; tom.fade = 1;
  const start = performance.now(), count = 46, sweep = rand(0, 6.28);
  for (let i = 0; i < count; i++) {
    const launch = start + i * 34;
    const ang = sweep + i * 0.55 + Math.sin(i * 0.4) * 0.8;
    const dist = rand(0.18, 0.62) * Math.hypot(tom.W, tom.H);
    tom.list.push({ launch, dur: rand(330, 520), tx: tom.W / 2 + Math.cos(ang) * dist, ty: tom.H / 2 + Math.sin(ang) * dist * 0.75,
                    r: rand(28, 58), spin: rand(-8, 8), landed: false });
  }
  tom.endAt = start + count * 34 + 600 + 2000;
  if (!tom.running) { tom.running = true; requestAnimationFrame(drawTomatoes); }
  setTimeout(() => a.classList.add('hide'), 3300);
  setTimeout(() => { a.classList.remove('show', 'hide'); locked = false; $('pw-input').disabled = false; $('pw-input').focus(); }, 4300);
}
function makeSplat(x, y, r) {
  const pts = [];
  const n = 16;
  for (let i = 0; i < n; i++) pts.push(r * rand(0.65, 1.2));
  const drops = Array.from({ length: Math.floor(rand(6, 11)) }, () => ({ a: rand(0, 6.28), d: r * rand(1.25, 2.2), s: r * rand(0.06, 0.16) }));
  const drips = Array.from({ length: Math.floor(rand(1, 4)) }, () => ({ x: rand(-0.6, 0.6) * r, w: r * rand(0.1, 0.2), len: r * rand(0.6, 1.6) }));
  const seeds = Array.from({ length: 7 }, () => ({ x: rand(-0.5, 0.5) * r, y: rand(-0.5, 0.5) * r, a: rand(0, 3) }));
  return { x, y, r, pts, drops, drips, seeds, born: performance.now() };
}
function drawTomato(ctx, x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#ff6a4d'); g.addColorStop(0.6, '#e0231a'); g.addColorStop(1, '#9e0f0a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2f7d2b';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 - 1.57; ctx.lineTo(Math.cos(a) * r * 0.42, -r * 0.82 + Math.sin(a) * r * 0.2); ctx.lineTo(Math.cos(a + 0.63) * r * 0.12, -r * 0.82 + Math.sin(a + 0.63) * r * 0.06); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.3, r * 0.18, r * 0.1, -0.6, 0, 7); ctx.fill();
  ctx.restore();
}
function drawSplat(ctx, s, now) {
  const age = (now - s.born) / 1000;
  ctx.save(); ctx.translate(s.x, s.y);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s.r * 1.2);
  g.addColorStop(0, '#c2140c'); g.addColorStop(0.7, '#e42a18'); g.addColorStop(1, '#a60f08');
  ctx.fillStyle = g;
  for (const d of s.drips) {
    const len = d.len * ease(age / 1.6);
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(d.x - d.w / 2, 0, d.w, s.r * 0.6 + len, d.w / 2) : ctx.rect(d.x - d.w / 2, 0, d.w, s.r * 0.6 + len); ctx.fill();
    ctx.beginPath(); ctx.arc(d.x, s.r * 0.6 + len, d.w * 0.7, 0, 7); ctx.fill();
  }
  ctx.beginPath();
  const n = s.pts.length;
  for (let i = 0; i <= n; i++) {
    const a = (i % n) / n * 6.28, r = s.pts[i % n], an = ((i + 0.5) % n) / n * 6.28, rn = s.pts[(i + 1) % n];
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.quadraticCurveTo(Math.cos(a - 3.14 / n) * r * 1.15, Math.sin(a - 3.14 / n) * r * 1.15, x, y);
    void an; void rn;
  }
  ctx.fill();
  for (const d of s.drops) { ctx.beginPath(); ctx.arc(Math.cos(d.a) * d.d, Math.sin(d.a) * d.d, d.s, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,220,120,.85)';
  for (const sd of s.seeds) { ctx.beginPath(); ctx.ellipse(sd.x, sd.y, s.r * 0.06, s.r * 0.035, sd.a, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath(); ctx.ellipse(-s.r * 0.3, -s.r * 0.35, s.r * 0.25, s.r * 0.1, -0.5, 0, 7); ctx.fill();
  ctx.restore();
}
function drawTomatoes(now) {
  const ctx = tom.ctx;
  ctx.clearRect(0, 0, tom.W, tom.H);
  const fadeStart = tom.endAt - 800;
  ctx.globalAlpha = now > fadeStart ? clamp01(1 - (now - fadeStart) / 800) : 1;
  for (const s of tom.splats) drawSplat(ctx, s, now);
  for (const tm of tom.list) {
    if (tm.landed || now < tm.launch) continue;
    const k = (now - tm.launch) / tm.dur;
    if (k >= 1) { tm.landed = true; tom.splats.push(makeSplat(tm.tx, tm.ty, tm.r * 1.25)); playSplat(); continue; }
    const e = k * k;
    const x = tom.W / 2 + (tm.tx - tom.W / 2) * e, y = tom.H / 2 + (tm.ty - tom.H / 2) * e - Math.sin(k * Math.PI) * 30;
    drawTomato(ctx, x, y, 6 + tm.r * e, tm.spin * k);
  }
  ctx.globalAlpha = 1;
  if (now < tom.endAt) requestAnimationFrame(drawTomatoes);
  else { ctx.clearRect(0, 0, tom.W, tom.H); tom.running = false; }
}

// =====================================================================
//  PAGE 2: brightness warning, then flashbang
// =====================================================================
$('still-img').src = CONFIG.images.flashbangPhoto;
$('bright-text').textContent = T.brightness;
$('bright-btn').textContent = T.brightnessButton;
onEnter['p-flash'] = () => {
  $('dim').classList.remove('gone');
  $('flash').style.opacity = '0';
  const gr = $('grenade'); gr.style.opacity = '0'; gr.getAnimations().forEach(a => a.cancel());
};
$('bright-btn').addEventListener('click', () => {
  if (busy) return;
  $('dim').classList.add('gone');
  setTimeout(throwFlashbang, 1700);
});
function throwFlashbang() {
  const gr = $('grenade'), frame = $('still-frame').getBoundingClientRect();
  gr.style.left = (frame.left + frame.width / 2) + 'px';
  gr.style.top = (frame.top + frame.height / 2) + 'px';
  gr.style.opacity = '1';
  synthClink();
  $('pin').animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-60px,-90px) rotate(-200deg)', opacity: 0 }], { duration: 500, fill: 'forwards' });
  const anim = gr.animate([
    { transform: 'translate(-50%,-50%) scale(.12) rotate(0deg)' },
    { transform: 'translate(-50%,-62%) scale(.55) rotate(220deg)', offset: 0.4 },
    { transform: 'translate(-50%,-50%) scale(7) rotate(600deg)' },
  ], { duration: 1350, easing: 'cubic-bezier(.55,0,.9,.55)', fill: 'forwards' });
  anim.onfinish = () => {
    $('flash').style.opacity = '1';
    gr.style.opacity = '0';
    if (!fx.flashbang.play(1)) synthBang();
    setTimeout(() => goTo('p-scrap', { musicOnArrival: true, instantWhite: true, inMs: 3200 }), 1800);
  };
}

// =====================================================================
//  PAGE 3: scrapbook with curling vines and floating notes
// =====================================================================
// only the words get the shimmering gradient, so the emoji keep their own colours
T.birthdayTitle.split(/((?:\p{Extended_Pictographic}|\uFE0F|\u200D)+)/u).forEach((part, i) => {
  if (!part) return;
  const s = document.createElement('span');
  s.textContent = part;
  if (i % 2 === 0) s.className = 'shine';
  $('bday-title').append(s);
});
// where each photo sits (centre x %, centre y %, tilt). Not perfect on purpose.
const SPOTS = [[14, 38, -6], [38, 36, 4], [61, 39, -3], [85, 37, 7], [26, 69, 5], [50, 70, -5], [74, 69, 3]];
// which side each note sits on (-1 left, 1 right) and how far down the photo
const NOTE_SPOTS = [[-1, 0.25], [1, 0.25], [1, 0.25], [1, 0.25], [-1, -0.15], [1, -0.15], [1, -0.15]];
const NOTE_COLOURS = ['#ffe3ec', '#fff3c4', '#e5f6ff', '#f0e4ff', '#e6ffe8', '#ffe8d6', '#fde2ff'];
let scrapBuilt = false;
function buildScrapbook() {
  const book = $('scrapbook');
  book.innerHTML = '';
  CONFIG.images.scrapbook.slice(0, 7).forEach((item, i) => {
    const [x, y, rot] = SPOTS[i];
    const p = document.createElement('div');
    p.className = 'polaroid';
    p.style.left = (x + rand(-1.5, 1.5)) + '%'; p.style.top = (y + rand(-1.5, 1.5)) + '%';
    p.style.setProperty('--rot', rot + 'deg'); p.style.setProperty('--tape', rand(-8, 8) + 'deg');
    const img = document.createElement('img'); img.src = item.photo; img.alt = '';
    const tape = document.createElement('div'); tape.className = 'tape';
    p.append(img, tape);
    book.append(p);
    const note = document.createElement('div');
    note.className = 'scrap-note'; note.textContent = item.note;
    note.style.background = NOTE_COLOURS[i % NOTE_COLOURS.length];
    note.style.setProperty('--d', rand(7, 11) + 's'); note.style.setProperty('--delay', -rand(0, 8) + 's');
    note.dataset.i = i;
    book.append(note);
  });
  scrapBuilt = true;
}
function layoutScrapbook() {
  const book = $('scrapbook');
  book.querySelectorAll('.vine').forEach(v => v.remove());
  const frames = [...book.querySelectorAll('.polaroid')];
  frames.forEach((p, i) => {
    const w = p.offsetWidth, h = p.offsetHeight;
    const cx = p.offsetLeft, cy = p.offsetTop;          // centre (because of translate(-50%,-50%))
    const svg = makeVine(w, h, i);
    svg.style.left = (cx - w / 2 - 22) + 'px'; svg.style.top = (cy - h / 2 - 22) + 'px';
    svg.style.setProperty('--rot', p.style.getPropertyValue('--rot'));
    svg.style.transformOrigin = `${w / 2 + 22}px ${h / 2 + 22}px`;
    book.append(svg);
    // each note floats just beside its photo, in its own gap
    const note = book.querySelector(`.scrap-note[data-i="${i}"]`);
    const [side, dy] = NOTE_SPOTS[i];
    note.style.left = (cx + side * (w * 0.5 + note.offsetWidth * 0.35)) + 'px';
    note.style.top = (cy + dy * h) + 'px';
  });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    book.querySelectorAll('.vine').forEach(v => {
      const stem = v.querySelector('.stem'); stem.style.strokeDashoffset = '0';
      setTimeout(() => v.classList.add('grown'), 900);
    });
  }));
}
// a vine that runs around part of the photo's border, with curls and leaves
function makeVine(w, h, seed) {
  const m = 22, NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'vine'); svg.setAttribute('width', w + 2 * m); svg.setAttribute('height', h + 2 * m);
  const P = 2 * (w + h);
  const at = s => {
    s = ((s % P) + P) % P;
    if (s < w) return { x: m + s, y: m, nx: 0, ny: -1 };
    if (s < w + h) return { x: m + w, y: m + (s - w), nx: 1, ny: 0 };
    if (s < 2 * w + h) return { x: m + w - (s - w - h), y: m + h, nx: 0, ny: 1 };
    return { x: m, y: m + h - (s - 2 * w - h), nx: -1, ny: 0 };
  };
  const s0 = rand(0, P), len = P * rand(0.55, 0.78), ph = rand(0, 6.28);
  const pts = [];
  for (let s = 0; s <= len; s += 6) {
    const q = at(s0 + s), off = Math.sin(s / 26 + ph) * 6 + 2;
    pts.push([q.x + q.nx * off, q.y + q.ny * off]);
  }
  // curls at both ends
  const curl = (end, dir) => {
    const [x0, y0] = end, out = [];
    for (let k = 0; k < 26; k++) { const a = k * 0.42 * dir, r = 14 - k * 0.5; out.push([x0 + Math.cos(a) * r - 14, y0 + Math.sin(a) * r]); }
    return out;
  };
  const all = [...curl(pts[0], 1).reverse(), ...pts, ...curl(pts[pts.length - 1], -1)];
  let d = `M${all[0][0].toFixed(1)} ${all[0][1].toFixed(1)}`;
  for (let i = 1; i < all.length - 1; i++) {
    const mx = (all[i][0] + all[i + 1][0]) / 2, my = (all[i][1] + all[i + 1][1]) / 2;
    d += ` Q${all[i][0].toFixed(1)} ${all[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const stem = document.createElementNS(NS, 'path');
  stem.setAttribute('d', d); stem.setAttribute('class', 'stem'); stem.setAttribute('stroke-width', '3');
  svg.append(stem);
  const L2 = stem.getTotalLength ? 0 : 0; void L2;
  // leaves + tiny flowers along the vine
  for (let i = 4, k = 0; i < pts.length - 2; i += 5, k++) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1];
    const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + (k % 2 ? 55 : -55);
    const leaf = document.createElementNS(NS, 'path');
    const s = rand(0.8, 1.25);
    leaf.setAttribute('d', `M${x} ${y} q${6 * s} ${-6 * s} ${14 * s} 0 q${-8 * s} ${6 * s} ${-14 * s} 0z`);
    leaf.setAttribute('fill', pick(['#5fae55', '#4c9a46', '#7cc26c']));
    leaf.setAttribute('class', 'leaf');
    leaf.style.setProperty('--r', ang + 'deg');
    leaf.style.animationDelay = `${(i / pts.length) * 2.4}s, ${rand(0, 2)}s`;
    svg.append(leaf);
    if (k % 4 === 2) {
      const b = document.createElementNS(NS, 'circle');
      b.setAttribute('cx', x); b.setAttribute('cy', y); b.setAttribute('r', '3.2');
      b.setAttribute('fill', pick(['#ff8fb3', '#ffd1e0', '#ff5f8a'])); b.setAttribute('class', 'bloom');
      b.style.animationDelay = `${(i / pts.length) * 2.4 + 0.5}s`;
      svg.append(b);
    }
  }
  requestAnimationFrame(() => {
    const total = stem.getTotalLength();
    stem.style.strokeDasharray = total; stem.style.strokeDashoffset = total;
  });
  void seed;
  return svg;
}
onEnter['p-scrap'] = () => {
  if (!scrapBuilt) buildScrapbook();
  requestAnimationFrame(layoutScrapbook);
};
addEventListener('resize', () => { if (currentPage === 'p-scrap') { clearTimeout(resizeTimer); resizeTimer = setTimeout(layoutScrapbook, 250); } });

// =====================================================================
//  PAGE 4: full-screen photo
// =====================================================================
$('full-img').src = CONFIG.images.fullScreenPhoto;
onEnter['p-full'] = () => fliesFull.start();
onLeave['p-full'] = () => fliesFull.stop();

// =====================================================================
//  PAGE 5: the runaway "sheem" button
// =====================================================================
$('choice-q').textContent = T.choiceQuestion;
$('bad-btn').textContent = T.badButton;
$('good-btn').textContent = T.goodButton;
$('good-result').textContent = T.goodResult;
{
  const bg = $('choice-bg');
  const bits = ['💖', '✨', '🌸', '💕', '⭐', '🫧'];
  for (let i = 0; i < 18; i++) {
    const s = document.createElement('span');
    s.textContent = pick(bits);
    s.style.left = rand(0, 98) + '%';
    s.style.animationDuration = rand(9, 16) + 's';
    s.style.animationDelay = -rand(0, 16) + 's';
    s.style.fontSize = rand(2.5, 5) + 'vh';
    bg.append(s);
  }
}
const bad = $('bad-btn');
function runAway(mx, my) {
  const r = bad.getBoundingClientRect();
  const slot = $('bad-slot');
  if (!bad.classList.contains('loose')) { slot.style.width = r.width + 'px'; slot.style.height = r.height + 'px'; bad.classList.add('loose'); }
  let x, y, tries = 0;
  do {
    x = rand(16, innerWidth - r.width - 16); y = rand(16, innerHeight - r.height - 16); tries++;
  } while (tries < 40 && (Math.hypot(x + r.width / 2 - mx, y + r.height / 2 - my) < Math.min(innerWidth, innerHeight) * 0.4));
  bad.style.left = x + 'px'; bad.style.top = y + 'px';
  bad.classList.remove('poof'); void bad.offsetWidth; bad.classList.add('poof');
  zap(x + r.width / 2, y + r.height / 2);
}
// lightning strikes where the button lands, with BAYI TRATH and thunder
let lastZap = 0;
$('trath').textContent = T.runAway || 'BAYI TRATH⚡⚡⚡';
function zap(x, y) {
  const now = performance.now();
  if (now - lastZap < 350) return;
  lastZap = now;
  const W = innerWidth, H = innerHeight, svg = $('bolt');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const bolt = (sx, sy, ex, ey, steps, jit) => {
    let d = `M${sx.toFixed(0)} ${sy.toFixed(0)}`;
    for (let i = 1; i <= steps; i++) {
      const k = i / steps, j = i < steps ? rand(-jit, jit) : 0;
      d += ` L${(sx + (ex - sx) * k + j).toFixed(0)} ${(sy + (ey - sy) * k).toFixed(0)}`;
    }
    return d;
  };
  const sx = clamp01(x / W + rand(-0.2, 0.2)) * W;
  let html = `<path class="glow" d="${bolt(sx, -10, x, y, 14, 45)}"/>`;
  html = html + html.replace('glow', 'core');
  const bx = sx + (x - sx) * 0.4, by = y * 0.4;
  html += `<path class="core thin" d="${bolt(bx, by, bx + rand(-1, 1) * W * 0.15, by + H * 0.2, 6, 25)}"/>`;
  svg.innerHTML = html;
  svg.animate([{ opacity: 1 }, { opacity: 0.15, offset: 0.15 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 650, fill: 'forwards' });
  $('zap').animate([{ opacity: 0.85 }, { opacity: 0.1, offset: 0.12 }, { opacity: 0.6, offset: 0.25 }, { opacity: 0 }], { duration: 700, fill: 'forwards' });
  const tr = $('trath'), rot = rand(-6, 6);
  tr.animate([
    { opacity: 0, transform: `translate(-50%,-50%) scale(.85) rotate(${rot}deg)` },
    { opacity: 1, transform: `translate(-50%,-50%) scale(1.05) rotate(${rot}deg)`, offset: 0.1 },
    { opacity: 0.3, offset: 0.2 },
    { opacity: 1, transform: `translate(-50%,-50%) scale(1) rotate(${rot}deg)`, offset: 0.3 },
    { opacity: 1, offset: 0.65 },
    { opacity: 0, transform: `translate(-50%,-50%) scale(1) rotate(${rot}deg)` },
  ], { duration: 1100, fill: 'forwards' });
  synthThunder();
}
addEventListener('pointermove', e => {
  if (currentPage !== 'p-choice' || choiceDone) return;
  const r = bad.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const dx = Math.max(0, Math.abs(e.clientX - cx) - r.width / 2), dy = Math.max(0, Math.abs(e.clientY - cy) - r.height / 2);
  if (Math.hypot(dx, dy) < 70) runAway(e.clientX, e.clientY);
});
['pointerdown', 'click', 'focus'].forEach(ev => bad.addEventListener(ev, e => { e.preventDefault(); bad.blur(); runAway(cur.tx, cur.ty); }));
let choiceDone = false;
$('good-btn').addEventListener('click', () => {
  if (choiceDone || busy) return;
  choiceDone = true;
  hearts();
  $('good-result').classList.add('show');
  setTimeout(() => { $('p-choice').classList.add('fading'); bad.style.transition = 'opacity 1.6s'; bad.style.opacity = '0'; }, 1600);
  setTimeout(() => $('good-result').classList.add('out'), 3700);
  setTimeout(() => goTo('p-note', { outMs: 900 }), 4600);
});
function hearts() {
  const page = $('p-choice');
  for (let i = 0; i < 26; i++) {
    const h = document.createElement('span');
    h.textContent = pick(['💖', '😍', '💕', '✨', '🥰']);
    h.style.cssText = `position:absolute;left:50%;top:50%;font-size:${rand(3, 6)}vh;z-index:7;pointer-events:none`;
    page.append(h);
    const a = rand(0, 6.28), d = rand(25, 55);
    h.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
               { transform: `translate(calc(-50% + ${Math.cos(a) * d}vw), calc(-50% + ${Math.sin(a) * d}vh)) scale(1.2)`, opacity: 0 }],
              { duration: rand(1400, 2200), easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    setTimeout(() => h.remove(), 2300);
  }
}
onEnter['p-choice'] = () => {
  choiceDone = false;
  $('p-choice').classList.remove('fading');
  $('good-result').classList.remove('show', 'out');
  bad.classList.remove('loose'); bad.style.left = bad.style.top = ''; bad.style.opacity = ''; bad.style.transition = '';
  $('bad-slot').style.width = $('bad-slot').style.height = '';
};

// =====================================================================
//  PAGE 6: final note in the garden, with bunnies and butterflies
// =====================================================================
$('note-text').textContent = CONFIG.finalNote;
function fitNote() {
  const box = $('note-text');
  let size = innerHeight * 0.042;
  box.style.fontSize = size + 'px';
  while (box.scrollHeight > box.clientHeight + 1 && size > 11) { size -= 1; box.style.fontSize = size + 'px'; }
}
{
  // little flowers dotted on the hills
  const g = $('garden-flowers'), NS = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 140; i++) {
    const x = rand(260, 1600), y = rand(610, 890);
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x.toFixed(0)); c.setAttribute('cy', y.toFixed(0)); c.setAttribute('r', rand(3, 7).toFixed(1));
    c.setAttribute('fill', pick(['#ffb3cf', '#fff', '#ffe27a', '#ff8fb8', '#d9b8ff']));
    g.append(c);
  }
}
const BUNNY_SVG = `<svg viewBox="0 0 90 80" width="100%" height="100%">
  <ellipse cx="48" cy="56" rx="26" ry="18" fill="#fffaf4" stroke="#e6d6cc" stroke-width="2"/>
  <circle cx="22" cy="54" r="7" fill="#fff"/>
  <ellipse cx="70" cy="40" rx="15" ry="13" fill="#fffaf4" stroke="#e6d6cc" stroke-width="2"/>
  <ellipse cx="66" cy="16" rx="5" ry="16" fill="#fffaf4" stroke="#e6d6cc" stroke-width="2" transform="rotate(-12 66 16)"/>
  <ellipse cx="66" cy="17" rx="2.4" ry="11" fill="#ffc7d6" transform="rotate(-12 66 17)"/>
  <ellipse cx="76" cy="17" rx="5" ry="16" fill="#fffaf4" stroke="#e6d6cc" stroke-width="2" transform="rotate(10 76 17)"/>
  <ellipse cx="76" cy="18" rx="2.4" ry="11" fill="#ffc7d6" transform="rotate(10 76 18)"/>
  <circle cx="75" cy="38" r="2.4" fill="#3b2a2a"/><circle cx="84" cy="44" r="2" fill="#ff9fb5"/>
  <ellipse cx="38" cy="72" rx="9" ry="4" fill="#fffaf4" stroke="#e6d6cc" stroke-width="1.5"/>
  <ellipse cx="62" cy="72" rx="7" ry="4" fill="#fffaf4" stroke="#e6d6cc" stroke-width="1.5"/>
</svg>`;
const bunnies = [], bflies = [];
let gardenRunning = false;
function buildGarden() {
  const wrap = $('bunnies'); wrap.innerHTML = ''; bunnies.length = 0;
  for (let i = 0; i < 3; i++) {
    const el = document.createElement('div'); el.className = 'bunny'; el.innerHTML = BUNNY_SVG; wrap.append(el);
    bunnies.push({ el, x: rand(0.05, 0.9) * innerWidth, dir: Math.random() < 0.5 ? 1 : -1, ph: rand(0, 6.28), speed: rand(40, 70), rest: 0 });
  }
  const bw = $('butterflies'); bw.innerHTML = ''; bflies.length = 0;
  const cols = [['#ffd1e8', '#ff8fc4'], ['#fff1b8', '#ffc94d'], ['#d9ecff', '#8fb8ff'], ['#e9dcff', '#b48cff'], ['#ffe0d1', '#ff9f7a']];
  for (let i = 0; i < 6; i++) {
    const [a, b] = cols[i % cols.length];
    const el = document.createElement('div'); el.className = 'bfly';
    el.innerHTML = `<svg viewBox="-50 -40 100 80" width="100%" height="100%"><g class="wing"><path d="M-2 -4 C-20 -38 -48 -34 -44 -10 C-42 2 -22 4 -2 0Z" fill="${b}"/><path d="M-2 2 C-26 6 -38 26 -22 32 C-12 35 -4 20 -2 6Z" fill="${a}"/></g><g transform="scale(-1,1)"><g class="wing"><path d="M-2 -4 C-20 -38 -48 -34 -44 -10 C-42 2 -22 4 -2 0Z" fill="${b}"/><path d="M-2 2 C-26 6 -38 26 -22 32 C-12 35 -4 20 -2 6Z" fill="${a}"/></g></g><ellipse cx="0" cy="2" rx="3" ry="14" fill="#5a3a4a"/></svg>`;
    bw.append(el);
    // they stay around the edges, outside the note
    bflies.push({ el, x: rand(0, 1), y: rand(0, 1), a: rand(0, 6.28), ph: rand(0, 6.28), edge: i % 4 });
  }
}
function animateGarden(now) {
  if (!gardenRunning) return;
  const t = now / 1000, W = innerWidth, H = innerHeight;
  for (const b of bunnies) {
    const dt = 1 / 60;
    if (b.rest > 0) { b.rest -= dt; }
    else {
      b.x += b.dir * b.speed * dt;
      if (b.x < 0) { b.x = 0; b.dir = 1; } if (b.x > W - H * 0.09) { b.x = W - H * 0.09; b.dir = -1; }
      if (Math.random() < 0.004) b.rest = rand(0.8, 2.2);
    }
    const hop = b.rest > 0 ? 0 : Math.abs(Math.sin(t * 5 + b.ph)) * H * 0.035;
    b.el.style.transform = `translate(${b.x}px, ${-hop}px) scaleX(${b.dir})`;
  }
  for (const f of bflies) {
    // each butterfly circles a spot near one edge of the screen
    const zones = [[0.07, 0.3], [0.93, 0.35], [0.12, 0.08], [0.88, 0.1]];
    const [zx, zy] = zones[f.edge];
    const x = (zx + Math.sin(t * 0.5 + f.ph) * 0.05 + Math.sin(t * 1.3 + f.ph * 2) * 0.02) * W;
    const y = (zy + Math.cos(t * 0.4 + f.ph) * 0.12 + Math.sin(t * 2.1 + f.ph) * 0.015) * H;
    f.el.style.transform = `translate(${x}px, ${y}px) rotate(${Math.sin(t + f.ph) * 15}deg)`;
  }
  requestAnimationFrame(animateGarden);
}
onEnter['p-note'] = () => {
  buildGarden(); fitNote();
  gardenRunning = true; requestAnimationFrame(animateGarden);
  fliesNote.start();
};
onLeave['p-note'] = () => { gardenRunning = false; fliesNote.stop(); };
addEventListener('resize', () => { if (currentPage === 'p-note') fitNote(); });

// =====================================================================
//  START
// =====================================================================
music.switchTo('landing');
// handy for testing: open the site with #scrap, #full, #choice, #note or #flash at the end of the address
const jump = location.hash.replace('#', '');
const JUMPS = { flash: 'p-flash', scrap: 'p-scrap', full: 'p-full', choice: 'p-choice', note: 'p-note' };
if (JUMPS[jump]) {
  $('p-landing').classList.remove('active');
  currentPage = JUMPS[jump];
  $(currentPage).classList.add('active');
  onEnter[currentPage]();
  music.switchTo(PAGE_MUSIC[currentPage]);
} else {
  onEnter['p-landing']();
}
}
