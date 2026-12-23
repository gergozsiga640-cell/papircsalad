// A három csomag és minden ár egy helyen. Az űrlap, az oldalak és a szerver is innen veszi.
export const PROBA = true; // ingyenes próba ismerősöknek: nincs fizetés és nincs sürgős film. A fizetős szövegek: regi/oldal_8_fizetos
export const FOAR = 2500, ESTE = 18, LEGTOBB = 8; // minden további szereplő ára; hány óráig lehet még aznapra kérni; ennél több szereplő egyik filmben sincs
export const CSOMAGOK = [
  { k: 'koszonto', n: 'Köszöntő', ar: 4900, mp: 25, hossz: '20–30 másodperc', benne: 4, legtobb: 4, surgos: 2500, javitas: 0, rovid: 'Egy vicc és egy közös köszöntés. Nem mesél el történetet.' },
  { k: 'tortenet', n: 'Családi történet', ar: 9900, mp: 60, hossz: 'kb. 1 perc', benne: 4, legtobb: 8, surgos: 5000, javitas: 1, rovid: 'Vicces történet arról, ki milyen a családban.' },
  { k: 'nagyfilm', n: 'Nagy családi film', ar: 14900, mp: 120, hossz: 'kb. 2 perc', benne: 6, legtobb: 8, surgos: 5000, javitas: 2, rovid: 'Hosszabb történet. Mindenkiről van benne egy külön jelenet.' }
];
export const csomag = k => CSOMAGOK.find(q => q.k === k) || CSOMAGOK[1];
// A figurák feje: a vevő választ, az ára egyforma. [kulcs, név, mit kap, mit tud, kép]
export const FEJEK = [['foto', 'Fényképes fej', 'A fotódat kivágjuk, és rátesszük a papírfigurára.', 'A fényképed pislog és beszél.', 'kep/fej_foto.webp'], ['rajz', 'Rajzolt fej', 'Megrajzoljuk az arcodat a fotód alapján.', 'A rajz pislog, beszél, nevet és mérgelődik.', 'kep/fej_rajz.webp']];
export const fejnev = k => FEJEK.find(q => q[0] === k)?.[1] || '';
export const STILUSOK = ['Vicces', 'Beszólós', 'Kedves', 'Meghatós', 'Kalandos', 'Romantikus', 'Ünnepi'];
export const UNNEPEK = [['ujev', 'Újév', 'Boldog új évet!'], ['szulinap', 'Születésnap', 'Boldog születésnapot!'], ['nevnap', 'Névnap', 'Boldog névnapot!'], ['evfordulo', 'Évforduló', 'Boldog évfordulót!'], ['koszonet', 'Köszönet', 'Köszönjük!'], ['mas', 'Más', '']];
export function szamol({ fo = 1, csomag: k = 'tortenet', gyors = '' }) {
  const cs = csomag(k), plusz = Math.max(0, Math.min(cs.legtobb, fo) - cs.benne), t = [];
  if (plusz) t.push([`+${plusz} szereplő`, plusz * FOAR]); if (gyors === 'surgos') t.push(['sürgős film', cs.surgos]);
  return { cs, tetelek: t, osszeg: cs.ar + t.reduce((a, q) => a + q[1], 0) };
}
export const ft = n => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0Ft`;
