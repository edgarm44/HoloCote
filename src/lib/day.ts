// Jour courant à Paris (change à minuit, heure française) : sert aux quêtes et au coffre du jour.

const EPOCH = Date.UTC(2026, 9, 18); // n° 1 = 18 octobre 2026

/** Date du jour à Paris (la carte change à minuit, heure française). */
function parisParts(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const o: Record<string, number> = {};
  for (const p of f.formatToParts(d)) if (p.type !== 'literal') o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour % 24, mi: o.minute, s: o.second };
}
export function todayNumber(d = new Date()): number {
  const p = parisParts(d);
  return Math.floor((Date.UTC(p.y, p.m - 1, p.d) - EPOCH) / 864e5) + 1;
}
export function msToMidnight(d = new Date()): number {
  const p = parisParts(d);
  return ((23 - p.h) * 3600 + (59 - p.mi) * 60 + (60 - p.s)) * 1000;
}
