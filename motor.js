// Papírszínház: képlapokból kirakott figurák vásznon. Nincs külső könyvtár.
export const A = await (await fetch('kep/atlasz.json')).json();
export const LASSU = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEP = {};
export function kep(n) { if (!KEP[n]) { const i = new Image(); i.src = `kep/${n}.webp`; i.kesz = i.decode().then(() => { i.ok = true; }, () => { i.ok = i.naturalWidth > 0; }); KEP[n] = i; } return KEP[n]; }
export const kivesz = l => { delete KEP[l]; delete KEP[l + '_a']; };
export const beir = (l, k) => { k.ok = true; k.kesz = Promise.resolve(); KEP[l] = k; };
// a többi kép csak a nyitó jelenet után töltődik, hogy a függöny ne akadjon
let indul; export const KEZD = new Promise(r => { indul = r; }); export const kezdjuk = () => indul();
export const betolt = l => Promise.all(l.flatMap(n => [kep(n).kesz, kep(n + '_a').kesz]));
export const R = (a, b) => a + Math.random() * (b - a), RAD = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sima = (dt, v) => 1 - Math.exp(-dt * v), ki3 = u => 1 - (1 - clamp(u, 0, 1)) ** 3, sin = (t, f, a, p = 0) => a * Math.sin(6.2832 * (f * t + p));
// a fény az egér felől jön: az árnyék a másik oldalra esik
export const eger = { x: innerWidth * .5, y: innerHeight * .3, mikor: -9e9 }, feny = { x: .5, y: 1 };
addEventListener('pointermove', e => { eger.x = e.clientX; eger.y = e.clientY; eger.mikor = performance.now(); }, { passive: true });
addEventListener('pointerdown', e => { eger.x = e.clientX; eger.y = e.clientY; eger.mikor = performance.now(); }, { passive: true });

export function lap(c, m, k = 1) { const i = KEP[m.l]; if (i?.ok) c.drawImage(i, m.x, m.y, m.w, m.h, m.ox * k, m.oy * k, m.w * k, m.h * k); }
export function arny(c, m, d, a = .3, k = 1) {
  const i = KEP[m.l + '_a']; if (!i?.ok) return; const T = c.getTransform(), q = c.dpr || 1, ga = c.globalAlpha; c.globalAlpha = ga * a; c.setTransform(T.a, T.b, T.c, T.d, T.e + feny.x * d * q, T.f + feny.y * d * q);
  c.drawImage(i, (m.x - 12) / 4, (m.y - 12) / 4, (m.w + 24) / 4, (m.h + 24) / 4, (m.ox - 12) * k, (m.oy - 12) * k, (m.w + 24) * k, (m.h + 24) * k); c.setTransform(T); c.globalAlpha = ga;
}
// kellék: x, y = az origója, s = méret (100 képpont = 1 egység)
export function kellek(c, n, x, y, s = 1, rot = 0, d = 6, sx = 1) { const m = A.kellek[n]; kep(m.l); kep(m.l + '_a'); c.save(); c.translate(x, y); c.rotate(rot * RAD); c.scale(s * sx, s); const k = 100 / m.p; if (d) arny(c, m, d, .3, k); lap(c, m, k); c.restore(); }

