// Papírfüggöny: egymásra rakott papírredők. A redők a sínen egymást húzzák, az aljuk késik, a végén arany kötél fogja össze őket.
const LASSU = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const Y = [0, .1, .2, .31, .42, .52, .6, .7, .8, .9, 1], KOT = 6, NY = Y.length; // a sor-magasságok; a 6. sornál van a kötél
const szm = new Image(); szm.src = 'kep/szemcse.webp';
const ki = u => { u = clamp(u, 0, 1); return u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; }, lagy = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const TON = [['#8e1719', 0, 1], ['#b92523', .1, .92], ['#d13a31', .26, .74], ['#e4574a', .4, .58]];

export class Fuggony {
  // o: { redok: redők száma oldalanként, kotel: legyen-e kötél, nyitva: mennyi maradjon kint (a szélesség része), ido: másodperc }
  constructor(cv, o = {}) { Object.assign(this, { cv, c: cv.getContext('2d'), redok: 0, kotel: true, ido: 2.3, p: 0, cel: 0, t: 0, fut: false, eger: null }, o); if (!o.fix) new ResizeObserver(() => this.meret()).observe(cv); szm.addEventListener('load', () => this.kor(1)); this.meret(); }
  meret() {
    const [w, h] = this.fix || [this.cv.clientWidth, this.cv.clientHeight]; if (!w || !h) return; const q = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.2e6 / (w * h))); this.W = w; this.H = h; this.q = q; this.cv.width = Math.round(w * q); this.cv.height = Math.round(h * q);
    this.N = this.redok || (w < 700 ? 6 : 9); const n = this.N + 1; this.x = [0, 1].map(() => Array.from({ length: n }, (_, i) => Y.map((y, j) => i ? this.hova(i, j, this.p) : -4))); this.v = [0, 1].map(() => Array.from({ length: n }, () => Y.map(() => 0))); this.boj = [0, 1].map(() => ({ a: 0, v: 0 })); this.rajz();
  }
  // az i. redőhatár helye a j. sorban, ha a függöny p részben nyitott (0 = csukva, 1 = nyitva és megkötve)
  hova(i, j, p) {
    const { W, H, N } = this, y = Y[j], u = i / N, W2 = W / 2 + 7, keskeny = W < 700, hull = Math.sin(y * 5 + i * 1.9) * W * .0035 * (1 - p) + (y > .8 ? (i % 2 ? 1 : -1) * (y - .8) * W2 * .035 : 0), zart = u * W2 + hull;
    const s = this.nyitva ?? (keskeny ? .1 : .165), sin = ki(p / .74), huz = clamp((sin * W2 - (1 - u) * W2 * .82) / (W2 * .18 + .001) + sin, 0, 1), egyben = u * W * s * .8, a = zart + (egyben - zart) * ki(sin) * (.25 + .75 * huz) ;
    if (!this.kotel) return a; const k = lagy((p - .62) / .38), f = Math.abs(y - Y[KOT]), felul = y < Y[KOT] ? Math.pow(1 - y / Y[KOT], .62) : 0, alul = y > Y[KOT] ? Math.pow((y - Y[KOT]) / (1 - Y[KOT]), .72) : 0, der = W * s * .3, m = der + (W * s * 1.22 - der) * felul + (W * s * .74 - der) * alul; return a + (u * m - W * .004 - a) * k;
  }
  allit(p) { this.p = p; for (const o of [0, 1]) for (let i = 1; i <= this.N; i++) for (let j = 0; j < NY; j++) this.x[o][i][j] = this.hova(i, j, clamp(p * 1.25 - Y[j] * .25, 0, 1)); this.rajz(); return this.cv; }
  nyisd() { return this.indul(1); } csukd() { return this.indul(0); }
  indul(cel) { this.cel = cel; if (LASSU) { this.p = cel; this.meret(); return Promise.resolve(); } return new Promise(r => { this.vege?.(); this.vege = r; this.t = 0; this.p0 = this.p; this.kor(); }); }
  ket() { return this.indul(this.cel ? 0 : 1); }
  erint(X, vx) { if (LASSU || this.cel < 1) return; for (const o of [0, 1]) { const x = o ? this.W - X : X; if (x < this.W * .2) { this.v[o].forEach((s, i) => s.forEach((_, j) => { s[j] += clamp(o ? -vx : vx, -9, 9) * Y[j] * 7 * (.4 + i / this.N); })); this.boj[o].v += clamp(vx, -9, 9) * .1; this.nyug = 0; this.kor(); } } }
  kor(egy) { if (egy) { this.rajz(); return; } if (this.fut) return; this.fut = true; this.nyug = 0; let e = performance.now(); const f = m => { const dt = Math.min(.034, Math.max(.001, (m - e) / 1000)); e = m; this.lep(dt); this.rajz(); if (this.nyug > .4) { this.fut = false; return; } requestAnimationFrame(f); }; requestAnimationFrame(f); }
  lep(dt) {
    this.t += dt; const T = this.ido, d = this.cel - this.p0, el = clamp(this.t / T, 0, 1); this.p = this.p0 + d * el; let moz = 0; const n = Math.ceil(dt / .008), h = dt / n;
    for (let q = 0; q < n; q++) for (const o of [0, 1]) { for (let i = 0; i <= this.N; i++) { const X = this.x[o][i], V = this.v[o][i]; for (let j = 0; j < NY; j++) { const kes = Y[j] * .3 / T, p = this.p0 + d * clamp((this.t - o * .06) / T - kes, 0, 1), cel = i ? this.hova(i, j, p) : -4, K = j ? 210 - 120 * Y[j] : 900, C = j ? 13.5 - 4 * Y[j] : 52; V[j] += ((cel - X[j]) * K - V[j] * C) * h; X[j] += V[j] * h; if (q === 0) moz = Math.max(moz, Math.abs(V[j])); } } const b = this.boj[o], hz = this.v[o][this.N][KOT] * .0016; b.v += (-b.a * 60 - b.v * 3.2 - hz * 6) * h; b.a += b.v * h; moz = Math.max(moz, Math.abs(b.v) * 30); }
    if (this.t > T * .72 && this.vege) { const r = this.vege; this.vege = null; r(); } this.nyug = this.t > T + .4 && moz < 5 ? this.nyug + dt : 0;
  }
  rajz() {
    const { c, W, H, q, N } = this; if (!W) return; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); for (const o of [0, 1]) this.szarny(c, this.x[o], o);
  }
  szarny(c, S, o) {
    const { W, H, N } = this; c.save(); if (o) { c.translate(W, 0); c.scale(-1, 1); }
    const Q = (i, f, j) => S[i][j] + (S[i + 1][j] - S[i][j]) * f, ho = i => H * 1.0 - (W < 700 ? 16 : 26) - (i % 2 ? 5 : 0);
    const el = (i, f, le, elso) => { const A = le ? 0 : NY - 1, L = ho(i), P = j => [Q(i, f, j), Y[j] * L]; let e = P(A); elso ? c.moveTo(...e) : c.lineTo(...e); for (let s = 1; s < NY; s++) { const j = le ? s : NY - 1 - s, k = P(j); if (s < NY - 1) { const kj = P(le ? j + 1 : j - 1); c.quadraticCurveTo(k[0], k[1], (k[0] + kj[0]) / 2, (k[1] + kj[1]) / 2); } else c.lineTo(...k); } };
    const csik = (i, a, b, dx = 0) => { c.save(); if (dx) c.translate(dx, dx * .5); c.beginPath(); el(i, a, true, true); el(i, b, false); c.closePath(); c.fill(); c.restore(); };
    // árnyék a színpadra
    c.fillStyle = '#1e0e0a'; for (const [a, d] of [[.1, 18], [.14, 9]]) { c.globalAlpha = a; csik(N - 1, 0, 1, d); } c.globalAlpha = 1;
    for (let i = 0; i < N; i++) { // minden redő négy egymásra tett papírcsík
      if (i) { c.globalAlpha = .28; c.fillStyle = '#3a0608'; csik(i - 1, .55, 1, 5); c.globalAlpha = 1; }
      for (const [sz, a, b] of TON) { c.fillStyle = sz; csik(i, a, b); }
      // arany szegély és rojt az alján
      const L = ho(i), x0 = Q(i, 0, NY - 1), x1 = Q(i, 1, NY - 1), b = W < 700 ? 9 : 15, sz = x1 - x0, m = Math.max(1, Math.round(Math.abs(sz) / (W < 700 ? 5 : 8))); c.fillStyle = '#9c6d14'; c.fillRect(x0, L - 1, sz, b + 3); c.fillStyle = i % 2 ? '#e2a92c' : '#f2bd3a'; c.fillRect(x0, L - 3, sz, b); c.fillStyle = '#ffdf86'; c.fillRect(x0 + sz * .3, L - 3, sz * .36, b * .34); for (let k = 0; k < m; k++) { c.fillStyle = k % 2 ? '#d99c22' : '#f2bd3a'; const u = x0 + sz * k / m; c.beginPath(); c.moveTo(u, L + b - 4); c.lineTo(u + sz / m, L + b - 4); c.lineTo(u + sz / m * .5, L + b + (W < 700 ? 9 : 15) - (k % 2) * 2); c.fill(); }
    }
    // a szélén arany zsinór
    c.lineJoin = 'round'; for (const [sz, l] of [['#8f6110', W < 700 ? 5 : 9], ['#f2bd3a', W < 700 ? 3.4 : 6]]) { c.strokeStyle = sz; c.lineWidth = l; c.beginPath(); el(N - 1, .985, true, true); c.stroke(); } c.strokeStyle = '#ffe49a'; c.lineWidth = W < 700 ? 1.4 : 2.2; c.setLineDash(W < 700 ? [3, 5] : [5, 8]); c.stroke(); c.setLineDash([]);
    if (szm.naturalWidth) { c.save(); c.beginPath(); el(0, 0, true, true); el(N - 1, 1, false); c.closePath(); c.fillStyle = c.createPattern(szm, 'repeat'); c.fill(); c.restore(); }
    const k = this.kotel ? clamp((this.p - .7) / .2, 0, 1) : 0; if (k > 0) this.kotes(c, S, k, o); c.restore();
  }
  kotes(c, S, k, o) { // arany kötél két bojttal
    const { W, H, N } = this, y = Y[KOT] * (H - 20), x1 = S[N][KOT] + 5, s = clamp(W / 1440, .42, 1.15), e = lagy(k), vas = 15 * s; c.lineCap = 'round';
    const iv = (dy, sz, l) => { c.strokeStyle = sz; c.lineWidth = l; c.beginPath(); c.moveTo(-10, y - 26 * s + dy); c.quadraticCurveTo(x1 * .55, y + 26 * s + dy, -10 + (x1 + 10) * e, y + 2 * s + dy); c.stroke(); };
    for (const dy of [-9 * s, 9 * s]) { iv(dy + 3 * s, '#5a0d0f99', vas + 5 * s); iv(dy, '#a87316', vas); iv(dy - 1.5 * s, '#f2bd3a', vas * .72); c.setLineDash([3 * s, 9 * s]); iv(dy - 3 * s, '#ffe49a', vas * .3); c.setLineDash([]); }
    if (k < .6) return; const b = this.boj[o].a; for (const [dx, l, r] of [[-4, 78, .05], [-20, 56, -.09]]) { c.save(); c.translate(x1 + dx * s, y + 6 * s); c.rotate((o ? b : -b) + r); c.scale(s * lagy((k - .6) / .4), s * lagy((k - .6) / .4)); c.strokeStyle = '#a87316'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, l); c.stroke(); c.strokeStyle = '#f2bd3a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#a87316'; c.beginPath(); c.arc(2, l + 11, 17, 0, 7); c.fill(); c.fillStyle = '#f2bd3a'; c.beginPath(); c.arc(0, l + 9, 16, 0, 7); c.fill(); c.fillStyle = '#c9352f'; c.fillRect(-15, l + 22, 30, 8); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#d99c22' : '#f7cf5f'; c.beginPath(); c.moveTo(-13 + i * 4.4, l + 29); c.lineTo(-8 + i * 4.4, l + 29); c.lineTo(-9 + i * 5.6, l + 78 - (i % 2) * 5); c.lineTo(-19 + i * 6.2, l + 78 - (i % 2) * 5); c.fill(); } c.restore(); }
  }
}

