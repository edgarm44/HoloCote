// Succès : badges débloqués en explorant le site. Calculés à partir de ce que le
// navigateur garde déjà (favoris, quêtes, scans). Aucun gain réel, rien n'est envoyé.

import { countFavorites } from './favorites';
import { questDays } from './quests';
import { addCoins } from './wallet';

export type BadgeGroup = 'Quêtes' | 'Explorer';
export interface Badge { id: string; group: BadgeGroup; name: string; hint: string; icon: string; got: boolean; progress?: [number, number]; reward: number; claimed: boolean }

const num = (k: string, f: (v: unknown) => number): number => {
  try { return f(JSON.parse(localStorage.getItem(k) || 'null')); } catch { return 0; }
};

export function computeBadges(): Badge[] {
  const scans = num('holocote.scans.v1', (v) => (Array.isArray(v) ? v.length : 0));
  const favs = countFavorites();
  const qDays = questDays().length;
  let pseudo = '';
  try { pseudo = localStorage.getItem('holocote.pseudo.v1') || ''; } catch { /* rien */ }
  const saved = num('holocote.backup.v1', (v) => (typeof v === 'number' && v > 0 ? 1 : 0));

  let theme = '';
  try { theme = localStorage.getItem('holocote.theme.v1') || ''; } catch { /* rien */ }
  const claimed = claimedIds();
  const B = (id: string, group: BadgeGroup, icon: string, name: string, hint: string, value: number, goal: number): Badge =>
    ({ id, group, icon, name, hint, got: value >= goal, progress: goal > 1 ? [Math.min(value, goal), goal] : undefined, reward: rewardFor(id, goal), claimed: claimed.includes(id) });

  return [
    B('q1', 'Quêtes', 'Q', 'Aventurier', 'Termine les 3 quêtes d’un jour', qDays, 1),
    B('q7', 'Quêtes', 'Q7', 'Héros du quotidien', 'Quêtes terminées 7 jours', qDays, 7),
    B('q30', 'Quêtes', 'Q30', 'Légende', 'Quêtes terminées 30 jours', qDays, 30),
    B('pseudo', 'Explorer', '@', 'Enchanté', 'Choisis ton pseudo dans Compte', pseudo.trim() ? 1 : 0, 1),
    B('scan', 'Explorer', 'SC', 'Premier scan', 'Scanne une carte', scans, 1),
    B('fav', 'Explorer', '★', 'Fan', '5 cartes en favoris', favs, 5),
    B('save', 'Explorer', 'SV', 'Prévoyant', 'Sauvegarde ta progression dans Compte', saved, 1),
    B('scan10', 'Explorer', 'S10', 'Scanner confirmé', 'Scanne 10 cartes', scans, 10),
    B('fav20', 'Explorer', '20★', 'Super fan', '20 cartes en favoris', favs, 20),
    B('palette', 'Explorer', 'TH', 'Changement de décor', 'Choisis un thème de couleur dans Compte', theme && theme !== 'neon' ? 1 : 0, 1),
  ];
}

const SEEN = 'holocote.badges.v1';

/** Badges débloqués depuis la dernière vérification (et les marque comme vus). */
export function newlyUnlocked(): Badge[] {
  const got = computeBadges().filter((b) => b.got);
  let seen: string[] | null = null;
  try { seen = JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch { /* rien */ }
  try { localStorage.setItem(SEEN, JSON.stringify(got.map((b) => b.id))); } catch { /* rien */ }
  if (!Array.isArray(seen)) return []; // première visite : on ne félicite pas pour l'existant
  return got.filter((b) => !seen!.includes(b.id));
}


/* ---------- Récompenses : des Éclats à récupérer pour chaque succès ---------- */
const CLAIM = 'holocote.badgeclaim.v1';
const BIG = new Set(['q30']);
/** Éclats offerts : plus le succès est difficile, plus c'est généreux. */
export function rewardFor(id: string, goal: number): number {
  if (BIG.has(id)) return 150;
  if (goal >= 100) return 100;
  if (goal >= 30) return 80;
  if (goal >= 10) return 50;
  if (goal >= 3) return 30;
  return 20;
}
function claimedIds(): string[] {
  try { const v = JSON.parse(localStorage.getItem(CLAIM) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
}
/** Récupère les Éclats d'un succès débloqué (une seule fois). Renvoie le nombre d'Éclats gagnés. */
export function claimBadge(id: string): number {
  const b = computeBadges().find((x) => x.id === id);
  if (!b || !b.got || b.claimed) return 0;
  try { localStorage.setItem(CLAIM, JSON.stringify([...claimedIds(), id])); } catch { return 0; }
  addCoins(b.reward, `Succès : ${b.name}`);
  return b.reward;
}
export function claimAllBadges(): number {
  const ids = computeBadges().filter((b) => b.got && !b.claimed).map((b) => b.id);
  return ids.reduce((t, id) => t + claimBadge(id), 0);
}
export const unclaimedCount = () => computeBadges().filter((b) => b.got && !b.claimed).length;
