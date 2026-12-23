// Testalkat, ruhaszín és állatszín: a kész papírképekből a böngésző festi meg az új változatokat, egyszer.
import { A, kep, beir, kivesz, betolt, vaszon, lap, clamp } from './motor.js';
export const MAGAS = { alacsony: .86, 'közepes': 1, magas: 1.14 }, KORM = { gyerek: .8, 'felnőtt': 1, 'nagyszülő': .97 };
// a test szélessége a magasság mentén (0 = talp, 1 = nyak), a végén a kar vastagsága
const FORMA = { 'vékony': [[[0, .86], [.4, .8], [.83, .84], [1, .96]], .8], 'átlagos': [[[0, 1], [1, 1]], 1], izmos: [[[0, 1.04], [.36, 1], [.62, 1.2], [.83, 1.3], [.95, 1.08], [1, 1.02]], 1.4], duci: [[[0, 1.1], [.2, 1.2], [.34, 1.4], [.55, 1.44], [.83, 1.18], [.96, 1.03], [1, 1]], 1.24] };
export const SZINEZHETO = ['polo', 'kapucni', 'ruha', 'pizsi'], ALLATOK = { kutya: 'eb', macska: 'macska', nyul: 'nyul', papagaj: 'papagaj', horcsog: 'horcsog', mas: 'eb' };
export const testkepek = betolt(['zoli', 'kati', 'bela', 'panni', 'oltony', 'foci', 'tuz', 'polo', 'kapucni', 'ruha', 'hos', 'pizsi', 'kutya', 'eb', 'macska', 'nyul', 'papagaj', 'horcsog', 'kalapok']).then(ures);

