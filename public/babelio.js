// Passerelle avec Babelio. Il n'existe pas d'accès officiel : on lit le fichier de son export et on y renvoie par un lien.
// Colonnes de l'export : ISBN ; Titre ; Auteur (« Nom Prénom ») ; Editeur ; Date de publication ; Date d`entrée dans Babelio ; Statut ; Note
import { esc, norm, isbn13, bare, segs, owned, who } from './lib.js';

/** Le site est en Latin-1 : on lit en UTF-8 si le fichier est valide, sinon en Latin-1 */
export function texte(buf) { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { return new TextDecoder('windows-1252').decode(buf); } }
/** Tableau de cellules, guillemets doublés et retours à la ligne compris */
export function csv(txt) {
  const s = txt.replace(/^\uFEFF/, ''), l1 = s.split(/\r?\n/, 1)[0], sep = [';', ',', '\t'].sort((a, b) => l1.split(b).length - l1.split(a).length)[0], out = []; let row = [], c = '', q = false;
  const fin = () => { row.push(c); c = ''; }, ligne = () => { fin(); if (row.some(x => x.trim())) out.push(row); row = []; };
  for (let i = 0; i < s.length; i++) { const k = s[i]; if (q) { if (k !== '"') c += k; else if (s[i + 1] === '"') { c += k; i++; } else q = false; } else if (k === '"' && !c.trim()) { c = ''; q = true; } else if (k === sep) fin(); else if (k === '\n') ligne(); else if (k !== '\r') c += k; }
  ligne(); return out;
}
const ENT = { amp: '&', quot: '"', apos: '\'', lt: '<', gt: '>', nbsp: ' ' };
const net = s => String(s || '').replace(/&(#x?[\da-f]+|[a-z]+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m; }).replace(/\s+/g, ' ').trim();
const RANG = { lu: 'lu', lus: 'lu', 'en cours': 'cours', 'en cours de lecture': 'cours', 'a lire': 'pal', 'pense bete': 'wish' };
const PART = /^(le|la|les|du|des|van|von|der|den|ten|ter|mac|mc|saint|dos|di|da|del|el|al)$/, CHINE = /^(liu|wang|zhang|li|chen|mo|yu|cao|jin|gu|chi|hao)$/, sac = a => norm(a).split(' ').sort().join(' ');
/** « Herbert Frank » → « Frank Herbert ». Un auteur déjà connu (`noms`) garde son écriture. */
export function endroit(a, noms = new Map()) {
  const s = net(a); if (!s) return 'Auteur inconnu'; if (s.includes(',')) return who(s); const k = noms.get(sac(s)); if (k) return k; const w = s.split(' '); if (w.length < 2 || CHINE.test(norm(w[0]))) return s;
  let i = 1; while (i < w.length - 1 && PART.test(norm(w[i - 1]))) i++; return [...w.slice(i), ...w.slice(0, i)].join(' ');
}
export const annuaire = l => new Map(l.filter(b => b.a && !b.a.includes(',')).map(b => [sac(b.a), b.a]));
export const memeNom = (a, b) => sac(a) === sac(b);
/** Livres de l'export : [{ t, a, isbn, y, st, r, le }]. `st` vide : statut que l'appli n'a pas (abandonné…). null : ce n'est pas un export de Babelio. */
export function babelio(txt, connus = []) {
  const [h, ...rows] = csv(txt), at = f => (h || []).findIndex(x => f.test(norm(x))), C = { i: at(/^isbn/), t: at(/^titre/), a: at(/^auteur/), y: at(/publication|parution/), le: at(/entree/), st: at(/^statut/), r: at(/^note/) };
  if (C.t < 0 || C.a < 0 || C.st < 0) return null; const noms = annuaire(connus), v = (r, k) => C[k] < 0 ? '' : net(r[C[k]]);
  return rows.map(r => { const y = +v(r, 'y').match(/\d{4}/)?.[0], n = Math.round(parseFloat(v(r, 'r').replace(',', '.')) * 2) / 2; return { t: v(r, 't'), a: endroit(v(r, 'a'), noms), isbn: isbn13(v(r, 'i')), y: y > 1450 && y <= new Date().getFullYear() + 1 ? y : null, st: RANG[norm(v(r, 'st'))] || '', r: n > 0 && n <= 5 ? n : 0, le: v(r, 'le').match(/^(?:19|20)\d\d-\d\d-\d\d/)?.[0] || '' }; }).filter(b => b.t);
}
const tome = b => b.cn ?? (+(norm(b.t).match(/\b(?:tome|livre|volume|vol|t) ?(\d+)\b/)?.[1] || norm(b.t).match(/ (\d{1,3})$/)?.[1]) || null);
/** 2 : le même livre. 1 : peut-être, à vérifier. 0 : un autre. Deux tomes d'une série sans titre propre ne se confondent pas. */
export function pareil(b, c) {
  if (b.isbn && b.isbn === c.isbn) return 2; const mots = x => norm(x).split(' ').filter(w => w.length > 2), A = mots(b.a), ok = A.some(w => mots(c.a).includes(w)), T = [b.t, b.t0].filter(Boolean), m = tome(b), n = tome(c), nu = segs(c.t).length < 2;
  if (ok && T.some(t => norm(t) === norm(c.t))) return 2; if (nu && m != null && n != null && m !== n) return 0;
  if (ok && T.some(t => bare(t)[0] === bare(c.t)[0]) && (!nu || m === n)) return 2; return owned(b, c) || owned(c, b) ? 1 : 0;
}
/** Compare l'export à la bibliothèque. neu : à ajouter ; maj : [livre, changements] ; doute : [livre du fichier, livre qui lui ressemble] ; deja : rien à changer ; hors : statut inconnu. */
export function trier(l, books) {
  const o = { neu: [], maj: [], doute: [], deja: 0, hors: 0 }, vus = new Set();
  for (const c of l) {
    if (!c.st) { o.hors++; continue; } if (o.neu.some(x => pareil(x, c) === 2)) { o.deja++; continue; }
    let b, d; for (const x of books) { const p = pareil(x, c); if (p === 2) { b = x; break; } if (p) d ||= x; }
    if (b) { const m = {}; if (c.st === 'lu' && (b.st === 'pal' || b.st === 'wish')) m.st = 'lu'; if (c.r && !b.r && (b.st === 'lu' || m.st)) m.r = c.r; if (Object.keys(m).length && !vus.has(b.id)) { vus.add(b.id); o.maj.push([b, m]); } else o.deja++; }
    else if (d) o.doute.push([c, d]); else o.neu.push(c);
  } return o;
}
/** Recherche de ce livre sur Babelio, dans un nouvel onglet. Leur page n'accepte qu'un formulaire envoyé en POST, en Latin-1 (vérifié le 1/1/2027 : une adresse avec le titre n'affiche rien). */
export const versBabelio = (b, bouton) => `<form class="vbab" action="https://www.babelio.com/recherche.php" method="post" target="_blank" rel="noopener" accept-charset="windows-1252"><input type="hidden" name="Recherche" value="${esc(`${b.t} ${who(b.a)}`)}">${bouton}</form>`;
