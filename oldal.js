import { A, clamp, KEZD, kezdjuk, hang, papir, hangzik, mond, hallgat } from './motor.js'; import { draperia } from './fuggony.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
let mag = 7; const rnd = () => (mag = (mag * 16807) % 2147483647) / 2147483647;

// ---- kivágott betűk ----
export function vago(h) {
  const G = A.betu, u = 177.6, sz = h.dataset.szin || 'krem', T = h.textContent.trim(), ki = document.createDocumentFragment(), o = document.createElement('span'); o.className = 'olv'; o.textContent = T; ki.append(o);
  const v = document.createElement('span'); v.setAttribute('aria-hidden', 'true');
  let ii = 0; for (const s of T.toUpperCase().replace(/9900/, '9900').split(/[ \n]+/)) { const w = document.createElement('span'); w.className = 'szo'; for (const c of s) { const g = G.g[c]; if (c === '\u00a0') { const r = document.createElement('span'); r.style.cssText = 'display:inline-block;width:.3em'; w.append(r); } if (!g) continue; const [x, y, W, H, adv] = g, b = document.createElement('span'); b.className = 'b'; b.style.cssText = `width:${W / u}em;margin:0 ${-(W - adv) / 2 / u}em;background-image:var(--bk);background-size:${G.W / u}em ${G.H / u}em;background-position:${-x / u}em ${-y / u}em;--r:${(rnd() * 9 - 4.5).toFixed(1)}deg;--y:${(rnd() * .07 - .035).toFixed(3)}em;--i:${ii++}`; w.append(b); } v.append(w, ' '); }
  ki.append(v); h.replaceChildren(ki); const bk = () => h.style.setProperty('--bk', `url(${new URL(`kep/betu_${sz}.webp`, document.baseURI).href})`); if (h.closest('main section:not(.hos):not(.elso)')) h.bk = bk; else bk();
}
// ---- egyenetlen szélek ----
export function alak(el, j = 4, mw = el.offsetWidth, mh = el.offsetHeight) { const p = [], q = (a, b, n, f) => { for (let i = 0; i < n; i++) f(a + (b - a) * i / n, (rnd() * j).toFixed(1)); }, w = mw || 300, h = mh || 80, nx = clamp(Math.round(w / 60), 3, 14), ny = clamp(Math.round(h / 50), 2, 14); q(0, 100, nx, (a, r) => p.push(`${a.toFixed(1)}% ${r}px`)); q(0, 100, ny, (a, r) => p.push(`calc(100% - ${r}px) ${a.toFixed(1)}%`)); q(100, 0, nx, (a, r) => p.push(`${a.toFixed(1)}% calc(100% - ${r}px)`)); q(100, 0, ny, (a, r) => p.push(`${r}px ${a.toFixed(1)}%`)); el.style.setProperty('--alak', `polygon(${p.join(',')})`); }
function tepes(el, szin) { // tépett papírszél: fehér rostos sáv, rajta a színes lap
  const W = 1600, a = [], b = []; let y = 24, z = 9; for (let x = 0; x <= W; x += 14) { y = clamp(y + (rnd() - .5) * 13, 15, 38); z = clamp(z + (rnd() - .5) * 6, 5, 14); a.push([x, y - z]); b.push([x, y + rnd() * 2]); } const d = (l, dy = 0) => `M0 48 ${l.map(q => `L${q[0]} ${(q[1] + dy).toFixed(1)}`).join('')} L${W} 48Z`;
  el.insertAdjacentHTML('afterbegin', `<svg class="tep" viewBox="0 0 ${W} 46" preserveAspectRatio="none" aria-hidden="true"><path d="${d(a, -7)}" fill="#1e0e0a" opacity=".16"/><path d="${d(a)}" fill="#fff8ea"/><path d="${d(b)}" fill="${szin}"/></svg>`);
}
$$('.vago').forEach(vago); $$('.elso .vago').forEach(e => e.classList.add('elo')); $$('main > section:not(.hos):not(.elso), .lab').forEach(s => tepes(s, 'var(--hatter)')); $$('.cedula,.fiok,blockquote,.pelda,.kotel li,.jegy,details,form#urlap,.mi li,.tabla,.ajanlo li').forEach(e => { e.classList.add('papir'); });
$$('.nev').forEach(e => e.classList.add('papir')); { const L = $$('.papir,.gomb,.fgomb,.hangg,.menug,.indit span').map(e => [e, e.offsetWidth, e.offsetHeight]); for (const [e, w, h] of L) alak(e, e.matches('.cedula,.tabla,form,.fiok,.pelda,.jegy') ? 6 : 4, w, h); }