// felső drapéria: egymásra rakott papírívek arany szegéllyel; egyszer rajzoljuk meg
export function draperia(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w) return; cv.width = Math.round(w * q); cv.height = Math.round(h * q); const c = cv.getContext('2d'); c.scale(q, q); const m = Math.max(3, Math.round(w / (w < 700 ? 130 : 250))), d = w / m, s = h / 120;
  const iv = (x0, x1, y, mely, sz) => { c.fillStyle = sz; c.beginPath(); c.moveTo(x0, -4); c.lineTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + mely * 2, x1, y); c.lineTo(x1, -4); c.fill(); };
  const sor = (el, y, mely) => { for (let i = -1; i <= m; i++) { const x0 = (i + el) * d - d * .06, x1 = x0 + d * 1.12; c.save(); c.shadowColor = '#1e0e0a88'; c.shadowBlur = 9 * q; c.shadowOffsetY = 5 * q; iv(x0, x1, y + 9 * s, mely, '#a87316'); c.restore(); iv(x0, x1, y + 6 * s, mely, '#f2bd3a'); iv(x0, x1, y, mely, '#8e1719'); for (const [a, sz] of [[.8, '#b92523'], [.6, '#d13a31'], [.38, '#b92523'], [.2, '#e4574a']]) iv(x0 + d * .05 * (1 - a), x1 - d * .05 * (1 - a), y * a, mely * a, sz); } };
  sor(.5, 24 * s, 22 * s); sor(0, 34 * s, 27 * s); for (let i = 0; i <= m; i++) { const x = i * d; c.fillStyle = '#a87316'; c.beginPath(); c.arc(x + 1, 37 * s, 9 * s, 0, 7); c.fill(); c.fillStyle = '#f2bd3a'; c.beginPath(); c.arc(x, 35 * s, 8 * s, 0, 7); c.fill(); for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#d99c22' : '#f7cf5f'; c.beginPath(); c.moveTo(x - 6 * s + k * 3 * s, 42 * s); c.lineTo(x - 2 * s + k * 3 * s, 42 * s); c.lineTo(x - 5 * s + k * 5 * s, 72 * s); c.lineTo(x - 10 * s + k * 5 * s, 72 * s); c.fill(); } }
  const f = () => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(szm, 'repeat'); c.fillRect(0, 0, w, h); }; if (szm.naturalWidth) f();
}
