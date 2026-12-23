// Amit az egyik oldal átad a videókérésnek: { fo, alkalom, elso, mondat }
export function atad(o) { try { sessionStorage.setItem('atad', JSON.stringify(o)); } catch { } location.href = 'kerem.html'; }
export function atvett() { try { const o = JSON.parse(sessionStorage.getItem('atad') || 'null'); sessionStorage.removeItem('atad'); return o; } catch { return null; } }