// zöld kulcsszín → kért szín; a papír erezete és az árnyékok megmaradnak
// minta: csíkos, pöttyös vagy kockás; a második szín világos ruhán sötétebb, sötét ruhán fehér
const MINTA = { csikos: (x, y) => y % 58 < 24, pottyos: (x, y) => { const q = 52, s = Math.floor(y / q) % 2 ? q / 2 : 0; return Math.hypot((x + s) % q - q / 2, y % q - q / 2) < 13; }, kockas: (x, y) => (x % 64 < 30) !== (y % 64 < 30) };
export const RAJZ = { sziv: 'M0 42C-62 2-46-46-14-40-5-38-1-32 0-27 1-32 5-38 14-40 46-46 62 2 0 42z', csillag: 'M0-48L13-15 48-14 20 8 30 42 0 22-30 42-20 8-48-14-13-15z', villam: 'M12-50L-30 8-6 8-14 50 32-12 6-12z' };
export const masikszin = szin => { const [r, g, b] = [1, 3, 5].map(i => parseInt(szin.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11 > 165 ? [r, g, b].map(v => v * .72) : [255, 250, 238]; };
function elejere(c, u, H, my, ruha, szin, rajz, felirat) { // rajz vagy felirat a mellkasra
  const [hol, m] = { polo: [.585, 1.25], kapucni: [.7, .8], ruha: [.74, .8] }[ruha] || [.6, 1], sz = szin === '#d2362f' || szin === '#e8689a' || szin === '#3a3845' || szin === '#7a4fa3' || szin === '#3f7fb5' || szin === '#37b24d' ? '#fff6e2' : '#23203a'; c.save(); c.translate(u.x - u.ox, u.y - u.oy - H * hol * my); c.rotate(-.03);
  if (rajz === 'felirat') { const t = felirat.trim().toUpperCase(); let M = 92 * m; do { M -= 3; c.font = `700 ${M}px ${BETU}`; } while (M > 22 && c.measureText(t).width > 200); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1e0e0a44'; c.fillText(t, 2, 5); c.fillStyle = sz; c.fillText(t, 0, 0); }
  else { c.scale(m, m); const P = new Path2D(RAJZ[rajz]); c.save(); c.translate(2, 5); c.fillStyle = '#1e0e0a44'; c.fill(P); c.restore(); c.fillStyle = rajz === 'sziv' ? (szin === '#d2362f' || szin === '#e8689a' ? '#fff6e2' : '#d2362f') : szin === '#f2bd3a' ? '#fff6e2' : '#f2bd3a'; c.fill(P); } c.restore();
}
function szinez(im, szin, minta) {
  const M = MINTA[minta], T2 = M && masikszin(szin), W = im.naturalWidth;
  const k = document.createElement('canvas'); k.width = im.naturalWidth; k.height = im.naturalHeight; const c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0); const D = c.getImageData(0, 0, k.width, k.height), d = D.data, T = [1, 3, 5].map(i => parseInt(szin.slice(i, i + 2), 16));
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const g = d[i + 1], z = clamp((g - Math.max(d[i], d[i + 2])) / (g * .5 + 1), 0, 1); if (z < .04) continue; const e = g / 196, q = i >> 2, S = M && M(q % W, Math.floor(q / W)) ? T2 : T; for (let j = 0; j < 3; j++) d[i + j] += (Math.min(255, S[j] * e) - d[i + j]) * z; } c.putImageData(D, 0, 0); return k;
}
const szel = (P, v) => { v = clamp(v, 0, 1); for (let i = 1; i < P.length; i++) if (v <= P[i][0]) { const [a, x] = P[i - 1], [b, y] = P[i], q = (v - a) / (b - a); return x + (y - x) * q * q * (3 - 2 * q); } return P.at(-1)[1]; };
const SORBAN = [];
export function takarit(kell) { while (SORBAN.length > 26) { const i = SORBAN.findIndex(n => !kell.has(n)); if (i < 0 || i > SORBAN.length - 14) return; const [n] = SORBAN.splice(i, 1); kivesz(n); delete A[n]; } } // a régen nem használt testek képeit eldobjuk
export function testkep({ ruha = 'polo', szin = '#d2362f', alkat = 'átlagos', magassag = 'közepes', minta = '', rajz = '', felirat = '' }) {
  const S = A[ruha] && kep(ruha).ok ? ruha : 'zoli', sz = SZINEZHETO.includes(S) ? szin : '', kiir = rajz === 'felirat' ? felirat.trim() && felirat : RAJZ[rajz] ? rajz : '', n = [S, sz, alkat, magassag, sz && minta, sz && kiir && rajz, sz && kiir].join('|'); if (A[n]) { SORBAN.splice(SORBAN.indexOf(n), 1); SORBAN.push(n); return n; } const forr = kep(S), arny = kep(S + '_a'); if (!forr.ok) return null;
  const im = sz ? szinez(forr, sz, minta) : forr, B = A[S], my = MAGAS[magassag] || 1, [P, kar] = FORMA[alkat] || FORMA['átlagos'], H = -B.nyak[1], f = y => szel(P, -y / H), R = {}, L = []; let X = 16, MA = 0;
  for (const r of ['test', 'felB', 'felJ', 'alB', 'alJ']) { const m = B.r[r], test = r === 'test', kx = test ? Math.max(...P.map(q => q[1])) : kar, w = Math.ceil(m.w * kx / 4) * 4 + 8, h = Math.ceil(m.h * my / 4) * 4, ox = m.ox * kx - 4, oy = m.oy * my; R[r] = { l: n, x: X, y: 16, w, h, ox, oy }; L.push([m, R[r], test, kx]); X += w + 32; MA = Math.max(MA, h); }
  const fest = (q, kepe, sza, pad) => vaszon(X / q, (MA + 32) / q, 1, c => { // a képet 3 képpontos csíkokban húzzuk szélesebbre vagy keskenyebbre
    for (const [m, u, test, kx] of L) { const lepes = 3; for (let y = -pad; y < m.h + pad; y += lepes) { const k = test ? f(m.oy + y) : kx, hh = Math.min(lepes, m.h + pad - y), bal = (m.ox - pad) * k - u.ox, sy = y * my * (u.h / (m.h * my)); c.drawImage(kepe, (m.x - pad) / q, (m.y + y) / q, (m.w + 2 * pad) / q, hh / q, (u.x + bal) / q, (u.y + sy) / q, (m.w + 2 * pad) * k / q, hh * my / q + .6 / q); } } });
  const kesz = fest(1, im, 0, 0); if (sz && kiir) elejere(kesz.getContext('2d'), R.test, H, my, S, sz, rajz, felirat); beir(n, kesz); beir(n + '_a', fest(4, arny, 0, 12)); const p = (v, k = 1) => [v[0] * k, v[1] * my];
  A[n] = { r: R, nyak: p(B.nyak), vallB: p(B.vallB, f(B.vallB[1])), vallJ: p(B.vallJ, f(B.vallJ[1])), konyB: p(B.konyB, kar), konyJ: p(B.konyJ, kar) }; SORBAN.push(n); return n;
}
export function allatlap(faj, szin) { const S = ALLATOK[faj] || 'eb', n = `${S}#${szin}`; if (A.kellek[n + '_test']) return n; const im = kep(S); if (!im.ok) return null; beir(n, szinez(im, szin)); beir(n + '_a', kep(S + '_a')); for (const r of ['test', 'fej', 'ful', 'farok']) { const m = A.kellek[`${S}_${r}`]; if (m) A.kellek[`${n}_${r}`] = { ...m, l: n }; } return n; }

// üres papírfej: a szélei egy fejé, de nincs rajta arc
function ures() {
  const m = { ...A.kati.r.fej, oy: A.kati.r.fej.oy + 14 }, w = Math.ceil(m.w / 4) * 4, h = Math.ceil(m.h / 4) * 4, szm = new Image(); const fest = () => beir('ures', vaszon(w + 32, h + 32, 1, c => { c.drawImage(kep('kati'), m.x, m.y, m.w, m.h, 16, 16, m.w, m.h); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#f6e8c8'; c.fillRect(0, 0, w + 32, h + 32); const g = c.createLinearGradient(0, 0, w + 32, 0); g.addColorStop(.55, '#d8bf8b00'); g.addColorStop(1, '#c9ab7190'); c.fillStyle = g; c.fillRect(0, 0, w + 32, h + 32); if (szm.naturalWidth) { c.fillStyle = c.createPattern(szm, 'repeat'); c.fillRect(0, 0, w + 32, h + 32); } })); fest(); szm.onload = fest; szm.src = 'kep/szemcse.webp';
  beir('ures_a', vaszon((w + 32) / 4, (h + 32) / 4, 1, c => c.drawImage(kep('kati_a'), (m.x - 16) / 4, (m.y - 16) / 4, (m.w + 32) / 4, (m.h + 32) / 4, 0, 0, (w + 32) / 4, (h + 32) / 4)));
  A.ures = { ...A.zoli, ures: true, r: { ...A.polo.r, fej: { l: 'ures', x: 16, y: 16, w: m.w, h: m.h, ox: m.ox, oy: m.oy } } };
}
// a papírfejre írt szöveg; ha van fotó, a fotó van az arc helyén, és egy papírcsík mondja el, mi lesz vele
const BETU = 'Rockwell,"Roboto Slab",Georgia,serif', KY = -158;
export function cetli(c, x, y, sorok, m, sz = '#fff6e2', r = -.05) { c.save(); c.translate(x, y); c.rotate(r); c.font = `700 ${m}px ${BETU}`; const w = Math.max(...sorok.map(s => c.measureText(s).width)) / 2 + m * .6, h = sorok.length * m * .62 + m * .3; c.fillStyle = '#1e0e0a40'; c.fillRect(-w + 3, -h + 6, 2 * w, 2 * h); c.fillStyle = sz; c.beginPath(); c.moveTo(-w, -h + 3); c.lineTo(w - 2, -h); c.lineTo(w, h - 2); c.lineTo(-w + 3, h); c.fill(); c.fillStyle = '#23203a'; c.textAlign = 'center'; c.textBaseline = 'middle'; sorok.forEach((s, i) => c.fillText(s, 0, (i - (sorok.length - 1) / 2) * m * 1.2 + m * .06)); c.restore(); }
export function arcra(foto, nagy, fej) {
  return c => {
    c.save(); if (foto?.ok) { c.save(); c.beginPath(); c.ellipse(0, KY, 98, 134, 0, 0, 7); c.fillStyle = '#fffdf6'; c.fill(); c.clip(); const w = foto.naturalWidth, h = foto.naturalHeight, k = Math.max(196 / w, 268 / h); c.drawImage(foto, -w * k / 2, KY - 134 - (h * k - 268) * .3, w * k, h * k); c.restore(); }
    c.setLineDash([12, 9]); c.lineWidth = 4; c.strokeStyle = foto?.ok ? '#fffdf6' : '#b3925a'; c.beginPath(); c.ellipse(0, KY, 98, 134, 0, 0, 7); c.stroke(); c.setLineDash([]);
    if (foto?.ok) { } else if (nagy) { c.fillStyle = '#5a4526'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.rotate(-.04); c.font = `700 28px ${BETU}`;(fej === 'foto' ? ['Ide', 'kerül', 'a', 'fotója'] : fej === 'rajz' ? ['Az arcát', 'mi rajzoljuk', 'meg a fotó', 'alapján'] : ['Ide', 'kerül', 'az', 'arca']).forEach((s, i) => c.fillText(s, 0, KY - 52 + i * 36)); } else { c.fillStyle = '#b3925a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 150px ${BETU}`; c.fillText('?', 0, KY + 6); } c.restore();
  };
}