export const FEJLE = { mari: 20, kati: 18, panni: 18, marci: 18 };
export const FEJEK = ['bela', 'mari', 'zoli', 'kati', 'panni'];
// p: x, y, s, rot, fej, aB [fel, al], aJ, szaj, nez [x, y], pislog, szemold, ruha, kalap, d (árnyék mélysége), ny (nyújtás)
export function rajzol(c, nev, p) {
  const F = A[nev], ru = p.ruha && p.ruha !== nev ? p.ruha : nev, B = A[ru]; if (!KEP[nev]?.ok) return; const s = p.s, d = p.d ?? 10; c.save(); c.translate(p.x, p.y); c.rotate((p.rot || 0) * RAD); c.scale(s * (2 - (p.ny || 1)), s * (p.ny || 1));
  const kar = (o, a, ar) => { const e = o === 'B' ? 1 : -1, v = B['vall' + o], q = B['kony' + o]; c.save(); c.translate(v[0], v[1]); c.rotate(e * a[0] * RAD); (ar ? arny(c, B.r['fel' + o], d, .22) : (arny(c, B.r['fel' + o], 2.5, .3), lap(c, B.r['fel' + o]))); c.translate(q[0], q[1]); c.rotate(e * a[1] * RAD); (ar ? arny(c, B.r['al' + o], d, .22) : (arny(c, B.r['al' + o], 2.5, .3), lap(c, B.r['al' + o]))); c.restore(); };
  const fx = p.fejx ?? 1, fej = f => { if (fx < .02) return; c.save(); c.translate(B.nyak[0], B.nyak[1] + (FEJLE[nev] || 0)); c.rotate((p.fej || 0) * RAD); if (fx < 1) c.scale(fx, 1); f(F.r); c.restore(); };
  fej(r => { arny(c, r.fej, d, .24); if (r.hajh) arny(c, r.hajh, d, .2); }); arny(c, B.r.test, d, .26); kar('B', p.aB, 1); kar('J', p.aJ, 1);
  fej(r => { if (r.hajh) lap(c, r.hajh); }); kar('B', p.aB); kar('J', p.aJ); arny(c, B.r.test, 2, .3); lap(c, B.r.test);
  if (F.ures) { fej(r => { arny(c, r.fej, 4, .4); lap(c, r.fej); p.arcra?.(c); if (p.kalap) { const m = A.kellek['kalap_' + p.kalap]; kep(m.l); kep(m.l + '_a'); c.save(); c.translate(0, -168.5); arny(c, m, 3, .4); lap(c, m); c.restore(); } }); c.restore(); return; }
  fej(r => {
    arny(c, r.fej, 4, .4); lap(c, r.fej); const G = c.globalAlpha, sz = (n, a) => { if (a <= .01) return; c.globalAlpha = G * a; if (n === 'beszel') { const q = clamp((p.nyil || 0) * 5, 0, 1), m = r.szaj_nyitva; c.globalAlpha = G * a * (1 - q); lap(c, r.szaj_lapos); c.globalAlpha = G * a * q; c.save(); c.translate(0, m.oy + m.h * .3); c.scale(1, .4 + .6 * clamp((p.nyil || 0) * 2.2, 0, 1)); c.translate(0, -m.oy - m.h * .3); lap(c, m); c.restore(); } else lap(c, r['szaj_' + n]); c.globalAlpha = G; }, sk = p.szajk ?? 1; if (sk < 1) sz(p.szajE, 1 - sk * sk); sz(p.szaj || 'mosoly', sk < 1 ? Math.sqrt(sk) : 1); const n = p.nez || [0, 0];
    const pi = r.hunyt ? +p.pislog || 0 : 0; if (pi < 1) { for (const e of [F.szemB, F.szemJ]) { c.save(); c.translate(e[0] + n[0] * 8, e[1] + n[1] * 5); lap(c, r.pupilla); c.restore(); } lap(c, r.ablak); } if (pi) { c.globalAlpha = G * pi; lap(c, r.hunyt); c.globalAlpha = G; }
    c.save(); c.translate(0, -(p.szemold || 0) * 9); lap(c, r.szemold); c.restore(); if (r.elol) lap(c, r.elol); if (r.haj) { arny(c, r.haj, 2.5, .28); lap(c, r.haj); }
    if (p.kalap) { const m = A.kellek['kalap_' + p.kalap]; kep(m.l); kep(m.l + '_a'); c.save(); c.translate(0, -168.5 + (nev === 'mari' && p.kalap !== 'korona' ? 4 : 0)); arny(c, m, 3, .4); lap(c, m); c.restore(); }
  }); c.restore();
}
// kisállatok: ugyanaz a váz, más helyekkel. fel: talpmagasság, k: méret a kutyához képest
export const ALLAT = {
  kutya: { fel: 57, k: 1, farok: [135, -130, 20, 5, -78], fej: [-95, -215], szem: [43, -28], ful: [78, -80, 14, 80] }, macska: { fel: 55, k: .92, farok: [104, -92, 12, 0, -122], fej: [-60, -238], szem: [42, -16] },
  nyul: { fel: 58, k: .86, fej: [-24, -246], szem: [40, -14], ful: [38, -56, 0, -112], fulr: -.35 }, papagaj: { fel: 44, k: .74, farok: [16, -96, -46, 0, 104], fej: [0, -286], szem: [38, -10] }, horcsog: { fel: 56, k: .66, fej: [0, -200], szem: [42, -14], ful: [72, -58, 0, 0], fulr: .2 }
};
export function allat(c, p) { // p: faj, lap (színezett képlap neve), x, y, s, farok, ful, nez, fej, d, sx
  const F = ALLAT[p.faj] || ALLAT.kutya, L = p.lap || (ALLAT[p.faj] ? p.faj : 'kutya'), m = A.kellek, d = p.d ?? 8; if (!KEP[m[L + '_test']?.l]?.ok || !KEP.kutya?.ok) return;
  const one = (n, x, y, r = 0, sx = 1, ar = 1) => { const q = m[n]; if (!q) return; c.save(); c.translate(x, y); c.rotate(r * RAD); c.scale(sx, 1); if (ar) arny(c, q, ar === 2 ? 3 : d, .28); lap(c, q); c.restore(); };
  c.save(); c.translate(p.x, p.y); c.rotate((p.rot || 0) * RAD); c.scale(p.s * (p.sx || 1), p.s); c.translate(0, -F.fel); if (F.farok) { const [x, y, r, a, b] = F.farok; c.save(); c.translate(x, y); c.rotate((r + (p.farok || 0) * (p.faj === 'papagaj' ? .25 : p.faj === 'macska' ? .6 : 1)) * RAD); one(L + '_farok', a, b); c.restore(); }
  const ful = () => { if (F.ful) for (const e of [-1, 1]) { c.save(); c.translate(e * F.ful[0], F.ful[1]); c.rotate(-e * (p.ful || 0) * (F.fulr ?? 1) * RAD + (F.fulr < 0 ? e * 5 * RAD : 0)); one(L + '_ful', e * F.ful[2], F.ful[3], 0, e < 0 ? 1 : -1, 2); c.restore(); } };
  one(L + '_test', 0, 0); c.translate(...F.fej); c.rotate((p.fej || 0) * RAD); if (F.fulr) ful(); one(L + '_fej', 0, 0, 0, 1, 2); const n = p.nez || [0, 0]; for (const e of [-1, 1]) one('kutya_pup', e * F.szem[0] + n[0] * 7, F.szem[1] + n[1] * 7, 0, 1, 0); if (!F.fulr) ful(); c.restore();
}
export const kutya = (c, p) => allat(c, { ...p, faj: 'kutya' });

