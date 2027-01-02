import { CATALOG, slug } from './data.js';
import { COVERS } from './covers.js';
import { babelio, memeNom, texte, trier, versBabelio } from './babelio.js';
import { affiche, az, cycle, deux, esc, norm, hash, isbn13, same, cultura, isCultura, owned, recommend, loved, fromAuthor, who, neat, gather, parts, duel, diet, sureYear, settle, possible, readEpub, clippings, surname, wishes, heard, asks, stats, isFr, epubText, blurb, plain } from './lib.js';
import { classe, saga, series, leTome, racine, retouche } from './cycles.js';
import * as C from './cover.js';
import * as G from './game.js';
import * as W from './gains.js';
import * as K from './collections.js';
import * as D from './decors.js';
import * as P from './pose.js';
import { reste, roue } from './roue.js';
import { THEMES, theme, icone, symboles, symbole, etape, PALIERS } from './themes.js';
import { incipit, excerpt, cutShort, misnamed, doubled } from './plot.js';
import { byAuthor, demoStore, fireStore, online, editions, byIsbn, apple, plots, themes, born } from './store.js';

const $ = s => document.querySelector(s), app = $('#app'), sheet = $('#sheet'), root = document.documentElement;
const LIVE = /\.(web\.app|firebaseapp\.com)$|^localhost$/.test(location.hostname);
let S, books = [], meta = { no: [] }, ready = false, guests = null; // guests : comptes activés, connus du seul propriétaire
const VIEW = 'mootyview', kept = (() => { try { return localStorage.getItem(VIEW); } catch { } })(); // l'affichage choisi reste après un rechargement
const VUES = ['vitrine', 'accordeon', 'mosaique', 'carrousel', 'journal', 'auteurs', 'cycles'], first = { couv: 'mosaique' }[kept] || kept;
const PILES = ['pile', 'mosaique', 'carrousel', 'auteurs'], PILE = 'mootypal', heap = (() => { try { return localStorage.getItem(PILE); } catch { } })();
const ui = { side: 'livre', tool: '', edit: false, rows: 2, pile: PILES.includes(heap) ? heap : 'pile', view: VUES.includes(first) ? first : 'vitrine', open: new Set(), q: '', sort: 'date', pal: false, find: false, mood: '', max: 1100, pick: null, pair: null, found: [], pub: null, back: null, wl: { on: [], k: 'prio', asc: false, n: 4 }, aff: null };
/** Filtres, tris et recherches : gardés d'une page et d'une visite à l'autre, jusqu'à ce qu'on les change ou les efface */
const TAMIS = 'mootyfiltres', retiens = () => { const { q, sort, pal, find, pq, wq, wsort, wl: { on, k, asc } } = ui; try { localStorage.setItem(TAMIS, JSON.stringify({ q, sort, pal, find, pq, wq, wsort, wl: { on, k, asc } })); } catch { } };
try {
  const o = JSON.parse(localStorage.getItem(TAMIS)) || {}, w = o.wl || {}, parmi = (l, v, d) => l.includes(v) ? v : d, mot = v => typeof v === 'string' ? v : '';
  Object.assign(ui, { q: mot(o.q), pq: mot(o.pq), wq: mot(o.wq), pal: o.pal === true, find: o.find === true, sort: parmi(['date', 'note', 'titre', 'couleur'], o.sort, 'date'), wsort: parmi(['date', 'titre', 'auteur'], o.wsort, 'date') });
  Object.assign(ui.wl, { on: [1, 2, 3].filter(n => w.on?.includes?.(n)), k: parmi(['prio', 'date', 'titre', 'auteur'], w.k, 'prio'), asc: w.asc === true });
} catch { }
/** Le filtre de ma liste, ou celui de la liste partagée que je regarde : l'un ne touche pas à l'autre */
const choixW = () => document.body.classList.contains('pub') ? ui.wp ||= { on: [], k: 'prio', asc: false, n: 4 } : ui.wl;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, today = () => iso(new Date());
const fr = s => s ? new Date(s + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const days = s => Math.max(0, Math.round((Date.now() - new Date(s + 'T12:00')) / 864e5));
const pl = (n, w) => `${n} ${w.split(' ').map(x => n > 1 ? x + 's' : x).join(' ')}`, dec = n => String(n).replace('.', ',');
const get = id => books.find(b => b.id === id), of = st => books.filter(b => b.st === st);
const tst = $('#toast'), toast = m => { const t = tst; t.textContent = m; ($('#mots') || (sheet.open ? sheet : document.body)).append(t); t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
const ST = { lu: 'Lu', cours: 'En cours', pal: 'PAL', wish: 'Souhait' }, PRIO = { 1: 'Un jour', 2: 'Envie', 3: 'Très envie' };
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const mot = d => `<svg class="mot" viewBox="0 0 72 72" aria-hidden="true"><path d="${d}"/></svg>`;
const M = { oracle: mot('M20 16h26v40H20zM46 20l10 3-9 36-14-3M33 27l2.500 6.500L42 36l-6.500 2.500L33 45l-2.500-6.500L24 36l6.500-2.500z'), blind: mot('M14 26h44v32H14zM36 26v32M14 40h44M36 26c-4-12-16-12-14-4 1 4 8 4 14 4 6 0 13 0 14-4 2-8-10-8-14 4'), duel: mot('M14 18h18v38H14zM40 14l18 4-8 38-18-4zM19 18v38'), lock: mot('M22 34h28v22H22zM27 34v-8a9 9 0 0 1 18 0v8M36 43v5') };
const I = { poster: ic('M5 3h14v18H5zM12 16V8M8.500 11.500 12 8l3.500 3.500'), ok: ic('M5 12.500l4.500 4.500L19 7'), share: ic('M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2'), accueil: ic('M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z'), film: ic('M4 5h16v14H4zM10 9l5 3-5 3z'), stats: ic('M5 20v-7M12 20V4M19 20v-10'), biblio: ic('M4 4h4v16H4zM10 4h4v16h-4zM16.500 5l3.500-1 2.500 15-3.500.700z'), pal: ic('M3 16h18v4H3zM5 11h15v4H5zM3 6h16v4H3z'), reliques: ic('M12 3 20 8v8l-8 5-8-5V8zM12 3v18M4 8l8 4 8-4'), souhaits: ic('M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z'), plus: ic('M12 5v14M5 12h14'), brush: ic('M12 3a9 9 0 1 0 0 18q3 0 2-3t3-3h2q2 0 2-3a9 9 0 0 0-9-9M8 9h.01M12 7h.01M16 9h.01M7 13h.01'), out: ic('M14 4h6v16h-6M10 8l-4 4 4 4M6 12h9'), find: ic('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5'), x: ic('M5 5l14 14M19 5 5 19'), shelf: ic('M4 4h3v12H4zM9 6h3v10H9zM14 5l3-.5 2 11-3 .500zM3 19h18'), grid: ic('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'), user: ic('M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21q0-7 8-7t8 7'), heart: ic('M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z'), aide: ic('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.600 2.200q-1.100.600-1.100 1.800M12 16.500h.01'), next: ic('M9 5l7 7-7 7'), cit: ic('M10 7Q5 8 5 14v3h5v-5H7.500M19 7q-5 1-5 7v3h5v-5h-2.500'), epub: ic('M6 3h9l4 4v14H6zM15 3v4h4M12.500 10v7M9.500 14.500l3 3 3-3'), pret: ic('M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 19q0-5 5-5 2 0 3.300.9M14 17h7M18 14l3 3-3 3'), caps: ic('M7 3h10M7 21h10M8 3v4q0 2.500 4 5-4 2.500-4 5v4M16 3v4q0 2.500-4 5 4 2.500 4 5v4'), date: ic('M4 6h16v14H4zM4 10.500h16M8.500 3.500V7M15.500 3.500V7M9 15l2 2 4-4'), sac: ic('M5 8h14l1 12H4zM9 10.500V7a3 3 0 0 1 6 0v3.500'), pen: ic('M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'), bin: ic('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'), send: ic('M4 12 20 4l-5 16-3.500-6.500zM11.500 13.500 20 4'), down: ic('M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14'), txt: ic('M5 6h14M5 10.500h14M5 15h9'), livre: ic('M12 6.500Q8.500 4 4 5v13q4.500-1 8 1.500 3.500-2.500 8-1.500V5q-4.500-1-8 1.500zM12 6.500v13'), avis: ic('M12 4l2.400 5 5.600.8-4 3.900 1 5.500-5-2.700-5 2.700 1-5.500-4-3.900 5.600-.8z'), bar: ic('M4 5v14M7.500 5v14M11 5v14M13 5v14M17 5v14M20 5v14'), cam: ic('M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z') };

/* ---------- couvertures ---------- */
const col = b => /^#[0-9a-f]{6}$/i.test(b.col || '') ? b.col : `hsl(${hash(b.id) % 360} 45% ${32 + hash(b.t) % 22}%)`;
const ink = b => { const m = (b.col || '').match(/^#(..)(..)(..)$/); if (!m) return '#fff'; const [r, g, l] = m.slice(1).map(x => parseInt(x, 16)); return r * .299 + g * .587 + l * .114 > 150 ? '#111' : '#fff'; };
const shots = new Map(), google = v => `https://books.google.com/books/content?id=${encodeURIComponent(v)}&printsec=frontcover&img=1&zoom=3`;
const src = (b, w = 600) => {
  if (b.shot && shots.has(b.id)) return shots.get(b.id); if (!LIVE && /^covers\/[\w-]+\.jpg$/.test(b.cover || '')) return b.cover;
  const k = COVERS[b.id] ? b.id : CATALOG.find(c => c.v !== undefined && same(c, b))?.id; if (!LIVE) return k ? `covers/${k}.jpg` : '';
  if (/^https:/.test(b.cover || '')) return sized(b.cover, w); const v = b.v || COVERS[k]?.[0]; return v ? sized(google(v) + (!b.v && COVERS[k]?.[2] || ''), w) : '';
};
// Couleur franche tirée de la couverture : c'est elle qui peint les aplats.
const flat = b => { const m = (b.col || '').match(/^#(..)(..)(..)$/); if (!m) return [hash(b.id) % 360, 46, 42]; const [R, g, l] = m.slice(1).map(x => parseInt(x, 16) / 255), M = Math.max(R, g, l), n = Math.min(R, g, l), d = M - n, L = (M + n) / 2, s = d ? d / (1 - Math.abs(2 * L - 1)) : 0; if (s < .13 || M < .12) return [258, 24, L > .6 ? 78 : 34]; const h = (M === R ? (g - l) / d + (g < l ? 6 : 0) : M === g ? (l - R) / d + 2 : (R - g) / d + 4) * 60; return [h, Math.max(52, Math.min(80, s * 115)), Math.max(33, Math.min(66, L * 108))]; };
// Palette de l'appli : violet nuit, noir, violet profond, lilas, blanc. Seules les couvertures sont en couleur.
/** Médaille ronde : l'anneau montre l'avancée */
const medl = (t, c = '') => `<i class="tm ${t.ok ? 'ok' : ''} ${c}" style="--v:${Math.min(100, t.v / t.m * 100)}%">${t.x ? '<b>?</b>' : `<svg class="rs" viewBox="0 0 64 64" aria-hidden="true">${t.s}</svg>`}</i>`;
/** Annonce les trophées qui viennent de tomber. La première fois, on note sans fêter. */
let chr; function cheer() {
  clearTimeout(chr); chr = setTimeout(() => {
    if (!ready) return; const ok = G.trophies(books, meta).filter(t => t.ok).map(t => t.n), old = meta.tro, neu = ok.filter(n => !old?.includes(n)); if (old && !neu.length) return;
    setMeta({ tro: [...(old || []), ...neu] }); if (old) toast(neu.length > 1 ? `${neu.length} nouveaux trophées : ${neu.join(', ')}` : `Nouveau trophée : ${neu[0]}`); if (tab() === 'reliques' && !sheet.open) render(true);
  }, 2600);
}
/** Case du quiz du jour : la roue, puis la note et le temps avant le prochain une fois joué, les questions qui restent sinon */
const FLAME = '<svg viewBox="0 0 22 26" aria-hidden="true"><path class="fl" d="M11.500 1c1 5 8.500 8 8.500 15a9 9 0 0 1-18 0c0-4 2-6 3.500-8 .5 2 1.500 3 2.500 3.500C8 7 9 3.500 11.500 1z"/><path fill="var(--p)" d="M11 14c.5 2.500 4 4 4 7a4 4 0 0 1-8 0c0-3 3-4 4-7z"/></svg>';
/** Symbole de la série : celui du thème, qui évolue avec les jours, sinon la comète choisie ou la flamme */
const serie = n => { const t = theme(meta); return t ? D.comete(t.s) || symbole(t.k, t.s, etape(n)) : D.comete(meta.deco?.c) || FLAME; };
function dayCard(lu) {
  const done = (meta.days || []).at(-1) === today(), q = !done && meta.dq?.d === today() && meta.dq.qs?.length ? meta.dq : null, n = G.streakNow(meta, today()), ok = meta.dayOk;
  const log = done ? meta.dayLog || Array.from({ length: 5 }, (_, i) => i < ok ? 'ok' : '') : q?.log || [], left5 = q ? Math.max(1, q.qs.length - q.i) : 5;
  const txt = done ? `${ok != null ? `<span class="dbig">${ok}<small>/ 5</small></span>` : '<strong class="dtx">Joué</strong>'}<span class="dclk">Prochain quiz dans <b id="dclk">${left()}</b></span>` : lu.length ? `${reste(left5)}<span class="dgo">${q ? 'Reprendre' : 'Jouer'}</span>` : '<strong class="dtx">Termine un livre pour débloquer les questions</strong>';
  return `<button class="daily" ${done ? 'disabled' : ''} data-act="daily"><span class="dtop"><b>Quiz du jour</b>${n ? `<span class="dser">${serie(n)}${pl(n, 'jour')} de suite</span>` : ''}</span>
    <span class="dmid">${roue(log, q ? q.i : -1)}<span class="dcol">${txt}</span></span></button>`;
}
/* ---------- récompenses du quiz du jour ---------- */
const nextBox = () => { const { dans } = W.prochain(G.streakNow(meta, today())); return dans > 1 ? `Prochain coffre dans ${dans} jours de quiz` : 'Un coffre au prochain quiz'; };
/** Ce qui attend un geste : un coffre à ouvrir, sinon un décor à choisir */
const attend = r => r.box.length ? ['coffre', `Ouvrir ${r.box.length > 1 ? `un des ${r.box.length} coffres` : 'le coffre'}`] : r.td.length ? ['choix', 'Choisir un décor'] : null;
/** Sous la case du quiz : la relique en cours d'assemblage, ou le coffre qui attend */
function lootRow() {
  const r = W.rec(meta), x = W.cible(r), a = attend(r);
  return `<button class="but" data-act="${a ? a[0] : 'go'}"${a ? '' : ' data-v="reliques"'}>${r.box.length ? K.coffre(r.box[0]) : r.td.length ? K.coffre(14, true) : x ? K.teinte(x, r.fr) : K.coffre(14)}<span><strong>${a ? a[1] : x ? esc(x.n) : 'Collections complètes'}</strong>${r.box.length ? `Coffre de ${r.box[0]} jours` : r.td.length ? `${pl(r.td.length, 'décor')} à prendre` : posees(r)}</span>${I.next}</button>`;
}
/** Coffres déjà mérités par la série en cours. Un peu après l'ouverture : la version du serveur est alors arrivée, on n'écrase pas celle d'un autre appareil. Les anciens fragments (jusqu'à 6) deviennent des couleurs. */
function rattrape() { const r = W.assemble(W.coffres(meta, today()), 0, today())[0]; if (r.box.length > W.rec(meta).box.length || r.fr !== W.rec(meta).fr) { setMeta({ rec: r }); if (!sheet.open) render(true); } }
const posees = r => `${pl(Math.min(r.fr, W.PLEIN), 'couleur')} sur ${W.PLEIN}`;
/** Pose les couleurs une à une sur la relique qui vient d'être affichée */
function colore() { const e = $('#sheet .pz[data-to]'); if (!e) return; let n = +e.dataset.from; const to = +e.dataset.to, pas = () => { if (!e.isConnected || n >= to) return; e.classList.replace('n' + n, 'n' + ++n); setTimeout(pas, 520); }; setTimeout(pas, 700); }
const peint = (x, from, to) => K.teinte(x, from, 'xl').replace('<span', `<span data-from="${from}" data-to="${to}"`).replace(`${from} couleurs sur`, `${to} couleurs sur`);
const jokers = n => n ? `${pl(n, 'joker')} en poche` : 'Aucun joker';
/** Les collections, en cartes comme les auteurs : celle de la relique en cours d'abord, puis les plus remplies */
const ouT = (r, k) => k.r.filter(q => r.got[q.id]).length, hexa = (r, x) => q => q === x ? K.teinte(q, r.fr) : K.iris(q, r.got[q.id] ? 4 : 0);
function collections() {
  const r = W.rec(meta), x = W.cible(r), a = attend(r), n = Object.keys(r.got).length, { dans: d } = W.prochain(G.streakNow(meta, today()));
  const l = K.COLLECTIONS.map((c, i) => ({ c, i, n: ouT(r, c) })).sort((p, q) => (q.i === x?.c) - (p.i === x?.c) || q.n - p.n || p.i - q.i), rang = q => q === x ? 0 : r.got[q.id] ? 1 : 2;
  return `<section class="pad full" id="cols"><h2>Collections <span>${n} / ${W.total}</span></h2><p class="mut">Chaque bonne réponse au quiz du jour colore ta relique. À la cinquième couleur, elle est à toi, avec un décor. La suivante est une surprise, tirée de n'importe quelle collection.</p>
  ${x ? `<button class="but enc" data-act="piece" data-v="${x.id}">${K.teinte(x, r.fr)}<span><strong>${esc(x.n)}</strong>${posees(r)}</span>${I.next}</button>` : ''}
  <div class="cof3"><span><b>${r.jk}<small>/${W.JOKERS}</small></b>joker${r.jk > 1 ? 's' : ''}</span><span><b>${d}</b>jour${d > 1 ? 's' : ''} avant le coffre</span></div>${a ? `<button class="btn" data-act="${a[0]}">${a[1]}</button>` : ''}
  <div class="aus cla">${l.map(({ c, i, n }, j) => `<button class="au" data-act="colle" data-v="${i}" style="${cyc('0152103240', j)}"><strong>${c.t}</strong><b>${n}<small>/${c.r.length}</small></b><span class="hexs">${[...c.r].sort((p, q) => rang(p) - rang(q)).slice(0, 3).map(hexa(r, x)).join('')}</span></button>`).join('')}</div></section>`;
}
/** Une collection ouverte : ses six reliques */
function colleSheet(i) { const r = W.rec(meta), x = W.cible(r), c = K.COLLECTIONS[i]; show(`<div class="colls"><h1>${c.t}</h1><p class="mut">${c.d}</p><p class="cn"><b>${ouT(r, c)}<small>/${c.r.length}</small></b></p><div class="album six">${c.r.map(q => `<button data-act="piece" data-v="${q.id}"${r.got[q.id] || q === x ? '' : ' class="off"'}>${hexa(r, x)(q)}<span>${esc(q.n)}</span></button>`).join('')}</div></div>`); }
/** Lignes de gains, dans l'ordre où ils tombent */
const gains = g => [g.xp && `+ ${g.xp} XP`, g.fr && `+ ${pl(g.fr, 'couleur')}`, g.jk && '+ 1 joker', ...g.won.map(id => `Relique : ${K.piece(id).n}`), g.dec && `${pl(g.dec, 'décor')} à choisir`].filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('');
const suite = () => { const a = attend(W.rec(meta)); return `${a ? `<button class="btn" data-act="${a[0]}">${a[1]}</button>` : ''}<button class="btn${a ? ' alt' : ''}" data-act="close">${a ? 'Plus tard' : 'Terminer'}</button>`; };
function coffreSheet(g, n) {
  const r = W.rec(meta); n ??= r.box[0]; if (!n) return;
  show(`<div class="end">${g ? conf() : ''}<div class="bcof">${K.coffre(n, !!g)}</div><h1>Coffre de ${n} jours</h1>${g ? `<ul class="gain">${gains(g)}</ul>${g.won.length ? `<div class="reveal">${K.iris(K.piece(g.won[0]), 4, 'xl')}</div>` : g.fr && W.cible(r) ? `<div class="mrc">${peint(W.cible(r), r.fr - g.fr, r.fr)}<p>${esc(W.cible(r).n)}, ${posees(r)}</p></div>` : ''}${suite()}` : `<p>Gagné pour ${n} jours de quiz d'affilée.</p><button class="btn" data-act="ouvre">Ouvrir</button>`}</div>`, 'full dark'); colore();
}
const vue = (d, b = lus()[0]) => d.k === 'c' ? D.comete(d.id) : d.k === 'p' ? D.podium(d.id) : d.k === 't' ? `<i class="rd" style="background:${D.fond(d)}"></i>` : `<span class="cvf">${b ? cv(b, 0, D.cadre(d.id)) : book3(D.cadre(d.id), '--c:#7c55d3')}</span>`;
/** Trois décors, un seul à garder. Le tirage est enregistré : le revoir ne le change pas. */
function choixSheet() {
  let r = W.rec(meta); if (!r.td.length) return sheet.close(); if (!r.opt.length) { const opt = W.propose(r); r = opt.length ? { ...r, opt } : { ...r, xp: r.xp + 100 * r.td.length, td: [] }; setMeta({ rec: r }); if (!opt.length) { sheet.close(); render(true); return toast('Tu as déjà tous les décors : 100 XP à la place.'); } }
  show(`<div class="end chx"><h1>Choisis un décor</h1><p>Tu en gardes un. Les autres pourront revenir.</p>${r.opt.map(D.decor).map(d => `<button class="opt k-${d.k}" data-act="prend" data-v="${d.id}"><span>${vue(d)}</span><strong>${esc(d.n)}</strong><small>${D.FAMILLE[d.k]}${d.x ? ' rare' : ''}</small></button>`).join('')}</div>`, 'full dark');
}
/** Temps restant jusqu'à minuit, heure du téléphone */
function left() {
  const d = new Date(), s = Math.max(0, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 1000)), z = n => String(n).padStart(2, '0');
  return `${z(s / 3600 | 0)}<small>h</small>${z(s % 3600 / 60 | 0)}<small>min</small>${z(s % 60)}<small>s</small>`;
}
let shown = today(); setInterval(() => { const c = $('#dclk'); if (c) c.innerHTML = left(); if (shown !== today() && !sheet.open && ready && !document.hidden) { shown = today(); if ($('.daily')) render(true); } }, 1000);
const tone = i => `--c:var(--k${i});--t:${i > 2 ? `var(--kt${i})` : '#fff'}`;
const cyc = (s, i) => tone(+s[i % s.length]), tint = b => cyc('0201', hash(b.id));
/** Même image, à la taille utile */
// Google : zoom=3 fait 575 px, zoom=0 est l'original du même visuel. (fife= peut renvoyer une autre édition, on l'évite.)
const sized = (u, w) => (/fife=/.test(u) ? u.replace(/fife=w\d+/, 'fife=w' + w) : u.replace(/&zoom=\d$/, w > 600 ? '&zoom=0' : '&zoom=3')).replace(/\/\d+x\d+bb\.jpg$/, `/${w}x${w * 2}bb.jpg`);
/** Livre de trois quarts : la face, puis le bandeau s'il est dans la PAL. La tranche et l'ombre sont en CSS. */
const book3 = (face, st = '', pal) => `<span class="cv" style="${st}"><span class="livre3"><span class="fa">${face}</span>${pal ? '<span class="bn">À lire</span><span class="bs"></span>' : ''}</span></span>`;
const cv = (b, w, cad = '') => { const u = src(b, typeof w === 'string' ? 1600 : 600), r = G.relic(b); return book3(`<span class="art"><b>${esc(b.t)}</b><svg class="rs" viewBox="0 0 64 64" aria-hidden="true">${r.s}</svg><i>${esc(b.a)}</i></span>${u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async">` : ''}${cad}`, `--c:${col(b)};--t:${ink(b)}`, b.st === 'pal' && (w || !inPal())); }; // sur la page PAL, tout est à lire : pas de bandeau, sauf sur la fiche
// Google renvoie une image grise de taille fixe quand il n'a pas la couverture : on garde alors la couverture dessinée.
const blank = i => ['128x170', '300x391', '575x750'].includes(i.naturalWidth + 'x' + i.naturalHeight);
document.addEventListener('load', e => { const i = e.target; if (i.tagName !== 'IMG') return; if (/google/.test(i.src) && blank(i)) { if (/zoom=0$/.test(i.src)) i.src = i.src.replace(/zoom=0$/, 'zoom=3'); else i.remove(); } else if (i.closest('.nat') && i.parentElement.classList.contains('cv')) i.parentElement.style.aspectRatio = Math.max(.56, Math.min(.8, i.naturalWidth / i.naturalHeight)); }, true);
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
async function loadShots() { let n = 0; await Promise.all(books.filter(b => b.shot && !shots.has(b.id)).map(async b => { try { const f = await S.getEpub('cov-' + b.id); if (f) { shots.set(b.id, URL.createObjectURL(new Blob([f], { type: 'image/jpeg' }))); n++; } } catch { } })); if (!n) return; render(true); if (sheet.open && $('.bh') && shots.has(ui.id) && !sheet.querySelector('input:focus,textarea:focus')) book(ui.id); }
const pct = b => Math.min(100, Math.round(b.pc ?? (b.p ? (b.page || 0) / b.p * 100 : 0)));
const stars = r => r ? `<span class="st" aria-label="${dec(r)} sur 5">${'★'.repeat(r)}${r % 1 ? '½' : ''}</span>` : '';
const addBtn = (l = 'Ajouter un livre') => `<button class="btn" data-act="add">${l}</button>`;
const none = (t, b = '') => `<div class="card stack"><p>${t}</p>${b}</div>`;
const chips = (act, l, cur) => `<div class="chips">${l.map(([v, t]) => `<button class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(t)}</button>`).join('')}</div>`;
const save = b => { S.put(b); cheer(); if (S.live && !books.includes(b)) { const i = books.findIndex(x => x.id === b.id); i < 0 ? books.unshift(b) : books[i] = b; } if (b.st === 'wish') publish(); };
const publish = () => S.publish(meta, of('wish')).catch(() => toast('La liste publique n\'a pas pu être mise à jour.'));
const setMeta = o => { Object.assign(meta, o); S.meta(meta); cheer(); };

/* ---------- bibliothèque ---------- */
const lus = () => of('lu').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const more = b => `<button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}, ${esc(b.a)}">${cv(b)}${stars(b.r)}</button>`;
const fit = (t, max, k) => `font-size:${Math.round(Math.min(max, k / Math.max(...t.split(/[\s-]+/).map(w => w.length), Math.sqrt(t.length) * 1.5)))}px`;
/** Les trois chiffres de l'accueil : livres lus en grand, pages et moyenne à côté */
function figures(lu, r) {
  const Y = today().slice(0, 4), n = lu.filter(b => b.date?.startsWith(Y)).length, p = lu.reduce((n, b) => n + (b.p || 0), 0), m = r.length ? r.reduce((n, b) => n + b.r, 0) / r.length : 0;
  return `<a class="chf" href="#stats" aria-label="${pl(lu.length, 'livre')} ${lu.length > 1 ? 'lus' : 'lu'}, ${p} pages, moyenne ${mean(lu)}. Voir toutes mes stats"><span class="c1${lu.length > 99 ? ' lg' : ''}"><b>${lu.length}</b><span>${lu.length > 1 ? 'livres lus' : 'livre lu'}</span>${n ? `<small>dont ${n} en ${Y}</small>` : ''}</span><span class="c2${p > 99999 ? ' lg' : ''}"><b>${p.toLocaleString('fr-FR')}</b><span>pages</span></span><span class="c3"><b>${mean(lu)}</b><span class="moy"><i style="width:${m * 20}%">★★★★★</i>★★★★★</span><span>de moyenne</span></span></a>`;
}
/** Tiroirs : un aperçu de ce qu'il y a dedans, pas seulement un nombre */
const peek = (l, n = 3) => l.length ? `<span class="pk" aria-hidden="true">${l.slice(0, n).map(b => `<i>${cv(b)}</i>`).join('')}</span>` : '';
function drawers() {
  const loan = books.filter(b => b.loan), q = books.flatMap(b => b.quotes || []), ep = books.filter(b => b.epub);
  const D = [['loans', 'Prêtés', loan.length, loan.length ? `chez ${loan[0].loan.to}${loan.length > 1 ? '…' : ''}` : 'Tout est chez toi', peek(loan, 1)], ['quotes', 'Citations', q.length, q.length ? '' : 'Garde un passage', q.length ? `<q>${esc(q.at(-1))}</q>` : ''], ['epubs', 'EPUB', ep.length, ep.length ? (ep.length > 1 ? 'fichiers rangés' : 'fichier rangé') : 'Range un fichier', peek(ep, 5)]];
  return `<div class="tir">${D.map(([a, t, n, s, x], i) => `<button data-act="${a}" class="${a}" style="${tone([2, 3, 4][i])}"><span>${t}</span><b>${n}</b>${s ? `<small>${esc(s)}</small>` : ''}${x}</button>`).join('')}</div>`;
}
function home() {
  const cur = of('cours').sort((a, b) => (b.date || '').localeCompare(a.date || '')), lu = lus(), r = lu.filter(b => b.r);
  return `<section class="hm">${cur.length ? `<div class="nows${cur.length > 1 ? ' many' : ''}">${cur.map(b => `<button class="now" data-act="open" data-id="${esc(b.id)}" style="${tint(b)}"><strong style="${fit(b.t, 34, 440)}">${esc(b.t)}</strong><span class="nw"><span class="nat">${cv(b)}</span><span class="ni"><span>${esc(b.a)}</span><b>${pct(b)}<small>%</small></b><span class="bar"><i style="width:${pct(b)}%"></i></span><span>${b.p ? `page ${Math.round(b.page ?? pct(b) * b.p / 100)} sur ${b.p}` : 'en cours'}</span></span></span></button>`).join('')}</div>` : '<a class="now idle" href="#pal"><strong>On lit quoi ?</strong><span>Choisis dans ta pile à lire</span></a>'}
  <div class="pad">${dayCard(lu)}${lu.length ? lootRow() : ''}</div>
  ${lu.length ? figures(lu, r) : ''}</section>`;
}
const desk = matchMedia('(min-width:760px) and (min-height:500px)'), wide = () => desk.matches ? Math.min(1120, document.documentElement.clientWidth - 80) : Math.min(480, document.documentElement.clientWidth) - 40;
/** Relique gagnée, posée en bas de la couverture : ombre ou dégradé derrière, reflet devant */
const seal = b => b.medal ? `<i class="dg"></i><span class="pl" style="--w:-${hash(b.id) % 60 / 10}s"><i class="sol"></i>${G.medal(G.relic(b), b.medal)}</span>` : '';
const inPal = () => tab() === 'pal', since = b => days(b.added || b.date || today());
const bk = (b, h, cls = '', act = 'open', x = '') => `<button class="${cls}${b.st === 'pal' && !inPal() ? ' todo' : ''}" data-act="${act}" data-id="${esc(b.id)}" aria-label="${esc(b.t)}, ${esc(b.a)}${b.medal ? `, relique : ${esc(G.relic(b).n)}` : ''}" ${x}>${h}</button>`;
const cut = (l, s) => { let i = 0; return s.map(n => l.slice(i, i += n)); };
const even = (l, max) => { const k = Math.ceil(l.length / max); return cut(l, Array.from({ length: k }, (_, i) => Math.floor(l.length / k) + (i < l.length % k ? 1 : 0))); };
/** Planches toujours pleines : 3 ou 4 couvertures sur téléphone */
function ledges(l) {
  if (desk.matches) return even(l, 8).map(r => [r, Math.max(r.length, 6)]);
  const n = l.length; if (n < 3) return [[l, 3]]; if (n === 5) return cut(l, [3, 2]).map(r => [r, 3]);
  const t = (4 - n % 4) % 4; return cut(l, [...Array(t).fill(3), ...Array((n - 3 * t) / 4).fill(4)]).map(r => [r, r.length]);
}
const vitrine = (l, max) => `<div class="bi bi-v">${ledges(max ? l.slice(0, max * (desk.matches ? 8 : 4)) : l).slice(0, max).map(([r, n]) => `<div class="pla" style="--n:${n}">${r.map(b => bk(b, cv(b) + seal(b))).join('')}</div>`).join('')}</div>`;
/** Titre raccourci pour tenir en deux lignes sur une tranche */
const short = (t, n) => { if (t.length <= n) return t; const s = t.split(/ : |\. /)[0]; return s.length <= n && s.length > 3 ? s : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
const spine = b => { const [h, s, l] = flat(b); return `hsl(${Math.round(h)} ${Math.round(Math.min(s, 62))}% ${Math.round(Math.max(20, Math.min(28, l * .62)))}%)`; };
/** Tranches de même hauteur ; sur chaque planche, un livre est ouvert */
function accordion(l, max) {
  const k = desk.matches ? Math.floor((wide() - 210) / 58) : 6; if (max) l = l.slice(0, Math.min(max, 3) * k); // une planche de tranches est deux fois plus haute que les autres
  return `<div class="bi bi-a">${even(l, k).map((r, j) => { const on = r.find(b => ui.open.has(b.id)) || r[Math.min([0, 2, 1, 3][j % 4], r.length - 1)]; return `<div class="pla">${r.map(b => { const t = short(b.t, b.medal || b.st === 'pal' ? 40 : 50); return bk(b, `${cv(b)}<span class="tt"><b style="font-size:${Math.min(16, Math.max(13, Math.floor((b.medal || b.st === 'pal' ? 245 : 290) / t.length)))}px">${esc(t)}</b></span>${seal(b)}`, `${b === on ? 'on' : ''}${b.medal ? ' md' : ''}`, 'spine', `style="--c:${spine(b)};--t:#fff"`); }).join('')}</div>`; }).join('')}</div>`;
}
/** Place les grandes couvertures pour que le mur finisse sans trou. Renvoie le nombre de cases vides. */
function holes(l, big, C) {
  const g = []; const free = (y, x) => !g[y]?.[x], put = (y, x) => ((g[y] ||= [])[x] = 1);
  for (const b of l) { const k = big.has(b) ? 2 : 1; next: for (let y = 0; ; y++) for (let x = 0; x + k <= C; x++) if (free(y, x) && (k === 1 || free(y, x + 1) && free(y + 1, x) && free(y + 1, x + 1))) { for (let i = 0; i < k * k; i++) put(y + (i / k | 0), x + i % k); break next; } }
  let n = 0; for (let y = 0; y < g.length; y++) for (let x = 0; x < C; x++) n += free(y, x); return n;
}
function mosaic(all, max) {
  const C = desk.matches ? 8 : 4; let l = all; if (inPal()) return palWall([...l].sort((x, y) => since(y) - since(x)), C); // PAL : d'abord et en grand, ceux qui attendent depuis le plus longtemps
  if (max && all.length + 3 * Math.min(all.filter(b => b.r === 5).length, Math.ceil(all.length / 4)) > C * max) for (let n = Math.ceil(C * max / 7); n >= 0; n--) { // aperçu : on remplit pile le nombre de lignes demandé
    l = all.slice(0, C * max - 3 * n); const five = l.filter(b => b.r === 5).slice(0, n); if (l.length + 3 * n === C * max && five.length === n && !holes(l, new Set(five), C)) return wallOf(l, new Set(five), C);
  }
  const lu = l.filter(b => b.st !== 'pal' && b.r), five = lu.filter(b => b.r === 5), by = [...five, ...lu.filter(b => b.r < 5).sort((a, b) => b.r - a.r)], cap = Math.min(five.length, Math.ceil(l.length / 4));
  let best = new Set(), low = Infinity; const tries = [...Array.from({ length: Math.min(cap, 12) + 1 }, (_, i) => cap - i), cap + 1, cap + 2, cap + 3].filter(n => n <= by.length);
  for (const n of tries) { const s = new Set(by.slice(0, n)), h = holes(l, s, C); if (h < low) { low = h; best = s; } if (!h) break; }
  return wallOf(l, best, C);
}
/** PAL en mosaïque : des bandes de deux lignes pleines, pour en ajouter sans déplacer les livres déjà affichés */
function palWall(l, C) {
  const k = C / 4, out = [], big = new Set();
  for (let i = 0; i < l.length; i += 5 * k) {
    const s = l.slice(i, i + 5 * k); let n = 0, low = Infinity;
    for (let j = Math.min(k, s.length); j >= 0; j--) { const h = holes(s, new Set(s.slice(0, j)), C); if (h < low) { low = h; n = j; } }
    const top = s.slice(0, n), rest = s.slice(n), at = i / (5 * k) % 2 ? 2 * n : 0; // les grands passent de gauche à droite, une bande sur deux
    top.forEach(b => big.add(b)); out.push(...rest.slice(0, at), ...top, ...rest.slice(at));
  }
  return wallOf(out, big, C);
}
const wallOf = (l, big, C) => `<div class="bi bi-m" style="--n:${C}">${l.map(b => bk(b, `${cv(b)}${big.has(b) ? inPal() ? `<em>${since(b)} j</em>` : b.r === 5 ? '<em>5 ★</em>' : '' : ''}${seal(b)}`, big.has(b) ? 'big' : '')).join('')}</div>`;
const carousel = l => `<div class="bi-c"><div class="rail" tabindex="0" aria-label="Livres, à faire glisser">${l.map(b => bk(b, cv(b) + seal(b), '', 'spin')).join('')}</div><div id="car"></div></div>`;
/** Met le carrousel en volume et affiche le livre du centre */
const STEP = 132; let shownBooks = [];
const turn = (L, at) => L.forEach((e, i) => { const d = i - at, k = Math.abs(d); if (k > 4) { e.style.visibility = 'hidden'; return; } const a = Math.min(1, k); e.style.visibility = k > 2.6 ? 'hidden' : ''; e.style.transform = `translateX(${-Math.sign(d) * Math.max(0, k - 1) * 34}px) scale(${1 - a * .2}) rotateY(${-Math.max(-1, Math.min(1, d)) * 38}deg)`; e.style.zIndex = 20 - Math.round(k * 4); });
function spin() {
  const s = $('.bi-c:not(.aff) .rail'); if (!s) return; const L = [...s.children]; let last = -1, q = 0;
  const f = () => {
    q = 0; const at = s.scrollLeft / STEP, best = Math.max(0, Math.min(L.length - 1, Math.round(at)));
    turn(L, at);
    if (best === last) return; last = best; const b = shownBooks[best]; ui.at = b.id; $('#car').innerHTML = `<strong>${esc(b.t)}</strong><p>${esc(b.a)}</p>${inPal() ? `<p>${[b.p && b.p + ' pages', since(b) && `attend depuis ${pl(since(b), 'jour')}`].filter(Boolean).join(' · ')}</p>${b.sum ? `<p class="bit">${esc(b.sum)}</p>` : ''}` : b.st === 'pal' ? '<p>Dans la PAL</p>' : stars(b.r)}${b.medal ? `<button class="rn" data-act="relic" data-id="${esc(b.id)}">${G.medal(G.relic(b), b.medal)}${esc(G.relic(b).n)}</button>` : inPal() ? '' : '<span class="rn no"></span>'}<p>${best + 1} sur ${L.length}</p>`;
  };
  spin.show = () => { if (s.isConnected) { last = -1; f(); } }; s.addEventListener('scroll', () => q ||= requestAnimationFrame(f), { passive: true }); s.scrollLeft = Math.max(0, shownBooks.findIndex(b => b.id === ui.at)) * STEP; f();
}
/** Lectures mois par mois, de la plus récente à la plus ancienne */
function journal(l, max = Infinity) {
  const m = new Map(), Y = today().slice(0, 4); for (const b of [...l].sort((x, y) => (y.date || '').localeCompare(x.date || ''))) { const k = b.st === 'pal' ? 'pal' : b.date?.slice(0, 7) || ''; m.has(k) ? m.get(k).push(b) : m.set(k, [b]); }
  const name = k => { if (k === 'pal') return 'À lire'; if (!k) return 'Sans date'; const s = new Date(k + '-15T12:00').toLocaleDateString('fr-FR', { month: 'long', ...(k.startsWith(Y) ? {} : { year: 'numeric' }) }); return s[0].toUpperCase() + s.slice(1); };
  return `<div class="bi bi-j">${[...m].sort(([a], [b]) => (a === 'pal') - (b === 'pal')).map(([k, g]) => { const w = g.filter(b => b.medal).length, C = desk.matches ? Math.floor((wide() - 26) / 116) : 4, show = g.slice(0, max * C); if (max <= 0) return ''; max -= Math.ceil(show.length / C); return `<section><h3>${name(k)}<span>${pl(g.length, 'livre')}${w ? ' · ' + pl(w, 'relique') : ''}</span></h3><div>${show.map(b => bk(b, `<span class="cw">${cv(b)}${seal(b)}</span>${stars(b.r)}`)).join('')}</div></section>`; }).join('')}</div>`;
}
function groups(l) { const m = new Map(); for (const b of l) { const k = norm(who(b.a)); m.has(k) ? m.get(k).push(b) : m.set(k, [b]); } return [...m.values()].sort((x, y) => y.length - x.length || x[0].a.localeCompare(y[0].a, 'fr')); }
const mean = g => { const r = g.filter(b => b.r); return r.length ? dec((r.reduce((n, b) => n + b.r, 0) / r.length).toFixed(1)) : '–'; };
const authors = (l, n) => groups(l).map(g => ({ g: g.sort((x, y) => (x.st === 'pal') - (y.st === 'pal') || (y.r || 0) - (x.r || 0)), n: surname(who(g[0].a)) })).sort((x, y) => x.n[0].localeCompare(y.n[0], 'fr') || x.n[1].localeCompare(y.n[1], 'fr')).slice(0, n).map(({ g, n }, i) => {
  const lu = g.filter(b => b.st !== 'pal').length, pal = g.length - lu;
  return `<button class="au${lu || inPal() ? '' : ' todo'}" data-act="author" data-v="${esc(g[0].a)}" style="${cyc('0152103240', i)}"><small>${esc(n[1])}</small><strong style="${fit(n[0], 20, 172)}">${esc(n[0])}</strong><em>${[lu && pl(lu, 'livre'), pal && pal + ' à lire'].filter(Boolean).join(' · ')}</em><span class="fan n${Math.min(3, g.length)}">${g.slice(0, 3).map(b => `<i class="${b.st === 'pal' && !inPal() ? 'todo' : ''}">${cv(b)}${seal(b)}</i>`).join('')}</span></button>`;
}).join('');
/** Ces deux vues montrent toujours lus, en cours et PAL, dans leur ordre à elles */
const tout = () => ui.view === 'auteurs' || ui.view === 'cycles';
function library() {
  if (ui.view === 'cycles') return cyclesView();
  const q = norm(ui.q); let l = books.filter(b => b.st === 'lu' || (tout() ? b.st === 'pal' || b.st === 'cours' : ui.pal && b.st === 'pal')).filter(b => norm(b.t + ' ' + b.a + ' ' + who(b.a)).includes(q));
  l.sort({ date: (x, y) => (y.date || '').localeCompare(x.date || ''), note: (x, y) => (y.r || 0) - (x.r || 0), titre: (x, y) => az(x, y), couleur: (x, y) => hue(x) - hue(y) }[ui.sort]);
  if (!l.length) return `<div class="pad">${none(of('lu').length ? 'Aucun livre ne correspond.' : 'Aucun livre terminé pour l\'instant.')}</div>`;
  return draw(l);
}
/** L'ordre affiché, puis ce qui est filtré, avec de quoi tout effacer même quand les options sont repliées */
const libHead = () => {
  const l = [ui.q.trim() && `« ${esc(ui.q.trim())} »`, ui.pal && !tout() && 'avec la PAL'].filter(Boolean);
  return `<span>${[ui.view === 'auteurs' ? 'Par nom de famille' : ui.view === 'cycles' ? 'Cycles commencés' : ui.view === 'journal' ? 'Mois par mois' : { date: 'Les plus récents', note: 'Les mieux notés', titre: 'De A à Z', couleur: 'Par couleur' }[ui.sort], ...l].join(' · ')}</span>${l.length ? '<button id="nofind" data-act="nofind" aria-label="Effacer les filtres">Effacer</button>' : ''}<button id="find" data-act="find" aria-pressed="${ui.find}">${I.find}Filtrer</button>`;
};
const draw = (l, max, view = ui.view) => { shownBooks = l; return { vitrine, accordeon: accordion, mosaique: mosaic, carrousel: carousel, journal, cycles: () => cyclesView(max && 3), auteurs: () => `<div class="aus">${authors(l, max && 6)}</div>` }[view](l, max); };
/** Accueil : cinq lignes au plus, dans l'affichage choisi sur la page Biblio */
const preview = () => draw(tout() ? books.filter(b => b.st !== 'wish') : lus(), 5);
const hue = b => { const [h, s, l] = flat(b); return s < 30 ? 400 + l : h; };

/** La PAL, deux lignes à la fois. Une recherche porte sur toute la pile et montre tout ce qu'elle trouve : tous les mots, dans n'importe quel ordre, sans accents */
const PAS = 2;
function heapList() {
  const q = norm(ui.pq || '').split(' ').filter(Boolean), v = ui.pile, all = of('pal').filter(b => { const s = norm(b.t + ' ' + b.a + ' ' + who(b.a)); return q.every(w => s.includes(w)); });
  if (!all.length) return `<div class="pad">${none('Aucun livre de ta PAL ne correspond.')}</div>`;
  const line = { pile: 1, mosaique: desk.matches ? 5 : 2.5, auteurs: desk.matches ? Math.floor((wide() - 18) / 214) : 2 }[v], n = q.length || !line ? Infinity : ui.rows * line; // le carrousel tient déjà sur une ligne
  const total = v === 'auteurs' ? groups(all).length : all.length, l = v === 'mosaique' ? all.sort((x, y) => since(y) - since(x)).slice(0, n) : v === 'pile' ? all.slice(0, n) : all;
  return `${v === 'pile' ? pile(l) : v === 'auteurs' ? `<div class="aus">${authors(l, n)}</div>` : draw(l, undefined, v)}${total > n ? `<button class="btn all" data-act="more">Voir plus <span>${pl(total - n, v === 'auteurs' ? 'auteur' : 'livre')}</span></button>` : ''}`;
}
const pile = l => `<div class="tower">${l.map((b, i) => { return `<button class="ly m${hash(b.t) % 4}" data-act="open" data-id="${esc(b.id)}" style="${cyc('0431524', i)};width:${64 + hash(b.id) % 25}%;height:${Math.round(34 + Math.min(1000, b.p || 300) / 26)}px;--x:${hash(b.t) % 9 - 4}%"><b>${esc(b.t)}</b><i>${b.added || b.date ? days(b.added || b.date) + ' j' : ''}</i></button>`; }).join('')}<div class="floor"></div></div>`;
const DEMO = () => S.live ? '' : '<p class="mut" style="margin-top:16px">Livres, notes et reliques d\'exemple. Ce que tu modifies reste dans ce navigateur.</p>';
const SHOW = [['vitrine', 'Vitrine', 'M3 20h18M5 20V9h5v11M14 20V5h5v15'], ['accordeon', 'Accordéon', 'M4 4v16M8 4v16M12 4h8v16h-8z'], ['mosaique', 'Mosaïque', 'M4 4h9v9H4zM16 4h4v4h-4zM16 11h4v4h-4zM4 16h4v4H4zM11 16h9v4h-9z'], ['carrousel', 'Carrousel', 'M8 4h8v16H8zM4 7v10M20 7v10'], ['journal', 'Journal', 'M6 4v16M10 5h10v5H10zM10 14h10v5H10z'], ['auteurs', 'Auteurs', ''], ['cycles', 'Cycles', 'M5 9.500a7.500 7.500 0 0 1 14-1M19 4v4.500h-4.500M19 14.500a7.500 7.500 0 0 1-14 1M5 20v-4.500h4.500']];
const HEAP = [['pile', 'PAL', 'M3 16h18v4H3zM5 11h15v4H5zM3 6h16v4H3z'], ...['mosaique', 'carrousel', 'auteurs'].map(k => SHOW.find(x => x[0] === k))];
const bar = (L, on, act) => `<div class="switch${L.length < 6 ? ' few' : L.length > 6 ? ' sept' : ''}" role="group" aria-label="Affichage">${L.map(([v, t, d]) => `<button data-act="${act}" data-v="${v}" aria-pressed="${on === v}" aria-label="${t}">${d ? ic(d) : I.user}<span>${t}</span></button>`).join('')}</div>`;
/** Change d'affichage ; si la barre est collée en haut, la nouvelle vue s'ouvre à son début */
function swap(k, key, v) { ui[k] = v; ui.rows = PAS; try { localStorage.setItem(key, v); } catch { } const top = () => parseFloat(getComputedStyle($('.switch')).top), up = $('.switch')?.getBoundingClientRect().top <= top() + 1; render(true); if (up) scrollTo(0, scrollY + $('.lib').getBoundingClientRect().top - top()); }
/** Pendant le défilement : la barre du haut prend son fond, puis le grand bandeau s'y replie ; les onglets collés dessous masquent ce qui passe derrière eux */
const stuck = () => {
  const s = $('.lib .switch'), band = $('#app>:is(.ttl,.lvl),#app>.hm>:is(.nows,.idle)'), mv = scrollY > 3;
  root.classList.toggle('bouge', mv); root.classList.toggle('plie', mv && (!band || band.getBoundingClientRect().bottom <= $('#tools').offsetHeight + 6));
  s?.classList.toggle('stuck', s.getBoundingClientRect().top <= parseFloat(getComputedStyle(s).top) + 1);
};
addEventListener('scroll', stuck, { passive: true });
const V = {
  accueil() {
    if (!of('lu').length && !of('cours').length) return `<section class="hm hello"><div class="gc">${CATALOG.filter(c => c.v).slice(0, 9).map(cv).join('')}</div><h1>Bienvenue${meta.name && meta.name !== 'Moi' ? ' ' + esc(meta.name) : ''}</h1><p>L'étagère est à toi. Commence par le dernier livre que tu as aimé. Trois ou quatre notes suffisent pour lancer les recommandations et les quiz.</p>${addBtn('Ajouter mon premier livre')}<button class="btn alt" data-act="add" data-v="kindle">Importer depuis mon Kindle</button><button class="lk" data-act="aide">Comment ça marche ?</button></section>`;
    const n = of('lu').length;
    return `${home()}${n ? `<section class="lib"><h2>Ma biblio</h2>${preview()}<a class="btn all" href="#biblio">Voir tout <span>${pl(n, 'livre')}</span></a></section>` : ''}
    <section class="pad"><h2>Mes tiroirs</h2>${drawers()}${DEMO()}</section>`;
  },
  biblio() {
    const lu = of('lu'), won = lu.filter(b => b.medal).length;
    return `<header class="ttl"><h1>Bibliothèque</h1><p>${lu.length ? `${pl(lu.length, 'livre')}${won ? `, ${pl(won, 'relique')}` : ''}` : 'Rien de terminé pour l\'instant'}</p></header>
    <section class="lib">${bar(SHOW, ui.view, 'view')}
    <div class="libh">${libHead()}</div>
    ${ui.find ? `<div class="pad stack"><input id="q" type="search" placeholder="${ui.view === 'cycles' ? 'Cycle, titre' : 'Titre'} ou auteur" aria-label="Filtrer" value="${esc(ui.q)}">${tout() ? '' : (ui.view === 'journal' ? '' : chips('sort', [['date', 'Récents'], ['note', 'Mieux notés'], ['titre', 'A à Z'], ['couleur', 'Par couleur']], ui.sort)) + chips('withpal', [['', 'Lus seulement'], ['1', 'Avec la PAL']], ui.pal ? '1' : '')}</div>` : ''}<div id="list">${library()}</div></section>`;
  },
  pal() {
    const l = of('pal'), d = diet(books), reco = pourToi(), n = Math.min(reco.length, LOT);
    return `<header class="ttl"><h1>Pile à lire</h1><p>${l.length ? `${pl(l.length, 'livre')}, ${l.reduce((n, b) => n + (b.p || 0), 0).toLocaleString('fr-FR')} pages` : 'Rien en attente'}</p></header>
    ${l.length ? '' : `<div class="pad">${none('Remplis la pile avec les recommandations ou une recherche.', addBtn())}</div>`}
    <section class="pad acts2">${l.length ? `<button class="act" data-act="oracle" style="${tone(0)}">${M.oracle}<strong>L'oracle</strong><span>Une envie, un temps de lecture, il choisit</span></button><button class="act" data-act="blind" style="${tone(3)}">${M.blind}<strong>À l'aveugle</strong><span>Trois indices, un paquet à ouvrir</span></button>` : ''}
    ${n ? `<button class="act long" data-act="deck" style="${tone(1)}"><strong>Pour toi</strong><span>${pl(n, 'livre')} choisis d'après tes notes</span><span class="trip">${reco.slice(0, 3).map(b => `<i>${cv(b)}</i>`).join('')}</span></button>` : ''}</section>
    <section class="pad diet"><div class="card stack"><h2>Régime PAL</h2><div class="gauge"><i style="width:${Math.min(100, (d.months ?? 0) / 18 * 100)}%"></i></div><p><b class="n">${d.months ?? '?'} mois</b> pour tout lire à ton rythme (${pl(d.read, 'livre')} en un an).</p><p>${d.months == null ? 'Termine un livre pour lancer le calcul.' : d.months > 9 ? 'Stop aux achats : finis-en deux avant le prochain.' : `Tu peux encore en acheter ${Math.max(1, Math.floor((9 - d.months) * d.read / 12))} sans dépasser neuf mois d'attente.`}</p></div></section>
    ${l.length ? `<section class="lib${ui.seek ? ' palq' : ''}">${bar(HEAP, ui.pile, 'pile')}<div class="pq">${I.find}<input id="pq" type="search" placeholder="Chercher dans ma PAL" aria-label="Chercher dans ma PAL, par titre ou auteur" value="${esc(ui.pq || '')}" autocomplete="off" enterkeyhint="search"></div><div id="list">${heapList()}</div></section>` : ''}`;
  },
  reliques() {
    const L = G.level(books, meta), lu = lus(), D = G.defis(books, meta), T = G.trophies(books, meta);
    return `<header class="ttl"><h1>Reliques</h1><div class="lvl"><div class="ring" style="--lv:${L.left / L.need * 100}%"><b>${L.n}</b></div><div><h2>${esc(L.name)}</h2><p>${L.need - L.left} XP avant le niveau ${L.n + 1}</p></div></div></header>
    ${podium(lu)}
    ${collections()}
    ${towin(lu)}
    <section class="pad o4"><h2>Défis du mois <span>${D.filter(d => d.ok).length} / ${D.length}</span></h2><ul class="defis">${D.map(d => `<li class="${d.ok ? 'ok' : ''}"><i>★</i><span>${esc(d.n)}</span><b>${d.v}/${d.m}</b></li>`).join('')}</ul></section>
    <section class="pad stack o4 full"><button class="act long" data-act="duel" style="${tone(0)}">${M.duel}<strong>Duel de livres</strong><span>Deux entrent, un seul sort. Ton vrai top se dessine.</span></button></section>
    <section class="pad o4 rt"><h2>Passeport de lecture</h2>${passport()}</section>
    <section class="pad o5 full"><h2>Trophées <span>${T.filter(t => t.ok).length} / ${T.length}</span></h2><div class="trs">${[...T].sort((a, b) => b.ok - a.ok || a.x - b.x || b.v / b.m - a.v / a.m).slice(0, ui.tro ? 99 : wide() ? 12 : 9).map(t => `<button class="${t.ok ? 'ok' : ''}" data-act="tro" data-v="${esc(t.n)}">${medl(t)}<strong>${t.x ? 'Secret' : esc(t.n)}</strong><span>${t.ok ? 'Gagné' : t.x ? '?' : `${t.v.toLocaleString('fr-FR')} / ${t.m.toLocaleString('fr-FR')}`}</span></button>`).join('')}</div>${ui.tro ? '' : `<button class="btn alt" data-act="tros">Voir les ${T.length} trophées</button>`}</section>`;
  },
  souhaits() {
    const all = of('wish'), l = affiches(), n = all.length - l.length;
    if (!all.length) return `<header class="ttl"><h1>Envies</h1><p>Aucun livre sur la liste</p></header><section class="pad">${none('Aucune envie pour l\'instant.', addBtn())}</section>`;
    return `<div class="hm env"><div class="nows"><div class="amb" aria-hidden="true"></div><div class="bi-c aff"><div class="rail" tabindex="0" aria-label="À l'affiche, à faire glisser">${l.map((b, i) => bk(b, cv(b), '', 'aff', `data-i="${i}"`)).join('')}</div><div id="affc"></div>${all.length > 1 ? `<button class="chs" id="affb" data-act="affs" aria-haspopup="dialog">${I.poster}Choisir l'affiche</button>` : ''}</div></div></div>
    <div class="pad lgn"><h2>${n ? `${n} autre${n > 1 ? 's' : ''} envie${n > 1 ? 's' : ''}` : all.length > 1 ? 'Tout est à l\'affiche' : 'Une seule envie'}</h2><button class="part" id="affp" data-act="partage" aria-haspopup="dialog">${I.share}Partager</button></div>
    <div class="pad" id="wls">${wishList()}</div>`;
  }
};
/** Livres à l'affiche de la page Envies : la sélection (`meta.aff`), sinon les plus fortes envies. Ils ne sont pas répétés dans la liste. */
const AFF = 5, affiches = () => affiche(of('wish'), meta.aff, AFF);
/** Fait glisser l'affiche : le livre du centre donne ses couleurs au bandeau */
function poster() {
  const s = $('.aff .rail'); if (!s) return; const L = [...s.children], l = affiches(); let last = -1, q = 0;
  const f = () => {
    q = 0; const at = s.scrollLeft / STEP, best = Math.max(0, Math.min(L.length - 1, Math.round(at))); turn(L, at);
    if (best === last) return; last = best; const b = l[best], id = esc(b.id), u = src(b), z = $('.amb'), i = document.createElement('i'); ui.aff = b.id;
    $('#affc').innerHTML = `${nivBtn(b)}<strong>${esc(b.t)}</strong><p>${esc(b.a)}</p>${b.wn ? `<p>${esc(b.wn)}</p>` : ''}<div class="row"><a class="btn alt" href="${esc(cultura(b))}" target="_blank" rel="noopener">Cultura</a><button class="btn" data-act="bought" data-id="${id}">Je l'ai</button></div>${L.length > 1 ? `<p class="pts" role="img" aria-label="${best + 1} sur ${L.length}">${L.map((_, i) => `<i${i === best ? ' class="on"' : ''}></i>`).join('')}</p>` : ''}`;
    i.style.setProperty('--c', col(b)); if (u) i.innerHTML = `<img src="${esc(u)}" alt="" decoding="async">`; z.append(i); if (z.children.length > 1) i.animate([{ opacity: 0 }, { opacity: 1 }], 500); while (z.children.length > 2) z.firstChild.remove();
  };
  s.addEventListener('scroll', () => q ||= requestAnimationFrame(f), { passive: true }); s.scrollLeft = Math.max(0, l.findIndex(b => b.id === ui.aff)) * STEP; f();
}
/** Met un livre à l'affiche ou l'en retire. Rend false si la limite l'empêche. */
function setAff(id) {
  const a = affiches().map(b => b.id), on = a.includes(id);
  if (on && a.length === 1) { toast('Garde au moins un livre à l\'affiche.'); return false; } if (!on && a.length >= AFF) { toast(`${AFF} livres au maximum : retires-en un d'abord.`); return false; }
  ui.hold = null; if (!on) ui.aff = id; setMeta({ aff: on ? a.filter(x => x !== id) : [...a, id] }); render(true); return true;
}
const affGrid = () => { const a = affiches(); return `<p id="mots-t"><strong>À l'affiche</strong><span>${a.length} sur ${AFF}</span></p><div class="gri">${wishes(of('wish')).map(b => `<button id="gr-${esc(b.id)}" data-v="${esc(b.id)}" aria-pressed="${a.includes(b)}" aria-label="${esc(b.t)}">${cv(b)}<i>${I.ok}</i></button>`).join('')}</div><div class="row"><button class="btn alt" data-v="auto"${meta.aff?.some(id => get(id)?.st === 'wish') ? '' : ' disabled'}>Automatique</button><button class="btn" data-v="fini">C'est bon</button></div>`; };
const nivBtn = b => { const p = b.prio || 1, id = esc(b.id); return `<button class="niv" id="pr-${id}" data-act="prio" data-id="${id}" aria-label="Niveau d'envie : ${PRIO[p]}. Modifier">${PRIO[p]}${ic('M6 9l6 6 6-6')}</button>`; };
/** Liste d'envies, la mienne ou celle qu'on m'a partagée (`ui.w`) : filtre par niveaux, tri dans les deux sens */
const TRI = { prio: ['Par envie', 'Plus forte d\'abord', 'Moins forte d\'abord'], date: ['Par date d\'ajout', 'Récents d\'abord', 'Anciens d\'abord'], titre: ['Par titre', 'De Z à A', 'De A à Z'], auteur: ['Par auteur', 'De Z à A', 'De A à Z'] };
function wishList() {
  const w = document.body.classList.contains('pub') ? ui.w : null, up = w ? [] : affiches(), all = w ? w.items : of('wish').filter(b => !up.includes(b)).map(b => ({ ...b, d: b.date || b.added })), o = choixW(), num = n => all.filter(b => (b.prio || 1) === n).length;
  if (!ui.hold) o.on = o.on.filter(num);
  if (!all.length) return w ? none('La liste est vide pour l\'instant.') : '';
  const l = ui.hold && !w ? ui.hold.map(id => all.find(b => b.id === id)).filter(Boolean) : wishes(all, o); ui.seen = l.map(b => b.id);
  const bar = all.length < 2 ? '' : `<div class="wlb"><div class="wlf" role="group" aria-label="Montrer seulement ces niveaux d'envie">${[3, 2, 1].map(n => `<button class="chip" id="wl-n${n}" data-act="wln" data-v="${n}" aria-pressed="${o.on.includes(n)}"${num(n) || o.on.includes(n) ? '' : ' disabled'}>${PRIO[n]} <small>${num(n)}</small></button>`).join('')}</div>
    <div class="wlt"><select id="wl-k" aria-label="Trier">${Object.entries(TRI).map(([k, t]) => `<option value="${k}"${o.k === k ? ' selected' : ''}>${t[0]}</option>`).join('')}</select><button id="wl-s" data-act="wls" aria-label="Changer le sens du tri : ${esc(TRI[o.k][o.asc ? 2 : 1])}"><i aria-hidden="true">${ic(o.asc ? 'M12 20V4M6 10l6-6 6 6' : 'M12 4v16M6 14l6 6 6-6')}</i>${TRI[o.k][o.asc ? 2 : 1]}</button></div></div>`;
  const some = w ? l : l.slice(0, o.n + (desk.matches ? 2 : 0));
  return `${bar}<div class="wl">${some.map(b => { const id = esc(b.id), u = src(b); return `<article style="--c:${col(b)}"><i class="fd" aria-hidden="true">${u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async">` : ''}</i>${w ? `<span>${cv(b)}</span>` : `<button data-act="open" data-id="${id}" aria-label="${esc(b.t)}">${cv(b)}</button><button class="afb" data-act="affon" data-id="${id}" aria-label="Mettre à l'affiche : ${esc(b.t)}">${I.poster}</button>`}<div>${w ? `<p class="niv">${PRIO[b.prio || 1]}</p>` : nivBtn(b)}<h3>${esc(b.t)}</h3><p>${esc(b.a)}</p>${b.wn ? `<p class="wn">${esc(b.wn)}</p>` : ''}<div class="row"><a class="btn alt" href="${esc(cultura(b))}" target="_blank" rel="noopener">Cultura</a>${!w ? `<button class="btn" data-act="bought" data-id="${id}">Je l'ai</button>` : w.res[b.id] ? '<span class="chip resv">Réservé</span>' : `<button class="btn" data-act="reserve" data-id="${id}">Je l'offre</button>`}</div></div></article>`; }).join('')}</div>${l.length > some.length ? `<button class="btn alt all" id="wl-more" data-act="wlmore">Voir plus <span>${l.length - some.length}</span></button>` : ''}`;
}
/** Redessine la liste sans perdre la place ni le bouton touché */
function reWish() { const f = document.activeElement?.id, e = $('#wls'); if (!e) return; e.innerHTML = wishList(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); }
/** Deux lignes entières, la troisième à moitié : on voit qu'il y a une suite à faire défiler */
function fitTray(top) {
  const a = $('.tray .album'); if (!a) return; if (top == null) top = a.scrollTop; a.style.maxHeight = ''; a.classList.remove('more'); const l = [...a.children], t0 = l[0].offsetTop, rows = [...new Set(l.map(e => e.offsetTop))];
  if (rows.length > 2) { a.classList.add('more'); a.style.maxHeight = rows[2] - t0 + l[0].querySelector('.rel').offsetWidth * .56 + 8 + 'px'; a.scrollTop = top || 0; fadeTray(a); }
}
const fadeTray = a => { a.classList.toggle('tr-haut', a.scrollTop > 4); a.classList.toggle('tr-fin', a.scrollTop + a.clientHeight > a.scrollHeight - 6); };
document.addEventListener('scroll', e => { if (e.target.matches?.('.tray .album')) fadeTray(e.target); }, { capture: true, passive: true }); document.fonts?.ready.then(() => fitTray()); addEventListener('resize', () => fitTray());
/** Essais restants : trois pastilles, pleines tant qu'elles ne sont pas jouées */
const aRejouer = b => Math.max(0, G.TRIES - G.tries(b)), restants = b => `${pl(aRejouer(b), 'essai')} restant${aRejouer(b) > 1 ? 's' : ''}`, essais = b => `<span class="ess" role="img" aria-label="${restants(b)}">${[0, 1, 2].map(i => `<i${i < aRejouer(b) ? ' class="on"' : ''}></i>`).join('')}</span>`;
const GEM = '<svg class="gem" viewBox="0 0 32 28" aria-hidden="true"><path fill="#e9fbff" d="M8 2h16l7 8H1z"/><path fill="#9fdcff" d="M1 10h9l6 17z"/><path fill="#5aa8f5" d="M31 10h-9l-6 17z"/><path fill="#c9f0ff" d="M10 10h12l-6 17z"/><path fill="#fff" d="m8 2 2 8 6-8zM24 2l-2 8-6-8z"/></svg>';
/** Les reliques gagnées, sur trois marches ; toucher une marche montre les siennes */
function podium(lu) {
  const by = [0, 1, 2, 3, 4].map(t => lu.filter(b => b.medal === t).sort((a, b) => (b.won || '').localeCompare(a.won || ''))), at = ui.metal || [3, 4, 2, 1].find(t => by[t].length) || 3, chance = by[3].filter(G.shiny).length, read = new Set(lu.map(G.crafted)), left = G.RELICS.filter(r => !read.has(r)), N = G.METAL;
  const none = { 4: 'Aucun diamant pour l\'instant. Une relique en or donne droit à une question très dure, une seule fois.', 3: 'Aucune relique en or pour l\'instant. Il faut cinq bonnes réponses sur cinq.', 2: 'Aucune relique en argent pour l\'instant. Il faut quatre bonnes réponses sur cinq.', 1: 'Aucune relique en bronze pour l\'instant. Il faut trois bonnes réponses sur cinq.' };
  return `<section class="pad full"><div class="podium">${by[3].length || by[4].length ? `<button class="dmt mt4" data-act="metal" data-v="4" aria-label="Diamant : ${pl(by[4].length, 'relique')}" aria-pressed="${at === 4}">${GEM}<strong>${by[4].length}</strong>Diamant</button>` : ''}<div class="pod${meta.deco?.p ? ' dk' : ''}">${[2, 3, 1].map(t => `<button class="mt${t}" data-act="metal" data-v="${t}" aria-label="${N[t]} : ${pl(by[t].length, 'relique')}" aria-pressed="${t === at}">${by[t][0] ? G.medal(G.relic(by[t][0]), t) : ''}${D.step(meta.deco?.p, t, by[t].length) || `<span class="step"><strong>${by[t].length}</strong>${N[t]}</span>`}</button>`).join('')}</div><div class="tray mt${at}">${by[at].length ? `<div class="album">${by[at].map((b, i) => `<button data-act="relic" data-id="${esc(b.id)}" style="--w:${i % 9 * .35}s">${G.medal(G.relic(b), at)}<span>${esc(G.relic(b).n)}</span></button>`).join('')}</div>` : `<p>${none[at]}</p>`}</div>${at > 2 && chance ? `<p class="mut dmn">${chance > 1 ? `${chance} reliques en or peuvent` : 'Une relique en or peut'} encore passer en Diamant. Touche-${chance > 1 ? 'en une' : 'la'} pour tenter ta chance.</p>` : ''}</div>${left.length ? `<details class="hunt"${ui.hunt ? ' open' : ''}><summary data-act="hunt">À découvrir <span>${left.length}</span></summary><div class="album">${left.map(r => `<button class="off" data-act="hint" data-v="${esc(r.t)}">${G.medal(r, 0)}<span>?</span></button>`).join('')}</div></details>` : ''}</section>`;
}
/** Un quiz existe : écrit, commencé, ou trouvé en ligne ou dans l'EPUB (b.qa : 1 oui, -date non, à revérifier après cette date) */
const playable = b => !!G.written(b) || b.qa === 1 || !!b.qz, unsure = b => b.st === 'lu' && !G.written(b) && (!b.qa || b.qa < 0 && -b.qa < Date.now());
function towin(lu) {
  const gone = lu.filter(b => !b.medal && G.spent(b)).length, all = lu.filter(b => !b.medal && !G.spent(b)), lost = all.filter(b => G.locked(b)).sort((a, b) => G.locked(a) - G.locked(b)), go = all.filter(b => !G.locked(b) && playable(b)), wait = LIVE ? all.filter(b => !playable(b) && !G.locked(b) && !b.qa).length : 0, adieu = gone ? `<p class="mut">${pl(gone, 'relique')} manquée${gone > 1 ? 's' : ''} après trois essais.</p>` : ''; if (!all.length) return adieu && `<section class="pad o2 full">${adieu}</section>`;
  const row = b => `<li><button data-act="relic" data-id="${esc(b.id)}">${cv(b)}<span><strong>${esc(b.t)}</strong>${esc(neat(b.a))}<em class="esl">${essais(b)}${restants(b)}</em></span><b>${G.locked(b)}<small>${G.locked(b) > 1 ? 'jours' : 'jour'}</small></b></button></li>`;
  return `${go.length || wait ? `<section class="pad o2 full"><h2>Reliques à gagner <span>${go.length}</span></h2><p class="mut">Trois bonnes réponses sur cinq la débloquent. Tu as trois essais par livre.</p>${go.length > 6 ? `<div class="stack seek"><input id="wq" type="search" placeholder="Titre ou auteur" aria-label="Chercher un quiz" value="${esc(ui.wq || '')}">${chips('wsort', [['date', 'Récents'], ['titre', 'A à Z'], ['auteur', 'Par auteur']], ui.wsort || 'date')}</div>` : ''}<div id="win">${winners(go)}</div>${wait ? `<p class="mut">Je cherche encore l'histoire de ${pl(wait, 'livre')}. ${wait > 1 ? 'Leurs quiz arriveront' : 'Son quiz arrivera'} ici si je la trouve.</p>` : ''}</section>` : ''}
    ${lost.length ? `<section class="pad o2 full"><h2>À retenter plus tard <span>${lost.length}</span></h2><ul class="late">${lost.slice(0, ui.lost ? 999 : 4).map(row).join('')}</ul>${lost.length > 4 && !ui.lost ? `<button class="btn alt" data-act="losts">Voir les ${lost.length} quiz</button>` : ''}</section>` : ''}${adieu && `<section class="pad o2 full">${adieu}</section>`}`;
}
function winners(go = lus().filter(b => !b.medal && !G.spent(b) && !G.locked(b) && playable(b))) {
  const q = norm(ui.wq || ''), s = ui.wsort || 'date', nu = t => norm(t).replace(/^(le|la|les|l|un|une|the) /, ''), nom = b => s === 'auteur' ? norm(surname(who(b.a))) : '', l = go.filter(b => norm(b.t + ' ' + b.a + ' ' + who(b.a)).includes(q)).sort((a, b) => !!b.qz - !!a.qz || (s === 'date' ? (b.date || '').localeCompare(a.date || '') : nom(a).localeCompare(nom(b)) || az(a, b, nu))), n = ui.win ? 999 : desk.matches ? 12 : 6;
  return l.length ? `<div class="wins">${l.slice(0, n).map(b => `<button data-act="quiz" data-id="${esc(b.id)}">${cv(b)}${G.medal(G.relic(b), 0)}<strong>${esc(b.t)}</strong>${essais(b)}<span>${b.qz ? 'Reprendre' : b.lock ? 'Retenter' : esc(neat(who(b.a)))}</span></button>`).join('')}</div>${l.length > n ? `<button class="btn alt" data-act="wins">Voir les ${l.length} quiz</button>` : ''}` : q ? '<p class="mut">Aucun quiz pour cette recherche.</p>' : '';
}
/** Contenu du volet Stats du compte */
function statsBody() {
  const all = lus(), ys = [...new Set(all.map(b => b.date?.slice(0, 4)).filter(Boolean))].sort().reverse(); ui.year ??= ys[0] || ''; const y = ys.includes(ui.year) ? ui.year : '', s = stats(all, y, today()), max = Math.max(1, ...s.bars.map(b => b.n));
  const hb = l => `<ul class="hb">${l.map(([k, n]) => `<li><span>${esc(k)}</span><b>${n}</b><i style="--w:${n / Math.max(...l.map(x => x[1])) * 100}%"></i></li>`).join('')}</ul>`, at = s.bars.find(b => b.k === ui.bar && b.n), top = s.bars.findIndex(b => b.n === max);
  const rec = (n, t, b) => b ? `<button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(t)} : ${esc(b.t)}">${cv(b)}<span><strong>${n}</strong>${t}</span></button>` : '';
  if (!all.length) return none('Tes stats apparaîtront avec ton premier livre lu.', addBtn());
  return `<div class="sts">${chips('year', [...ys.map(k => [k, k]), ['', 'Depuis toujours']], y)}<div class="quad tri"><p><b>${s.n}</b>${s.n > 1 ? 'livres lus' : 'livre lu'}</p><p><b>${s.pages.toLocaleString('fr-FR')}</b>pages</p><p><b>${s.mean ? dec(s.mean) : '–'}</b>de moyenne</p></div><section class="pad o1 full"><h2>${y ? 'Livres lus par mois' : 'Livres lus par an'} <span>touche une barre</span></h2><div class="card stack"><div class="cols">${s.bars.map((b, i) => `<button data-act="bar" data-v="${b.k}" aria-pressed="${at === b}" aria-label="${esc(b.name)} : ${pl(b.n, 'livre')}">${b.n && (s.bars.length < 6 || i === top || at === b) ? `<b>${b.n}</b>` : ''}<i style="height:${b.n / max * 122}px"></i>${b.s}</button>`).join('')}</div>${at ? `<div class="pick1"><p><strong>${esc(at.name)}</strong> · ${pl(at.n, 'livre')}</p><div class="posters d4">${at.l.map(b => `<button class="po" data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${cv(b)}</button>`).join('')}</div></div>` : ''}</div></section>
  <section class="pad o2"><h2>Mon rythme</h2><div class="quad"><p><b>${s.ppd}</b>pages par jour</p><p><b>${dec(s.pm)}</b>${s.pm > 1 ? 'livres' : 'livre'} par mois</p><p><b>${s.avg}</b>pages par livre</p><p><b>${s.countries(b => G.country(b.a, meta.pays))}</b>pays visités</p></div></section>
  ${s.genres.length ? `<section class="pad o3"><h2>Mes genres</h2><div class="card">${hb(s.genres.map(([k, n]) => [k === 'sf' ? 'SF' : k[0].toUpperCase() + k.slice(1), n]))}</div></section>` : ''}
  <section class="pad o3 rt"><h2>Mes auteurs</h2><div class="card">${hb(s.authors)}</div></section>
  <section class="pad o4"><h2>Records</h2><div class="recs">${rec(`${s.long?.p} p.`, 'le plus long', s.long)}${rec(`${s.short?.p} p.`, 'le plus court', s.short)}${rec(s.old?.y, 'le plus ancien', s.old)}${rec(s.best ? dec(s.best.r) + ' ★' : '', 'mon préféré', s.best)}</div></section>
  ${s.decades.length > 1 ? `<section class="pad o4 rt"><h2>Époques</h2><div class="card">${hb(s.decades)}</div></section>` : ''}
  <section class="pad o2 rt"><h2>Quiz et pile</h2><div class="quad"><p><b>${all.filter(b => b.medal).length}</b>reliques gagnées</p><p><b>${meta.quizOk || 0}</b>bonnes réponses</p><p><b>${of('pal').length}</b>livres dans la pile</p><p><b>${diet(books).months ?? '?'}</b>mois pour la vider</p></div></section></div>`;
}
/* ---------- entrée ---------- */
const GOOGLE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22 12.200c0-.7-.1-1.400-.2-2H12v3.900h5.600a4.800 4.800 0 0 1-2.100 3.100v2.600h3.400c2-1.800 3.100-4.500 3.100-7.600z"/><path fill="#34a853" d="M12 22.400c2.800 0 5.200-.9 6.900-2.600l-3.400-2.600a6.300 6.300 0 0 1-9.400-3.300H2.600v2.700A10.400 10.400 0 0 0 12 22.400z"/><path fill="#fbbc05" d="M6.100 13.900a6.200 6.200 0 0 1 0-3.900V7.300H2.600a10.400 10.400 0 0 0 0 9.300z"/><path fill="#ea4335" d="M12 5.700c1.500 0 2.900.5 4 1.600l3-3A10.400 10.400 0 0 0 2.600 7.300L6.100 10A6.200 6.200 0 0 1 12 5.700z"/></svg>`;
/** Écran d'entrée. why : { closed: adresse } si le compte n'est pas activé, { fail } si la base ne répond pas */
function gate(why) {
  const feet = `<div class="gs" aria-hidden="true">${[92, 118, 80, 128, 104, 70, 122, 96, 112].map((h, i) => `<i style="height:${h}px;background:${['#7c55d3', '#e3d7fa', 'var(--p)', '#bda4f3', '#fff', '#54349f', '#7c55d3', 'var(--p)', '#bda4f3'][i]}"></i>`).join('')}</div>`, change = '<button class="btn alt" data-act="logout">Changer de compte</button>';
  if (why) return `<section class="gate"><img src="icon.svg" alt=""><h1>${why.closed ? 'Plus qu\'une étape' : 'Petit souci'}</h1>${why.closed ? `<p>Ce compte Google n'est pas encore activé :</p><p class="adr">${esc(why.closed)}</p><p>Envoie cette adresse à la personne qui t'a parlé de Mootybrary. Dès qu'elle l'active, tu peux entrer.</p>` : '<p>La base ne répond pas. Vérifie ta connexion, puis réessaie.</p>'}<button class="btn" data-act="retry">Réessayer</button>${change}${feet}</section>`;
  return `<section class="gate"><img src="icon.svg" alt=""><h1>Mootybrary</h1><p>Ta bibliothèque de poche, et une relique à gagner pour chaque livre lu.</p><ul class="four">${[['biblio', 'Lectures'], ['pal', 'Pile à lire'], ['souhaits', 'Envies'], ['reliques', 'Reliques']].map(([k, n]) => `<li>${I[k]}${n}</li>`).join('')}</ul><button class="btn" data-act="login">${GOOGLE}Continuer avec Google</button><small>${S.live ? 'Sur invitation. Ta première connexion crée ton compte, avec une bibliothèque rien qu\'à toi.' : 'Démo : ce bouton simule la connexion et ouvre une bibliothèque d\'exemple.'}</small>${feet}</section>`;
}
/** Volet « Comptes invités », réservé au propriétaire */
const guestsBody = () => `<p>Active l'adresse Google d'une personne : à sa première connexion, elle crée sa propre bibliothèque, vide. Personne ne voit les livres des autres dans l'appli, ni toi les siens.</p><form id="inv" class="stack"><label>Adresse Google<input id="inv-m" type="email" required maxlength="120" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="prenom@gmail.com"></label><button class="btn">Activer ce compte</button></form>${guests.length ? `<ul class="inv">${guests.map(g => `<li><span><b>${esc(g.email)}</b>Activé le ${fr(g.at)}</span><button class="lk" data-act="unguest" data-v="${esc(g.email)}">${ui.unguest === g.email ? 'Confirmer' : 'Retirer'}</button></li>`).join('')}</ul><p class="mut">Retirer un compte bloque son accès sans effacer ses livres : ils reviennent si tu le réactives.</p>` : '<p class="mut">Aucun compte activé pour l\'instant.</p>'}`;

/* ---------- compte ---------- */
const LOCK = ic('M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3');
/** Décors d'une famille : ceux qu'on a d'abord, puis ceux à gagner, grisés */
const tri = k => { const r = W.rec(meta), l = D.DECORS.filter(d => d.k === k), own = d => r.dec.includes(d.id); return [...l.filter(own).map(d => [d, true]), ...l.filter(d => !own(d)).map(d => [d, false])]; };
function decRow(k, t, none, base) {
  const l = tri(k), cur = meta.deco?.[k] || '', b = lus()[0];
  return `<h2>${t} <span>${l.filter(x => x[1]).length} / ${l.length}</span></h2><div class="ro k-${k}" id="ro-${k}"><button data-act="deco" data-k="${k}" data-v="" aria-pressed="${!cur}"><span>${base}</span>${none}</button>${l.map(([d, own]) => `<button data-act="${own ? 'deco' : 'verrou'}" data-k="${k}" data-v="${d.id}" aria-pressed="${cur === d.id}"${own ? '' : ' class="no"'}><span>${vue(d, b)}${own ? '' : LOCK}</span>${esc(d.n)}</button>`).join('')}</div>`;
}
/** Thèmes : la galaxie, puis un par genre littéraire */
const themeRow = () => { const t = theme(meta); return `<h2>Thème</h2><div class="ro k-g" id="ro-g">${[['', 'Galaxie', 'Espace et science-fiction', `icons/givre-${hueOf()}.svg`], ...Object.entries(THEMES).map(([k, x]) => [k, x.n, x.d, icone(k, theme({ ...meta, g: k }).c)])].map(([k, n, d, i]) => `<button data-act="genre" data-k="g" data-v="${k}" aria-pressed="${(t?.k || '') === k}"><span><img src="${i}" alt=""></span><b>${n}</b>${d}</button>`).join('')}</div>`; };
/** Menu déroulant de couleurs, dessiné par l'appli. l : [valeur, nom, fond, acquis] */
const deroule = (act, t, cur, l, n = '') => { const x = l.find(o => o[0] === cur) || l[0]; return `<div class="dd"><h2 id="ddt-${act}">${t}${n && ` <span>${n}</span>`}</h2><button class="ddb" id="ddb-${act}" data-act="deroule" data-v="${act}" aria-expanded="false" aria-controls="ddl-${act}" aria-describedby="ddt-${act}"><i style="background:${x[2]}"></i><span>${x[1]}</span>${ic('M6 9l6 6 6-6')}</button></div><div class="ddl" id="ddl-${act}" role="group" aria-labelledby="ddt-${act}" hidden>${l.map(([k, m, bg, own = true]) => `<button data-act="${own ? act : 'verrou'}" data-v="${k}" aria-pressed="${k === x[0]}"${own ? '' : ' class="no"'}><i style="background:${bg}"></i><span>${m}</span>${own ? k === x[0] ? ic('M5 12.500l4.500 4.500L19 7.500') : '' : LOCK}</button>`).join('')}</div>`; };
/** Accents : les cinq offerts, puis ceux du quiz */
const accents = () => [...Object.entries(TINTS).filter(([k]) => !D.decor(k)).map(([k, [n, c]]) => [k, n, c]), ...tri('t').map(([d, own]) => [d.id, d.n, d.g ? `linear-gradient(135deg,${d.g})` : d.p, own])];
/** Deux choix séparés : la couleur du thème, puis l'accent. Chaque thème arrive avec le sien, « Par défaut » */
const couleurs = t => { const n = `${tri('t').filter(x => x[1]).length + 5} / ${Object.keys(TINTS).length}`; return `<div class="dds">${t ? deroule('gcoul', 'Couleur du thème', t.c, t.pal.map(([k, m, a]) => [k, m, a])) + deroule('gacc', 'Accent', TINTS[t.t] ? t.t : '', [['', 'Par défaut', t.p], ...accents()], n) : deroule('theme', 'Couleur du thème', root.dataset.theme, [['jour', 'Lilas clair', 'linear-gradient(135deg,#efe6ff,#c3abf3)'], ['nuit', 'Violet nuit', '#33197c']]) + deroule('tint', 'Accent', hueOf(), accents(), n)}</div>`; };
/** Ferme les menus déroulants */
const replie = () => { for (const e of document.querySelectorAll('.ddl:not([hidden])')) { e.hidden = true; e.previousElementSibling.lastElementChild.setAttribute('aria-expanded', 'false'); } };
/** Symbole de la série : les trois du thème, avec leur étape du moment, puis les comètes */
const genreSerie = t => { const l = tri('c'), n = etape(G.streakNow(meta, today())); return `<h2>Symbole de ta série <span>${l.filter(x => x[1]).length + 3} / ${l.length + 3}</span></h2><div class="ro k-c k-s" id="ro-c">${symboles(t.k).map(([k, m]) => `<button data-act="gsym" data-k="c" data-v="${k}" aria-pressed="${t.s === k}"><span>${symbole(t.k, k)}</span>${m}</button>`).join('')}${l.map(([d, own]) => `<button data-act="${own ? 'gsym' : 'verrou'}" data-k="c" data-v="${d.id}" aria-pressed="${t.s === d.id}"${own ? '' : ' class="no"'}><span>${vue(d)}${own ? '' : LOCK}</span>${esc(d.n)}</button>`).join('')}</div>
  ${D.decor(t.s) ? '' : `<ol class="evo" aria-label="Évolution du symbole">${PALIERS.map((j, i) => `<li${i === n ? ' aria-current="true"' : ''}>${symbole(t.k, t.s, i)}${pl(j, 'jour')}</li>`).join('')}</ol>`}`; };
const settings = () => { const t = theme(meta); return `${themeRow()}${couleurs(t)}
  ${decRow('f', 'Cadre des couvertures', 'Aucun', lus()[0] ? cv(lus()[0]) : book3('', '--c:#7c55d3'))}${decRow('p', 'Podium', 'Métal', `<svg class="pdm" viewBox="-4 -10 304 130" aria-hidden="true"><path fill="#b9c1d3" d="M0 26h94v92H0z"/><path fill="#edb63e" d="M99 2h100v116H99z"/><path fill="#cf7f4c" d="M203 42h94v76h-94z"/></svg>`)}${t ? genreSerie(t) : decRow('c', 'Comète de série', 'Flamme', FLAME)}
  <p class="mut">Les décors grisés se gagnent au quiz du jour : dans les coffres, et avec chaque relique de collection.</p><label>Prénom affiché à tes proches<input id="name" value="${esc(meta.name)}" maxlength="40"></label>${S.live ? '' : '<button class="lk" data-act="resetdemo">Remettre la démo à zéro</button>'}`; };
function retroBody() {
  const Y = retroYear(), l = lus().filter(b => b.date?.startsWith(Y)); if (!l.length) return '<p>Termine un livre pour lancer ta rétrospective.</p>';
  return `<div class="rtr"><div><b>${l.length}</b><p>${l.length > 1 ? 'livres terminés' : 'livre terminé'} en ${Y}, ${l.reduce((n, b) => n + (b.p || 0), 0).toLocaleString('fr-FR')} pages</p></div>${peek(l, 5)}</div><button class="btn" data-act="retro">Lancer ma rétrospective</button>`;
}
const retroYear = () => { const y = new Date().getFullYear(); return lus().some(b => b.date?.startsWith(y)) ? y : y - 1; };
V.compte = () => `<header class="ttl"><h1>Mon compte</h1><p>${esc(meta.name || '')}</p></header><div class="pad vols">${[['reglages', 'Réglages', I.brush, settings], ['stats', 'Stats', I.stats, statsBody], ['retro', `Rétrospective ${retroYear()}`, I.film, retroBody], ['aide', 'Aide', I.aide], ...(guests ? [['invites', 'Comptes invités', I.user, guestsBody]] : []), ['sortie', 'Se déconnecter', I.out, () => '<p>Tes livres restent enregistrés. Il faudra te reconnecter avec ton compte Google pour les retrouver.</p><button class="btn" data-act="logout">Me déconnecter</button>']].map(([k, t, i, f]) => { const on = ui.volet === k; return !f ? `<section class="vol"><button class="vh1" data-act="${k}">${i}<strong>${t}</strong>${I.next}</button></section>` : `<section class="vol${on ? ' on' : ''}"><button class="vh1" data-act="volet" data-v="${k}" aria-expanded="${on}" id="vol-${k}">${i}<strong>${t}</strong><span class="pm" aria-hidden="true"></span></button>${on ? `<div class="vb">${f()}</div>` : ''}</section>`; }).join('')}</div>`;
const link = () => location.href.split('#')[0] + '#w-' + meta.slug;
function passport() {
  const m = new Map(), un = new Map(); for (const b of lus()) { const c = G.country(b.a, meta.pays); c ? m.set(c, [...(m.get(c) || []), b]) : un.set(norm(who(b.a)), who(b.a)); }
  return `<div class="pass">${[...m].sort((a, b) => b[1].length - a[1].length).map(([c, l], i) => { const h = hash(c); return `<div class="stamp s${h % 3}" style="--r:${h % 17 - 8}deg;--k:${[212, 350, 158, 268, 24][h % 5]}"><b${c.length > 15 || /[^- ]{10}/.test(c) ? ' class="sm"' : ''}>${esc(c)}</b><span>${pl(l.length, 'livre')}</span><small>${(d => d ? `${d.slice(5, 7)}.${d.slice(0, 4)}` : '')(l.at(-1).date)}</small></div>`; }).join('') || '<p>Ton premier tampon arrive avec ton premier livre lu.</p>'}</div>${[...un].slice(0, 3).map(([k, a]) => `<label style="margin-top:12px">D'où vient ${esc(a)} ?<select data-pays="${esc(k)}" id="pays-${esc(k.replace(/ /g, '-'))}"><option value="">Choisir un pays</option>${G.COUNTRIES.map(c => `<option>${c}</option>`).join('')}</select></label>`).join('')}`;
}
async function publicPage(sl) {
  P.volet(false);
  document.body.classList.add('pub'); $('#tools').innerHTML = `<span class="brand"><img src="icon.svg" alt="">Mootybrary</span>`; app.innerHTML = '<p class="pad" style="padding-top:40px">Ouverture de la liste…</p>';
  let w; try { w = await S.wishlist(sl); } catch { app.innerHTML = `<div class="pad" style="padding-top:40px">${none('La liste n\'a pas pu être chargée. Vérifie ta connexion et recharge la page.')}</div>`; return; }
  if (!location.hash.startsWith('#w-')) return; if (!w) { app.innerHTML = `<div class="pad" style="padding-top:40px">${none('Ce lien ne correspond à aucune liste.')}</div>`; return; }
  ui.pub = sl; ui.w = w;
  app.innerHTML = `<header class="ttl pubt"><h1>Faire plaisir à ${esc(w.name)}</h1><p>Réserve un livre pour éviter les doublons. ${esc(w.name)} ne verra rien dans son appli.</p></header><div class="pad" id="wls">${wishList()}</div>${S.live ? '' : '<p class="pad back"><a class="btn alt" href="#souhaits">Revenir à l\'appli</a></p>'}`; stuck();
}

/* ---------- rendu ---------- */
const tab = () => { const h = location.hash.slice(1); return h === 'stats' ? 'compte' : Object.hasOwn(V, h) ? h : 'accueil'; };
const TINTS = { rose: ['Rose', '#f58abb'], or: ['Doré', '#f5bd41'], acide: ['Vert acide', '#c6ec3f'], corail: ['Corail', '#ff8a66'], menthe: ['Menthe', '#5fe0c3'], ...Object.fromEntries(D.DECORS.filter(d => d.k === 't').map(d => [d.id, [d.n, d.p]])) }, hueOf = () => TINTS[meta.tint] ? meta.tint : 'rose';
const logo = () => { const t = theme(meta); return t ? icone(t.k, t.c) : `icons/givre-${hueOf()}.svg`; }, accent = () => { const t = theme(meta); return t ? TINTS[t.t]?.[1] || t.p : TINTS[hueOf()][1]; }, NAMES = { biblio: 'Bibliothèque', pal: 'Pile à lire', reliques: 'Reliques', souhaits: 'Envies', compte: 'Mon compte' };
/** Le nom de la page prend la place de « Mootybrary » quand le bandeau est replié */
const brand = t => `<a class="brand" href="#accueil" aria-label="Mootybrary, accueil"><img src="${logo()}" alt=""><span class="nm"><i>Mootybrary</i>${NAMES[t] ? `<i>${NAMES[t]}</i>` : ''}</span></a>`;
function look() { const t = theme(meta); root.dataset.theme = !t && meta.theme === 'nuit' ? 'nuit' : 'jour'; root.dataset.c = hueOf(); window.boot?.theme(t && { g: t.k, c: t.c, p: TINTS[t.t]?.[1] || '' }); $('link[rel=icon]').href = logo(); $('link[rel=apple-touch-icon]').href = logo().replace('.svg', '-180.png'); frame(); }
/** Les dégradés des décors, une fois dans la page, et le cadre choisi en image de fond de toutes les couvertures */
function frame() {
  if (!$('#dz')) document.body.insertAdjacentHTML('afterbegin', `<svg id="dz" width="0" height="0" aria-hidden="true"><defs>${D.defs()}</defs></svg><style id="dzf"></style>`);
  const k = (meta.deco?.f || '') + accent(); if (frame.k === k) return; frame.k = k; const u = D.cadreUrl(meta.deco?.f, accent()); root.toggleAttribute('data-cadre', !!u);
  $('#dzf').textContent = u ? `.cv:not(.ro .cv,.cvf .cv,.hit .cv) .fa::after{background:${u} 0 0/100% 100% no-repeat;box-shadow:none}` : '';
}
/** Le petit volet « Installe l'appli » : à l'entrée et sur l'accueil, seulement dans un navigateur */
const pose = () => P.volet(S.live && !location.hash.startsWith('#w-') && (!!$('.gate') || ready && tab() === 'accueil'));
function render(keep) {
  if (location.hash.startsWith('#w-')) return publicPage(location.hash.slice(3));
  document.body.classList.remove('pub'); if (!ready) return; if (location.hash === '#jouer') history.replaceState(null, '', '#reliques'); if (location.hash === '#stats') { ui.volet = 'stats'; history.replaceState(null, '', '#compte'); } gather(books.map(b => b.a), CATALOG.map(c => c.a), books.filter(b => b.nf));
  const y = scrollY, t = tab(), f = document.activeElement?.id, pos = document.activeElement?.selectionStart, hx = $('.nows')?.scrollLeft;
  look(); $('#tools').innerHTML = `${brand(t)}${[['souhaits', 'Mes envies', I.heart], ['compte', 'Mon compte', I.user]].map(([k, n, i]) => `<a class="stl" href="#${k}" aria-label="${n}"${t === k ? ' aria-current="page"' : ''}>${i}</a>`).join('')}`;
  $('#nav').innerHTML = [['accueil', 'Accueil'], ['biblio', 'Biblio'], 0, ['pal', 'PAL'], ['reliques', 'Reliques']].map(x => x ? `<a href="#${x[0]}"${x[0] === t ? ' aria-current="page"' : ''}>${I[x[0]]}<span>${x[1]}</span></a>` : `<button data-act="add" aria-label="Ajouter un livre">${I.plus}</button>`).join('');
  app.className = 'v-' + t; const ty = keep && ui.trayOf === ui.metal ? $('.tray .album')?.scrollTop : 0; ui.trayOf = ui.metal; app.innerHTML = V[t](); spin(); poster(); fitTray(ty); scrollTo(0, keep ? y : 0); if (keep && hx && $('.nows')) $('.nows').scrollLeft = hx; stuck(); pose();
  if (keep && f && app.contains(document.getElementById(f))) { const e = document.getElementById(f); e.focus({ preventScroll: true }); try { e.setSelectionRange(pos, pos); } catch { } }
}
const X = `<button class="x" data-act="close" aria-label="Fermer">${I.x}</button>`;
const show = (h, cls = '') => { const y = sheet.className === cls ? sheet.scrollTop : 0; sheet.className = cls; sheet.innerHTML = X + h; if (tst.classList.contains('on')) sheet.append(tst); if (!sheet.open) { sheet.showModal(); document.body.style.overflow = 'hidden'; } sheet.scrollTop = y; };

/** Volet de verre. `on(bouton, volet)` traite un toucher et rend true pour fermer ; toucher à côté ferme aussi. */
const glass = (h, on, end) => {
  const d = document.createElement('dialog'); d.id = 'mots'; d.autofocus = true; d.setAttribute('aria-labelledby', 'mots-t'); d.innerHTML = h;
  d.onclick = e => { const b = e.target.closest('button,a'), r = d.getBoundingClientRect(); if (b ? !b.disabled && on(b, d) : e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) d.close(); };
  d.onclose = () => { if (d.contains(tst)) (sheet.open ? sheet : document.body).append(tst); d.remove(); end?.(); }; document.body.append(d); d.showModal();
};
/** Demande le niveau d'envie : 1, 2 ou 3, ou 0 si on referme sans choisir */
const envie = now => new Promise(ok => { let n = 0; glass(`<p id="mots-t">Quelle envie ?</p>${[3, 2, 1].map(v => `<button data-n="${v}"${v === now ? ' aria-current="true"' : ''}>${PRIO[v]}</button>`).join('')}`, b => { n = +b.dataset.n; navigator.vibrate?.(10); return true; }, () => ok(n)); });
const added = (st, p) => st === 'wish' ? `Dans tes envies : ${PRIO[p].toLowerCase()}` : `Ajouté : ${ST[st]}`;
const freshBook = () => { ui.side = 'livre'; ui.tool = ''; ui.edit = false; };
const relicBox = b => { const r = G.relic(b), n = G.locked(b), fin = G.spent(b); return `<button class="card rq" data-act="${b.medal || n || fin ? 'relic' : 'quiz'}" data-id="${esc(b.id)}">${G.medal(r, b.medal)}<span><strong>${b.medal ? esc(r.n) : fin ? 'Relique manquée' : n ? 'Quiz fermé' : 'Une relique t\'attend'}</strong>${b.medal ? `Relique en ${G.METAL[b.medal].toLowerCase()}${G.shiny(b) ? '. Diamant à tenter' : ''}` : fin ? 'Trois essais joués' : n ? `Encore ${pl(n, 'jour')}` : 'Cinq questions'}${!(b.medal > 2) && !fin ? `<em class="esl">${essais(b)}${restants(b)}</em>` : ''}</span></button>`; };
const wishBox = b => `<div class="card stack"><label>Envie<select id="f-prio" data-f="prio">${[3, 2, 1].map(n => `<option value="${n}"${(b.prio || 1) === n ? ' selected' : ''}>${PRIO[n]}</option>`).join('')}</select></label><label>Précision pour qui l'offre<input id="f-wn" data-f="wn" maxlength="120" value="${esc(b.wn || '')}" placeholder="Édition, format…"></label><label>Lien exact de la fiche Cultura (facultatif)<input type="url" id="f-cultura" data-f="cultura" value="${esc(b.cultura || '')}" placeholder="https://www.cultura.com/p-…"></label></div>`;
/** Étoile dessinée, pleine, à moitié ou vide */
const star = (b, n) => { const k = b.r >= n ? 'on' : b.r === n - .5 ? 'hf' : ''; return `<button data-act="rate" data-v="${n}" aria-label="${n} sur 5" class="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${k === 'hf' ? '<linearGradient id="demi"><stop offset=".5"/><stop offset=".5" stop-opacity="0"/></linearGradient>' : ''}<path d="M12 2.800l2.850 5.900 6.450.9-4.700 4.500 1.150 6.400L12 17.400l-5.750 3.100 1.150-6.400-4.700-4.500 6.450-.9z"/></svg></button>`; };
/** Note, date et impressions. « Modifier » ouvre les champs sur place. */
function avisBox(b) {
  const lu = b.st === 'lu', d = lu && fr(b.date);
  return `<h2>${I.avis}Mon avis${ui.edit ? '' : '<button class="lk" data-act="avis" aria-label="Modifier mon avis">Modifier</button>'}</h2>
  ${lu ? `<div class="rate" role="group" aria-label="Ma note${b.r ? ` : ${dec(b.r)} sur 5` : ''}">${[1, 2, 3, 4, 5].map(n => star(b, n)).join('')}</div>${ui.rated && b.r ? `<p class="mut ctr">Retouche l'étoile pour ${b.r % 1 ? 'effacer' : 'une demi-note'}.</p>` : ''}` : ''}
  ${ui.edit ? `${lu ? `<label>Date de lecture<input type="date" id="f-date" value="${esc(b.date || '')}" max="${today()}"></label>` : ''}<label>Mes impressions<textarea id="f-note">${esc(b.note || '')}</textarea></label><div class="go2"><button class="btn" data-act="avisok">Enregistrer</button><button class="btn alt" data-act="avisno">Annuler</button></div>` : `${d ? `<p class="ldt">${I.date}Lu le ${d}</p>` : ''}${b.note ? `<p class="blurb">${esc(b.note)}</p>` : ''}${lu && (b.note || b.r) ? versBabelio(b, `<button class="btn alt" data-act="surbab">${I.share}${b.note ? 'Copier ma critique et ouvrir Babelio' : 'Noter aussi sur Babelio'}</button>`) : ''}`}`;
}
/** Garde ce qui est écrit dans « Mon avis », même si on quitte la fiche sans toucher « Enregistrer » */
const keepAvis = () => { const n = $('#f-note'), d = $('#f-date'), b = cur(); if (!n || !b) return; const note = n.value.trim(), date = d ? d.value : b.date; if (note === (b.note || '') && date === b.date) return; b.note = note; b.date = date; save(b); };
const TOOL = {
  epub: ['EPUB', b => b.epub, b => b.epub ? `<div class="file"><i>EPUB</i><span><strong>${esc(b.epub.name.replace(/\.epub$/i, ''))}</strong>${dec((b.epub.size / 1e6).toFixed(1))} Mo</span><button data-act="rmepub" aria-label="Retirer le fichier">${I.bin}</button></div><div class="go2"><a class="btn" href="https://www.amazon.fr/sendtokindle" target="_blank" rel="noopener">${I.send}Vers Kindle</a>${S.live ? `<button class="btn alt" data-act="dl">${I.down}Télécharger</button>` : ''}</div>` : drop('Déposer l\'EPUB', 'one')],
  cit: ['Citer', b => b.quotes?.length, b => `${(b.quotes || []).map((q, i) => `<blockquote>${esc(q)}<button data-act="rmq" data-v="${i}" aria-label="Supprimer la citation">${I.x}</button></blockquote>`).join('')}<div id="ocr"></div><label class="btn">${I.cam}Photographier une page<input type="file" id="shotq" accept="image/*" capture="environment" class="vh"></label><textarea id="f-q" aria-label="Nouvelle citation" placeholder="Ou recopie un passage"></textarea><button class="btn alt" data-act="addq">Garder cette citation</button>`],
  pret: ['Prêter', b => b.loan, b => b.loan ? `<p>Chez ${esc(b.loan.to)} depuis ${pl(days(b.loan.since), 'jour')}.</p><button class="btn alt" data-act="back" data-id="${esc(b.id)}">Il est rendu</button>` : '<input id="f-loan" aria-label="Prêté à" placeholder="Prénom" maxlength="40"><button class="btn alt" data-act="lend">Prêter</button>'],
  caps: ['Capsule', b => b.capsule, b => { const c = b.capsule; return !c ? '<p>Un mot à toi-même sur ce livre. Il se rouvre dans un an.</p><textarea id="f-cap" aria-label="Message de la capsule"></textarea><button class="btn alt" data-act="seal">Sceller pour un an</button>' : c.open <= today() ? `<blockquote>${esc(c.text)}</blockquote><button class="btn alt" data-act="rmcap">En écrire une autre</button>` : `<p>Scellée jusqu'au ${fr(c.open)}.</p>`; }]
};
/** Boutons ronds : à la couleur d'accent quand c'est rempli ; le panneau du bouton touché s'ouvre dessous */
const tools = (b, l) => `<div class="card tls"><div class="rac">${l.map(k => k === 'sac' ? `<a href="${esc(cultura(b))}" target="_blank" rel="noopener"${isCultura(b.cultura) ? ' class="ok"' : ''}><i>${I.sac}</i>Cultura</a>` : `<button id="tl-${k}" data-act="tool" data-v="${k}" aria-expanded="${ui.tool === k}"${TOOL[k][1](b) ? ' class="ok"' : ''}><i>${I[k]}</i>${TOOL[k][0]}${k === 'cit' && b.quotes?.length ? `<em>${b.quotes.length}</em>` : ''}</button>`).join('')}</div>${l.includes(ui.tool) ? `<div class="tp">${TOOL[ui.tool][2](b)}</div>` : ''}</div>`;
/** Fiche d'un livre : couverture et relique, titre, rangement, puis deux volets, « Le livre » et « Ma lecture ». Une section sans contenu reste à sa place, vide. */
function book(id) {
  const b = get(id); if (!b) return; if (ui.id !== id) freshBook(); ui.id = id; const lire = ui.side === 'lire', u = src(b), dl = [b.y, b.p && b.p + ' pages'].filter(Boolean).join(' · ');
  show(`<div class="bain" style="--c:${col(b)}" aria-hidden="true"><i>${u ? `<img src="${esc(u)}" alt="" decoding="async">` : ''}</i></div>
  <div class="bh"><div class="cvb nat">${cv(b, 'hd')}<button class="chg" data-act="cover" aria-label="Changer la couverture">${I.cam}</button></div>${b.st === 'lu' ? relicBox(b) : ''}</div>
  <div class="bd stack fi"><div class="card bt"><h1>${esc(b.t)}</h1>${b.cy ? `<p class="cyc"><button class="lk" data-act="cyc" data-v="${esc(b.cy)}">${esc(cycle(b))}</button></p>` : ''}<p><span><button class="lk" data-act="author" data-v="${esc(b.a)}">${esc(b.a)}</button>${dl ? ' ·' : ''}</span>${dl ? ` <span>${esc(dl)}</span>` : ''}</p></div>
  <div class="seg4" role="group" aria-label="Rangement">${Object.entries(ST).map(([k, l]) => `<button data-act="st" data-v="${k}" aria-pressed="${b.st === k}">${l}</button>`).join('')}</div>
  ${b.st === 'cours' ? `<div class="card stack"><div class="prog"><b id="pcv">${pct(b)}</b>%</div><input type="range" id="f-pcr" min="0" max="100" value="${pct(b)}" aria-label="Progression en pourcentage, comme sur le Kindle"><div class="row"><label style="flex:1">% du Kindle<input type="number" inputmode="numeric" id="f-pc" data-f="pc" min="0" max="100" value="${pct(b)}"></label><label style="flex:1">ou page<input type="number" inputmode="numeric" id="f-page" data-f="page" min="0" value="${b.page || 0}"></label></div><button class="btn" data-act="st" data-v="lu">J'ai fini !</button></div>` : ''}
  <div class="card vol2" role="tablist">${[['livre', 'Le livre', I.livre], ['lire', 'Ma lecture', I.avis]].map(([k, n, i]) => `<button role="tab" id="side-${k}" data-act="side" data-v="${k}" aria-selected="${ui.side === k}">${i}${n}</button>`).join('')}</div>
  ${lire ? `<section class="card avis">${avisBox(b)}</section>${tools(b, ['cit', 'pret', 'caps'])}` : `<section class="card sum" id="sum">${sumBox(b)}</section>${b.st === 'wish' ? wishBox(b) : ''}${tools(b, ['epub', 'sac'])}`}
  <div class="fin"><button class="btn alt" data-act="edit">${I.pen}Modifier la fiche</button><button class="btn alt" data-act="del">${I.bin}<span>Supprimer</span></button></div></div>`, 'full');
  if (LIVE && !b.sum && !telling.has(id) && !(b.sx > Date.now())) { tell(id); sumShow(id); }
}
const drop = (t, k) => `<label class="drop" data-drop="${k}"><strong>${t}</strong><span class="mut">Un fichier .epub, 20 Mo maximum</span><input type="file" id="epub-${k}" data-epub="${k}" accept=".epub,application/epub+zip" class="vh"></label>`;
function author(a) {
  const mine = books.filter(b => norm(who(b.a)) === norm(who(a))).sort((x, y) => az(x, y)), left = CATALOG.filter(c => norm(who(c.a)) === norm(who(a)) && !books.some(b => owned(b, c))).sort((x, y) => az(x, y)), c = G.country(a, meta.pays);
  if (!mine.length) return;
  show(`<div class="ah" style="${tint(mine[0])}"><h1>${esc(who(a))}</h1><p>${[c, pl(mine.filter(b => b.st === 'lu').length, 'livre lu'), mean(mine) + ' ★'].filter(Boolean).join(' · ')}</p></div><div class="bd stack"><div class="posters d3">${mine.map(b => `<button class="po" data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${cv(b)}${b.st === 'lu' ? stars(b.r) : b.st === 'pal' && !inPal() ? '' : `<span class="mut">${ST[b.st]}</span>`}${b.cy ? `<span class="mut">${esc(cycle(b))}</span>` : ''}</button>`).join('')}</div>${left.length ? `<h2>Pas encore chez toi</h2><div class="posters d3">${left.map(b => `<button class="po" data-act="take" data-id="${esc(b.id)}" data-st="pal" aria-label="Ajouter ${esc(b.t)} à la PAL">${cv(b)}<span class="mut">+ PAL</span></button>`).join('')}</div>` : ''}</div>`, 'full');
}

/* ---------- cycles : tomes chez moi et tomes qui manquent ---------- */
const TOMES = 'mooty-tomes', vus = (() => { try { return JSON.parse(localStorage.getItem(TOMES)) || {}; } catch { return {}; } })(), cle = m => norm(m.t + ' ' + m.a);
/** Un tome qui manque, habillé avec ce qu'on sait déjà de lui */
const absent = m => { const o = [...CATALOG, ...POOL].find(x => same(x, m)), v = vus[cle(m)]; return { ...o, ...(v?.cover ? v.b : {}), ...(!o?.cover && v?.cover ? { cover: v.cover } : {}), id: o?.id || slug(m.t + ' ' + m.a), g: o?.g || [], ...m }; };
function tome({ n, b, m }) {
  const no = `<b>${n == null ? '–' : deux(n)}</b>`; if (b) return bk(b, `${cv(b)}<span>${no}${b.st === 'lu' ? stars(b.r) || 'Lu' : ST[b.st]}</span>`, b.st === 'wish' ? 'mq' : '');
  const k = `data-v="${esc(m.cy)}" data-n="${m.cn}"`; if (!m.t) return `<button class="mq" data-act="trou" ${k} aria-label="${esc(m.cy)}, tome ${m.cn} : pas chez toi. Le chercher"><span class="cv vide">?</span><span>${no}<u>Chercher</u></span></button>`;
  return `<button class="mq" data-act="manque" ${k} data-k="${esc(cle(m))}" aria-label="${esc(m.t)}, tome ${m.cn} : pas chez toi. L'ajouter">${cv(absent(m))}<span>${no}<u>Ajouter</u></span></button>`;
}
const combien = s => s.all ? `${s.has} sur ${s.all}` : pl(s.has, 'livre');
function cyclesView(max) {
  const q = norm(ui.q), l = series(books).filter(s => max || norm([s.cy, ...s.l.map(x => (x.b || x.m).t + ' ' + (x.b || x.m).a)].join(' ')).includes(q)); setTimeout(images, 900);
  if (!l.length) return `<div class="pad">${none(q ? 'Aucun cycle ne correspond.' : 'Aucun cycle pour l\'instant. Tu peux en noter un dans « Modifier la fiche » d\'un livre.')}</div>`;
  return `<div class="cys">${l.slice(0, max || 999).map(s => `<section><h3><button data-act="cyc" data-v="${esc(s.cy)}">${esc(s.cy)}</button><span>${combien(s)}</span></h3><div class="cyr">${s.l.map(tome).join('')}</div></section>`).join('')}</div>`;
}
/** Page d'un cycle : tous ses tomes */
function cycleSheet(v) {
  const s = series(books).find(s => racine(s.cy) === racine(v)); if (!s) return; const f = s.l.find(x => x.b)?.b; setTimeout(images, 900); ui.id = null;
  show(`<div class="ah" style="${tint(f)}"><h1>${esc(s.cy)}</h1><p>${[who(f.a), combien(s)].map(esc).join(' · ')}</p></div><div class="bd"><div class="posters d3 cyg" data-cy="${esc(s.cy)}">${s.l.map(tome).join('')}</div></div>`, 'full');
}
/** Le livre tel que les boutiques le connaissent : couverture, ISBN, pages. null : pas de réponse. */
async function trouve(m) {
  const q = m.t + ' ' + who(m.a); let e = leTome(await apple(q), m); if (!e) try { e = leTome(await online(q), m) || leTome(await online(`${m.cy} ${m.t}`), m); } catch { return null; }
  const v = { at: Date.now(), ...(e ? { cover: e.cover, b: { isbn: e.isbn || null, ...(e.p ? { p: e.p } : {}) } } : {}) }; vus[cle(m)] = v; try { localStorage.setItem(TOMES, JSON.stringify(vus)); } catch { } return v;
}
/** Cherche une par une les couvertures des tomes manquants affichés, tant qu'on les regarde */
async function images() {
  if (images.on || !LIVE) return; images.on = true; const no = new Set();
  try {
    for (;;) {
      if (!navigator.onLine) return; const m = series(books).flatMap(s => s.l).map(x => x.m).find(m => m?.t && !no.has(cle(m)) && !(vus[cle(m)] && (vus[cle(m)].cover || Date.now() - vus[cle(m)].at < 14 * 864e5)) && !src(absent(m)) && document.querySelector(`[data-k="${CSS.escape(cle(m))}"]`)); if (!m) return;
      const k = cle(m); no.add(k); if (await trouve(m)) document.querySelectorAll(`[data-k="${CSS.escape(k)}"] .cv`).forEach(e => e.outerHTML = cv(absent(m))); else if (no.size > 3 && !Object.keys(vus).length) return;
      await new Promise(r => setTimeout(r, images.gap || 3500));
    }
  } finally { images.on = false; }
}
/** Un tome qui manque : dans la PAL ou dans les envies ? */
async function manque(v, n) {
  const m = series(books).find(s => s.cy === v)?.l.find(x => x.m?.cn === +n)?.m; if (!m) return;
  const st = await new Promise(ok => { let r; glass(`<p id="mots-t"><strong>${esc(m.t)}</strong><br>${esc(cycle(m))}</p><button data-v="pal">Ajouter à ma PAL</button><button data-v="wish">Ajouter à mes envies</button>`, b => { r = b.dataset.v; return true; }, () => ok(r)); }); if (!st) return;
  const p = st === 'wish' ? await envie() : 0; if (st === 'wish' && !p) return;
  const b = put(absent(m), st, p), page = $('.cyg')?.dataset.cy, refait = () => { render(true); if (page && $('.cyg')) cycleSheet(page); }; stored = false; refait(); toast(added(st, p));
  if (LIVE && !src(b)) { const v = await trouve(m), x = get(b.id); if (v?.cover && x && !x.cover && !x.shot) { x.cover = v.cover; x.isbn ||= v.b.isbn; x.p ||= v.b.p || null; save(x); if (!sheet.open || $('.cyg')) refait(); } }
}

/* ---------- résumé de l'éditeur (4e de couverture) ---------- */
const telling = new Set();
function sumBox(b, edit) {
  const g = b.g?.length ? `<p class="gen">${esc(b.g.slice(0, 3).join(' · '))}</p>` : '';
  if (edit) return `<h2>${I.txt}Résumé</h2><div id="ocrs"></div><label class="btn alt">${I.cam}Photographier le dos du livre<input type="file" id="shots" accept="image/*" capture="environment" class="vh"></label><textarea id="f-sum" aria-label="Résumé" maxlength="4000" placeholder="Ou recopie le résumé">${esc(b.sum || '')}</textarea><div class="go2"><button class="btn" data-act="sumsave">Enregistrer</button><button class="btn alt" data-act="sumno">Annuler</button></div>`;
  const h = `<h2>${I.txt}Résumé<button class="lk" data-act="sumedit" aria-label="Modifier le résumé">Modifier</button></h2>`;
  if (b.sum) return `${h}<p class="blurb${b.sum.length > 260 ? ' cut' : ''}">${esc(b.sum)}</p>${b.sum.length > 260 ? '<button class="lk" data-act="summore">Lire la suite</button>' : ''}${g}`;
  return h + (telling.has(b.id) ? '<p class="mut">Je cherche le résumé de l\'éditeur…</p>' : '') + g;
}
const sumShow = id => { if (sheet.open && ui.id === id && $('#sum') && !$('#f-sum')) $('#sum').innerHTML = sumBox(get(id)); if (inPal() && ui.at === id && get(id)?.sum) spin.show?.(); };
/** Cherche le résumé d'un livre et le garde avec lui. Rend false si les sources n'ont pas répondu. */
async function tell(id) {
  let b = get(id); if (!b || b.sum || telling.has(id) || !LIVE) return true; const k = b.t + '|' + b.a; telling.add(id); let up = false, sum = '', l = [];
  try {
    l = await seek(b); up = l.ok; sum = blurb(l, b, G.sameStory);
    if (!sum && b.epub) try { const f = await S.getEpub(id), d = f && plain((await readEpub(await f.arrayBuffer())).d); if (d && d.length > 119 && isFr(d)) sum = d.slice(0, 4000); } catch { }
  } catch { } finally { telling.delete(id); }
  b = get(id); if (!b || !ready) return up; if (!b.sum && k === b.t + '|' + b.a && (sum || up)) { if (sum) { b.sum = sum; delete b.sx; } else b.sx = Date.now() + (l.all ? 14 : 1) * 864e5; save(b); }
  sumShow(id); return up || !!sum;
}
/** Remplit les résumés manquants un par un, la PAL d'abord, sans saturer les sources */
async function tales() {
  if (tales.on || !ready || !LIVE) return; tales.on = true; const tried = tales.tried ||= new Set(); let down = 0;
  try { for (let b; (b = books.filter(b => !b.sum && !(b.sx > Date.now()) && !tried.has(b.id)).sort((x, y) => (y.st === 'pal') - (x.st === 'pal') || (y.st === 'cours') - (x.st === 'cours'))[0]);) { tried.add(b.id); if (await tell(b.id)) down = 0; else { tried.delete(b.id); if (++down > 3) return; } await new Promise(r => setTimeout(r, (tales.gap || 6000) * (down + 1))); } } finally { tales.on = false; }
}
async function backPhoto(f) {
  const id = ui.id; if (!f || !$('#ocrs')) return; $('#ocrs').innerHTML = '<p>Lecture du dos du livre…</p><div class="bar"><i id="ocrp" style="width:5%"></i></div>'; let m = 'Je n\'ai pas trouvé de texte. Cadre bien à plat, avec de la lumière.';
  try { const O = await import('./ocr.js'), l = O.phrases(await O.read(f, p => { if ($('#ocrp')) $('#ocrp').style.width = p * 100 + '%'; })); if (ui.id !== id || !$('#f-sum')) return; if (l.length) { $('#f-sum').value = l.join(' ').slice(0, 4000); m = 'Relis et enlève ce qui dépasse, puis enregistre.'; } } catch { m = 'La lecture de photo ne marche pas ici. Recopie le résumé à la main.'; }
  if (ui.id === id && $('#ocrs')) $('#ocrs').innerHTML = `<p>${m}</p>`;
}

/* ---------- PAL : oracle, aveugle, recommandations ---------- */
const drawFrom = () => { const l = of('pal').filter(b => (!ui.mood || b.g?.includes(ui.mood)) && (b.p || 0) <= ui.max), o = l.length > 1 ? l.filter(b => b.id !== ui.pick) : l; ui.pick = o[Math.random() * o.length | 0]?.id ?? ''; return get(ui.pick); };
function oracle(res) {
  const moods = [...new Set(of('pal').flatMap(b => b.g || []))].sort((a, b) => a.localeCompare(b, 'fr'));
  show(`<div class="bd orac stack"><h1>L'oracle</h1><div class="cards3${res ? ' done' : ''}">${of('pal').slice(0, 3).map((b, i) => `<i style="--i:${i - 1}">${res && i === 1 ? cv(res) : ''}</i>`).join('')}</div>${res ? `<h2 class="ctr">${esc(res.t)}</h2><p class="ctr">${esc(res.a)}${res.p ? `, ${res.p} pages` : ''}</p><button class="btn" data-act="start" data-id="${esc(res.id)}">Je commence</button>` : res === undefined && ui.pick === '' ? '<p class="ctr">Rien ne colle. Élargis un peu.</p>' : ''}<p class="mut">J'ai envie de</p>${chips('mood', [['', 'peu importe'], ...moods.map(m => [m, m])], ui.mood)}<label><span>Pas plus de <span id="maxv">${ui.max}</span> pages</span><input id="max" type="range" min="150" max="1100" step="50" value="${ui.max}"></label><button class="btn${res ? ' alt' : ''}" data-act="draw">${res ? 'Un autre' : 'Tire une carte'}</button></div>`, 'full dark');
}
function blind() {
  ui.mood = ''; ui.max = 9999; const b = drawFrom(); ui.max = 1100; if (!b) return;
  show(`<div class="bd stack blind"><h1>Rendez-vous à l'aveugle</h1><button class="pack" data-act="tear" data-id="${esc(b.id)}" aria-label="Déchirer le paquet"><span class="in">${cv(b)}</span><span class="paper"><em>${esc((b.g || []).slice(0, 3).join(', ') || 'genre inconnu')}</em><em>années ${b.y ? Math.floor(b.y / 10) * 10 : '?'}</em><em>${(b.p || 300) < 300 ? 'un week-end de lecture' : (b.p || 300) < 500 ? 'une bonne semaine' : 'un beau pavé'}</em></span></button><p class="ctr" id="bl">Touche le paquet si tu acceptes de le lire.</p><button class="btn alt" data-act="blind">Un autre paquet</button></div>`, 'full');
}
const LOT = 25; let dk = [], POOL = [], recos = { k: '', l: [] };
import('./pool.js').then(m => { POOL = m.POOL; if (ready && tab() === 'pal' && !sheet.open) render(true); }, () => { });
/** Suggestions : catalogue intégré, vivier (pool.js) et autres livres des auteurs aimés. Gardées tant que ni les livres ni les notes ne changent. */
function pourToi() {
  const k = [POOL.length, ui.found.length, meta.no?.length, ...books.map(b => b.id + b.t + b.a + b.st + (b.r || '') + (b.g || []))].join('|');
  if (recos.k !== k) recos = { k, l: recommend(books, [...CATALOG, ...POOL, ...ui.found], meta.no) }; return recos.l;
}
/** Cherche chez Apple Livres les autres livres des auteurs les mieux notés : un auteur à la fois, réponses gardées deux semaines sur l'appareil */
let fishing = false;
async function vivier() {
  if (fishing || !ready || !LIVE) return; fishing = true; const KEY = 'mooty-vivier', now = Date.now(); let c = {}; try { c = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }
  const list = loved(books), skip = [...CATALOG, ...POOL], pose = () => { const seen = [...skip]; ui.found = list.flatMap(({ a }) => c[norm(a)]?.l || []).filter(x => !seen.some(o => o.id === x.id) && seen.push(x)); if (tab() === 'pal' && !sheet.open && !app.contains(document.activeElement)) render(true); };
  try {
    pose(); let down = 0;
    for (const { a, g } of list) {
      const k = norm(a); if (c[k] && now - c[k].at < 14 * 864e5) continue; if (!ready || !navigator.onLine) return;
      const l = await byAuthor(a); if (!l) { if (++down > 2) return; await new Promise(r => setTimeout(r, 30000 * down)); continue; }
      c[k] = { at: now, l: fromAuthor(l, a, g, skip).slice(0, 10) }; try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(c).sort((x, y) => y[1].at - x[1].at).slice(0, 40)))); } catch { } pose();
      await new Promise(r => setTimeout(r, vivier.gap || 5000));
    }
  } finally { fishing = false; }
}
/** Une suggestion sans couverture : on la cherche au moment de la montrer */
async function vetir(b) {
  if (!b || !LIVE || src(b) || b.look) return; b.look = 1; const last = norm(surname(who(b.a))[0]), l = await apple(b.t + ' ' + who(b.a)), e = l.find(d => norm(d.a).includes(last) && owned(d, b)); if (!e) return;
  b.cover = e.cover; b.isbn ||= e.isbn; const o = POOL.find(x => x.id === b.id); if (o) { o.cover = e.cover; o.isbn ||= e.isbn; } const at = $(['.deck #dc .cv', '.deck .nx .cv'][dk.indexOf(b)] || '#rien'); if (at) at.outerHTML = cv(b);
}
function deck(first) {
  if (first || !dk.length) dk = pourToi().slice(0, LOT);
  const [b, n] = dk;
  show(`<div class="bd deck"><h1>Pour toi</h1>${b ? `<div class="pile">${n ? `<div class="dc nx">${cv(n)}</div>` : ''}<div class="dc" id="dc">${cv(b)}<span class="yes">PAL</span><span class="no">Non</span><span class="up">Envie</span></div></div><h2>${esc(b.t)}</h2><p>${esc(b.a)}${b.y ? `, ${b.y}` : ''}</p><p class="mut">Parce que tu as mis ${dec(b.because.r)} à ${esc(b.because.t)}</p><div class="acts"><button data-act="sw" data-v="no" aria-label="Pas pour moi">${I.x}</button><button data-act="sw" data-v="wish" aria-label="Ajouter aux envies">${I.heart}</button><button data-act="sw" data-v="pal" aria-label="Ajouter à la PAL">${I.pal}</button></div>` : '<p>Tu as tout trié. Note d\'autres livres pour de nouvelles idées.</p>'}</div>`, 'full');
  [b, n].forEach(vetir);
  const el = $('#dc'); if (!el) return; let x0, y0, dx = 0, dy = 0;
  el.onpointerdown = e => { x0 = e.clientX; y0 = e.clientY; el.setPointerCapture(e.pointerId); el.style.transition = 'none'; };
  el.onpointermove = e => { if (x0 == null) return; dx = e.clientX - x0; dy = e.clientY - y0; el.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 14}deg)`; el.dataset.go = Math.abs(dx) > 50 ? dx > 0 ? 'pal' : 'no' : dy < -60 ? 'wish' : ''; };
  el.onpointerup = el.onpointercancel = () => { x0 = null; el.style.transition = ''; const g = el.dataset.go; if (g && (Math.abs(dx) > 90 || dy < -90)) sw(g); else { el.style.transform = ''; el.dataset.go = ''; } };
}
async function sw(v) {
  const el = $('#dc'); let p; if (!dk.length) return; if (v === 'wish' && !(p = await envie())) { if (el) { el.style.transform = ''; el.dataset.go = ''; } return; }
  const b = dk.shift(); if (el) el.style.transform = v === 'pal' ? 'translate(120%,0) rotate(18deg)' : v === 'no' ? 'translate(-120%,0) rotate(-18deg)' : 'translate(0,-120%)';
  v === 'no' ? setMeta({ no: [...meta.no, b.id] }) : put(b, v, p); toast(v === 'wish' ? added(v, p) : { pal: 'Dans la PAL', no: 'Écarté' }[v]); setTimeout(() => { if (sheet.open && $('.deck')) deck(); }, 220); render(true);
}

/* ---------- jeux ---------- */
let qz;
const OLD = /^(En quelle année est paru|Qui a écrit|Et pour comparer|Dans quel rayon|Lequel de ces livres est le plus ancien|Laquelle de ces scènes arrive|Et laquelle arrive en dernier|Parmi ces scènes, laquelle vient)|à peu près combien de pages/, told = new Map(), seek = b => { const k = b.t + '|' + b.a + '|' + b.isbn; if (!told.has(k)) { const p = plots(b); told.set(k, p); p.then(l => l.ok || told.delete(k), () => told.delete(k)); if (told.size > 40) told.delete(told.keys().next().value); } return told.get(k); }, plotOf = async b => LIVE ? (await seek(b)).filter(x => b.isbn && x.isbn === b.isbn || G.sameStory(b, x.t, x.a)).map(x => x.d) : [];
/** Donne à chaque livre un objet tiré de son histoire. Le résumé se cherche doucement, en arrière-plan. */
let forging = false;
async function forge() {
  if (forging || !ready) return; forging = true; const tried = forge.tried ||= new Set();
  try {
    const bare = b => !G.crafted(b) && (!b.mo || b.mv !== 3 || b.mg > 0 && b.mg < 4);
    for (let b; (b = books.filter(b => b.st !== 'wish' && !tried.has(b.id) && (bare(b) || unsure(b))).sort((x, y) => (x.st !== 'lu') - (y.st !== 'lu') || (y.date || '').localeCompare(x.date || ''))[0]);) {
      const id = b.id, relic = bare(b), ask = unsure(b); tried.add(id); const [T, H] = await Promise.all([plotOf(b).catch(() => []), LIVE && relic ? themes(b).catch(() => []) : []]); b = get(id); if (!b || !ready) continue;
      const old = b.mo, was = playable(b);
      if (ask) { let ok = !!G.bookQuiz(b, T); if (!ok && b.epub) { const kept = novels.has(id), text = await novel(b); ok = !!G.bookQuiz(b, T, text); if (!kept) novels.delete(id); b = get(id); if (!b || !ready) continue; } b.qa = ok ? 1 : -(Date.now() + (T.length ? 30 : 3) * 864e5); }
      if (relic && LIVE && b.mv === 2 && b.mo && !T.length && !H.length && !(b.mg > 2)) b.mg = (b.mg || 0) + 1; /* réseau muet : on garde l'objet et on réessaie */ else if (relic) { const k = G.choose(b, T, books, H, b.mv === 2 ? b.mo : null); if (k.sure || !b.mo || b.mv !== 3) b.mo = k.k; b.mv = 3; if (T.length || H.length || !LIVE) delete b.mg; else b.mg = (b.mg || 0) + 1; }
      if (!navigator.onLine && LIVE) return; save(b);
      if ((b.mo !== old || playable(b) !== was || ask && location.hash === '#reliques') && !sheet.open && !app.contains(document.activeElement)) render(true); if (LIVE) await new Promise(r => setTimeout(r, forge.gap || 3200));
    }
  } finally { forging = false; }
}
/** Prépare les phrases du prochain écran d'ouverture : citations gardées et débuts de romans lus dans les EPUB (b.inc) */
function keepPhrases() {
  if (!ready) return; const l = books.filter(b => b.st !== 'wish').flatMap(b => [...(b.quotes || []).map(excerpt), cutShort(b.inc) ? '' : b.inc].filter(Boolean).map(q => ({ q, t: b.t, a: neat(who(b.a)) })));
  for (let i = l.length; i > 1;) { const j = Math.random() * i-- | 0;[l[i], l[j]] = [l[j], l[i]]; } let last = null; const out = []; while (l.length && out.length < 40) { const i = Math.max(0, l.findIndex(x => x.t !== last)); last = l[i].t; out.push(...l.splice(i, 1)); } window.boot?.keep(out, hueOf());
}
async function openings() {
  if (openings.on || !ready) return; openings.on = true;
  try { for (let b; (b = books.find(b => b.epub && (b.inc == null || cutShort(b.inc)) && !openings.no?.has(b.id)));) { const id = b.id, had = novels.has(id), c = await novel(b); if (!had) novels.delete(id); b = get(id); if (!ready) return; if (!b) continue; if (!c.length) { (openings.no ||= new Set()).add(id); continue; } b.inc = incipit(c); save(b); keepPhrases(); await new Promise(r => setTimeout(r, 1500)); } } finally { openings.on = false; keepPhrases(); }
}
/** Remplace l'année de réédition par celle de la première parution (b.fy : 1 trouvée, 2 corrigée à la main, -n essais ratés, b.ed l'ancienne, b.yv : vérifiée avec la naissance de l'auteur). */
let dating = false;
async function dates() {
  if (dating || !ready) return; dating = true; const tried = dates.tried ||= new Set(); let down = 0;
  try {
    for (let b; (b = books.filter(b => (b.fy === 1 ? !b.yv : !(b.fy > 0) && (b.fy || 0) > -4) && !tried.has(b.id)).sort((x, y) => (x.fy > 0) - (y.fy > 0) || (x.st !== 'lu') - (y.st !== 'lu') || (y.date || '').localeCompare(x.date || ''))[0]);) {
      const id = b.id, r = G.crafted(b), c = CATALOG.find(c => c.id === b.id || r && norm(c.t) === norm(r.t)); const known = sureYear(b) || c?.y; let y = known, n = null, was = [], far = false;
      if (!y) { if (!LIVE) { tried.add(id); continue; } far = true; try { ({ y, n, was = [] } = await born(b)); down = 0; } catch { if (++down > 5) return; await new Promise(r => setTimeout(r, (dates.gap || 2500) * down)); continue; } }
      tried.add(id); b = get(id); if (!b || !ready) continue; const old = b.y;
      if (b.fy === 2) continue; b.yv = 1; if (b.fy === 1) { const w = known || (y && b.ed && was.includes(b.y) ? settle(b.ed, y, n) : y && b.y < y ? settle(b.y, y, n) : !y && n && !possible(b.y, n) ? possible(b.ed, n) ? b.ed : null : b.y); if (w !== b.y) { b.y = w; if (!w) b.fy = -1; } }
      else if (y) { y = known || settle(b.y, y, n); if (b.y && b.y !== y) b.ed = b.y; b.y = y; b.fy = 1; } else b.fy = (b.fy || 0) - 1;
      save(b); if (b.y !== old && !sheet.open && !app.contains(document.activeElement)) render(true); if (far) await new Promise(r => setTimeout(r, dates.gap || 2500));
    }
  } finally { dating = false; }
}
// Un quiz commencé avant le tri des langues peut contenir un passage étranger : on le refait
const foreign = q => { const s = q.q.match(/^(?:Quel (?:nom|lieu) manque ici|Quel mot manque dans l'histoire) \? (.+)/)?.[1] || (/passage|Que se passe-t-il dans ce livre|lequel est le bon/.test(q.q) ? q.ok : ''); return s && !isFr(s); };
// Le texte de l'EPUB, lu une fois par session
const novels = new Map(), novel = async b => { if (!b.epub) return []; if (!novels.has(b.id)) { try { const f = await S.getEpub(b.id); novels.set(b.id, f ? await epubText(await f.arrayBuffer()) : []); } catch { return []; } } return novels.get(b.id); };
async function startQuiz(b) {
  const lu = lus(); if (!b && !lu.length) return toast('Termine un livre pour jouer.'); if (!b && (meta.days || []).at(-1) === today()) return toast('Déjà joué aujourd\'hui. Le prochain quiz arrive demain.');
  if (!b && meta.dq?.d === today() && meta.dq.qs?.length && !meta.dq.qs.some((q, i) => misnamed(q) || i >= meta.dq.i && doubled(q))) { qz = { ...meta.dq }; return quiz(); } if (b && (b.medal > 2 || G.spent(b) || G.locked(b))) return relicSheet(b);
  if (b?.qz?.qs.some((q, i) => OLD.test(q.q) || foreign(q) || misnamed(q) || i >= b.qz.i && doubled(q) || !b.qz.v && /manque ici|Quel mot manque/.test(q.q))) delete b.qz; if (b?.qz) { qz = { b, ...b.qz }; return quiz(); }
  let qs = b ? G.bookQuiz(b) : null; const far = b ? qs ? [] : [b] : lu.filter(x => !G.written(x)).sort(() => Math.random() - .5).slice(0, lu.some(x => G.written(x)) ? 3 : 5);
  const slow = LIVE && far.length || b?.epub && !qs; if (slow) show(`<div class="end load"><div class="qc">${cv(far[0])}</div><h1>Je relis l'histoire…</h1></div>`, 'full dark');
  const m = new Map(await Promise.all(far.map(async x => [x.id, await plotOf(x)]))), text = b && !qs ? await novel(b) : []; if (slow && !$('.load')) return;
  if (b && !qs) { qs = G.bookQuiz(b, m.get(b.id), text); if (qs) b.plot = 1; b.qa = qs ? 1 : -(Date.now() + 3 * 864e5); save(b); } if (!b) qs = G.dailyQuiz(b ? [b] : lu, m);
  if (!qs?.length) return show(`<div class="end"><div class="reveal shut">${M.lock}</div><h1>Pas encore de quiz</h1><p>${b ? 'Je n\'ai pas trouvé assez de choses sur cette histoire pour poser de vraies questions.' + (b.epub ? '' : ' Ajoute son EPUB sur sa fiche : je m\'en servirai.') : 'Il me faut un livre lu dont je connaisse l\'histoire.'}</p><button class="btn" data-act="close">D'accord</button></div>`, 'full dark');
  qz = { b, qs, i: 0, ok: 0 }; quiz();
}
/** La question Diamant : annoncée d'abord, puis posée une seule fois. Quittée avant d'avoir répondu, la même question attend. */
function diaSheet(b) { if (!b || !G.shiny(b)) return; show(`<div class="end"><div class="reveal">${G.medal(G.relic(b), 4, 'xl')}</div><h1>Question Diamant</h1><p>Une seule question, très dure, sur ${esc(b.t)}.</p><p>Tu n'as qu'une chance. Si tu te trompes, ta relique reste en or pour toujours.</p><button class="btn" data-act="diago" data-id="${esc(b.id)}">${b.dia ? 'Reprendre la question' : 'Je tente ma chance'}</button><button class="btn alt" data-act="close">Plus tard</button></div>`, 'full dark'); }
async function diaQuiz(b) {
  if (!b || !G.shiny(b)) return; let q = b.dia;
  if (!q) {
    q = G.hardQuiz(b); if (!q && !G.written(b)) { show(`<div class="end load"><div class="qc">${cv(b)}</div><h1>Je cherche la question la plus dure…</h1></div>`, 'full dark'); const id = b.id, T = await plotOf(b).catch(() => []), text = await novel(b); b = get(id); if (!$('.load') || !b || !G.shiny(b)) return; q = b.dia || G.hardQuiz(b, T, text); }
    if (!q) return show(`<div class="end"><div class="reveal shut">${M.lock}</div><h1>Pas encore de question</h1><p>Je n'ai pas trouvé de question assez dure pour ce livre. Ta chance est gardée : réessaie plus tard${b.epub ? '' : ', ou ajoute son EPUB sur sa fiche'}.</p><button class="btn" data-act="close">D'accord</button></div>`, 'full dark');
    b.dia = q; save(b);
  }
  qz = { b, qs: [q], i: 0, ok: 0, dia: 1, was: G.level(books, meta).n }; quiz();
}
function quiz() {
  const { b, qs, i } = qz, q = qs[i]; if (!q) return endQuiz(); if (!b && !i) setMeta({ dq: { d: today(), qs, i, ok: 0 } }); const src = b || books.find(x => x.t === q.t || x.t0 === q.t);
  show(`<div class="qz${qz.dia ? ' dia' : ''}" style="${src ? tint(src) : ''}">${qz.dia ? `<p class="dmq">${GEM}Question Diamant</p>` : `<div class="steps" role="img" aria-label="Question ${i + 1} sur ${qs.length}">${qs.map((_, k) => `<i class="${qz.log?.[k] ?? (k === i ? 'cur' : '')}"></i>`).join('')}</div>${b ? `<p class="esl">Essai ${Math.min(G.TRIES, G.tries(b) + 1)} sur ${G.TRIES}</p>` : ''}`}${src ? `<div class="qc">${/De quel livre/.test(q.q) ? '' : cv(src)}</div>` : ''}<h1>${esc(q.q)}</h1><div class="ans">${q.a.map(a => `<button data-act="ans" data-v="${esc(a)}">${esc(a)}</button>`).join('')}</div></div>`, 'full dark');
}
function answer(v) {
  const q = qz.qs[qz.i]; if (qz.wait) return; qz.wait = true; const ok = v === q.ok; qz.log = [...(qz.log || []), ok ? 'ok' : 'ko']; if (ok) qz.ok++; if (qz.dia) { const b = qz.b; b.dia = ok ? 1 : -1; if (ok) b.medal = 4; delete b.dx; save(b); setMeta({ quizOk: (meta.quizOk || 0) + +ok }); } else if (qz.b) { qz.b.qz = { qs: qz.qs, i: qz.i + 1, ok: qz.ok, log: qz.log, v: 2 }; save(qz.b); } else setMeta({ dq: { d: meta.dq?.d || today(), qs: qz.qs, i: qz.i + 1, ok: qz.ok, log: qz.log } }); navigator.vibrate?.(ok ? 30 : [40, 60, 40]);
  document.querySelectorAll('.ans button').forEach(e => { if (e.dataset.v === q.ok) e.classList.add('ok'); else if (e.dataset.v === v) e.classList.add('ko'); e.disabled = true; });
  const me = qz; setTimeout(() => { if (qz !== me || !sheet.open) return; qz.wait = false; qz.i++; quiz(); }, ok ? 750 : 1700);
}
const conf = () => `<div class="conf" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${i * 37 % 100}%;--d:${i % 7 * .12}s;--h:${i * 47 % 360}"></i>`).join('')}</div>`;
function endQuiz() {
  const { b, ok, qs, dia } = qz, was = dia ? qz.was : G.level(books, meta).n; let h;
  if (dia) {
    const r = G.relic(b); h = `<div class="reveal">${G.medal(r, b.medal, 'xl')}</div><h1>${ok ? 'Diamant !' : 'Raté de peu'}</h1><p>${ok ? `${esc(r.n)} passe de l'or au diamant.` : `La bonne réponse était : ${esc(qs[0].ok)}. ${esc(r.n)} reste en or.`}</p><button class="btn" data-act="close">${ok ? 'La poser sur l\'étagère' : 'D\'accord'}</button>`;
  } else if (b) {
    const r = G.relic(b), t = G.tier(ok), better = t > (b.medal || 0), left = Math.max(0, G.TRIES - G.tries(b) - 1); b.es = G.tries(b) + 1; delete b.qz; delete b.free; if (better) { b.medal = t; b.won = today(); } if (b.medal > 2 || !left) delete b.lock; else b.lock = Date.now() + 7 * 864e5; if (b.medal === 3 && !G.written(b)) b.dx = qs.map(q => q.ok); const back = b.lock && new Date(b.lock).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); save(b); setMeta({ quizOk: (meta.quizOk || 0) + ok });
    h = t ? `<div class="reveal">${G.medal(r, Math.max(t, b.medal || 0), 'xl')}</div><h1>${esc(r.n)}</h1><p>${better ? `Relique en ${G.METAL[t].toLowerCase()}` : `Tu l'as déjà en ${G.METAL[b.medal].toLowerCase()}`} · ${ok} sur ${qs.length}</p>${G.shiny(b) ? `<p>Une dernière question, très dure, peut la changer en diamant. Tu n'auras qu'une chance.</p><button class="btn" data-act="diago" data-id="${esc(b.id)}">Tenter le Diamant</button>` : ''}<button class="btn${G.shiny(b) ? ' alt' : ''}" data-act="close">La poser sur l'étagère</button>${b.medal < 3 ? `<p class="mut">${left ? `Pour viser l'or, reviens ${back}. Il te reste ${pl(left, 'essai')}.` : 'C\'était ton troisième et dernier essai.'}</p>` : ''}` : `<div class="reveal shut">${M.lock}</div><h1>${ok} sur ${qs.length}</h1><p>Il en fallait trois. ${left ? `Le quiz se ferme une semaine, retour ${back}. Il te reste ${pl(left, 'essai')}.` : `C'était ton troisième et dernier essai${b.medal ? ', mais tu gardes ta relique' : ''}.`}</p><button class="btn" data-act="close">D'accord</button>`;
  } else {
    const day = today(), next = { ...meta, ...G.played(meta, day, ok) }, r0 = W.rec(meta), [r, g] = W.gagne(r0, ok, day), sv = W.cible(r), x = g.won.length ? K.piece(g.won[0]) : W.cible(r);
    setMeta({ ...G.played(meta, day, ok), dq: null, dayOk: ok, dayLog: qz.log?.length === qs.length ? qz.log : null, rec: W.coffres({ ...next, rec: r }, day) });
    h = `<div class="score">${ok}<small>/${qs.length}</small></div><h1>${['Aïe.', 'Il y a eu mieux.', 'Pas mal.', 'Solide.', 'Très fort.', 'Sans faute !'][ok]}</h1><p>Série en cours : ${pl(meta.streak, 'jour')}. ${W.rec(meta).box.length ? 'Un coffre t\'attend.' : nextBox() + '.'}</p>${x ? `<div class="mrc">${peint(x, Math.min(r0.fr, 4), g.won.length ? 5 : r.fr)}<p><strong>${esc(x.n)}</strong>${!g.won.length ? posees(r) : !r.fr ? 'Relique gagnée' : `Relique gagnée. ${sv ? `${esc(sv.n)} a déjà ${pl(r.fr, 'couleur')}.` : ''}`}</p></div>` : ''}<ul class="gain">${gains(g) || '<li>Chaque bonne réponse donne une couleur</li>'}</ul>${suite()}`;
  }
  const L = G.level(books, meta); qz = null; render(true);
  show(`<div class="end">${(b && !dia ? G.tier(ok) : ok) ? conf() : ''}${h}${L.n > was ? `<p class="up1">Niveau ${L.n} : ${esc(L.name)}</p>` : ''}</div>`, 'full dark'); colore();
}
function relicSheet(b) { const r = G.relic(b); show(`<div class="end"><div class="reveal">${G.medal(r, b.medal, 'xl')}</div><h1>${b.medal ? esc(r.n) : G.spent(b) ? 'Relique manquée' : 'Relique scellée'}</h1><p>${b.medal ? `${G.METAL[b.medal]}, gagnée ${b.won ? 'le ' + fr(b.won) : ''}${G.locked(b) ? `. Pour viser l'or, reviens dans ${pl(G.locked(b), 'jour')}` : ''}${b.dia === -1 ? '. Question Diamant manquée' : ''}` : G.spent(b) ? 'Tes trois essais sont joués' : G.locked(b) ? `Quiz fermé, encore ${pl(G.locked(b), 'jour')}` : 'Cinq questions, trois bonnes réponses pour la débloquer'}</p><p>${esc(b.t)}, ${esc(b.a)}</p>${!b.medal || b.medal < 3 ? `<p class="esl">${G.spent(b) ? b.medal ? 'Tes trois essais sont joués.' : '' : essais(b) + restants(b)}</p>` : ''}${G.shiny(b) ? `<button class="btn" data-act="dia" data-id="${esc(b.id)}">Tenter le Diamant</button>` : ''}${!G.locked(b) && !G.spent(b) && (b.medal < 3 || !b.medal) ? `<button class="btn" data-act="quiz" data-id="${esc(b.id)}">${b.medal ? 'Viser l\'or' : 'Jouer'}</button>` : ''}${G.locked(b) && W.rec(meta).jk ? `<button class="btn" data-act="joker" data-id="${esc(b.id)}">Utiliser un joker</button><p class="mut">Il efface l'attente. ${jokers(W.rec(meta).jk)}.</p>` : ''}<button class="btn alt" data-act="open" data-id="${esc(b.id)}">Voir le livre</button></div>`, 'full dark'); }
function duelSheet(win) {
  const lu = of('lu').filter(b => b.r); if (lu.length < 2) return toast('Note au moins deux livres.');
  const a = lu[Math.random() * lu.length | 0], c = lu.filter(b => b !== a).sort((x, y) => Math.abs((x.elo || 1000) - (a.elo || 1000)) - Math.abs((y.elo || 1000) - (a.elo || 1000)) + (Math.random() - .5) * 60)[0]; ui.pair = [a, c];
  const top = [...lu].filter(b => b.elo).sort((x, y) => y.elo - x.elo).slice(0, 10), rest = top.slice(3);
  show(`<div class="duel">${ui.pair.map(b => `<button data-act="win" data-id="${esc(b.id)}" style="${tint(b)}">${cv(b)}<strong>${esc(b.t)}</strong></button>`).join('<b class="vs">VS</b>')}</div>${top.length ? `<div class="bd"><h1>Ton vrai top</h1><ol class="top3">${top.slice(0, 3).map((b, i) => `<li><b>${i + 1}</b>${cv(b)}<strong>${esc(b.t)}</strong><span>${esc(b.a)}</span></li>`).join('')}</ol>${rest.length ? `<ol class="top card" start="4">${rest.map(b => `<li>${esc(b.t)}</li>`).join('')}</ol>` : ''}</div>` : '<p class="bd ctr">Touche celui que tu garderais sur une île déserte.</p>'}`, 'full');
}
/* Rétrospective en stories */
let rs;
function retro(y = new Date().getFullYear()) {
  let l = lus().filter(b => b.date?.startsWith(y)); if (!l.length) { y--; l = lus().filter(b => b.date?.startsWith(y)); } if (!l.length) return toast('Termine un livre pour lancer ta rétrospective.');
  const pages = l.reduce((n, b) => n + (b.p || 0), 0), best = [...l].sort((a, b) => (b.r || 0) - (a.r || 0) || (b.elo || 0) - (a.elo || 0)), big = [...l].sort((a, b) => (b.p || 0) - (a.p || 0))[0], g = {}; l.forEach(b => b.g?.forEach(k => g[k] = (g[k] || 0) + 1));
  const gs = Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 5), au = groups(l)[0], mo = Array.from({ length: 12 }, (_, i) => l.filter(b => +b.date.slice(5, 7) === i + 1).length), M = Math.max(...mo), old = [...l].filter(b => b.y).sort((a, b) => a.y - b.y)[0];
  rs = { i: 0, s: [[best[0], `<p>${y}</p><h1 class="hh">Ton année en livres</h1>`], [best[1] || best[0], `<p class="hh n">${l.length}</p><h1>${l.length > 1 ? 'livres terminés' : 'livre terminé'}</h1><p>soit ${pages.toLocaleString('fr-FR')} pages</p>`], [best[0], `<h1>Mois par mois</h1><div class="mo">${mo.map((n, i) => `<span><i style="height:${n / M * 100}%"></i>${'JFMAMJJASOND'[i]}</span>`).join('')}</div>`], [au[0], `<h1>${esc(au[0].a)}</h1><p>t'a accompagné ${au.length > 1 ? `sur ${au.length} livres` : 'cette année'}</p><div class="mini">${au.slice(0, 3).map(cv).join('')}</div>`], gs.length && [best[2] || best[0], `<h1>Tes genres</h1>${gs.map(([k, n]) => `<div class="gr"><i style="width:${n / gs[0][1] * 100}%"></i><span>${esc(k)}</span></div>`).join('')}`], big?.p && [big, `<p>Le plus gros morceau</p><div class="mini one">${cv(big)}</div><h1>${big.p} pages</h1>`], old && [old, `<p>Ton voyage le plus lointain</p><div class="mini one">${cv(old)}</div><h1>${old.y}</h1>`], [best[0], `<p>Et ton livre de l'année</p><div class="mini one">${cv(best[0])}</div><h1>${esc(best[0].t)}</h1>`]].filter(Boolean) }; story();
}
function story() { const { s, i } = rs; show(`<div class="story" style="${tint(s[i][0])}"><div class="dots">${s.map((_, k) => `<i class="${k <= i ? 'ok' : ''}"></i>`).join('')}</div><button class="z l" data-act="story" data-v="-1" aria-label="Précédent"></button><button class="z r" data-act="story" data-v="1" aria-label="Suivant"></button><div class="sc">${s[i][1]}</div></div>`, 'full dark'); }

/* ---------- ajout ---------- */
let mode = 'search', results = [], sq = '', seq = 0, stored = false;
function add(m = mode) {
  if (stored) { sq = ''; results = []; seq++; stored = false; } // un livre vient d'être rangé : recherche vierge
  stopCam(); mode = m; ui.id = null;
  const body = m === 'search' ? `<input id="sq" type="search" placeholder="Titre, auteur ou ISBN" aria-label="Chercher un livre" value="${esc(sq)}" autocomplete="off"><div class="snap"><label class="cv1">${I.cam}<strong>Photographier la couverture</strong><input type="file" data-cover="new" accept="image/*" capture="environment" class="vh"></label><button data-act="mode" data-v="scan">${I.bar}<strong>Scanner le code-barres</strong></button></div><div id="res" class="stack">${resHtml()}</div>`
    : m === 'photo' ? shoot('new')
    : m === 'scan' ? `<div class="cam" id="cam"><svg viewBox="0 0 200 110" aria-hidden="true"><path d="M4 26V4h26M170 4h26v22M196 84v22h-26M30 106H4V84"/></svg></div><p id="cammsg" role="status">J'ouvre la caméra…</p><button class="btn" data-act="cam" id="camgo" hidden>Rallumer la caméra</button><div id="res" class="stack"></div><div class="row"><label class="btn alt">Lire une photo<input type="file" id="shot" accept="image/*" class="vh"></label>${S.live ? '' : '<button class="btn alt" data-act="fakescan">Simuler un scan</button>'}</div><div class="row"><input id="isbn" inputmode="numeric" placeholder="Ou tape l'ISBN" aria-label="ISBN" style="flex:1"><button class="btn alt" data-act="isbn">OK</button></div>`
      : m === 'epub' ? drop('Déposer un EPUB', 'new') + `<p class="mut">Le titre et l'auteur sont lus dans le fichier. ${S.live ? 'Il est rangé dans ton espace privé.' : 'Dans la démo, il reste dans ce navigateur.'}</p>`
        : m === 'kindle' ? `<p>Branche ton Kindle en USB et choisis <strong>documents/My Clippings.txt</strong>. J'en tire les livres, tes surlignements et la dernière page marquée, sans doublon.</p><label class="drop"><strong>Choisir My Clippings.txt</strong><span class="mut">Lu sur ton appareil</span><input type="file" id="clip" accept=".txt,text/plain" class="vh"></label><p class="mut">Amazon n'ouvre pas la progression en direct. Au quotidien, règle le pourcentage dans la fiche du livre en cours.</p>`
          : m === 'babelio' ? `<p>Récupère tes livres, leur rangement et tes étoiles. Le fichier se télécharge sur le site de Babelio, pas dans leur appli.</p><a class="btn alt" href="https://www.babelio.com/export_bib.php" target="_blank" rel="noopener">1. Exporter depuis Babelio</a><label class="drop"><strong>2. Choisir le fichier exporté</strong><span class="mut">Biblio_export… .csv, lu sur ton appareil</span><input type="file" id="babel" class="vh"></label><p class="mut">Tu verras le détail avant de valider. Babelio ne met ni tes critiques ni tes dates de lecture dans ce fichier.</p>` : manual();
  show(`<div class="bd stack"><h1>Ajouter</h1>${chips('mode', [['search', 'Chercher'], ['photo', 'Couverture'], ['scan', 'Code-barres'], ['epub', 'EPUB'], ['kindle', 'Kindle'], ['babelio', 'Babelio'], ['manual', 'À la main']], m)}${body}</div>`, 'full add'); $('#sheet .chip[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); if (m === 'search') $('#sq').focus(); if (m === 'scan') { last = held; held = ''; cam(); } // de retour d'une fiche, le code qu'on vient de lire est ignoré
}
/** Où ranger un livre qu'on ajoute : rien n'est choisi d'avance, et « Ajouter » reste bloqué tant que rien ne l'est */
const PLACE = { lu: ic('M5 12.500l4.500 4.500L19 7'), cours: ic('M12 7C9 5 6 5 3 5.500v13c3-.5 6-.5 9 1.500 3-2 6-2 9-1.500v-13C18 5 15 5 12 7zM12 7v13'), pal: I.pal, wish: I.heart };
const where = (id, v) => `<div class="whr" role="group" aria-label="Où le ranger"><p>Où le ranger ?</p><div class="switch">${Object.entries(ST).map(([k, l]) => `<button type="button" data-act="where" data-v="${k}" aria-pressed="${v === k}">${PLACE[k]}<span>${l}</span></button>`).join('')}</div><input type="hidden" id="${id}" value="${v || ''}"></div>`;
const goTxt = v => v === 'wish' ? `Ajouter : ${PRIO[ui.prio || 2].toLowerCase()}` : v ? 'Ajouter' : 'Choisis où le ranger', goBtn = v => `<button class="btn" id="addgo"${v ? '' : ' disabled'}>${goTxt(v)}</button>`;
/** Cycle et numéro, avec les cycles déjà notés en suggestions. `i` : préfixe des champs */
const cycleRow = (i, b = {}) => `<div class="row"><label style="flex:2">Cycle ou série<input id="${i}-c" maxlength="80" autocomplete="off" list="${i}-cs" placeholder="Facultatif" value="${esc(b.cy || '')}"></label><label style="flex:1">Numéro<input id="${i}-n" type="number" inputmode="decimal" min="0" max="999" step="any" value="${b.cn ?? ''}"></label></div><datalist id="${i}-cs">${[...new Set(books.map(x => x.cy).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'fr')).map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
/** Lit ces deux champs. Un cycle déjà noté garde son écriture : « dune » rejoint « Dune » */
const readCycle = i => { const c = $(`#${i}-c`).value.trim().replace(/\s+/g, ' '), n = $(`#${i}-n`).value; return { cy: c ? books.find(b => b.cy && b !== ui.neu && b.id !== ui.id && racine(b.cy) === racine(c))?.cy || c : null, cn: n === '' ? null : +n }; };
const manual = (o = {}) => `<form id="man" class="stack">${where('m-s')}<label>Titre<input id="m-t" required maxlength="200" value="${esc(o.t || '')}"></label><label>Auteur<input id="m-a" required maxlength="120" value="${esc(o.a || '')}"></label><div class="row"><label style="flex:1">Pages<input id="m-p" type="number" inputmode="numeric" min="1" max="9999"></label><label style="flex:2">ISBN<input id="m-i" inputmode="numeric" value="${esc(o.isbn || '')}"></label></div>${cycleRow('m')}${goBtn()}</form>`;
const tongue = l => { try { return 'en ' + new Intl.DisplayNames('fr', { type: 'language' }).of(l.split('-')[0]); } catch { return l; } };
function hit(b) { const h = books.find(x => same(x, b)); return `<div class="hit"><span>${cv(h || b)}</span><div><strong>${esc(b.t)}</strong><span class="mut">${esc(neat(b.a))}${b.y ? ', ' + b.y : ''}${b.lg && b.lg !== 'fr' ? ` · ${tongue(b.lg)}` : ''}</span>${h ? `<button class="btn dup" data-act="open" data-id="${esc(h.id)}">Tu l'as déjà : ${ST[h.st]}</button>` : `<div class="row">${[['lu', 'Lu'], ['cours', 'En cours'], ['pal', 'PAL'], ['wish', 'Envie']].map(([k, l]) => `<button class="chip" data-act="take" data-id="${esc(b.id)}" data-st="${k}">${l}</button>`).join('')}</div><button class="lk" data-act="prep" data-id="${esc(b.id)}">Modifier avant d'ajouter</button>`}</div></div>`; }
/** Fiche à corriger : un livre rangé, ou un résultat de recherche avant de l'ajouter (`neu`) */
function fiche(b, neu, msg = '') {
  const w = parts({ ...b, a: b.a ? neat(b.a) : '' }); if (neu && b !== ui.neu) b = { ...b }; ui.neu = neu ? b : null; ui.id = neu ? null : b.id; const pic = !!src(b);
  show(`<div class="bd stack"><h1>${neu ? b.t ? 'Vérifier et ajouter' : 'Nouveau livre' : 'Modifier la fiche'}</h1>${msg ? `<p class="mut">${msg}</p>` : ''}<div class="fc">${cv(b)}</div>${neu ? `<button class="btn alt chc" data-act="cover">${I.cam}${pic ? 'Changer la couverture' : 'Ajouter la couverture'}</button>${where('e-s', b.to)}` : ''}<form id="fiche" class="stack"><label>Titre<input id="e-t" required maxlength="200" value="${esc(b.t)}"></label>${b.t0 ? `<button type="button" class="lk" data-act="titre0" data-v="${esc(b.t0)}">Reprendre l'ancien titre : ${esc(b.t0)}</button>` : ''}<div class="row"><label style="flex:1">Prénom<input id="e-f" maxlength="80" autocomplete="off" value="${esc(w.f)}"></label><label style="flex:1">Nom<input id="e-l" required maxlength="80" autocomplete="off" value="${esc(w.l)}"></label></div><button type="button" class="lk" data-act="swap">Inverser prénom et nom</button>${w.more ? `<label>Avec<input id="e-m" maxlength="120" value="${esc(w.more)}"></label>` : ''}<div class="row"><label style="flex:1">Première parution<input id="e-y" type="number" inputmode="numeric" min="-3000" max="${new Date().getFullYear() + 1}" value="${b.y || ''}"></label><label style="flex:1">Pages<input id="e-p" type="number" inputmode="numeric" min="1" max="9999" value="${b.p || ''}"></label></div>${cycleRow('e', b)}${neu && b.isbn ? `<p class="mut">ISBN ${esc(b.isbn)}</p>` : ''}${neu ? goBtn(b.to) : '<button class="btn">Enregistrer</button>'}<button type="button" class="btn alt" data-act="${neu ? 'mode' : 'open'}" data-v="${neu && ui.via || 'search'}" data-id="${esc(b.id)}">Annuler</button></form></div>`, 'full');
}
/** Garde ce qui est déjà tapé avant d'aller choisir une couverture */
function keepDraft() {
  const b = ui.neu, v = i => $('#e-' + i)?.value.trim() || ''; if (!b || !$('#fiche')) return; b.t = v('t'); b.nf = neat(v('l').replace(/,/g, ' ')); b.a = [(neat(v('f').replace(/,/g, ' ')) + ' ' + b.nf).trim(), v('m')].filter(Boolean).join(', ');
  const y = +v('y') || null; if (y !== (b.y || null)) { b.y = y; b.fy = 2; } b.p = +v('p') || null; Object.assign(b, readCycle('e')); b.to = v('s');
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fiche') return; e.preventDefault(); const v = i => $('#e-' + i).value.trim(), num = i => +v(i) || null, l = neat(v('l').replace(/,/g, ' ').trim()), f = neat(v('f').replace(/,/g, ' ').trim()), more = $('#e-m') ? v('m') : '', o = { t: v('t'), a: [(f + ' ' + l).trim(), more].filter(Boolean).join(', '), nf: l, y: num('y'), p: num('p'), ...readCycle('e') }; if (!o.t || !l) return toast('Il faut un titre et un auteur.'); if (o.cn != null && !o.cy) return toast('Donne aussi le nom du cycle.'); if (ui.neu && !v('s')) return toast('Choisis où le ranger.');
  const b = ui.neu || cur(), moved = b && b.y !== o.y && o.y; if (!b) return;
  if (ui.neu) { const h = books.find(x => same(x, { ...b, ...o })); if (h) { toast('Tu l\'as déjà.'); return book(h.id); } const { to, pho, shot, ...rest } = { ...b, ...o, ...(moved ? { fy: 2 } : {}) }, st = v('s'), n = put(rest, st, ui.prio), scan = ui.via === 'scan'; ui.neu = null;
    if (pho) { shots.delete(b.id); try { await S.putEpub('cov-' + n.id, pho); const x = get(n.id) || n; x.shot = Date.now(); shots.set(x.id, URL.createObjectURL(pho)); save(x); } catch { toast('La photo n\'a pas pu être enregistrée.'); } }
    render(true); toast(added(st, n.prio)); return scan && st !== 'lu' ? add('scan') : book(n.id); }
  const id = x => norm(x.t) + '|' + norm(x.a).split(' ').sort().join(' '); if (id(b) !== id(o)) { delete b.mo; delete b.mg; delete b.mv; delete b.qa; delete b.qz; delete b.dx; if (b.dia?.q) delete b.dia; delete b.fy; if (!b.sm) delete b.sum; delete b.sx; tales.tried?.delete(b.id); forge.tried?.delete(b.id); dates.tried?.delete(b.id); }
  // Ce qui est corrigé à la main ne sera plus rangé tout seul
  if (o.t !== b.t || o.cy !== (b.cy || null) || o.cn !== (b.cn ?? null)) { if (o.t !== b.t) { delete b.t0; const s = !o.cy && !b.cy && saga({ ...b, ...o }); if (s) Object.assign(o, { cy: s.cy, cn: s.cn }); } b.cz = -1; }
  Object.assign(b, o); if (moved) b.fy = 2; upd(b); toast('Fiche enregistrée.'); setTimeout(tales, 900); setTimeout(forge, 300); setTimeout(dates, 600);
});
/** Douze idées sous la recherche : celles de « Pour toi », sinon le catalogue. Jamais un livre lu, en cours, dans la PAL, dans les envies, ni écarté. */
const ideas = () => { const r = pourToi(), v = LIVE ? r.filter(b => src(b)) : r, l = v.length > 11 ? v : r; return (l.length > 11 ? l : [...l, ...[...CATALOG, ...POOL].filter(c => !l.some(x => x.id === c.id) && !meta.no?.includes(c.id) && !books.some(b => owned(b, c)))]).slice(0, 12); };
const resHtml = () => results.length ? results.map(hit).join('') : sq ? `<p>Aucun résultat${S.live ? '' : ' dans le petit catalogue de la démo. En ligne, la recherche couvrira des millions de livres'}.</p><button class="btn alt" data-act="mode" data-v="manual">L'ajouter à la main</button>` : `<div class="posters d4">${ideas().map(b => `<button class="po" data-act="sugg" data-v="${esc(b.t)}" aria-label="${esc(b.t)}">${cv(b)}</button>`).join('')}</div>`;
async function search(q) {
  sq = q; stored = false; const n = ++seq, k = norm(q), code = isbn13(q); results = k ? CATALOG.filter(b => k.split(' ').every(w => norm(b.t + ' ' + b.a).includes(w))).slice(0, 12) : [];
  if ($('#res')) $('#res').innerHTML = S.live && k && !results.length ? '<p>Recherche…</p>' : resHtml(); if (!S.live || k.length < 3) return;
  await new Promise(r => setTimeout(r, 350)); if (n !== seq) return;
  try { const l = await online(q, code); if (n !== seq) return; results = [...l, ...results.filter(c => !l.some(x => same(x, c)))]; if (mode === 'search' && $('#res')) $('#res').innerHTML = resHtml(); }
  catch { if (n === seq && $('#res')) $('#res').innerHTML = resHtml() + '<p>La recherche en ligne ne répond pas. Réessaie dans un instant.</p>'; }
}
/** Un code-barres lu ouvre tout de suite une fiche : celle du livre s'il est connu, sinon une fiche vierge à remplir */
async function code(raw) {
  const i = isbn13(raw); if (!i) return toast('Ce code n\'est pas un ISBN valide.'); last = i; navigator.vibrate?.(60);
  let b = [...books, ...CATALOG].find(b => b.isbn === i), down = false;
  if (!b && S.live) { if ($('#res')) $('#res').innerHTML = '<p>Code lu, je cherche le livre…</p>'; try { [b] = await online('', i); } catch { down = true; } if (last !== i || !sheet.open || !$('#res')) return; } // un autre code a été lu, ou l'écran a changé
  scanned(b, i, down);
}
function scanned(b, i, down) {
  const h = b && books.find(x => x === b || same(x, b)); stopCam(); held = i; ui.via = 'scan'; if (h) { toast('Tu l\'as déjà.'); return book(h.id); }
  if (b) return fiche({ ...b, isbn: i || b.isbn }, true);
  fiche({ id: 'm-' + i + '-' + Date.now().toString(36), t: '', a: '', isbn: i, g: [] }, true, down ? 'La recherche en ligne ne répond pas. Remplis la fiche, ou annule pour rescanner plus tard.' : S.live ? 'Code bien lu, mais je ne connais pas ce livre. Remplis sa fiche.' : 'Code bien lu. La démo n\'a pas accès aux bases de livres : en ligne, la fiche se remplit toute seule.');
}
/** Range les livres déjà là dans les cycles connus et remet leurs titres au propre. Attend la version du serveur et qu'aucune fiche ne soit ouverte, puis montre ce qui a changé. */
let cyT; function cycles() {
  clearTimeout(cyT); if (!ready || LIVE && !navigator.onLine) return; if (sheet.open || $('#mots')) return cyT = setTimeout(cycles, 4000);
  const l = [...new Set([...books.filter(b => classe(b, books)), ...retouche(books)])]; if (!l.length) return; for (const b of l) S.put(b); if (l.some(b => b.st === 'wish')) publish();
  render(true); if (l.length < 3) return toast(l.length > 1 ? 'Deux livres rangés dans leur cycle.' : `Rangé dans le cycle ${l[0].cy}.`);
  const m = new Map(); for (const b of [...l].sort((x, y) => az(x, y))) m.set(b.cy, [...(m.get(b.cy) || []), b]);
  show(`<div class="bd stack cyl"><h1>Tes cycles sont rangés</h1><p>${l.length} livres reconnus. Touche un livre pour le corriger avec « Modifier la fiche ».</p>${[...m].map(([c, g]) => `<section class="card"><h2>${esc(c)}</h2>${g.map(b => `<button data-act="open" data-id="${esc(b.id)}"><b>${b.cn == null ? '–' : deux(b.cn)}</b><span>${esc(b.t)}${b.t0 ? `<small>avant : ${esc(b.t0)}</small>` : ''}</span></button>`).join('')}</section>`).join('')}<button class="btn" data-act="close">C'est bon</button></div>`, 'full');
}
let stream, loop, last = '', held = '', camN = 0;
function stopCam() { camN++; clearTimeout(loop); stream?.getTracks().forEach(t => t.stop()); stream = null; $('#cam video')?.remove(); }
const zx = () => globalThis.ZXing ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/zxing.min.js'; s.onload = ok; s.onerror = ko; document.head.append(s); });
async function decode(im, w, h) {
  if ('BarcodeDetector' in globalThis) try { const r = await new BarcodeDetector({ formats: ['ean_13'] }).detect(im); if (r[0]) return r[0].rawValue; } catch { }
  await zx(); const k = Math.min(1, 1200 / Math.max(w, h)), c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  const Z = ZXing, hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13]], [Z.DecodeHintType.TRY_HARDER, true]]);
  try { return new Z.MultiFormatReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))), hints).getText(); } catch { return null; }
}
/** La caméra s'allume seule en ouvrant « Code-barres » et reste active d'un livre à l'autre, tant que cet écran est affiché. */
async function cam() {
  stopCam(); const n = camN, off = t => { if (n !== camN || !$('#cammsg')) return; stopCam(); $('#cammsg').textContent = t; $('#camgo').hidden = false; }; $('#camgo').hidden = true;
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); if (n !== camN || !$('#cam') || !sheet.open) return s.getTracks().forEach(t => t.stop());
    stream = s; s.getVideoTracks()[0].onended = () => off('La caméra s\'est coupée.'); const v = document.createElement('video'); v.playsInline = v.muted = true; v.srcObject = s; $('#cam').prepend(v); await v.play(); if (n !== camN) return;
    const say = 'Vise le code-barres au dos du livre. L\'image reste sur ton appareil.'; $('#cammsg').textContent = say;
    const tick = async () => {
      let r; try { r = v.videoWidth && !document.activeElement?.closest('#man') && await decode(v, v.videoWidth, v.videoHeight); } catch { } if (n !== camN) return; if (!v.isConnected) return stopCam();
      const i = r && isbn13(r); if (i && i !== last) { $('#cam').classList.add('ok'); setTimeout(() => $('#cam')?.classList.remove('ok'), 700); $('#cammsg').textContent = 'Code lu.'; code(r); }
      loop = setTimeout(tick, 180);
    }; tick();
  } catch (e) { off(e?.name === 'NotAllowedError' ? 'L\'accès à la caméra est refusé. Autorise-la pour ce site dans ton navigateur, ou tape l\'ISBN.' : 'La caméra n\'est pas disponible ici. Prends le code en photo ou tape l\'ISBN.'); }
}
document.addEventListener('visibilitychange', () => { if (!$('#cam') || !sheet.open) return; document.hidden ? stopCam() : cam(); });
/* ---------- photo de couverture ---------- */
let ph;
/** Livre dont on change la couverture : rangé, ou en cours d'ajout s'il a déjà un titre */
const aim = () => ui.id ? get(ui.id) : ui.neu?.t ? ui.neu : null;
const shoot = k => `<div class="snap one"><label class="cv1">${I.cam}<strong>Prendre la photo</strong><span>Livre à plat, sur un fond uni, sans reflet</span><input type="file" id="cov-${k}" data-cover="${k}" accept="image/*" capture="environment" class="vh"></label></div><label class="btn alt">Choisir dans mes photos<input type="file" data-cover="${k}" accept="image/*" class="vh"></label><p class="mut">${LIVE ? 'Ta photo sert à retrouver ton édition en ligne. Si je ne trouve pas mieux, c\'est elle qui sert de couverture.' : 'Ta photo sert à retrouver la couverture officielle. Cette démo n\'a pas accès à Internet : elle ne connaît que ses 55 livres. Si je ne trouve pas mieux, c\'est elle qui sert de couverture.'}</p>`;
async function photo(f, k) {
  if (!f) return; let c; try { c = await C.load(f); } catch { return toast('Photo illisible.'); }
  ph = { c, P: C.corners(c), b: k === 'one' ? aim() : null, d: k === 'one' && !ui.id ? ui.neu : null }; const w = Math.min(wide(), innerHeight * .6 * c.width / c.height);
  show(`<div class="bd stack crop"><h1>Cale les coins</h1><p>Pose les quatre points sur les coins du livre.</p><div class="cropper" style="width:${w}px;aspect-ratio:${c.width}/${c.height}"><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path/></svg>${['haut gauche', 'haut droit', 'bas droit', 'bas gauche'].map((n, i) => `<button data-i="${i}" aria-label="Coin ${n}, flèches pour déplacer"></button>`).join('')}</div><button class="btn" data-act="cropped">C'est calé</button></div>`, 'full dark');
  const box = $('.cropper'); c.style.cssText = 'width:100%;height:100%;display:block'; box.prepend(c);
  const draw = () => { box.querySelectorAll('button').forEach((e, i) => { e.style.left = ph.P[i][0] * 100 + '%'; e.style.top = ph.P[i][1] * 100 + '%'; }); box.querySelector('path').setAttribute('d', 'M0 0H1V1H0ZM' + ph.P.map(p => p.join(' ')).join('L') + 'Z'); }; draw();
  const set = (i, x, y) => { ph.P[i] = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))]; draw(); };
  box.querySelectorAll('button').forEach((e, i) => { let o; e.onpointerdown = v => { e.setPointerCapture(v.pointerId); const R = box.getBoundingClientRect(); o = [ph.P[i][0] - v.clientX / R.width, ph.P[i][1] - v.clientY / R.height, R]; }; e.onpointermove = v => { if (o) set(i, o[0] + v.clientX / o[2].width, o[1] + v.clientY / o[2].height); }; e.onpointerup = e.onpointercancel = () => o = null; e.onkeydown = v => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[v.key]; if (d) { v.preventDefault(); set(i, ph.P[i][0] + d[0] * .01, ph.P[i][1] + d[1] * .01); } }; });
}
async function cropped() {
  const me = ph, on = () => ph === me && $('.look'); me.f = C.flatten(me.c, me.P); me.s = C.sig(me.f); me.out = C.flatten(me.c, C.inset(me.P), 1000); me.url = URL.createObjectURL(await C.jpeg(me.out)); me.col = C.dataCol(me.f);
  show(`<div class="bd stack look"><h1>Je cherche…</h1><div class="lens"><img src="${me.url}" alt="Ta photo redressée"></div><div class="bar"><i id="lkp" style="width:6%"></i></div></div>`, 'full dark');
  const step = p => { if (on() && $('#lkp')) $('#lkp').style.width = 6 + p * 80 + '%'; };
  // D'abord l'image seule : si une couverture connue ressemble franchement, inutile de lire le texte.
  const pool = LIVE ? [] : [...CATALOG, ...books.filter(b => !CATALOG.some(c => same(c, b)))].filter(b => !me.b || same(b, me.b)).filter(src);
  me.l = await rank(pool.map(b => ({ b, cover: src(b) })), me, ''); step(.2);
  if (!(me.l[0]?.see > .62)) { let txt = ''; try { txt = await (await import('./ocr.js')).readCover(me.f, p => step(.2 + p * .6)); } catch { } me.txt = txt; try { me.l = await rank(LIVE ? await hunt(me, txt) : me.l, me, txt); } catch { } }
  else if (LIVE && me.b) try { me.l = await rank(await hunt(me, ''), me, ''); } catch { }
  if (me.l[0]) try { me.l[0] = await sharpen(me.l[0]); } catch { } if (on()) results2();
}
// Une fois l'édition reconnue, on prend la plus grande image qui existe pour elle.
async function sharpen(e) {
  if (e.w) return e; const size = async u => { try { const i = await Promise.race([C.image(u), new Promise((_, ko) => setTimeout(ko, 9000))]); return blank(i) ? [0, 1] : [i.naturalWidth, i.naturalHeight]; } catch { return [0, 1]; } };
  const take = async (x, u) => { let [w, h] = await size(u); if (!w && u !== x.cover) [w, h] = await size(u = sized(x.cover, 600)); return { ...x, cover: u, w, h }; };
  let best = await take(e, sized(e.cover, 1600)); if (!LIVE || best.w > 1200) return best;
  // Le même visuel existe peut-être ailleurs en plus grand : mêmes proportions, et même image quand on peut la lire.
  const pix = async u => C.sig(await C.image(sized(u, 300), true)), near = r => Math.abs(r - best.w / best.h) < .05;
  try { const s = await pix(e.cover); for (const x of (ph?.l || []).filter(x => x !== e && x.see != null && /mzstatic/.test(x.cover) && near(x.r)).slice(0, 4)) if (C.alike(s, await pix(x.cover)) > .8) { const b = await take(x, x.cover); if (b.w > best.w) best = { ...b, b: e.b, isbn: e.isbn || b.isbn, pub: e.pub || b.pub }; } } catch { }
  if (e.isbn && best.w < 1200) { const g = await byIsbn(e.isbn); if (g) { const b = await take(e, sized(g, 1600)); if (b.w > best.w && near(b.w / b.h)) best = b; } }
  return best;
}

