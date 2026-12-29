// Ce que rapporte le quiz du jour. Tout tient dans meta.rec ; ces fonctions rendent une nouvelle version, sans toucher à la page.
import { COLLECTIONS, PIECES, PREMIERES } from './collections.js';
import { DECORS } from './decors.js';
import { streakNow } from './game.js';
export const COFFRES = [3, 7, 14, 30], PLEIN = 5, JOKERS = 3;
/** fr couleurs déjà posées sur la relique en cours, got { relique: date }, v 3 : relique tirée parmi toutes (v 2 : parmi les six premières de chaque collection ; avant, col était la collection choisie), jk jokers, xp en plus, dec décors gagnés, box coffres à ouvrir, td décors à choisir (n ou r pour rare), opt les trois proposés, cf coffres déjà donnés dans la série */
export const rec = m => ({ fr: 0, got: {}, v: m.rec ? 1 : 3, jk: 0, xp: 0, dec: [], box: [], td: [], opt: [], cf: null, ...m.rec });
/** La relique que complètent les couleurs, tirée au hasard dans toutes les collections. Le tirage dépend de ce qui est déjà gagné : il ne bouge donc pas d'un écran ou d'un appareil à l'autre. */
export const cible = r => {
  if (r.v < 2 && r.fr) return ancienne(r); const libre = l => l.filter(p => !r.got[p.id]), vieux = r.v < 3 && r.fr ? libre(PREMIERES) : [], l = vieux.length ? vieux : libre(PIECES); let h = 2166136261;
  for (const c of Object.entries(r.got).sort().join()) h = Math.imul(h ^ c.charCodeAt(), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return l[(h >>> 0) % l.length] || null;
};
/** Une relique commencée avant le tirage au hasard garde ses couleurs */
const ancienne = r => { const libre = c => COLLECTIONS[c].r.slice(0, 6).find(x => !r.got[x.id]); for (let i = 0; i < COLLECTIONS.length; i++) { const x = libre(((r.col || 0) + i) % COLLECTIONS.length); if (x) return x; } return null; };
/** Ajoute des couleurs. Cinq font une relique, le surplus commence la suivante, et chaque relique offre un décor au choix. Collections finies : un décor seul. */
export function assemble(r, n, day) {
  r = { ...r, got: { ...r.got }, td: [...r.td], v: r.fr ? r.v : 3, fr: r.fr + n }; const won = [];
  while (r.fr >= PLEIN) { const x = cible(r); r.fr -= PLEIN; if (x) { r.got[x.id] = day; won.push(x.id); } r.v = 3; r.td.push('n'); }
  return [r, won];
}
/** Fin du quiz : une couleur par bonne réponse. Un sans-faute finit donc toujours une relique, et donne un joker. */
export function gagne(r, ok, day) {
  const jk = ok >= 5 && r.jk < JOKERS ? 1 : 0, [n, won] = assemble(r, ok, day);
  return [{ ...n, jk: n.jk + jk }, { fr: ok, jk, won, dec: n.td.length - r.td.length }];
}
const before = (day, n) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** Range les coffres mérités par la série. Après 30 jours, un nouveau tour commence. Un coffre reçu attend d'être ouvert, même si la série s'arrête. */
export function coffres(meta, day) {
  const r = rec(meta), s = streakNow(meta, day); if (!s) return r;
  const k = `${before(meta.days.at(-1), s - 1)}|${(s - 1) / 30 | 0}`, had = r.cf?.k === k ? r.cf.n : [], neu = COFFRES.filter(n => n <= (s - 1) % 30 + 1 && !had.includes(n));
  return neu.length ? { ...r, box: [...r.box, ...neu], cf: { k, n: [...had, ...neu] } } : r;
}
/** Prochain coffre : { n, dans } en jours de quiz */
export const prochain = s => { const p = s ? (s - 1) % 30 + 1 : 0, n = COFFRES.find(n => n > p) || COFFRES[0]; return { n, dans: n > p ? n - p : n + 30 - p }; };
export function ouvre(r, n, day) {
  r = { ...r, got: { ...r.got }, td: [...r.td], box: r.box.filter((x, i) => i !== r.box.indexOf(n)) }; let won = [], fr = 0, jk = 0, xp = 0, dec = 0;
  if (n === 3) { fr = 1; xp = 30; } if (n === 7) fr = 2; if ((n === 7 || n === 14) && r.jk < JOKERS) jk = 1; if (n === 14) dec = 1;
  if (n === 30) { dec = 1; const x = cible(r); if (x) { r.got[x.id] = day; won.push(x.id); r.v = 3; } else dec = 2; }
  if (dec) r.td.push(n === 30 ? 'r' : 'n', ...(dec > 1 ? ['n'] : [])); r.jk += jk; r.xp += xp; const [q, w] = assemble(r, fr, day); return [q, { fr, jk, xp, dec: dec + q.td.length - r.td.length, won: [...won, ...w] }];
}
/** Trois décors au choix, de familles différentes si possible. Les rares viennent d'abord des coffres de 30 jours. Vide : tout est gagné. */
export function propose(r, rnd = Math.random) {
  const libre = DECORS.filter(d => !r.dec.includes(d.id)), rare = r.td[0] === 'r', first = libre.filter(d => d.x === rare), mix = l => l.map(d => [rnd(), d]).sort((a, b) => a[0] - b[0]).map(x => x[1]), l = [...mix(first), ...mix(libre.filter(d => d.x !== rare))], out = [];
  for (const d of [...first.length ? l.slice(0, first.length) : l]) if (out.length < 3 && !out.some(o => o.k === d.k)) out.push(d);
  for (const d of l) if (out.length < 3 && !out.includes(d)) out.push(d);
  return out.map(d => d.id);
}
export const prend = (r, id) => ({ ...r, dec: [...r.dec, id], td: r.td.slice(1), opt: [] });
export const total = PIECES.length;
