// Nyomtatható ajándékkártya: amit beírsz, rögtön látszik a kártyán. Semmit nem küld el.
import { KEZD, betolt } from './motor.js'; import { belyeg, OTLETEK, kellekepek } from './jelenet.js'; import { qrsvg } from './qr.js';
const $ = s => document.querySelector(s), K = $('.kartya'), ment = {};
const linkje = s => { const t = s.trim(); if (!t) return ''; try { const u = new URL(/^[a-z]+:/i.test(t) ? t : `https://${t}`); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null; } catch { return null; } };
function frissit() {
  for (const n of ['kinek', 'kitol', 'uzenet', 'link']) ment[n] = $(`[name=${n}]`).value;
  $('.k-kinek').textContent = ment.kinek.trim() ? `Kedves ${ment.kinek.trim()}!` : 'Kedves Családom!'; $('.k-uzenet').textContent = ment.uzenet.trim() || 'Boldog új évet kívánok! Készült rólatok egy film.'; $('.k-kitol').textContent = ment.kitol.trim() ? `Szeretettel: ${ment.kitol.trim()}` : '';
  const l = linkje(ment.link), svg = l ? qrsvg(l) : ''; $('.k-qr').innerHTML = svg; K.classList.toggle('vanqr', !!svg); $('.k-mit').textContent = svg ? 'Olvasd be a telefonoddal, és elindul a film.' : 'A film hamarosan megérkezik.';
  $('.kartyahiba').textContent = l === null ? 'Ez nem jó link. Másold be a film teljes linkjét.' : l && !svg ? 'Ez a link túl hosszú a QR-kódhoz. Kérj tőlünk egy rövidebbet.' : '';
}
$('#kartyaurlap').addEventListener('input', frissit); $('#kartyaurlap').addEventListener('submit', e => { e.preventDefault(); frissit(); if (!$('.kartyahiba').textContent) print(); }); frissit();
KEZD.then(() => betolt(kellekepek)).then(() => { const cv = $('.k-kep'), o = OTLETEK[0], r = () => belyeg(cv, o), i = new Image(); r(); i.onload = r; i.src = 'kep/szemcse.webp'; });