// ---- hang ----
export const hang = { be: localStorage.getItem('hang') !== 'ki', ac: null, szol: null };
const SZAJ = fetch('hang/szaj.json').then(r => r.json()).then(j => Object.assign(SZ, j)), SZ = {}, ZAJ = {}, UTOLSO = {};
const EFF = ['fuggony', 'csusz', 'csusz2', 'lapoz', 'pukk', 'toppan', 'toppan2', 'pecset', 'ollo', 'ollo2', 'vau', 'nyau', 'csilingel', 'ceruza', 'puk', 'kerek', 'nevet'];
const zajt = n => ZAJ[n] ||= fetch(`hang/${n}.mp3`).then(r => r.arrayBuffer()).then(b => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then(b => (ZAJ[n] = b), () => null); KEZD.then(() => EFF.forEach((n, i) => setTimeout(() => zajt(n), 300 + i * 60)));
function ac() { if (!hang.ac) { hang.ac = new (window.AudioContext || webkitAudioContext)(); hang.ki = hang.ac.createGain(); hang.ki.gain.value = .85; hang.ki.connect(hang.ac.destination); } if (hang.ac.state === 'suspended') hang.ac.resume(); return hang.ac; }
// igazi hangfelvétel lejátszása: n = név, v = hangerő, seb = sebesség. Ugyanaz a hang 70 ezredmásodpercen belül nem szól kétszer.
export function hangzik(n, v = 1, seb = 1) { const m = performance.now(); if (!hang.be || !navigator.userActivation?.hasBeenActive && !hang.ac || m - (UTOLSO[n] || -999) < 70) return; UTOLSO[n] = m; const b = zajt(n), le = q => { if (!q || !hang.be || performance.now() - m > 500) return; const a = ac(), s = a.createBufferSource(), g = a.createGain(); s.buffer = q; s.playbackRate.value = seb * R(.96, 1.04); g.gain.value = v; s.connect(g).connect(hang.ki); s.start(); }; b.then ? b.then(le) : le(b); }
export const papir = (v = .8) => hangzik(Math.random() < .5 ? 'csusz' : 'csusz2', v);
export function mond(b, k) { hallgat(); const o = { b, k, t: performance.now(), a: null }; b.beszel = o; if (hang.be) { const a = new Audio(`hang/${k}.mp3`); o.a = a; hang.szol = o; a.play().catch(() => { o.a = null; }); } }
export function hallgat() { if (hang.szol?.a) hang.szol.a.pause(); if (hang.szol) hang.szol.b.beszel = null; hang.szol = null; }
export function szajnyit(b) { const o = b.beszel; if (!o) return 0; const t = o.a ? o.a.currentTime : (performance.now() - o.t) / 1000, s = SZ[o.k]; if (!s || t * 24 > s.length + 6) { b.beszel = null; return 0; } const i = Math.floor(t * 24), q = t * 24 - i; return (s[i] || 0) * (1 - q) + (s[i + 1] || 0) * q; }

// ---- élő figura: áll, néz, ugrik, elhúzható ----
export class Babu {
  constructor(nev, o = {}) { Object.assign(this, { nev, x: 0, y: 0, s: .4, ox: 0, oy: 0, vx: 0, vy: 0, rot: 0, vr: 0, aB: 14, aJ: 14, vB: 0, vJ: 0, kB: 12, kJ: 12, fogva: false, fazis: R(0, 9), pis: R(1, 5), nez: [0, 0], tnez: [0, 0], nezt: 0, orom: 0, integet: 0, ny: 1, vny: 0, szaj: 'mosoly', alap: 'mosoly', d: 10, be: 1, sz: 0, kg: 0, kacag: 0, fj: 0, sm: 0, szU: '', szE: 'mosoly', szT: -9 }, o); }
  lok(X, Y) { return [(X - this.x - this.ox) / this.s, (Y - this.y - this.oy) / this.s]; }
  talal(X, Y) { const [a, b] = this.lok(X, Y), n = A[this.ruha || this.nev].nyak[1]; return Math.hypot(a / 1.0, (b - n + 170) / 1.25) < 150 || Math.abs(a) < 125 && b > n && b < 20; }
  ugrik(v = 900) { if (this.oy > -2 && !this.fogva) { this.vy = -v * this.s * 2; this.vny = 3; } }
  mozog(dt, t) { const n = Math.max(1, Math.ceil(dt / .009)); for (let i = 1; i <= n; i++) this.lepj(dt / n, t - dt + dt * i / n); }
  lepj(dt, t) {
    const f = this.fogva, k = 1 / this.s;
    if (f) { const X = f.x - this.x, Y = f.y - this.y, nx = this.ox + (X - this.ox) * Math.min(1, dt * 16), ny = this.oy + (Y - this.oy) * Math.min(1, dt * 16); this.vx = (nx - this.ox) / dt; this.vy = (ny - this.oy) / dt; this.ox = nx; this.oy = ny; }
    else { this.vy += 2600 * dt * this.s * 2; this.oy += this.vy * dt; if (this.oy > 0) { if (this.vy > 160) { this.vny = -this.vy * .004; if (this.hangos !== false) hangzik(Math.random() < .5 ? 'toppan' : 'toppan2', clamp(this.vy / 1400, .15, .6)); } this.oy = 0; this.vy = this.vy > 260 ? -this.vy * .32 : 0; if (Math.abs(this.ox) > 3) { this.vx = -Math.sign(this.ox) * Math.min(420, 120 + Math.abs(this.ox) * 2); if (this.vy > -60) this.vy = -150 - 60 * this.s; } else { this.ox *= .5; this.vx = 0; } } const e = this.ox; this.ox += this.vx * dt; if (e * this.ox < 0) { this.ox = 0; this.vx = 0; } }
    const lv = clamp(this.vx * k, -2600, 2600), cel = f ? clamp(-lv * .02, -38, 38) : clamp(lv * .004, -8, 8) + sin(t, .22, .9, this.fazis); this.vr += ((cel - this.rot) * 90 - this.vr * 9) * dt; this.rot += this.vr * dt;
    this.vny += ((1 - this.ny) * 260 - this.vny * 13) * dt; this.ny = clamp(this.ny + this.vny * dt, .8, 1.2);
    const le = clamp(this.vy * k * .03, -20, 120), io = this.integet > t, jo = this.orom > t; let B = 14 + sin(t, .3, 3, this.fazis), J = 14 + sin(t, .27, 3, this.fazis + .4), KB = 12, KJ = 12;
    if (f || this.oy < -4) { B = 34 + le; J = 34 + le; if (f) { B -= clamp(lv * .03, -50, 50); J += clamp(lv * .03, -50, 50); } KB = KJ = 26; } else if (jo) { B = J = 142 + sin(t, 2.2, 14); KB = KJ = 18; } else if (io) { J = 138; KJ = 24 + sin(t, 2, 26); }
    if (this.poz) { [B, KB, J, KJ] = this.poz(t); }
    this.vB += ((B - this.aB) * 130 - this.vB * 13) * dt; this.aB += this.vB * dt; this.vJ += ((J - this.aJ) * 130 - this.vJ * 13) * dt; this.aJ += this.vJ * dt; this.kB += (KB - this.kB) * Math.min(1, dt * 14); this.kJ += (KJ - this.kJ) * Math.min(1, dt * 14);
  }
  nezzen(X, Y, t, dt) { if (this.figyel) this.tnez = this.figyel; else if (X == null) { if (t > this.nezt) { this.nezt = t + R(1.2, 3.4); this.tnez = Math.random() < .4 ? [0, 0] : [R(-1, 1), R(-.4, .5)]; } } else { const [a, b] = this.lok(X, Y), n = A[this.ruha || this.nev].nyak[1] - 170, q = Math.hypot(a, b - n) || 1, g = Math.min(1, q / 260); this.tnez = [a / q * g, (b - n) / q * g]; } for (const i of [0, 1]) this.nez[i] += (this.tnez[i] - this.nez[i]) * sima(dt, 7); }
  kocka(t, dt) { // minden képkockán új tartás: folyamatos mozgás
    const pt = t - this.pis; if (pt > .22) this.pis = t + R(1.8, 5.5); this.kg += (this.kacag - this.kg) * sima(dt, 5); this.sz += (szajnyit(this) - this.sz) * sima(dt, 26); const jo = this.orom > t, uj = this.beszel ? 'beszel' : this.fogva ? 'o' : jo ? 'vigyor' : this.szaj; if (uj !== this.szU) { this.szE = this.szU || uj; this.szU = uj; this.szT = t; }
    this.fj += (clamp(this.rot * -.35 + this.nez[0] * 4 + sin(t, .19, 1.8, this.fazis) + this.sz * 6 * Math.sin(t * 8) + this.kg * 4.5 * Math.sin(t * 13 + this.fazis), -16, 16) - this.fj) * sima(dt, 9); this.sm += ((this.fogva ? 1.4 : jo || this.beszel ? .8 : this.nez[1] < -.3 ? .4 : 0) - this.sm) * sima(dt, 12);
    this.K = { rot: this.rot, fej: this.fj, aB: [this.aB, this.kB], aJ: [this.aJ, this.kJ], ny: this.ny + sin(t, .26, .005, this.fazis) + this.kg * .016 * Math.abs(Math.sin(t * 13 + this.fazis)), ox: this.ox, oy: this.oy, nez: [...this.nez], pislog: pt > 0 ? clamp(Math.min(pt / .05, (.22 - pt) / .08), 0, 1) : 0, szemold: this.sm, szaj: uj, szajE: this.szE, szajk: clamp((t - this.szT) / .16, 0, 1), nyil: this.sz };
  }
  rajz(c, tobb) { const k = this.K; if (!k) return; const el = this.fogva || this.oy < -4, ox = this.fogva ? this.ox : k.ox, oy = this.fogva ? this.oy : k.oy; rajzol(c, this.nev, { ...k, x: this.x + ox, y: this.y + oy, s: this.s * this.be, ruha: this.ruha, kalap: this.kalap, arcra: this.arcra, d: this.d + 12 * (this.em = (this.em || 0) + ((el ? 1 : 0) - (this.em || 0)) * .2), ...tobb }); }
}

// egyszer megrajzolt kép, hogy ne kelljen minden képkockán újra számolni az árnyékát
export const vaszon = (w, h, q, fn) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w * q)); k.height = Math.max(1, Math.ceil(h * q)); const c = k.getContext('2d'); c.dpr = q; c.scale(q, q); c.imageSmoothingQuality = 'high'; fn(c); return k; };
const KSZIN = ['#d2362f', '#f2bd3a', '#fff6e2', '#2f7a5b', '#4b8fd0', '#e8689a'];

