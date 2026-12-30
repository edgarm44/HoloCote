// Pseudo de l'utilisateur : gardé dans le navigateur uniquement, jamais envoyé.

const KEY = 'holocote.pseudo.v1';

export function getPseudo(): string {
  try { return (localStorage.getItem(KEY) || '').slice(0, 20) || 'Toi'; } catch { return 'Toi'; }
}
export function setPseudo(p: string) {
  try { localStorage.setItem(KEY, p.trim().slice(0, 20)); } catch { /* rien */ }
}
