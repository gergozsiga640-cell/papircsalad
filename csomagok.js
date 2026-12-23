// A három csomag kártyái ([data-csomagok]) és a jelenetsorok ([data-jelenetsor]). Az árak és a hosszak az arak.js-ből jönnek.
import { PROBA, CSOMAGOK, FOAR, ft } from './arak.js'; import { alak, vago } from './oldal.js'; import { KEZD, betolt } from './motor.js';
const h = (n, a = {}, ...k) => { const e = document.createElement(n); for (const [x, v] of Object.entries(a)) v != null && e.setAttribute(x, v); e.append(...k.filter(q => q != null)); return e; }, nagyb = s => s[0].toUpperCase() + s.slice(1);
export const szalag = c => h('i', { class: 'szalag', 'aria-hidden': 'true', style: `--db:${c.mp / 25}` }); // a filmszalag hossza a film hosszával arányos
const LAP = {
  koszonto: { kep: { bg: 'szilveszter', kell: ['tuzijatek'], fig: ['panni', 'zoli', 'kati'], kalap: 'buli' }, mit: 'Rövid, vicces köszöntés. Nem mesél el történetet.', mire: 'Újévre, születésnapra, névnapra', van: ['1 vicc, a végén közös köszöntés', 'Zene és nagy feliratok, mesélő hang nélkül', 'Ha mi rontunk el valamit, kijavítjuk'], gomb: 'Köszöntőt kérek',
    sor: [[0, 5, 'Mindenki beugrik a képbe.'], [5, 17, 'Jön a vicc. Például: Papa éjfélig ébren akar maradni. Tízkor már horkol.'], [17, 25, 'Együtt köszöntötök. A felirat: „Boldog új évet!”']] },
  tortenet: { kep: { bg: 'udvar', kell: ['grill'], fig: ['panni', 'kati', 'zoli'], kalap: 'szakacs', utolso: true }, mit: 'Egy vicces történet arról, ki milyen a családban.', mire: 'Ajándékba egy szülőnek, nagyszülőnek vagy az egész családnak', van: ['1 történet, 6–7 jelenet', 'Magyar mesélő hang, zene és felirat', '1 javítás'], gomb: 'Családi történetet kérek',
    sor: [[0, 10, 'Megismerjük a családot.'], [10, 45, 'Történik valami vicces. Mindenki úgy viselkedik, ahogy otthon szokott.'], [45, 60, 'Kiderül a vége, és együtt nevettek.']] },
  nagyfilm: { kep: { bg: 'szoba', kell: ['zaszlok'], fig: ['mari', 'bela', 'panni', 'marci', 'zoli', 'kati'], kalap: 'buli', tomeg: true }, mit: 'Hosszabb történet, és mindenkiről van benne egy külön jelenet.', mire: 'Kerek születésnapra, évfordulóra, nagy családnak', van: ['1 hosszabb történet, 12–14 jelenet', 'Magyar mesélő hang, zene és felirat', '2 javítás'], gomb: 'Nagy filmet kérek',
    sor: [[0, 15, 'Megismerjük a családot.'], [15, 60, 'Mindenki kap egy saját jelenetet arról, amit róla írtál.'], [60, 105, 'Jön egy közös kaland, és valami rosszul sül el.'], [105, 120, 'Kiderül a vége, és együtt nevettek.']] }
};
const szereplok = c => c.legtobb === c.benne ? `Legfeljebb ${c.benne} szereplő` : `${c.benne} szereplő. Lehet ${c.legtobb} is: +${ft(FOAR)} fejenként`.replace(PROBA ? /: \+.*/ : /$^/, '');
for (const el of document.querySelectorAll('[data-csomagok]')) {
  const kepek = [], cim = el.dataset.csomagok || 'h3';
  el.replaceChildren(...CSOMAGOK.map(c => {
    const L = LAP[c.k], cv = h('canvas', { width: 900, height: 600, 'aria-hidden': 'true' }), nev = h(cim, {}, c.n), ar = h('p', { class: 'vago ar_', 'data-szin': 'piros' }, PROBA ? 'Ingyen' : ft(c.ar).replace('\u00a0Ft', ' Ft')); kepek.push([cv, L.kep]);
    return h('li', { class: `papir csomag ${c.k}` }, c.k === 'tortenet' ? h('p', { class: 'ajanl' }, 'Ezt ajánljuk') : null, cv, nev, ar, h('p', { class: 'mit' }, L.mit), h('ul', {}, ...[`${nagyb(c.hossz)}es film`, szereplok(c), ...L.van, `Jó ${L.mire[0].toLowerCase()}${L.mire.slice(1)}`].map(s => h('li', {}, s))), h('a', { class: c.k === 'tortenet' ? 'gomb' : 'gomb vilagos_', href: `kerem.html?csomag=${c.k}` }, L.gomb));
  }));
  requestAnimationFrame(() => { el.querySelectorAll('.vago').forEach(e => { vago(e); e.bk?.(); e.classList.add('elo'); }); el.querySelectorAll('.papir,.gomb').forEach(e => alak(e, 4)); });
  import('./jelenet.js').then(async ({ belyeg, kellekepek }) => { await KEZD; await betolt([...kellekepek, 'marci']); for (const [cv, o] of kepek) { const r = () => belyeg(cv, o), i = new Image(); r(); i.onload = r; i.src = 'kep/szemcse.webp'; } });
}
for (const el of document.querySelectorAll('[data-jelenetsor]')) { el.replaceChildren(...CSOMAGOK.map(c => h('li', { class: 'papir' }, h('h3', {}, `${c.n}, ${c.hossz}`), h('ol', { style: `--w:${Math.round(40 + 60 * c.mp / 120)}%` }, ...LAP[c.k].sor.map(([a, b, s]) => h('li', { style: `--r:${b - a}` }, h('b', {}, `${a}–${b}. másodperc`), h('span', {}, s))))))); requestAnimationFrame(() => el.querySelectorAll('.papir').forEach(e => alak(e, 5))); }
