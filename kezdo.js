// Főképernyő: valaki beír egy mondatot, és a papírfigurák rögtön eljátsszák. Amíg senki nem ír, az oldal maga ír példákat.
import { KEZD, kezdjuk, LASSU, betolt, hangzik, clamp } from './motor.js'; import { ugat, szol, MONDAT } from './oldal.js'; import { eloszinpad, ertelmez, tenybol, kellekepek } from './jelenet.js'; import { Fuggony } from './fuggony.js'; import { atad } from './atad.js'; import { hatarszoveg } from './unnep.js';
const $ = s => document.querySelector(s), TABLA = $('.tabla'), T = $('#mondo'), CV = $('#szinpad');
const NEV = { zoli: 'Zoli', kati: 'Kati', panni: 'Panni', bela: 'Béla papa', mari: 'Mari mama', marci: 'Marci', kutya: 'Bodri' }, nevcim = n => innerWidth < 600 ? NEV[n].split(' ')[0] : NEV[n];
// [mondat, háttér, kellékek, szereplők: [figura, { hatas, kalap, ruha }]]
const JEL = [
  ['Éjfélkor az egész család tűzijátékot néz.', 'szilveszter', ['tuzijatek'], [['panni', { kalap: 'buli' }], ['zoli', { kalap: 'buli' }], ['kati', { hatas: 'csillagszoro', kalap: 'buli' }]]],
  ['Béla papa megfogadta, hogy éjfélig ébren marad.', 'szilveszter', ['tuzijatek'], [['panni', { kalap: 'buli' }], ['bela', { hatas: 'zzz', kalap: 'buli' }], ['mari', { kalap: 'buli' }]]],
  ['Zoli megfogadta, hogy az új évben nem égeti oda a húst.', 'udvar', ['grill'], [['panni'], ['kati'], ['zoli', { hatas: 'fust', kalap: 'szakacs' }]]],
  ['Marci a dudájával mindenkit felébreszt.', 'szoba', ['zaszlok'], [['bela'], ['mari'], ['marci', { hatas: 'duda', kalap: 'buli' }]]],
  ['Bodri kutya ellopja az újévi virslit.', 'szilveszter', ['tuzijatek'], [['bela', { kalap: 'buli' }], ['kutya', { hatas: 'kolbasz' }], ['kati', { kalap: 'buli' }]]],
  ['Mari mama éjfélkor is palacsintát süt.', 'szoba', [], [['marci', { kalap: 'buli' }], ['bela', { kalap: 'buli' }], ['mari', { hatas: 'palacsinta' }]]]
];
const SZ = eloszinpad(CV, {
  ugat, teret(w, h) { // gépen a tábla mellett, telefonon a tábla alatt állnak a figurák
    const t = TABLA.offsetTop + TABLA.offsetHeight, bal = TABLA.offsetLeft + TABLA.offsetWidth; if (w < 900) { const gy = h - 84; return { w, h, gy, u: clamp((gy - t - 26) / 960, .16, Math.min(.62, w / 1000)), kx: w * .04, kw: w * .92 }; }
    const kx = bal + w * .005, kw = w * .905 - kx, gy = h - Math.max(74, h * .1); return { w, h, gy, u: Math.min((gy - h * .2) / 930, kw / 1010), kx, kw };
  }
}); $('#hatar').textContent = hatarszoveg(); let sor = 0, most = [], jaro = 0;
const jatszd = (bg, kell, L) => { most = L.map(q => q[0]); SZ.mutat({ bg, kell, stil: '', szerep: L.map(([n, o = {}], i) => ({ id: n + i, nev: n, cim: nevcim(n), kalap: '', ruha: null, ...o })) }); }, jel = i => jatszd(...JEL[i].slice(1));
SZ.kattintasra = i => { const n = most[i], b = SZ.babu(i); if (b && MONDAT[n]) szol(SZ.S, b); };
// a látogató saját mondata: a szavakból találjuk ki, mi történjen
function sajat(s) { const e = ertelmez(s), h = tenybol(s), F = e.fig.length ? [...e.fig] : ['zoli']; for (const n of ['kati', 'panni', 'bela', 'mari']) if (F.length < 3 && !F.includes(n)) F.push(n); const elso = F[0], R = F.slice(1); const sorrend = ['palacsinta', 'csillagszoro', 'duda', 'fust'].includes(h) ? [...R, elso] : [R[0], elso, ...R.slice(1)]; jatszd(e.bg || (e.volt || h ? 'udvar' : 'szinpad'), e.kell, sorrend.map(n => [n, { ruha: n !== 'kutya' && e.ruha && (!e.egy || n === elso) ? e.ruha : null, kalap: n !== 'kutya' && e.kalap && (!e.egy || n === elso) ? e.kalap : '', hatas: n === elso ? h : '', cim: e.fig.includes(n) ? nevcim(n) : '' }])); }
const var_ = ms => new Promise(r => setTimeout(r, ms)), lat = () => scrollY < innerHeight * .8 && !document.hidden;
async function irogat() { // egy példa kiírása, közben a színpad átvált
  const en = ++jaro, all = () => en !== jaro || T.value || document.activeElement === T; if (LASSU) { T.placeholder = JEL[sor][0]; return; }
  while (!all()) { const m = JEL[sor][0], valt = Math.round(m.length * .62); for (let k = 1; k <= m.length; k++) { if (all()) return; T.placeholder = m.slice(0, k) + (k < m.length ? '|' : ''); if (k === valt) jel(sor); await var_(46); } await var_(5200); while (!lat() && !all()) await var_(400); if (all()) return; sor = (sor + 1) % JEL.length; }
}
const kovetkezo = () => { jaro++; T.value = ''; sor = (sor + 1) % JEL.length; hangzik('lapoz', .7); if (LASSU) { T.placeholder = JEL[sor][0]; jel(sor); } else irogat(); }; let ido = 0;
T.addEventListener('focus', () => { jaro++; T.placeholder = 'Például: Apa szilveszterkor mindig elalszik.'; }); T.addEventListener('blur', () => { if (!T.value.trim()) { T.value = ''; irogat(); } });
T.addEventListener('input', () => { clearTimeout(ido); ido = setTimeout(() => { const s = T.value.trim(); if (s.length > 3) sajat(s); }, 320); }); T.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#kezdd').click(); } });
$('#masik').onclick = kovetkezo; $('#kezdd').onclick = e => { const s = T.value.trim(); if (s) { e.preventDefault(); atad({ mondat: s }); } };

// ---- a nyitás: függöny, aztán leereszkedik a tábla ----
const FG = $('.fuggony'), FU = new Fuggony(FG, { p: 0 }); FG.addEventListener('click', () => { hangzik('fuggony', 1); FU.ket(); }); addEventListener('pointermove', e => { if (scrollY < innerHeight && e.pointerType === 'mouse') FU.erint(e.clientX, e.movementX); }, { passive: true });
window.PCFU = FU; const kepek = betolt([...kellekepek, 'marci']); jel(0); T.placeholder = JEL[0][0]; const kocka = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
kepek.then(() => { SZ.rendez(); SZ.frissul(); });
Promise.race([kepek, var_(2500)]).then(async () => {
  SZ.rendez(); await kocka(); await kocka(); hangzik('fuggony', 1); const ny = FU.nyisd(); setTimeout(() => document.documentElement.classList.add('nyilik'), LASSU ? 0 : 1050); setTimeout(() => SZ.unnep(26), 1500); await Promise.race([ny, var_(2800)]); window.PC = 1; kezdjuk(); FG.classList.add('nyitva'); await var_(4200); if (!T.value && document.activeElement !== T) { sor = LASSU ? 0 : 1; irogat(); }
});