// a címek betűi akkor pattannak elő, amikor a cím a képernyőre ér
{ const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('elo'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('main section:not(.hos) .vago').forEach(x => io.observe(x)); KEZD.then(() => { const b = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.bk?.(); b.unobserve(x.target); } }), { rootMargin: '1400px' }); $$('main section:not(.hos) .vago').forEach(x => b.observe(x)); }); }

// ---- hang gomb ----
const hg = $('.hangg'), hs = () => { hg.setAttribute('aria-pressed', hang.be); hg.firstElementChild.textContent = hang.be ? 'Hang: be' : 'Hang: ki'; }; hs(); hg.onclick = () => { hang.be = !hang.be; localStorage.setItem('hang', hang.be ? 'be' : 'ki'); if (!hang.be) hallgat(); hs(); hangzik('pukk'); };
addEventListener('click', e => { if (e.target.closest('.gomb,.fgomb,summary')) papir(); });

// ---- szövegbuborék ----
const bub = $('.buborek'); let bubk = null;
export function buborek(sz, b, szoveg, mp = 3) { bub.textContent = szoveg; bub.hidden = false; alak(bub, 5); bubk = { sz, b, v: performance.now() + mp * 1000 }; hova(); hangzik('pukk', .5); }
function hova() { if (!bubk) return; if (performance.now() > bubk.v || !bubk.sz.lat) { bub.hidden = true; bubk = null; return; } const { sz, b } = bubk, r = sz.cv.getBoundingClientRect(), n = b.fejy ?? (A[b.ruha || b.nev].nyak[1] - 345) * b.s, x = r.left + b.x + b.ox + scrollX, y = r.top + b.y + b.oy + n + scrollY, w = bub.offsetWidth, l = clamp(x - w / 2, 10 + scrollX, innerWidth - w - 10 + scrollX); bub.style.transform = `translate(${l}px,${Math.max(r.top + scrollY + 60, y - bub.offsetHeight - 16)}px)`; bub.style.setProperty('--nyil', clamp(x - l, 24, w - 24) + 'px'); requestAnimationFrame(hova); }
export const MONDAT = { bela: ['bela2', 'Ki tekerte fel a fűtést?!'], mari: ['mari', 'Egyél még egy palacsintát, kicsim!'], panni: ['panni', 'De mama! Már tizenkettőt ettem!'], zoli: ['zoli', 'Mindjárt kész a hús! Csak még öt perc!'], kati: ['kati', 'Mindenki mosolyogjon! Még egy fotó!'] };
export function szol(sz, b) { const [k, m] = MONDAT[b.nev]; mond(b, k); buborek(sz, b, m, k === 'zoli' ? 4.6 : 3.4); b.ugrik(420); }

export function ugat() { hangzik('vau'); }

// ---- menü ----
{ const g = $('.menug'), m = $('.menu'); if (g) { const valt = v => { g.setAttribute('aria-expanded', String(v)); m.classList.toggle('nyitva', v); if (v) alak(m, 5); }; g.onclick = () => { valt(g.getAttribute('aria-expanded') !== 'true'); papir(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('nyitva')) { valt(false); g.focus(); } }); addEventListener('pointerdown', e => { if (!e.target.closest('.menu,.menug')) valt(false); }); } }
{ const d = $('.drap'); if (d) { const r = () => draperia(d); r(); new ResizeObserver(r).observe(d); addEventListener('load', () => setTimeout(r, 60)); } }
if (!$('.hos')) { window.PC = 1; document.documentElement.classList.add('nyilik'); requestAnimationFrame(() => setTimeout(kezdjuk, 60)); }
