// Quêtes du jour : 3 petites missions, les mêmes pour tout le monde un jour donné, qui changent à minuit
// (heure de Paris). Tout est calculé dans le navigateur à partir de ce que le site garde déjà. Aucun gain réel.

import { todayNumber } from './day';
import { getFavorites } from './favorites';
import { addXp } from './xp';
import { addCoins, COIN } from './wallet';

/* ---------- Pages visitées aujourd'hui (pour les quêtes d'exploration) ---------- */
const VISITS = 'holocote.visits.v1';
interface Visits { day: number; pages: string[]; cards: string[] }

function readVisits(): Visits {
  const day = todayNumber();
  try {
    const v = JSON.parse(localStorage.getItem(VISITS) || 'null') as Visits | null;
    if (v && v.day === day && Array.isArray(v.pages) && Array.isArray(v.cards)) return v;
  } catch { /* rien */ }
  return { day, pages: [], cards: [] };
}

/** Note la page courante (appelé par la mise en page sur chaque page). */
export function recordVisit(path: string, cardKey?: string) {
  const v = readVisits();
  const page = path.replace(/\/+$/, '').split('/').pop() || 'accueil';
  let changed = false;
  if (!v.pages.includes(page)) { v.pages.push(page); changed = true; }
  if (cardKey && !v.cards.includes(cardKey)) { v.cards.push(cardKey); changed = true; }
  if (!changed) return;
  try { localStorage.setItem(VISITS, JSON.stringify(v)); } catch { /* rien */ }
  window.dispatchEvent(new CustomEvent('holocote:progress'));
}

/* ---------- Quêtes ---------- */
export interface Reward { xp: number; coins: number }
export interface Quest { id: string; title: string; hint: string; href: string; goal: number; value: number; done: boolean; reward: Reward; claimed: boolean }
type Def = { id: string; title: string; hint: string; href: string; goal: number; value: () => number };

const isToday = (t: number) => todayNumber(new Date(t)) === todayNumber();

function defs(): Def[] {
  const v = readVisits();
  let scans = 0;
  try { const h = JSON.parse(localStorage.getItem('holocote.scans.v1') || '[]'); scans = Array.isArray(h) ? h.filter((x) => x && typeof x.at === 'number' && isToday(x.at)).length : 0; } catch { /* rien */ }
  return [
    { id: 'fav', title: 'Ajoute une carte à tes favoris', hint: 'L’étoile sur la fiche d’une carte.', href: '/#recherche', goal: 1, value: () => getFavorites().filter((f) => isToday(f.addedAt)).length },
    { id: 'cards3', title: 'Consulte 2 fiches de cartes', hint: 'Cherche tes Pokémon préférés.', href: '/#recherche', goal: 2, value: () => v.cards.length },
    { id: 'market', title: 'Jette un œil au Marché', hint: 'Les cartes qui montent et qui baissent.', href: '/marche/', goal: 1, value: () => (v.pages.includes('marche') ? 1 : 0) },
    { id: 'deals', title: 'Regarde les Opportunités', hint: 'Les cartes peut-être bonnes à guetter.', href: '/opportunites/', goal: 1, value: () => (v.pages.includes('opportunites') ? 1 : 0) },
    { id: 'scan', title: 'Scanne une carte', hint: 'Une photo suffit.', href: '/scanner/', goal: 1, value: () => scans },
  ];
}

/** Récompense de chaque quête, en XP et en Éclats. */
const REWARDS: Record<string, Reward> = {
  fav: { xp: 60, coins: 30 }, cards3: { xp: 55, coins: 30 }, market: { xp: 45, coins: 25 }, deals: { xp: 45, coins: 25 }, scan: { xp: 80, coins: 40 },
};
export const CHEST_XP = 80;
export const CHEST_COINS = 60;

/** Trois quêtes parmi celles qui existent, tirées selon le jour (les mêmes pour tout le monde). */
function pickIds(n: number): string[] {
  const pool = defs().map((d) => d.id);
  let x = (n * 2654435761) >>> 0;
  const rnd = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 4294967296; };
  return Array.from({ length: 3 }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
}

export function todayQuests(): Quest[] {
  const all = defs();
  return pickIds(todayNumber()).map((id) => {
    const d = all.find((x) => x.id === id)!;
    const value = Math.min(d.goal, d.value());
    return { id: d.id, title: d.title, hint: d.hint, href: d.href, goal: d.goal, value, done: value >= d.goal, reward: REWARDS[d.id] ?? { xp: 30, coins: 15 }, claimed: claims().ids.includes(d.id) };
  });
}

/* ---------- Récompenses à récupérer ---------- */
const CLAIM = 'holocote.qclaim.v1';
interface Claims { day: number; ids: string[]; chest: boolean }
function claims(): Claims {
  const day = todayNumber();
  try {
    const c = JSON.parse(localStorage.getItem(CLAIM) || 'null') as Claims | null;
    if (c && c.day === day && Array.isArray(c.ids)) return { day, ids: c.ids, chest: !!c.chest };
  } catch { /* rien */ }
  return { day, ids: [], chest: false };
}
const saveClaims = (c: Claims) => { try { localStorage.setItem(CLAIM, JSON.stringify(c)); } catch { /* rien */ } };

export const rewardText = (r: Reward) => `+${r.xp} XP + ${r.coins} ${COIN}`;

/** Récupère la récompense d'une quête terminée. Renvoie un message, ou null si rien à récupérer. */
export function claimQuest(id: string): { xp: number; coins: number } | null {
  const q = todayQuests().find((x) => x.id === id);
  if (!q || !q.done || q.claimed) return null;
  const c = claims();
  c.ids = [...c.ids, id];
  saveClaims(c);
  const xp = q.reward.xp;
  addXp(xp);
  addCoins(q.reward.coins, `Quête : ${q.title}`);
  return { xp, coins: q.reward.coins };
}

/** Coffre du jour : disponible quand les 3 récompenses sont récupérées. */
export function chestState(): 'locked' | 'ready' | 'open' {
  const c = claims();
  if (c.chest) return 'open';
  const q = todayQuests();
  return q.every((x) => x.claimed) ? 'ready' : 'locked';
}
export function openChest(): { xp: number; coins: number } | null {
  if (chestState() !== 'ready') return null;
  const c = claims();
  c.chest = true;
  saveClaims(c);
  const xp = CHEST_XP;
  addXp(xp);
  addCoins(CHEST_COINS, 'Coffre du jour');
  return { xp, coins: CHEST_COINS };
}
export function claimedCount(): number { return claims().ids.length; }

/** Nombre de récompenses à récupérer (quêtes finies non récupérées + coffre prêt). */
export function pendingRewards(): number {
  return todayQuests().filter((x) => x.done && !x.claimed).length + (chestState() === 'ready' ? 1 : 0);
}
/* ---------- Jours où toutes les quêtes ont été terminées ---------- */
const DONE = 'holocote.quests.v1';
export function questDays(): number[] {
  try { const v = JSON.parse(localStorage.getItem(DONE) || '[]'); return Array.isArray(v) ? v.filter((n) => typeof n === 'number') : []; } catch { return []; }
}
/** À appeler après chaque changement : retient le jour si les 3 quêtes sont faites. Renvoie true si c'est nouveau. */
export function checkQuestsDone(): boolean {
  const q = todayQuests();
  if (!q.every((x) => x.done)) return false;
  const days = questDays();
  const n = todayNumber();
  if (days.includes(n)) return false;
  try { localStorage.setItem(DONE, JSON.stringify([...days, n].slice(-400))); } catch { /* rien */ }
  return true;
}