// En ligne : trouver le livre d'après le texte lu, puis toutes ses éditions.
async function hunt(me, txt) {
  let b = me.b; const q = b ? [] : asks(txt);
  if (!b) { const known = [...books, ...CATALOG].map(x => [heard(txt, x), x]).sort((x, y) => y[0] - x[0])[0]; if (known?.[0] > .8) b = known[1]; }
  let near = []; if (!b && q.length) { near = (await Promise.allSettled(q.flatMap((s, i) => [i < 2 ? online(s) : [], apple(s)]))).flatMap(r => r.value || []).map(x => [heard(txt, x), x]).sort((x, y) => y[0] - x[0]); if (near[0]?.[0] > .45) b = near[0][1]; }
  // Certaines boutiques créditent aussi le traducteur : on revient au livre connu, sinon au nom lu sur la couverture.
  const neat = x => { const k = [...books, ...CATALOG].find(c => norm(c.t) === norm(x.t) && norm(x.a).includes(norm(surname(c.a)[0]))); if (k) return k; const l = x.a.split(/\s*[&,]\s*/); return l.length > 1 ? { ...x, a: l.find(n => norm(txt).includes(norm(surname(n)[0]))) || l[0] } : x; };
  near = near.map(([n, x]) => [n, neat(x), x]); if (b && !me.b) b = neat(b);
  me.hit = b; let ed = []; if (b) try { ed = await editions(b.t, b.a); } catch { }
  return [...(b && src(b) ? [{ b, cover: b.cover || src(b) }] : []), ...ed.map(e => ({ b, ...e })), ...near.slice(0, 30).filter(x => x[2].cover && !ed.some(e => e.cover === x[2].cover)).map(x => ({ b: x[1], cover: x[2].cover, pub: x[2].pub, y: x[2].y, isbn: x[2].isbn }))];
}
const PUB = ['folio', 'pocket', 'gallimard', 'denoel', 'robert laffont', 'livre de poche', 'j ai lu', 'actes sud', 'babel', 'bragelonne', 'milady', 'la volte', 'points', 'seuil', '10 18', 'albin michel', 'flammarion', 'grasset', 'gnome', 'mnemos', 'l atalante', 'ailleurs et demain'];
async function rank(l, me, txt) {
  const T = norm(txt), R = me.f.width / me.f.height; const out = await Promise.all(l.map(async e => {
    let see = null, r = 0; const u = sized(e.cover, 300), free = !/^https:\/\/books\.google/.test(u);
    try { const i = await Promise.race([C.image(u, free && /^https/.test(u)), new Promise((_, ko) => setTimeout(ko, 9000))]); if (i.naturalWidth < 60 || blank(i)) return null; r = i.naturalWidth / i.naturalHeight; if (free) see = C.alike(me.s, C.sig(i)); } catch { if (free && !/^https/.test(u)) return null; }
    const pub = norm(e.pub || ''), score = (see ?? .25) * 2 + (txt ? heard(txt, e.b) : 0) + (r ? Math.max(-.3, .3 - Math.abs(r - R) * 4) : 0) + (pub && PUB.some(p => pub.includes(p) && T.includes(p)) ? .5 : 0) + (e.fr ? .15 : 0);
    return { ...e, see, score, r };
  })); return out.filter(Boolean).sort((x, y) => y.score - x.score).slice(0, 24);
}
// Même couverture que sur la photo ? Le livre étant connu, une ressemblance moyenne suffit ; sinon il la faut franche.
const known = e => !!ph.b || !!ph.hit && same(ph.hit, e.b) || heard(ph.txt || '', e.b) > .7, twin = e => e?.see != null && (e.see > .62 || e.see > .4 && (known(e) || e.see - Math.max(0, ...ph.l.filter(x => !same(x.b, e.b)).map(x => x.see ?? 0)) > .15));
function results2() {
  const { l, b, url } = ph, top = l[0], ok = twin(top); if (!b && !ph.hit && top && known(top)) ph.hit = top.b; const o = b || ph.hit, rest = ok ? l.slice(1) : l;
  show(`<div class="bd stack pick">${ok ? `<h1>${b ? 'Ta couverture' : 'Trouvé'}</h1><button class="best" data-act="usecov" data-v="0"><img src="${esc(top.cover)}" alt="${esc(top.b.t)}"></button><p class="ctr"><strong>${esc(top.b.t)}</strong><br>${esc(top.b.a)}</p><p class="mut ctr">${[top.pub, top.y, top.w && `${top.w} × ${top.h} px`].filter(Boolean).map(esc).join(' · ')}</p><button class="btn" data-act="usecov" data-v="0">Prendre cette couverture</button><button class="yours" data-act="usecov" data-v="me"><img src="${url}" alt=""><span>Garder plutôt ma photo</span></button>`
    : `<h1>${o ? 'On garde ta photo' : 'C\'est quel livre ?'}</h1><button class="best" data-act="usecov" data-v="me"><img src="${url}" alt="Ta photo redressée"></button>${o ? `<p class="ctr"><strong>${esc(o.t)}</strong><br>${esc(o.a)}</p>` : ''}<p class="mut ctr">${o ? 'Je n\'ai pas trouvé cette couverture en mieux. J\'ai redressé et nettoyé ta photo.' : rest.length ? 'Touche-le s\'il est plus bas. Sinon, garde ta photo et complète la fiche.' : 'Je ne l\'ai pas reconnu. Garde ta photo et complète la fiche.'}</p><button class="btn" data-act="usecov" data-v="me">Utiliser ma photo</button>`}
  ${rest.length ? `<h2>${o ? 'Autres couvertures' : 'Ou bien'}</h2><div class="posters d3">${rest.slice(0, LIVE ? 24 : 6).map((e, i) => edit(e, i + l.length - rest.length)).join('')}</div>` : ''}
  ${b || !LIVE ? '' : '<div class="row"><input id="covq" placeholder="Ou tape le titre" aria-label="Titre du livre" style="flex:1"><button class="btn alt" data-act="covq" style="flex:none">Chercher</button></div>'}</div>`, 'full dark');
}
const edit = (e, i) => `<button class="po nat" data-act="usecov" data-v="${i}" aria-label="${esc(e.b.t)}">${book3(`<img src="${esc(sized(e.cover, 400))}" alt="" loading="lazy">`)}<span class="mut">${esc([e.pub, e.y].filter(Boolean).join(', ') || e.b.t)}</span></button>`;
async function usecov(v) {
  let e = ph.l[v]; const b = ph.b, me = ph; if (e && !e.w) { toast('Je prends la meilleure définition…'); e = me.l[v] = await sharpen(e); if (ph !== me) return; }
  if (me.d) { // livre pas encore ajouté : la couverture va dans son brouillon
    const d = me.d, o = e?.b || me.hit; if (!d.t && o) Object.assign(d, { t: o.t, a: o.a, y: o.y || null, fy: o.fy, p: o.p || null, g: o.g || [] }); if (me.col) d.col = me.col;
    if (e) { d.cover = e.cover; d.isbn ||= e.isbn; delete d.pho; delete d.shot; shots.delete(d.id); } else { d.pho = await C.jpeg(me.out); d.shot = Date.now(); shots.set(d.id, URL.createObjectURL(d.pho)); }
    if (ui.neu === d && sheet.open) fiche(d, true); return;
  }
  if (b) { const ok = await dress(b, e); render(true); book(b.id); return ok && toast(e ? 'Couverture changée.' : 'Ta photo sert de couverture.'); }
  const o = e?.b || ph.hit, h = o && books.find(x => same(x, o)); ph.e = e;
  show(`<div class="bd stack pick end2"><div class="best"><img src="${esc(e ? e.cover : ph.url)}" alt=""></div>${e && ph.url ? '<button class="lk" data-act="covme">Mettre ma photo à la place</button>' : ''}${o ? `<h1>${esc(o.t)}</h1><p>${esc(o.a)}</p>${h ? `<p>Il est déjà chez toi (${ST[h.st]}).</p><button class="btn" data-act="covfor" data-id="${esc(h.id)}">Mettre à jour sa couverture</button>` : `<p class="mut">Où je le range ?</p><div class="four">${[['lu', 'Lu'], ['cours', 'En cours'], ['pal', 'PAL'], ['wish', 'Envie']].map(([k, n]) => `<button class="btn${k === 'lu' ? '' : ' alt'}" data-act="covadd" data-st="${k}">${n}</button>`).join('')}</div>`}` : manual()}</div>`, 'full dark');
}
// Couverture officielle : on garde l'adresse. Photo : on range l'image à part, comme un EPUB.
async function dress(b, e) {
  if (ph.col) b.col = ph.col;
  if (e) { b.cover = e.cover; if (e.isbn) b.isbn = e.isbn; if (b.shot) { S.delEpub('cov-' + b.id).catch(() => { }); delete b.shot; shots.delete(b.id); } }
  else try { const f = await C.jpeg(ph.out); await S.putEpub('cov-' + b.id, f); b.shot = Date.now(); shots.set(b.id, URL.createObjectURL(f)); } catch { toast('La photo n\'a pas pu être enregistrée.'); save(b); return false; }
  save(b); return true;
}
function put(b, st, p) { ui.hold = null; const n = { ...b, st, date: today(), added: today() }; delete n.score; delete n.because; delete n.look; delete n.lg; delete n.tn; n.a = neat(n.a); delete n.elo; if (st === 'wish') n.prio = p || 2; classe(n, books); if (get(n.id)) n.id += '-' + Date.now().toString(36); save(n); stored = true; return n; }
async function epub(file, k) {
  if (!file) return; if (!/\.epub$/i.test(file.name)) return toast('Il me faut un fichier .epub.'); if (file.size > 20e6) return toast('Fichier trop lourd : 20 Mo maximum.');
  toast('Lecture de l\'EPUB…'); let b = k === 'one' ? get(ui.id) : null;
  if (!b) { let m; try { m = await readEpub(await file.arrayBuffer()); } catch { return toast('Ce fichier n\'est pas un EPUB lisible.'); } const { d, ...n } = m; if (d && isFr(d) && plain(d).length > 119) n.sum = plain(d).slice(0, 4000); const o = { ...n, t: m.t || file.name.replace(/\.epub$/i, ''), a: m.a || 'Auteur inconnu' }, c = CATALOG.find(x => same(x, o)); b = books.find(x => same(x, o)) || put({ ...c, id: 'e-' + slug(o.t + ' ' + o.a) + '-' + Date.now().toString(36), g: c?.g || [], ...o }, 'pal'); }
  try { await S.putEpub(b.id, file); novels.delete(b.id); delete b.qa; delete b.inc; openings.no?.delete(b.id); forge.tried?.delete(b.id); b.epub = { name: file.name, size: file.size }; save(b); toast('EPUB rangé.'); } catch { toast('L\'EPUB n\'a pas pu être enregistré.'); } render(true); book(b.id); forge(); openings(); tales();
}
async function kindle(file) {
  if (!file) return; const l = clippings(await file.text()); if (!l.length) return toast('Je ne reconnais pas ce fichier.'); let neu = 0, q = 0;
  for (const c of l) {
    let b = books.find(x => same(x, c)); if (!b) { const k = CATALOG.find(x => same(x, c)); b = put({ ...k, id: 'k-' + slug(c.t + ' ' + c.a), t: c.t, a: c.a, g: k?.g || [] }, 'cours'); if (c.date) b.date = c.date; neu++; }
    const add = c.quotes.filter(x => !(b.quotes || []).includes(x)); q += add.length; b.quotes = [...(b.quotes || []), ...add]; if (b.st === 'cours' && c.page > (b.page || 0)) { b.page = c.page; delete b.pc; } save(b);
  }
  sheet.close(); render(); toast(`Kindle importé : ${neu > 1 ? neu + ' nouveaux livres' : neu + ' nouveau livre'}, ${pl(q, 'citation')}.`);
}
/* ---------- Babelio : import de l'export, critique à coller là-bas ---------- */
let bab;
async function babel(file) {
  if (!file) return; const l = babelio(texte(await file.arrayBuffer()), [...books, ...CATALOG, ...POOL]); if (!l) return toast('Ce n\'est pas un export de Babelio. Il me faut le fichier .csv de leur site.'); if (!l.length) return toast('Ce fichier est vide.');
  bab = { ...trier(l, books), off: new Set(), yes: new Set() }; bilan();
}
const babPris = () => [...bab.neu.filter(b => !bab.off.has(b.st)), ...bab.doute.filter((_, i) => bab.yes.has(i)).map(d => d[0])];
const babBtn = () => { const n = babPris().length, m = bab.maj.length, go = [n && pl(n, 'livre'), m && `${pl(m, 'mise')} à jour`].filter(Boolean).join(' et '); return `<button class="btn" id="babgo" data-act="babgo"${go ? '' : ' disabled'}>${go ? `Importer ${go}` : 'Rien à importer'}</button>`; };
/** Ce que l'import va faire, à valider */
function bilan() {
  const { neu, maj, doute, deja, hors } = bab, no = maj.filter(x => x[1].r).length, lu = maj.filter(x => x[1].st).length;
  const noms = l => `<ul>${l.map(b => `<li>${esc(b.t)}<small>${esc(b.a)}${b.r ? ` · ${stars(b.r)}` : ''}</small></li>`).join('')}</ul>`;
  show(`<div class="bd stack babl"><h1>Ton fichier Babelio</h1>${neu.length ? `<p>À ajouter. Décoche ce que tu ne veux pas.</p>${Object.entries(ST).map(([k, t]) => { const g = neu.filter(b => b.st === k); return g.length ? `<section class="card"><label><input type="checkbox" data-bab="${k}" checked><strong>${k === 'wish' ? 'Envies' : t}</strong><b>${g.length}</b></label><details><summary>Voir les titres</summary>${noms(g)}</details></section>` : ''; }).join('')}` : ''}
  ${doute.length ? `<section class="card"><h2>Peut-être déjà chez toi</h2><p class="mut">Coche ceux qu'il faut ajouter quand même.</p>${doute.map(([b, d], i) => `<label><input type="checkbox" data-doute="${i}"><span>${esc(b.t)}<small>ressemble à ${esc(d.t)} (${ST[d.st]})</small></span></label>`).join('')}</section>` : ''}
  ${maj.length ? `<section class="card"><h2>Déjà chez toi, à compléter</h2><p>${[no && `${pl(no, 'note')} à reprendre`, lu && `${pl(lu, 'livre')} à passer en Lu`].filter(Boolean).join(', ')}. Une note que tu as mise ici n'est jamais remplacée.</p><details><summary>Voir les titres</summary>${noms(maj.map(([b, m]) => ({ ...b, r: m.r })))}</details></section>` : ''}
  ${deja || hors ? `<p class="mut">${[deja && `${pl(deja, 'livre')} déjà à jour.`, hors && `${pl(hors, 'livre')} laissé${hors > 1 ? 's' : ''} de côté : ${hors > 1 ? 'leur' : 'son'} statut (abandonné, par exemple) n'existe pas ici.`].filter(Boolean).join(' ')}</p>` : ''}
  ${babBtn()}<button class="btn alt" data-act="mode" data-v="babelio">Annuler</button></div>`, 'full');
}
function babgo() {
  if (!bab) return; const l = [], pris = new Set(books.map(b => b.id)), neu = babPris(); ui.hold = null;
  for (const { le, st, r, ...b } of neu) {
    const k = CATALOG.find(x => same(x, b)); let id = 'b-' + (b.isbn || slug(b.t + ' ' + b.a)); while (pris.has(id)) id += '-2'; pris.add(id);
    const n = { ...k, ...b, t: k?.t || b.t, y: k?.y || b.y, id, st, g: k?.g || [], date: '', added: le || today(), ...(r && st === 'lu' ? { r } : {}), ...(st === 'wish' ? { prio: 2 } : {}), bi: 1 }; n.a = neat(n.a); classe(n, [...books, ...l]); l.push(n);
  }
  const maj = bab.maj.map(([b, m]) => get(b.id) && Object.assign(get(b.id), m, m.st ? { added: b.added || b.date || today(), date: '' } : {})).filter(Boolean), env = neu.some(b => b.st === 'wish') || bab.maj.some(x => x[1].st); bab = null;
  S.putAll([...l, ...maj]); if (S.live) books.unshift(...l.filter(b => !get(b.id))); cheer(); if (env) publish(); stored = true; sheet.close(); render(); toast(`Babelio importé : ${[l.length && pl(l.length, 'livre'), maj.length && `${pl(maj.length, 'mise')} à jour`].filter(Boolean).join(', ')}.`); setTimeout(habille, 1500); setTimeout(dates, 3000); setTimeout(forge, 3000);
}
/** Habille un par un les livres importés (b.bi) : couverture, pages, genres, et l'auteur s'il est écrit autrement */
async function habille() {
  if (habille.on || !ready || !LIVE) return; habille.on = true; const no = new Set(); let down = 0;
  try {
    for (let b; (b = books.filter(b => b.bi && !no.has(b.id)).sort((x, y) => (x.st !== 'lu') - (y.st !== 'lu'))[0]);) {
      if (!navigator.onLine) return; const id = b.id, k = b.t + '|' + b.a; let e, c = src(b); try { if (b.isbn) [e] = await online('', b.isbn); down = 0; } catch { if (++down > 3) return; await new Promise(r => setTimeout(r, 15000 * down)); continue; }
      const a = !c && !e?.cover && (await apple(b.t + ' ' + who(b.a))).find(d => owned(d, b) && owned(b, d)); no.add(id); b = get(id); if (!ready) return; if (!b) continue;
      if (!b.cover && !b.shot) b.cover = e?.cover || a?.cover || null; b.p ||= e?.p || null; if (!b.g?.length) b.g = e?.g?.length ? e.g : a?.g || []; if (k === b.t + '|' + b.a) { const w = [e?.a, a?.a].find(x => x && !x.includes(',') && memeNom(x, b.a)); if (w) b.a = neat(w); } delete b.bi; save(b);
      if (!sheet.open && !app.contains(document.activeElement)) render(true); await new Promise(r => setTimeout(r, habille.gap || 3000));
    }
  } finally { habille.on = false; }
}
/** Copie dans le geste même : après une attente, certains navigateurs refusent */
function copie(t) { const e = document.createElement('textarea'); e.value = t; e.readOnly = true; e.className = 'vh'; (sheet.open ? sheet : document.body).append(e); e.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } e.remove(); if (!ok) navigator.clipboard?.writeText(t).catch(() => { }); }
async function pagePhoto(f) {
  const box = $('#ocr'), id = ui.id; if (!f || !box) return; box.innerHTML = '<p>Lecture de la page…</p><div class="bar"><i id="ocrp" style="width:5%"></i></div>';
  try { const m = await import('./ocr.js'), l = m.phrases(await m.read(f, p => { if ($('#ocrp')) $('#ocrp').style.width = p * 100 + '%'; })); if (ui.id !== id || !$('#ocr')) return; $('#ocr').innerHTML = l.length ? `<p>Touche les phrases à garder.</p><div class="phr">${l.map(s => `<button data-act="phr" aria-pressed="false">${esc(s)}</button>`).join(' ')}</div>` : '<p>Je n\'ai pas trouvé de texte. Cadre bien à plat, avec de la lumière.</p>'; }
  catch { if ($('#ocr')) $('#ocr').innerHTML = '<p>La lecture de photo ne marche pas ici. Recopie le passage à la main.</p>'; }
}
const list = (t, l, e) => show(`<div class="bd stack"><h1>${t}</h1>${l.join('') || `<p>${e}</p>`}</div>`, 'full');
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Lien copié.'); } catch { toast('Copie refusée par le navigateur.'); } };
/** Le menu de partage du téléphone ; là où il n'existe pas (certains ordinateurs), un petit choix maison */
async function share(url) {
  const title = 'Ma liste d\'envies', text = 'Voici ma liste d\'envies de livres :';
  if (navigator.share) try { return await navigator.share({ title, text, url }); } catch (e) { if (e.name === 'AbortError' || e.name === 'InvalidStateError') return; }
  const m = encodeURIComponent(`${text} ${url}`);
  show(`<div class="bd stack"><h1>Partager ma liste</h1><a class="btn alt" href="https://wa.me/?text=${m}" target="_blank" rel="noopener">WhatsApp</a><a class="btn alt" href="mailto:?subject=${encodeURIComponent(title)}&body=${m}">E-mail</a><button class="btn" data-act="copy" data-v="${esc(url)}">Copier le lien</button></div>`);
}

/* ---------- actions ---------- */
const cur = () => get(ui.id), upd = b => { keepAvis(); save(b); render(true); if (sheet.open) book(b.id); };
const A = {
  cover: () => { keepDraft(); const b = aim(); ph = { b, l: [], d: ui.id ? null : ui.neu }; show(`<div class="bd stack"><h1>La bonne couverture</h1>${shoot('one')}${LIVE && b ? '<h2>Toutes les éditions</h2><div id="eds"><p>Recherche…</p></div>' : ''}${ph.d ? '<button class="btn alt" data-act="draft">Revenir à la fiche</button>' : ''}</div>`, 'full'); if (LIVE && b) editions(b.t, b.a).then(l => { if (!$('#eds')) return; ph.l = l.map(e => ({ b, ...e })); $('#eds').innerHTML = l.length ? `<div class="posters d3">${ph.l.map(edit).join('')}</div>` : '<p>Rien en ligne pour ce titre. Prends la couverture en photo.</p>'; }).catch(() => { if ($('#eds')) $('#eds').innerHTML = '<p>La recherche en ligne ne répond pas.</p>'; }); },
  cropped, usecov: d => usecov(d.v), covme: () => { ph.hit = ph.e.b; usecov('me'); }, covfor: async d => { const b = get(d.id); const ok = await dress(b, ph.e); render(true); book(b.id); if (ok) toast(ph?.e ? 'Couverture changée.' : 'Ta photo sert de couverture.'); },
  draft: () => fiche(ui.neu, true),
  where: async d => { if (d.v === 'wish') { const p = await envie($('.whr input').value === 'wish' ? ui.prio : 0); if (!p || !$('.whr')) return; ui.prio = p; } document.querySelectorAll('.whr button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === d.v)); $('.whr input').value = d.v; const g = $('#addgo'); g.disabled = false; g.textContent = goTxt(d.v); },
  covadd: async d => { const p = d.st === 'wish' ? await envie() : 0; if (d.st === 'wish' && !p) return; const n = put(ph.e?.b || ph.hit, d.st, p); const ok = await dress(n, ph.e); render(true); book(n.id); if (ok) toast(added(d.st, p)); },
  covq: async () => { const q = $('#covq').value.trim(); if (!q) return; toast('Recherche…'); try { const [b] = await online(q); if (!b) return toast('Aucun livre trouvé.'); ph.hit = b; ph.l = await rank([...(b.cover ? [{ b, cover: b.cover }] : []), ...(await editions(b.t, b.a)).map(e => ({ b, ...e }))], ph, b.t + ' ' + b.a); results2(); } catch { toast('La recherche en ligne ne répond pas.'); } },
  cyc: d => { keepAvis(); cycleSheet(d.v); }, manque: d => manque(d.v, d.n), trou: d => { sq = `${d.v} tome ${d.n}`; results = []; stored = false; add('search'); search(sq); },
  titre0: d => { $('#e-t').value = d.v; toast('Touche « Enregistrer » pour le garder.'); },
  open: d => { stopCam(); freshBook(); book(d.id); },
  side: d => { keepAvis(); ui.side = d.v; ui.tool = ''; ui.edit = ui.rated = false; book(ui.id); $('#side-' + d.v)?.focus({ preventScroll: true }); }, tool: d => { keepAvis(); ui.tool = ui.tool === d.v ? '' : d.v; book(ui.id); $('#tl-' + d.v)?.focus({ preventScroll: true }); $('.tp')?.scrollIntoView({ block: 'nearest' }); },
  babgo, surbab: () => { const b = cur(); if (b.note) copie(b.note); toast(b.note ? `Critique copiée : colle-la sur Babelio${b.r ? `, avec ${dec(b.r)} étoiles` : ''}.` : `Ta note à reporter : ${dec(b.r)} sur 5.`); },
  avis: () => { ui.edit = true; book(ui.id); $('#f-note').focus({ preventScroll: true }); }, avisok: () => { keepAvis(); ui.edit = false; render(true); book(ui.id); toast('Enregistré.'); }, avisno: () => { ui.edit = false; book(ui.id); }, close: () => sheet.close(), add: d => add(d.v || 'search'), mode: d => add(d.v), go: d => { location.hash = d.v; },
  spine: (d, el) => { if (el.classList.contains('on')) return book(d.id); const o = el.parentElement.querySelector('.on'); if (o) { o.classList.remove('on'); ui.open.delete(o.dataset.id); } el.classList.add('on'); ui.open.add(d.id); },
  spin: (d, el) => { if (ui.at === d.id) return book(d.id); el.parentElement.scrollTo({ left: [...el.parentElement.children].indexOf(el) * STEP, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  view: d => swap('view', VIEW, d.v), pile: d => swap('pile', PILE, d.v), more: () => { const n = $('#list').querySelectorAll('[data-id],.au').length; ui.rows += PAS; $('#list').innerHTML = heapList(); $('#list').querySelectorAll('[data-id],.au')[n]?.focus({ preventScroll: true }); }, find: () => { ui.find = !ui.find; retiens(); render(true); }, nofind: () => { ui.q = ''; ui.pal = false; retiens(); render(true); $('#find')?.focus({ preventScroll: true }); }, sort: d => { ui.sort = d.v; retiens(); render(true); }, wsort: d => { ui.wsort = d.v; retiens(); render(true); }, metal: d => { ui.metal = +d.v; render(true); $(`.pod [data-v="${d.v}"]`)?.focus({ preventScroll: true }); }, hunt: () => { ui.hunt = !ui.hunt; }, wins: () => { ui.win = true; render(true); }, losts: () => { ui.lost = true; render(true); }, withpal: d => { ui.pal = !!d.v; retiens(); render(true); }, author: d => author(d.v),
  oracle: () => { ui.pick = null; oracle(); }, mood: d => { ui.mood = d.v; ui.pick = null; oracle(); }, draw: () => { const b = drawFrom(); oracle(); if (!b) return; const c = $('.cards3'); c.classList.add('mix'); setTimeout(() => $('.cards3') && oracle(b), 900); }, blind,
  tear: (d, el) => { el.classList.add('torn'); const b = get(d.id); $('#bl').innerHTML = `<strong>${esc(b.t)}</strong><br>${esc(b.a)}<br><button class="btn" data-act="start" data-id="${esc(b.id)}" style="margin-top:12px">Je commence</button>`; }, deck: () => deck(true), sw: d => sw(d.v),
  start: d => { const b = get(d.id); b.st = 'cours'; b.added ||= b.date; b.page = 0; delete b.pc; b.date = today(); save(b); sheet.close(); location.hash = 'accueil'; render(); toast('Bonne lecture !'); },
  st: async d => { const b = cur(), was = b.st; if (was === d.v) return; if (d.v === 'wish') { const p = await envie(b.prio); if (!p) return; b.prio = p; ui.hold = null; } if (was === 'pal' || was === 'wish') b.added ||= b.date; b.st = d.v; b.date = today(); ui.side = d.v === 'lu' ? 'lire' : ui.side; ui.edit = ui.rated = false; upd(b); if (was === 'wish') publish(); if (d.v === 'lu') { sheet.scrollTop = 0; toast('Et un de plus ! Note-le, puis va chercher sa relique.'); } },
  rate: d => { const b = cur(), n = +d.v; b.r = b.r === n ? n - .5 : b.r === n - .5 ? 0 : n; navigator.vibrate?.(15); ui.rated = true; upd(b); },
  take: async d => { const b = [...results, ...ui.found, ...CATALOG].find(x => x.id === d.id), p = d.st === 'wish' ? await envie() : 0; if (d.st === 'wish' && !p) return; const n = put(b, d.st, p); render(true); toast(added(d.st, p)); if (d.st === 'lu') return book(n.id); if ($('#res')) $('#res').innerHTML = results.map(hit).join(''); else author(b.a); }, sugg: d => { $('#sq').value = d.v; search(d.v); },
  wln: d => { const o = choixW(), n = +d.v; ui.hold = null; o.on = o.on.includes(n) ? o.on.filter(x => x !== n) : [...o.on, n]; retiens(); reWish(); }, wls: () => { ui.hold = null; const o = choixW(); o.asc = !o.asc; retiens(); reWish(); },
  aff: d => { if (d.id === ui.aff) return book(d.id); $('.aff .rail').scrollTo({ left: d.i * STEP, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  affon: d => { if (setAff(d.id)) toast('Mis à l\'affiche.'); },
  affs: () => glass(affGrid(), (b, d) => { const v = b.dataset.v; if (v === 'fini') return true; if (v === 'auto') { ui.hold = null; setMeta({ aff: [] }); render(true); } else if (!setAff(v)) return; const y = d.querySelector('.gri').scrollTop; if (d.contains(tst)) document.body.append(tst); d.innerHTML = affGrid(); d.querySelector('.gri').scrollTop = y; (document.getElementById('gr-' + v) || d.querySelector('[data-v=fini]')).focus({ preventScroll: true }); }, () => $('#affb')?.focus({ preventScroll: true })),
  partage: () => glass(`<p id="mots-t">Tes proches réservent un livre sans compte. L'appli te cache qui offre quoi.</p><button data-v="go">Partager le lien</button><a href="#w-${esc(meta.slug)}">Voir la page</a>${S.live ? '<button data-v="raz">Effacer les réservations</button>' : '<p class="mut">Dans la démo, le lien ne marche que sur ton appareil.</p>'}`, b => { if (b.dataset.v === 'raz' && !b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmer l\'effacement'; return; } if (b.dataset.v === 'raz') A.resetres(); if (b.dataset.v === 'go') share(link()); return true; }),
  wlmore: () => { const n = document.querySelectorAll('.wl article').length; choixW().n += 8; reWish(); document.querySelectorAll('.wl article')[n]?.querySelector('button')?.focus({ preventScroll: true }); },
  prio: async d => { const p = await envie(get(d.id)?.prio || 1), b = get(d.id); if (!p || !b || (b.prio || 1) === p) return; ui.hold = ui.seen; b.prio = p; save(b); render(true); }, // le livre garde sa place sous le doigt ; le tri reprend au prochain passage
  bought: d => { const b = get(d.id); b.st = 'pal'; b.added = b.date = today(); save(b); publish(); render(true); toast('Il rejoint ta PAL.'); },
  edit: () => { keepAvis(); ui.edit = false; fiche(cur()); }, swap: () => { const f = $('#e-f'), l = $('#e-l'); [f.value, l.value] = [l.value, f.value]; }, prep: d => { const b = [...results, ...CATALOG].find(x => x.id === d.id); if (b) { stopCam(); ui.via = ''; fiche(b, true); } },
  tros: () => { ui.tro = true; render(true); }, tro: d => { const t = G.trophies(books, meta).find(t => t.n === d.v); show(`<div class="end"><div class="reveal">${medl(t, 'xl')}</div><h1>${t.x ? 'Trophée secret' : esc(t.n)}</h1><p>${t.x ? 'Tu sauras lequel en le gagnant.' : esc(t.d)}</p><p>${t.ok ? 'Gagné' : t.x ? '' : `${t.v.toLocaleString('fr-FR')} sur ${t.m.toLocaleString('fr-FR')}`}</p><button class="btn" data-act="close">Fermer</button></div>`, 'full dark'); },
  coffre: () => coffreSheet(), ouvre: () => { const r = W.rec(meta), n = r.box[0]; if (!n) return; const was = G.level(books, meta).n, [q, g] = W.ouvre(r, n, today()); setMeta({ rec: q }); navigator.vibrate?.([20, 40, 60]); render(true); coffreSheet(g, n); const L = G.level(books, meta); if (L.n > was) toast(`Niveau ${L.n} : ${L.name}`); },
  choix: () => choixSheet(), prend: d => { const r = W.rec(meta); if (!r.opt.includes(d.v)) return; setMeta({ rec: W.prend(r, d.v) }); const x = D.decor(d.v); render(true); show(`<div class="end">${conf()}<div class="gdv k-${x.k}">${vue(x)}</div><h1>${esc(x.n)}</h1><p>${D.FAMILLE[x.k]} à toi. Tu peux en changer dans Mon compte, Réglages.</p><button class="btn" data-act="deco" data-k="${x.k}" data-v="${x.id}">Utiliser maintenant</button>${suite().replace('Terminer', 'Garder pour plus tard').replace('class="btn"', 'class="btn alt"')}</div>`, 'full dark'); },
  deco: d => { const sc = [...document.querySelectorAll('.ro')].map(e => e.scrollLeft); setMeta(d.k === 't' ? { tint: d.v } : { deco: { ...meta.deco, [d.k]: d.v } }); render(true); document.querySelectorAll('.ro').forEach((e, i) => { e.scrollLeft = sc[i] || 0; }); if (sheet.open) { sheet.close(); toast('C\'est en place.'); } else $(`.ro [data-k="${d.k}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  verrou: d => { const x = D.decor(d.v); glass(`<p id="mots-t"><strong>${esc(x.n)}</strong></p><div class="gdv k-${x.k}">${vue(x)}</div><p>${x.x ? 'Décor rare, surtout dans les coffres de 30 jours.' : 'À gagner dans un coffre, ou avec une relique du quiz du jour.'}</p><button>Fermer</button>`, () => true); },
  joker: d => { const b = get(d.id), r = W.rec(meta); if (!b || !r.jk || !G.locked(b)) return; b.free = 1; save(b); setMeta({ rec: { ...r, jk: r.jk - 1 } }); render(true); startQuiz(b); },
  colle: d => colleSheet(+d.v), piece: d => { const r = W.rec(meta), x = K.piece(d.v), g = r.got[x.id], on = W.cible(r) === x; show(`<div class="end"><div class="reveal">${on ? K.teinte(x, r.fr, 'xl') : K.iris(x, g ? 4 : 0, 'xl')}</div><h1>${esc(x.n)}</h1><p>${g ? `Gagnée le ${fr(g)}` : on ? posees(r) : 'Pas encore commencée'}</p><p>${x.o && x.o !== x.n ? `${esc(x.o)}<br>` : ''}Collection : ${esc(K.COLLECTIONS[x.c].t)}</p><button class="btn" data-act="close">Fermer</button><button class="btn alt" data-act="colle" data-v="${x.c}">Voir la collection</button></div>`, 'full dark'); },
  dia: d => diaSheet(get(d.id)), diago: d => diaQuiz(get(d.id)), quiz: d => startQuiz(get(d.id)), daily: () => startQuiz(), ans: d => answer(d.v), relic: d => relicSheet(get(d.id)), hint: d => { const c = CATALOG.find(x => x.t === d.v), m = books.find(b => same(b, c)); toast(m ? `Lis « ${c.t} » pour la chercher.` : `Un livre de ${c.a}…`); },
  duel: () => duelSheet(), win: (d, el) => { const [a, b] = ui.pair, w = a.id === d.id ? a : b, l = w === a ? b : a; [w.elo, l.elo] = duel(w, l); save(w); save(l); el.classList.add('won'); setTimeout(() => $('.duel') && duelSheet(), 450); }, retro: () => retro(), story: d => { rs.i = Math.max(0, rs.i + +d.v); rs.i >= rs.s.length ? sheet.close() : story(); },
  loans: () => list('Qui a mon livre ?', books.filter(b => b.loan).map(b => `<div class="hit"><button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${cv(b)}</button><div><strong>${esc(b.loan.to)}</strong><span class="mut">a ${esc(b.t)} depuis ${pl(days(b.loan.since), 'jour')}</span><button class="chip" data-act="back" data-id="${esc(b.id)}">Rendu</button></div></div>`), 'Tous tes livres sont à la maison. Pour en prêter un, ouvre sa fiche.'),
  quotes: () => list('Mes citations', books.flatMap(b => (b.quotes || []).map(q => `<button class="cit" data-act="open" data-id="${esc(b.id)}" style="${tint(b)}">${esc(q)}<span>${esc(b.t)}</span></button>`)), 'Ouvre un livre pour photographier une page ou recopier un passage.'),
  epubs: () => list('Mes EPUB', [...books.filter(b => b.epub).map(b => `<div class="hit"><button data-act="open" data-id="${esc(b.id)}" aria-label="${esc(b.t)}">${cv(b)}</button><div><strong>${esc(b.t)}</strong><span class="mut">${dec((b.epub.size / 1e6).toFixed(1))} Mo</span></div></div>`), '<button class="btn" data-act="add" data-v="epub">Déposer un EPUB</button>'], ''),
  back: d => { const b = get(d.id); delete b.loan; save(b); render(true); ui.id === b.id && $('.bh') ? book(b.id) : A.loans(); toast('Bon retour à la maison.'); }, lend: () => { const b = cur(), to = $('#f-loan').value.trim(); if (!to) return toast('À qui le prêtes-tu ?'); b.loan = { to, since: today() }; upd(b); toast('Noté.'); },
  sumedit: () => { $('#sum').innerHTML = sumBox(cur(), true); }, summore: () => { $('#sum .blurb').classList.remove('cut'); $('[data-act=summore]').remove(); }, sumno: () => { $('#sum').innerHTML = sumBox(cur()); }, sumsave: () => { const b = cur(), v = $('#f-sum').value.trim(); if (v) { b.sum = v; b.sm = 1; } else { delete b.sum; delete b.sm; } delete b.sx; save(b); $('#sum').innerHTML = sumBox(b); toast(v ? 'Résumé enregistré.' : 'Résumé retiré.'); },
  addq: () => { const b = cur(), q = $('#f-q').value.trim(); if (!q) return toast('Écris ou photographie un passage.'); b.quotes = [...(b.quotes || []), q]; upd(b); toast('Citation gardée.'); }, rmq: d => { const b = cur(); b.quotes.splice(+d.v, 1); upd(b); }, phr: (d, el) => { el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true'); $('#f-q').value = [...document.querySelectorAll('.phr [aria-pressed=true]')].map(e => e.textContent).join(' '); },
  seal: () => { const b = cur(), text = $('#f-cap').value.trim(); if (!text) return; const y = today(); b.capsule = { text, open: (+y.slice(0, 4) + 1) + (y.slice(4) === '-02-29' ? '-03-01' : y.slice(4)) }; upd(b); toast('Scellée. À dans un an.'); }, rmcap: () => { const b = cur(); delete b.capsule; upd(b); },
  del: (d, el) => { if (!el.dataset.ok) { el.dataset.ok = 1; el.classList.add('oui'); (el.querySelector('span') || el).textContent = 'Confirmer'; return; } const b = cur(); if (b.epub) S.delEpub(b.id).catch(() => { }); if (b.shot) S.delEpub('cov-' + b.id).catch(() => { }); S.del(b.id); if (S.live) books = books.filter(x => x !== b); else S.open(x => books = x); if (b.st === 'wish') publish(); sheet.close(); render(true); toast('Livre supprimé.'); },
  rmepub: async () => { const b = cur(); try { await S.delEpub(b.id); novels.delete(b.id); delete b.epub; delete b.qa; delete b.inc; openings.no?.delete(b.id); forge.tried?.delete(b.id); upd(b); forge(); } catch { toast('Le fichier n\'a pas pu être retiré.'); } },
  dl: async () => { const b = cur(); try { const f = await S.getEpub(b.id); if (!f) throw 0; const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = b.epub.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } catch { toast('Le fichier est introuvable.'); } },
  copy: d => copy(d.v), share: d => share(d.v), cam, isbn: () => code($('#isbn').value), fakescan: () => { const l = CATALOG.filter(b => b.col), b = l[Math.random() * l.length | 0]; scanned(b, b.isbn); },
  reserve: (d, el) => { el.parentElement.innerHTML = `<input id="by" aria-label="Ton prénom" placeholder="Ton prénom" maxlength="40"><button class="btn" data-act="reserve2" data-id="${esc(d.id)}">Réserver</button>`; $('#by').focus(); },
  reserve2: async d => { const by = $('#by').value.trim(); if (!by) return toast('Indique ton prénom.'); try { await S.reserve(ui.pub, d.id, by); toast('Réservé. Motus !'); } catch { toast('Quelqu\'un l\'a peut-être réservé juste avant.'); } publicPage(ui.pub); },
  resetres: async () => { try { await S.resetRes(meta.slug); toast('Réservations effacées.'); } catch { toast('Échec, réessaie.'); } }, resetdemo: () => S.reset(), login: () => S.login().catch(() => toast('Connexion annulée.')), logout: () => S.logout(), retry: () => location.reload(),
  unguest: d => { if (ui.unguest !== d.v) { ui.unguest = d.v; return render(true); } ui.unguest = null; S.guest(d.v, false).then(() => toast('Compte retiré.'), () => toast('Échec. Vérifie ta connexion.')); render(true); },
  pose: () => P.installe(glass, copy), poseaide: () => P.installe(glass, copy, true), posenon: P.plusTard,
  aide: async d => { let m; try { m = await import('./aide.js'); } catch { return toast('L\'aide n\'a pas pu s\'ouvrir. Vérifie ta connexion.'); } show(m.page(d.v), 'full aide a-' + (d.v || 'sommaire')); if (d.s) document.getElementById('as-' + d.s)?.scrollIntoView(); }, zoom: (d, el) => el.setAttribute('aria-pressed', el.classList.toggle('big')), visit: d => { sheet.close(); location.hash === '#' + d.v ? scrollTo(0, 0) : location.hash = d.v; },
  volet: d => { const near = ui.volet !== d.v; ui.volet = near ? d.v : null; render(true); const e = $('#vol-' + d.v), g = $('#ro-g'), x = g?.querySelector('[aria-pressed=true]'); if (x) g.scrollLeft = x.offsetLeft - g.offsetLeft - (g.clientWidth - x.offsetWidth) / 2; e?.focus({ preventScroll: true }); if (near && e && (e.getBoundingClientRect().top < $('#tools').offsetHeight || d.v !== 'reglages')) e.parentElement.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  genre: d => { setMeta({ g: d.v }); garde(d); }, gcoul: d => reglage({ c: d.v }, d), gacc: d => reglage({ t: d.v }, d), gsym: d => reglage({ s: d.v }, d),
  tint: d => { setMeta({ tint: d.v }); garde(d); }, theme: d => { setMeta({ theme: d.v }); garde(d); },
  deroule: (d, el) => { const l = $('#ddl-' + d.v), on = l.hidden; replie(); if (!on) return; l.hidden = false; el.setAttribute('aria-expanded', 'true'); const x = l.querySelector('[aria-pressed=true]'); l.scrollTop = x ? x.offsetTop - 60 : 0; l.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, year: d => { ui.year = d.v; ui.bar = null; render(true); }, bar: d => { ui.bar = ui.bar === d.v ? null : d.v; render(true); }
};
/** Redessine sans perdre la place des rangées qui défilent, ni le bouton touché */
const garde = d => { const sc = new Map([...document.querySelectorAll('.ro')].map(e => [e.id, e.scrollLeft])); render(true); for (const e of document.querySelectorAll('.ro')) e.scrollLeft = sc.get(e.id) || 0; ($('#ddb-' + d.act) || $(`[data-act="${d.act}"][data-v="${d.v}"]`))?.focus({ preventScroll: true }); };
const reglage = (o, d) => { const k = theme(meta).k; setMeta({ gs: { ...meta.gs, [k]: { ...meta.gs?.[k], ...o } } }); garde(d); };
document.addEventListener('click', e => { if (!e.target.closest('.dds')) replie(); const el = e.target.closest('[data-act]'); if (el) A[el.dataset.act]?.(el.dataset, el); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'isbn') A.isbn(); if (e.key === 'Escape' && $('.ddl:not([hidden])')) { $('.ddb[aria-expanded=true]')?.focus({ preventScroll: true }); replie(); } if ($('.story') && /^Arrow(Left|Right)$/.test(e.key)) A.story({ v: e.key === 'ArrowLeft' ? -1 : 1 }); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'wq') { ui.wq = t.value; retiens(); $('#win').innerHTML = winners(); } if (t.id === 'q') { ui.q = t.value; retiens(); $('.libh').innerHTML = libHead(); $('#list').innerHTML = library(); spin(); } if (t.id === 'pq') { ui.pq = t.value; retiens(); $('#list').innerHTML = heapList(); spin(); } if (t.id === 'aq') import('./aide.js').then(m => { if ($('#ares')) $('#ares').innerHTML = m.found(t.value); }); if (t.id === 'sq') search(t.value); if (t.id === 'max') { ui.max = +t.value; $('#maxv').textContent = t.value; } if (t.id === 'f-pcr') $('#pcv').textContent = t.value; });
/** Recherche dans la PAL : le champ remonte en haut de l'écran, pour voir les résultats au-dessus du clavier */
document.addEventListener('focusin', e => { if (e.target.id !== 'pq' || ui.seek) return; ui.seek = true; const l = $('.v-pal .lib'); l.classList.add('palq'); scrollTo({ top: scrollY + l.getBoundingClientRect().top - parseFloat(getComputedStyle($('.switch')).top), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
document.addEventListener('change', async e => {
  if (e.target.id === 'wl-k') { ui.hold = null; const k = e.target.value, o = choixW(); o.k = k; o.asc = k === 'titre' || k === 'auteur'; retiens(); return reWish(); }
  const t = e.target, f = t.id === 'f-pcr' ? 'pc' : t.dataset.f;
  if (t.id === 'name') { setMeta({ name: t.value.trim() || 'Moi' }); publish(); toast('Enregistré.'); } if (t.dataset.pays && t.value) { setMeta({ pays: { ...meta.pays, [t.dataset.pays]: t.value } }); render(true); toast('Tampon ajouté.'); }
  if (t.id === 'clip') kindle(t.files[0]); if (t.id === 'babel') babel(t.files[0]); if (t.dataset.bab) { bab.off[t.checked ? 'delete' : 'add'](t.dataset.bab); $('#babgo').outerHTML = babBtn(); } if (t.dataset.doute) { bab.yes[t.checked ? 'add' : 'delete'](+t.dataset.doute); $('#babgo').outerHTML = babBtn(); } if (t.id === 'shotq') pagePhoto(t.files[0]); if (t.id === 'shots') backPhoto(t.files[0]); if (t.dataset.cover) photo(t.files[0], t.dataset.cover); if (t.dataset.epub) epub(t.files[0], t.dataset.epub);
  if (t.id === 'shot' && t.files[0]) { try { const im = await createImageBitmap(t.files[0]), r = await decode(im, im.width, im.height); r ? code(r) : toast('Aucun code-barres lisible sur cette photo.'); } catch { toast('Photo illisible.'); } }
  if (!f) return; const b = cur(); if (!b) return; if (f === 'cultura' && t.value && !isCultura(t.value.trim())) return toast('Il faut un lien https://www.cultura.com/…');
  if (f === 'pc') { b.pc = Math.min(100, Math.max(0, +t.value || 0)); if (b.p) b.page = Math.round(b.pc * b.p / 100); } else if (f === 'page') { b.page = Math.max(0, +t.value || 0); delete b.pc; } else b[f] = f === 'prio' ? +t.value : t.value.trim(); if (f === 'prio') ui.hold = null;
  if (f === 'pc' || f === 'page') b.date = today(); save(b); render(true); if (/^(pc|page|cultura)$/.test(f)) book(b.id);
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'inv') return; e.preventDefault(); const m = $('#inv-m').value.trim().toLowerCase(); if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(m)) return toast('Cette adresse n\'est pas valide.');
  if (guests.some(g => g.email === m)) return toast('Ce compte est déjà activé.'); $('#inv-m').value = ''; S.guest(m, true).then(() => toast('Compte activé.'), () => toast('Échec. Vérifie ta connexion.'));
});
document.addEventListener('submit', e => { if (e.target.id !== 'man') return; e.preventDefault(); const v = i => $('#m-' + i).value.trim(), i = v('i') ? isbn13(v('i')) : null; if (v('i') && !i) return toast('Cet ISBN n\'est pas valide.'); if (!v('s')) return toast('Choisis où le ranger.'); const cy = readCycle('m'); if (cy.cn != null && !cy.cy) return toast('Donne aussi le nom du cycle.'); const o = { t: v('t'), a: v('a'), isbn: i, ...cy }, h = books.find(x => same(x, o)), c = CATALOG.find(x => same(x, o)); if (h) { toast('Tu l\'as déjà.'); return book(h.id); } const n = put({ ...c, id: 'm-' + slug(o.t) + '-' + Date.now().toString(36), ...o, p: +v('p') || c?.p || null, g: c?.g || [] }, v('s'), ui.prio); (e.target.closest('.end2') ? dress(n, ph.e) : Promise.resolve()).then(() => { render(true); book(n.id); }); });
for (const n of ['dragover', 'dragleave', 'drop']) document.addEventListener(n, e => { const d = e.target.closest?.('[data-drop]'); if (n !== 'dragleave' && [...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); d?.classList.toggle('on', n === 'dragover'); if (n === 'drop' && d) epub(e.dataTransfer.files[0], d.dataset.drop); });
sheet.addEventListener('close', () => { if ($('#f-note')) { keepAvis(); ui.edit = false; render(true); } stopCam(); held = ''; ui.neu = null; ph = null; if (qz) { render(true); } qz = null; document.body.append(tst); document.body.style.overflow = ''; }); addEventListener('hashchange', () => { ui.hold = null; ui.seek = false; ui.rows = PAS; if (sheet.open) sheet.close(); render(); });
desk.addEventListener('change', () => { if (ready && !location.hash.startsWith('#w-')) render(true); });
sheet.addEventListener('pointerdown', e => { if (!desk.matches || e.target !== sheet) return; const r = sheet.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) A.close(); });
let rw = innerWidth; addEventListener('resize', () => { stuck(); if (innerWidth !== rw) { rw = innerWidth; if (/accueil|biblio|pal/.test(tab()) && !location.hash.startsWith('#w-')) render(true); } });

(async () => {
  try { S = LIVE ? await fireStore() : demoStore(); } catch { window.boot?.ready(); app.innerHTML = `<div class="pad" style="padding-top:60px">${none('L\'appli n\'arrive pas à joindre Firebase. Vérifie ta connexion et recharge la page.')}</div>`; return; }
  P.guette(pose); S.onError = () => toast('Pas enregistré : vérifie ta connexion.'); document.body.classList.toggle('live', LIVE); if (location.hash.startsWith('#w-')) { render(); window.boot?.ready(); }
  S.open((b, m) => { const first = !ready; books = b; meta = m; ready = true; for (const x of books) { const n = neat(x.a); if (n && n !== x.a) { x.a = n; save(x); } } loadShots(); if (first || !(sheet.open || app.contains(document.activeElement))) render(!first); setTimeout(cycles, first ? 3500 : 400); setTimeout(forge, first ? 5000 : 300); setTimeout(dates, first ? 6000 : 600); setTimeout(openings, first ? 7000 : 1200); setTimeout(tales, first ? 9000 : 1500); setTimeout(habille, first ? 8000 : 1500); setTimeout(vivier, first ? 12000 : 2000); cheer(); if (first) setTimeout(rattrape, 4000); window.boot?.ready(); if (first && LIVE && of('wish').length && meta.pv !== 2) S.publish(meta, of('wish')).then(() => setMeta({ pv: 2 }), () => { }); if (first) S.guests(S.onGuests = l => { guests = l; if (ready && tab() === 'compte' && document.activeElement?.id !== 'inv-m') render(true); }); },
    why => { ready = false; window.boot?.ready(); if (location.hash.startsWith('#w-')) return; window.boot?.forget(); if (sheet.open) sheet.close(); $('#nav').innerHTML = $('#tools').innerHTML = ''; root.dataset.theme = 'jour'; app.innerHTML = gate(why); pose(); });
})();
