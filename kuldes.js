// A kérés elküldése. A böngésző mindent titkosít, a tárhely csak olvashatatlan darabokat kap. Kinyitni csak a gépünkön lévő titkos kulccsal lehet.
import { CIM, KULCS, NYILVANOS } from './fogado.js';
const bajt = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), szo = s => new TextEncoder().encode(s), S = crypto.subtle, var_ = ms => new Promise(r => setTimeout(r, ms));
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
let csomag = null; // ha megszakad a net, ugyanezt küldjük tovább, így nem lesz belőle két kérés
async function becsomagol(r, jel) {
  const v = [...crypto.getRandomValues(new Uint8Array(5))].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase(), szam = `PC-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${v}`, fotok = [];
  const adat = { ...r, szam, szereplok: r.szereplok.map(s => ({ ...s, fotok: s.fotok.slice(0, 2).map(f => fotok.push(bajt(f.split(',')[1])) - 1) })) }, D = [szo(JSON.stringify(adat)), ...fotok];
  const aes = await S.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']), ny = await S.importKey('spki', bajt(NYILVANOS), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']), kulcs = b64(new Uint8Array(await S.encrypt({ name: 'RSA-OAEP' }, ny, await S.exportKey('raw', aes))));
  const reszek = []; for (const [i, d] of D.entries()) { const iv = crypto.getRandomValues(new Uint8Array(12)), t = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv, additionalData: szo(`${szam}|${i}|${D.length}`) }, aes, d)), u = new Uint8Array(12 + t.length); u.set(iv); u.set(t, 12); reszek.push({ p_szam: szam, p_resz: i, p_osszes: D.length, p_kulcs: i ? '' : kulcs, p_adat: b64(u), kesz: false }); }
  return { jel, szam, reszek };
}
export async function kuldes(r, halad = () => {}) {
  if (!CIM) throw Error('nincs tárhely'); const jel = JSON.stringify(r); if (csomag?.jel !== jel) csomag = await becsomagol(r, jel); const R = csomag.reszek;
  for (const x of R) { if (x.kesz) continue; halad(R.filter(q => q.kesz).length, R.length); const { kesz, ...p } = x;
    for (let n = 1; ; n++) { let v = null; try { v = await fetch(`${CIM}/rest/v1/rpc/bekuld`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KULCS }, body: JSON.stringify(p) }); } catch { /* nincs net: újra */ } if (v?.ok) break; if (n >= 4 || v && v.status >= 400 && v.status < 500 && v.status !== 429 && v.status !== 408) throw Error(v ? `hiba ${v.status}` : 'nincs net'); await var_(900 * n * n); }
    x.kesz = true; }
  const { szam } = csomag; csomag = null; return szam;
}