// ---- színpad: vászon, láthatóság, egér ----
const SZINEK = new Set(); let elozo = 0;
export class Szinpad {
  constructor(cv, o) {
    this.cv = cv; this.c = cv.getContext('2d'); this.babuk = []; this.W = this.H = 0; this.t0 = performance.now(); Object.assign(this, o); SZINEK.add(this);
    new ResizeObserver(() => this.meret()).observe(cv); new IntersectionObserver(l => { const v = this.lat; this.lat = l[l.length - 1].isIntersecting; if (this.lat && !v) ebren = performance.now(); }, { rootMargin: '160px' }).observe(cv);
    cv.addEventListener('pointerdown', e => this.le(e)); cv.addEventListener('pointermove', e => this.huz(e)); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => this.fel(e, n));
  }
  szor(x, y, n = 34, v = 1) { if (LASSU) return; this.kf = (this.kf || []).concat(Array.from({ length: n }, () => ({ x, y, vx: R(-300, 300) * v, vy: R(-720, -260) * v, r: R(0, 6), vr: R(-9, 9), b: R(0, 6), vb: R(6, 13), s: R(6, 13), sz: KSZIN[Math.floor(Math.random() * 6)], e: 0 }))); }
  hull(c, dt) { this.kf = this.kf.filter(p => p.y < this.H + 30 && p.e < 5); for (const p of this.kf) { p.e += dt; p.vy += 900 * dt; const q = Math.exp(-dt * 1.5); p.vx *= q; p.vy *= p.vy > 0 ? Math.exp(-dt * 3.4) : q; p.x += (p.vx + Math.sin(p.e * 4 + p.b) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.b += p.vb * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(1, Math.cos(p.b)); c.fillStyle = p.sz; c.fillRect(-p.s / 2, -p.s * .35, p.s, p.s * .7); c.restore(); } }
  meret() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; const q = Math.max(.8, Math.min(2, devicePixelRatio || 1, Math.sqrt(2.6e6 / (w * h))) * MINO); this.W = w; this.H = h; this.dpr = this.c.dpr = q; this.cv.width = Math.round(w * q); this.cv.height = Math.round(h * q); this.elrendez?.(w, h); if (this.lat) this.fest(performance.now(), 1 / 60); }
  hely(e) { const b = this.cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  kit(X, Y) { return [...this.babuk].reverse().find(b => b.lathato !== false && b.talal(X, Y)); }
  le(e) { const [X, Y] = this.hely(e); if (this.megfog?.(X, Y, e)) { this.sajat = e.pointerId; this.cv.setPointerCapture(e.pointerId); return; } const b = this.kit(X, Y); if (!b) return; this.f = { id: e.pointerId, b, X, Y, dx: X - b.x - b.ox, dy: Y - b.y - b.oy, ment: false }; if (e.pointerType === 'mouse') this.cv.setPointerCapture(e.pointerId); }
  huz(e) { const [X, Y] = this.hely(e); if (this.sajat === e.pointerId) return this.viszi?.(X, Y, e); const f = this.f; if (e.pointerType === 'mouse' && !f) this.cv.style.cursor = this.kurzor?.(X, Y) || (this.kit(X, Y) ? 'grab' : ''); if (!f || f.id !== e.pointerId) return; if (!f.ment && Math.hypot(X - f.X, Y - f.Y) > 7) { f.ment = true; papir(); this.cv.style.cursor = 'grabbing'; this.felvesz?.(f.b); } if (f.ment) f.b.fogva = { x: X - f.dx, y: Math.min(f.b.y + 30, Y - f.dy) }; }
  fel(e, n) { if (this.sajat === e.pointerId) { this.sajat = null; return this.enged?.(); } const f = this.f; if (!f || f.id !== e.pointerId) return; this.f = null; this.cv.style.cursor = ''; if (f.ment) { f.b.fogva = false; f.b.vx *= .4; this.elenged?.(f.b); } else if (n === 'pointerup') this.kattint?.(f.b); }
  fest(most, dt) {
    const c = this.c, t = (most - this.t0) / 1000, b = this.cv.getBoundingClientRect(), eg = most - eger.mikor < 5000; for (const p of this.babuk) { p.mozog(dt, t); eg ? p.nezzen(eger.x - b.left, eger.y - b.top, t, dt) : p.nezzen(null, null, t, dt); p.kocka(t, dt); }
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H); c.imageSmoothingQuality = 'high'; this.rajz(c, t, dt); if (this.kf?.length) this.hull(c, dt);
  }
}
// kikapcsolt mozgásnál a képek csak egy érintés vagy gombnyomás után 9 másodpercig mozognak
let ebren = performance.now(), MINO = 1, atl = 16, romlik = 0; for (const n of ['resize', 'pointerdown', 'keydown', 'click', 'input', 'load']) addEventListener(n, () => { ebren = performance.now(); }, true);
function kor(most) {
  requestAnimationFrame(kor); const dt = most - elozo; if (dt < 11) return; elozo = most;
  // ha a gép nem bírja, előbb a kép élességéből adunk le, nem a mozgásból
  if (dt < 200) { atl += (dt - atl) * .04; romlik = atl > 23 ? romlik + 1 : 0; if (romlik > 70 && MINO > .5) { MINO = MINO > .8 ? .72 : .5; romlik = 0; atl = 16; for (const s of SZINEK) s.meret(); } } const fk = sima(Math.min(.05, dt / 1000), 4); const cx = clamp((innerWidth / 2 - eger.x) / innerWidth * 2.4, -1, 1), cy = clamp(.55 + (innerHeight * .75 - eger.y) / innerHeight * .8, .35, 1.2); feny.x += (cx - feny.x) * fk; feny.y += (cy - feny.y) * fk;
  if (document.hidden) return; for (const s of SZINEK) if (s.lat && s.W && !(LASSU && most - ebren > 9000 && !s.f)) s.fest(most, Math.min(.05, dt / 1000));
}
requestAnimationFrame(kor);
