// Mikorra lesz kész a film szilveszterhez képest? A mai dátumból számol, ezért sosem ígér lehetetlent.
import { PROBA, ESTE, csomag, ft } from './arak.js';
export function hatarszoveg(d = new Date()) {
  const n = d.getMonth() === 11 ? d.getDate() : 0, o = d.getHours();
  if (PROBA) return n && n <= 29 ? 'Ha december 29-ig megírod, szilveszterre kész a film.' : 'A film 1–2 napon belül kész.';
  if (n && n <= 29) return 'Ha december 29-ig megrendeled és kifizeted, szilveszterre kész a film.';
  if (n === 30 || (n === 31 && o < ESTE)) return `Ha ma este 6 előtt megrendeled, még ma elküldjük. Ennek a felára ${ft(csomag('koszonto').surgos)} vagy ${ft(csomag('tortenet').surgos)}.`;
  return 'A film a fizetés után 1–2 napon belül kész.';
}
