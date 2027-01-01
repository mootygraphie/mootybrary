// Les cycles connus : reconnaît un livre à son titre et à son auteur, donne son cycle, son numéro et son titre au propre.
import { norm, segs, owned } from './lib.js';
// Cycle|nom de l'auteur|tomes dans l'ordre (de parution). « ~ » : autre écriture, remise au propre ; « = » : autre titre du même livre, gardé tel quel ; « @ » : auteur, s'il change en cours de cycle. « + » après le nom : la liste s'arrête avant la fin du cycle. Seulement des ordres sûrs.
const RAW = `Dune|herbert|Dune;Le Messie de Dune=Dune Messiah;Les Enfants de Dune;L'Empereur-Dieu de Dune;Les Hérétiques de Dune;La Maison des mères
Robots|asimov|Les Robots~Robots=I, Robot;Un défilé de robots;Les Cavernes d'acier;Face aux feux du soleil;Les Robots de l'aube;Les Robots et l'Empire;Nous les robots=The Complete Robot
Empire|asimov|Tyrann=Poussière d'étoiles;Les Courants de l'espace;Cailloux dans le ciel
Fondation|asimov|Fondation=Foundation;Fondation et Empire;Seconde Fondation;Fondation foudroyée;Terre et Fondation;Prélude à Fondation;L'Aube de Fondation
Silo|howey|Silo=Wool;Silo Origines~Origines;Silo Générations~Générations
Wayward Pines|crouch|Révélation=Wayward Pines=Pines;Rébellion=Wayward;Destruction=The Last Town
Hypérion|simmons|Hypérion;La Chute d'Hypérion;Endymion;L'Éveil d'Endymion
Trilogie de la Conurb|gibson|Neuromancien;Comte Zéro;Mona Lisa s'éclate
Le Problème à trois corps|liu|Le Problème à trois corps;La Forêt sombre;La Mort immortelle
Le Guide du voyageur galactique|adams,colfer|Le Guide du voyageur galactique=H2G2;Le Dernier Restaurant avant la fin du monde;La Vie, l'Univers et le Reste;Salut, et encore merci pour le poisson;Globalement inoffensive;Encore une chose...@Eoin Colfer
The Expanse|corey|L'Éveil du Léviathan;La Guerre de Caliban;La Porte d'Abaddon;Les Feux de Cibola;Les Jeux de Némésis;Les Cendres de Babylone;Le Soulèvement de Persépolis;La Colère de Tiamat;La Chute du Léviathan
Ender+|card|La Stratégie Ender;La Voix des morts;Xénocide;Les Enfants de l'esprit
Les Voyageurs|chambers|L'Espace d'un an;Libration;Archives de l'exode;La Galaxie vue du sol
Histoires de moine et de robot|chambers|Un psaume pour les recyclés sauvages;Une prière pour les cimes timides
Le Rempart Sud|vandermeer|Annihilation;Autorité;Acceptation;Absolution
Les Odyssées de l'espace|clarke|2001 : L'Odyssée de l'espace;2010 : Odyssée deux;2061 : Odyssée trois;3001 : L'Odyssée finale
Rama|clarke|Rendez-vous avec Rama;Rama II;Les Jardins de Rama;Rama révélé
Chronique du tueur de roi|rothfuss|Le Nom du vent;La Peur du sage
La Servante écarlate|atwood|La Servante écarlate;Les Testaments
MaddAddam|atwood|Le Dernier Homme;Le Temps du déluge;MaddAddam
Shining|king|Shining;Docteur Sleep
La Tour sombre|king|Le Pistolero;Les Trois Cartes;Terres perdues;Magie et Cristal;Les Loups de la Calla;Le Chant de Susannah;La Tour sombre;La Clé des vents
Bill Hodges|king|Mr. Mercedes;Carnets noirs;Fin de ronde
Millénium+|larsson,lagercrantz,smirnoff|Les Hommes qui n'aimaient pas les femmes;La Fille qui rêvait d'un bidon d'essence et d'une allumette;La Reine dans le palais des courants d'air;Ce qui ne me tue pas@David Lagercrantz;La Fille qui rendait coup pour coup@David Lagercrantz;La Fille qui devait mourir@David Lagercrantz;La Fille dans les serres de l'aigle@Karin Smirnoff
L'Assassin royal|hobb|L'Apprenti assassin;L'Assassin du roi;La Nef du crépuscule;Le Poison de la vengeance;La Voie magique;La Reine solitaire;Le Prophète blanc;La Secte maudite;Les Secrets de Castelcerf;Serments et Deuils;Le Dragon des glaces;L'Homme noir;Adieux et Retrouvailles
Le Fou et l'Assassin|hobb|Le Fou et l'Assassin;La Fille de l'assassin;En quête de vengeance;Le Retour de l'assassin;Sur les rives de l'art;Le Destin de l'assassin
Les Annales du Disque-monde+|pratchett|La Huitième Couleur;Le Huitième Sortilège;La Huitième Fille;Mortimer;Sourcellerie;Trois Sœurcières;Pyramides;Au guet !;Éric~Faust Éric;Les Zinzins d'Olive-Oued;Le Faucheur;Mécomptes de fées;Les Petits Dieux;Nobliaux et Sorcières;Le Guet des orfèvres;Accros du roc;Les Tribulations d'un mage en Aurient;Masquarade;Pieds d'argile;Le Père Porcher;Va-t-en-guerre;Le Dernier Continent;Carpe Jugulum;Le Cinquième Éléphant;La Vérité;Procrastination
Le Seigneur des anneaux|tolkien|La Communauté de l'anneau=La Fraternité de l'anneau;Les Deux Tours;Le Retour du roi
La Passe-miroir|dabos|Les Fiancés de l'hiver;Les Disparus du Clairdelune;La Mémoire de Babel;La Tempête des échos
À la croisée des mondes|pullman|Les Royaumes du Nord;La Tour des anges;Le Miroir d'ambre
Harry Potter|rowling|Harry Potter à l'école des sorciers;Harry Potter et la Chambre des secrets;Harry Potter et le Prisonnier d'Azkaban;Harry Potter et la Coupe de feu;Harry Potter et l'Ordre du phénix;Harry Potter et le Prince de sang-mêlé;Harry Potter et les Reliques de la Mort
Hunger Games|collins|Hunger Games=The Hunger Games;L'Embrasement;La Révolte;La Ballade du serpent et de l'oiseau chanteur;Lever de soleil sur la moisson
Les Fourmis|werber|Les Fourmis;Le Jour des fourmis;La Révolution des fourmis
Le Vieil Homme et la guerre|scalzi|Le Vieil Homme et la guerre;Les Brigades fantômes;La Dernière Colonie;Zoé;Humanité divisée;La Fin de tout;Une paix si fragile
La Trilogie martienne|robinson|Mars la rouge;Mars la verte;Mars la bleue
Les Livres de la Terre fracturée|jemisin|La Cinquième Saison;La Porte de cristal;Les Cieux pétrifiés
Dans la toile du temps+|tchaikovsky|Dans la toile du temps;Dans les profondeurs du temps;Dans le berceau du temps
Takeshi Kovacs|morgan|Carbone modifié;Anges déchus;Furies déchaînées
Métro|glukhovsky|Métro 2033;Métro 2034;Métro 2035
Fils-des-brumes|sanderson|L'Empire ultime;Le Puits de l'ascension;Le Héros des siècles
Le Cimetière des livres oubliés|zafon|L'Ombre du vent;Le Jeu de l'ange;Le Prisonnier du ciel;Le Labyrinthe des esprits
Les Enfants du désastre|lemaitre|Au revoir là-haut;Couleurs de l'incendie;Miroir de nos peines
Le Siècle|follett|La Chute des géants;L'Hiver du monde;Aux portes de l'éternité
Jurassic Park|crichton|Jurassic Park;Le Monde perdu
Player One|cline|Player One=Ready Player One;Player Two=Ready Player Two
Spin|wilson|Spin;Axis;Vortex
Les Trois Mousquetaires|dumas|Les Trois Mousquetaires;Vingt ans après;Le Vicomte de Bragelonne`;
const TABLE = new Map(); // cycle -> { cy, who noms d'auteur, t [titres], by [auteur ou rien], plus }
const BY = new Map(); // nom d'auteur -> [{ k titre cherché, cy, cn, t titre au propre ou null }]
for (const l of RAW.split('\n')) {
  const [cyp, who, tomes] = l.split('|'), cy = cyp.replace(/\+$/, ''), c = { cy, who: who.split(','), t: [], by: [], plus: cyp !== cy }; TABLE.set(cy, c);
  tomes.split(';').forEach((x, i) => { const [y, by] = x.split('@'), [t, ...alt] = y.split(/(?=[~=])/); c.t.push(t); c.by.push(by); for (const [n, clean] of [[t, t], ...alt.map(a => [a.slice(1), a[0] === '~' ? t : null])]) for (const w of who.split(',')) BY.set(w, [...(BY.get(w) || []), { k: norm(n), cy, cn: i + 1, t: clean }]); });
}
const N = '(\\d{1,3}(?:[.,]5)?|[IVX]+)', VOL = '(?:tome|volume|vol\\.?|livre|t\\.?|#|n°)', num = s => /^\d/.test(s) ? +s.replace(',', '.') : [...s.toUpperCase()].reduce((n, c, i, l) => { const v = { I: 1, V: 5, X: 10 }; return n + (v[l[i + 1]] > v[c] ? -v[c] : v[c]); }, 0);
const SAID = new RegExp(`(?:^|[\\s,(–—:-])${VOL}\\s*${N}(?![\\p{L}\\d])`, 'iu'), IN = new RegExp(`^([^(]+?)\\s*\\(([^()]+?)[\\s,–—:-]+${VOL}\\s*${N}\\)$`, 'iu'), OUT = new RegExp(`^(.+?)[\\s,(–—:-]+${VOL}\\s*${N}\\)?(?:\\s*[:–—.,-]\\s*(.+))?$`, 'iu');
const nu = s => s.replace(/^(le|la|les|l) /, '');
const DUST = /\b(cycle|cantos|saga|serie|edition|editions|collection|french|folio|pocket|roman|poche)\b/, BOX = /\b(integrales?|coffrets?|trilogie|tomes|volumes)\b/;
/** Cycle, numéro et titre au propre d'un livre, ou null. D'abord les cycles connus, sinon ce que dit le titre lui-même (« Cycle, tome 2 : Titre »). `t` manque si le titre n'a pas à changer. */
export function saga(b) {
  const raw = String(b.t || '').trim(), full = norm(raw), S = segs(raw), who = norm(b.a).split(' '), said = raw.match(SAID), n = said && num(said[1]); if (!full || BOX.test(full.replace('trilogie martienne', '').replace('trilogie de la conurb', ''))) return null;
  const out = (cy, cn, t) => ({ cy, cn, ...(t && t !== raw ? { t } : {}) });
  // Tous les morceaux du titre, seuls ou réunis, du plus long au plus court
  const L = who.flatMap(w => BY.get(w) || []), runs = []; for (let i = 0; i < S.length; i++) for (let j = S.length; j > i; j--) runs.push([S.slice(i, j).join(' '), i, j]);
  runs.sort((x, y) => (y[2] - y[1]) - (x[2] - x[1])); let hits = [];
  const exact = L.find(e => e.k === full); if (exact) hits = [{ e: exact, i: 0, j: S.length }];
  else for (const [k, i, j] of runs) for (const e of L) if (e.k === k && !hits.some(h => h.i <= i && h.j >= j)) hits.push({ e, i, j });
  const name = e => norm(e.cy) === e.k, own = hits.filter(h => !name(h.e)); if (own.length) hits = own;
  if (hits.length && hits.every(h => h.e.cn === hits[0].e.cn && h.e.cy === hits[0].e.cy)) {
    const { e } = hits[0], in1 = x => hits.some(h => x >= h.i && x < h.j), rest = S.filter((s, x) => !in1(x) && nu(s) !== nu(norm(e.cy)) && !DUST.test(s) && !s.split(' ').every(w => who.includes(w)));
    if (rest.length) return own.length ? out(e.cy, e.cn) : null; // un livre inconnu du cycle, ou un titre qui en dit plus
    if (n != null && n !== e.cn && hits.length === 1) { if (name(e)) return out(e.cy, n); if (e.cn === 1) return null; } // « Fondation, tome 2 » ; « Hypérion, tome 2 » est un volume coupé en deux
    return out(e.cy, e.cn, e.t);
  }
  if (hits.length) return null;
  const clean = s => s.replace(/\s*\((?:french edition|édition française)\)/i, '').trim(), ok = cy => /\p{L}/u.test(cy) && !/[:(–—]|\s-\s/.test(cy) && norm(cy) !== norm(b.a), m = clean(raw).match(IN); if (m && ok(m[2])) return out(m[2].trim(), num(m[3]), m[1].trim());
  const o = clean(raw).match(OUT); if (!o || !ok(o[1])) return null; const t = o[3]?.trim(), real = t && segs(t).length && /^[^()]+$/.test(t) && !/\b(partie|edition)\b/.test(norm(t)); return out(o[1].trim(), num(o[2]), real ? t : null);
}
/** Range un livre dans son cycle, sans toucher à ce qui a été saisi à la main. L'ancien titre est gardé dans `t0`. Rend true si le livre a changé. `cz` : 1 rangé tout seul, -1 repris à la main, plus jamais touché. */
export function classe(b, books) {
  if (b.cz) return false; const s = saga(b); if (!s) return false; const k = norm(s.cy);
  if (!b.cy) { b.cy = books.find(x => x !== b && x.cy && (racine(x.cy) === racine(s.cy) || !x.cz && norm(saga(x)?.cy) === k))?.cy || s.cy; b.cn = s.cn; }
  if (s.t && !books.some(x => x !== b && x.id !== b.id && norm(x.t) === norm(s.t) && norm(x.a) === norm(b.a))) { b.t0 = b.t; b.t = s.t; }
  b.cz = 1; return true;
}
/** Le nom d'un cycle sans article ni « cycle de » : « Le cycle des robots », « Les Robots » et « Robots » sont le même */
export const racine = s => norm(s).replace(/^(le |la |les |l )?(cycle|saga|serie|trilogie) (de la |de l |des |du |de |d )?/, '').replace(/^(le|la|les|l) /, '');
/** Reprend ce qui a été rangé avant une correction de la liste, et réunit les écritures d'un même cycle. Rend les livres changés. */
export function retouche(books) {
  const out = new Set(), noms = new Map();
  for (const b of books) if (b.cz === 1 && b.cn === 1 && norm(b.t) === 'nous les robots' && norm(b.a).includes('asimov')) { b.cn = 7; out.add(b); }
  for (const b of books) if (b.cy) { const k = racine(b.cy); noms.set(k, [...(noms.get(k) || []), b]); }
  for (const [k, g] of noms) { const l = [...new Set(g.map(b => b.cy))]; if (l.length < 2) continue; const n = c => g.filter(b => b.cy === c).length, cy = l.find(c => TABLE.has(c)) || [...TABLE.keys()].find(c => racine(c) === k) || l.sort((x, y) => n(y) - n(x))[0]; for (const b of g) if (b.cy !== cy) { b.cy = cy; out.add(b); } }
  return [...out];
}
const memo = new Map(), dit = b => { const k = b.t + '|' + b.a; if (!memo.has(k)) memo.set(k, saga(b)); return memo.get(k); };
/** Les cycles commencés (un livre au moins lu, en cours ou dans la PAL), de A à Z, avec leurs tomes dans l'ordre : { n, b } pour un livre rangé, envies comprises, { n, m } pour un tome qui manque. `m` n'a pas de titre quand le cycle n'est pas dans la liste et qu'il y a juste un trou dans les numéros. */
export function series(books) {
  const G = new Map(), at = new Map(), chez = b => b.st !== 'wish';
  for (const b of books) { if (b.cy) { const k = racine(b.cy); G.set(k, [...(G.get(k) || []), b]); } const s = dit(b); if (s && TABLE.has(s.cy)) { const k = s.cy + '|' + s.cn; at.set(k, [...(at.get(k) || []), b]); } }
  return [...G.values()].filter(g => g.some(chez)).map(g => {
    const cy = g[0].cy, sien = (c, b) => c.who.some(w => norm(b.a).split(' ').includes(w)), T = [...TABLE.values()].find(c => g.some(b => sien(c, b) && (racine(c.cy) === racine(b.cy) || dit(b)?.cy === c.cy))), l = [], mis = new Set(), put = (b, n) => { if (mis.has(b)) return; mis.add(b); l.push({ n: b.cy && racine(b.cy) === racine(cy) ? b.cn ?? n : n, b }); };
    if (T) {
      const nom = who => g.find(b => norm(b.a).split(' ').includes(who))?.a;
      T.t.forEach((t, i) => { const n = i + 1, own = [...(at.get(T.cy + '|' + n) || []), ...g.filter(b => b.cn === n && dit(b)?.cy !== T.cy)]; own.forEach(b => put(b, n)); if (!own.length && !books.some(b => owned(b, { t, a: T.by[i] || T.who[0] }))) l.push({ n, m: { t, a: T.by[i] || nom(T.who[0]) || g[0].a, cy, cn: n } }); });
    }
    g.forEach(b => put(b, b.cn)); const top = Math.max(0, ...g.map(b => b.cn || 0)); if (!T && top < 60) for (let n = 1; n < top; n++) if (!g.some(b => b.cn === n)) l.push({ n, m: { a: g[0].a, cy, cn: n } });
    const has = new Set(l.filter(x => x.b && chez(x.b)).map(x => x.n ?? x.b)).size;
    return { cy, l: l.sort((x, y) => (x.n ?? Infinity) - (y.n ?? Infinity) || 0), has, all: T && !T.plus ? Math.max(T.t.length, new Set(l.map(x => x.n ?? x.b)).size) : 0 };
  }).sort((x, y) => x.cy.localeCompare(y.cy, 'fr', { sensitivity: 'base', numeric: true }));
}
/** Parmi des résultats de recherche, celui qui est bien ce tome, en français et avec une couverture */
export const leTome = (l, m) => l.find(r => r.cover && (!r.lg || r.lg === 'fr') && (s => s && s.cn === m.cn && dit(m) && s.cy === dit(m).cy)(saga({ t: r.tn || r.t, a: r.a })));
