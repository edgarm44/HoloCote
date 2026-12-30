// Expérience (XP), gardée dans le navigateur. Rien n'a de valeur réelle.

const XP = 'holocote.xp.v1';

interface XpStore { total: number }

function read<T>(k: string, fallback: T): T {
  try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? { ...fallback, ...v } : fallback; } catch { return fallback; }
}
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* rien */ } };
const ping = () => window.dispatchEvent(new CustomEvent('holocote:progress'));

/** XP gagnée par les quêtes et coffres (les succès s'y ajoutent dans level.ts). */
export function storedXp(): number {
  const n = read<XpStore>(XP, { total: 0 }).total;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}
export function addXp(n: number) {
  write(XP, { total: storedXp() + Math.max(0, Math.round(n)) });
  ping();
}
