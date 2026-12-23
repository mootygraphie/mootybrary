import { CATALOG, IDEAS, slug } from './data.js';
import { esc, norm, hash, isbn13, same, cultura, isCultura, recommend, duel, diet, readEpub, clippings } from './lib.js';
import { SKINS, SCENES } from './skins.js';
import { demoStore, fireStore, online } from './store.js';

const $ = s => document.querySelector(s), app = $('#app'), sheet = $('#sheet'), root = document.documentElement;
const LIVE = /\.(web\.app|firebaseapp\.com)$|^localhost$/.test(location.hostname);
let S, books = [], meta = { skin: 'orbite', no: [], votes: {} }, ready = false;
const ui = { view: 'etagere', q: '', sort: 'date', mood: '', max: 1100, pick: null, blind: false, pair: null, chip: '', found: [], scan: null, pub: null };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fr = s => s ? new Date(s + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const days = s => Math.max(0, Math.round((Date.now() - new Date(s + 'T12:00')) / 864e5));
const pl = (n, w) => `${n} ${w.split(' ').map(x => n > 1 ? x + 's' : x).join(' ')}`;
const get = id => books.find(b => b.id === id), of = st => books.filter(b => b.st === st);
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2800); };
const ST = { lu: 'Lu', cours: 'En cours', pal: 'PAL', wish: 'Souhait' };
const I = Object.fromEntries(Object.entries({
  lus: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l4-1 3 15-4 1z', pal: 'M3 16h18v4H3zM5 11h15v4H5zM3 6h16v4H3z', souhaits: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7q-6 0-5-3t5 3q6 0 5-3t-5 3', reco: 'M12 3l2.5 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z', labo: 'M9 3h6M10 3v6L4 20h16L14 9V3M7 15h10', plus: 'M12 5v14M5 12h14', pal2: 'M12 3a9 9 0 1 0 0 18q3 0 2-3t3-3h2q2 0 2-3a9 9 0 0 0-9-9M8 9h.01M12 7h.01M16 9h.01M7 13h.01', scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8v8M11 8v8M13 8v8M16 8v8', out: 'M14 4h6v16h-6M10 8l-4 4 4 4M6 12h9'
}).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`]));

/* ---------- briques ---------- */
const PAIRS = [[1, 2], [3, 2], [5, 2], [2, 1], [4, 5], [3, 4]];
const LIGHT = { orbite: '124', terminal: '25', poche: '14', cabinet: '2', manga: '24', bonbon: '245', fiche: '14', bauhaus: '24' };
function tint(b) {
  const h = hash(b.id), [a, m] = PAIRS[h % 6], light = LIGHT[meta.skin].includes(a);
  const dark = { poche: '#111', manga: '#0c0c0c', bonbon: '#4a1430', fiche: '#1c2f5c' }[meta.skin] || '#14100c';
  return `--a:var(--c${a});--m:var(--c${m});--t:${light ? dark : '#fff'}`;
}
const MOTIF = [
  '<circle cx="66" cy="82" r="34" fill="var(--m)"/><path d="M14 92q52 26 100-20" stroke="var(--t)" stroke-width="3" fill="none"/>',
  '<path d="M0 118 34 66l20 28 18-22 28 46v32H0z" fill="var(--m)"/>',
  '<path d="M0 92q25-22 50 0t50 0v58H0z" fill="var(--m)"/><circle cx="74" cy="66" r="10" fill="var(--m)"/>',
  '<path d="M50 56 92 126H8z" fill="none" stroke="var(--m)" stroke-width="7"/><circle cx="50" cy="104" r="9" fill="var(--m)"/>',
  '<path d="M10 92q40-44 80 0-40 44-80 0z" fill="var(--m)"/><circle cx="50" cy="92" r="13" fill="var(--a)"/>',
  '<path d="M20 126V88h13v38zM42 126V64h13v62zM64 126V76h13v50z" fill="var(--m)"/>',
  '<circle cx="50" cy="94" r="36" fill="none" stroke="var(--m)" stroke-width="5"/><circle cx="50" cy="94" r="22" fill="none" stroke="var(--m)" stroke-width="5"/><circle cx="50" cy="94" r="8" fill="var(--m)"/>'];
const cover = b => `<span class="cv" style="${tint(b)}"><svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${MOTIF[(hash(b.id) >>> 4) % 7]}</svg><b lang="fr">${esc(b.t)}</b><i>${esc(b.a)}</i>${LIVE && /^https:/.test(b.cover || '') ? `<img src="${esc(b.cover)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
const stars = r => r ? `<span class="st" aria-label="${String(r).replace('.', ',')} sur 5">${'★'.repeat(r)}${r % 1 ? '½' : ''}</span>` : '';
const pct = b => Math.min(100, Math.round(b.pc ?? (b.p ? (b.page || 0) / b.p * 100 : 0)));
const card = (b, sub = stars(b.r)) => `<button class="bk" data-act="open" data-id="${esc(b.id)}">${cover(b)}<strong>${esc(b.t)}</strong><span class="mut">${esc(b.a)}</span>${sub}</button>`;
const spine = b => { const p = b.p || 300, w = Math.min(64, 26 + p / 26), h = 170 + hash(b.t) % 46; return `<button class="sn" data-act="open" data-id="${esc(b.id)}" style="${tint(b)};width:${w}px;height:${h}px" aria-label="${esc(b.t)}, ${esc(b.a)}"><b>${esc(b.t)}</b><i>${b.r ? String(b.r).replace('.', ',') : ''}</i></button>`; };
const chips = (act, list, cur) => `<div class="chips">${list.map(([v, l]) => `<button class="chip" data-act="${act}" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(l)}</button>`).join('')}</div>`;
const none = (t, b = '') => `<div class="panel stack"><p>${t}</p>${b}</div>`;
const addBtn = (l = 'Ajouter un livre') => `<button class="btn" data-act="add">${I.plus}${l}</button>`;
const save = b => { S.put(b); if (S.live) { const i = books.findIndex(x => x.id === b.id); i < 0 ? books.unshift(b) : books[i] = b; } if (b.st === 'wish') publish(); };
const publish = () => S.publish(meta, of('wish')).catch(() => toast('La liste publique n\'a pas pu être mise à jour.'));
const setMeta = o => { Object.assign(meta, o); S.meta(meta); };

/* ---------- rubriques ---------- */
const V = {
  lus() {
    const all = of('lu'), now = of('cours')[0], q = norm(ui.q);
    let l = all.filter(b => norm(b.t + ' ' + b.a).includes(q));
    l = [...l].sort({ date: (x, y) => (y.date || '').localeCompare(x.date || ''), note: (x, y) => (y.r || 0) - (x.r || 0), titre: (x, y) => x.t.localeCompare(y.t, 'fr') }[ui.sort]);
    const rated = all.filter(b => b.r), avg = rated.length ? (rated.reduce((n, b) => n + b.r, 0) / rated.length).toFixed(1).replace('.', ',') : '–';
    const body = !l.length ? none(all.length ? 'Aucun livre ne correspond.' : 'Ta bibliothèque est vide. Cherche un titre, scanne un code-barres ou dépose un EPUB.', addBtn()) : ui.view === 'couv' ? `<div class="grid">${l.map(b => card(b)).join('')}</div>` : ui.view === 'auteurs' ? authors(l) : ui.view === 'galaxie' ? galaxy(l) : `<div class="shelf">${l.map(spine).join('')}</div>`;
    return `<div class="hero">${SCENES[meta.skin]()}<div class="wrap"><h1>La bibliothèque de ${esc(meta.name)}</h1>${now ? `<button class="now" data-act="open" data-id="${esc(now.id)}">${cover(now)}<span><span class="mut">En cours</span><br><strong>${esc(now.t)}</strong><br>${esc(now.a)}<span class="bar" style="display:block"><i style="width:${pct(now)}%"></i></span><span class="mut">${pct(now)} %${now.p ? `, page ${now.page || 0} sur ${now.p}` : ''}</span></span></button>` : `<p style="margin-top:14px">${addBtn()}</p>`}</div></div>
    ${of('cours').length > 1 ? `<section class="wrap" style="padding-bottom:0"><h2 style="margin-bottom:12px">Aussi en cours</h2><div class="lis">${of('cours').slice(1).map(b => `<div class="li"><button data-act="open" data-id="${esc(b.id)}" aria-label="Ouvrir ${esc(b.t)}">${cover(b)}</button><div><button class="t" data-act="open" data-id="${esc(b.id)}">${esc(b.t)}</button><span class="mut">${esc(b.a)}<br>${pct(b)} %</span></div></div>`).join('')}</div></section>` : ''}<div class="wrap figs"><span><b>${all.length}</b>${all.length > 1 ? 'livres lus' : 'livre lu'}</span><span><b>${avg}</b>de moyenne</span><span><b>${all.reduce((n, b) => n + (b.p || 0), 0).toLocaleString('fr-FR')}</b>pages</span></div>
    <section class="wrap" style="padding-top:0"><div class="stack">${chips('view', [['etagere', 'Étagère'], ['couv', 'Couvertures'], ['auteurs', 'Par auteur'], ['galaxie', 'Galaxie']], ui.view)}
    <div class="row"><input id="q" type="search" placeholder="Filtrer par titre ou auteur" aria-label="Filtrer" value="${esc(ui.q)}" style="flex:1 1 200px"><select id="sort" aria-label="Trier" style="flex:0 1 170px">${[['date', 'Lus récemment'], ['note', 'Mieux notés'], ['titre', 'Par titre']].map(([v, t]) => `<option value="${v}"${v === ui.sort ? ' selected' : ''}>${t}</option>`).join('')}</select></div><div id="list">${body}</div>${S.live ? '' : '<p class="mut">Livres et notes d\'exemple, nombre de pages approximatif. Ce que tu modifies reste dans ce navigateur.</p>'}</div></section>`;
  },
  pal() {
    const l = of('pal'), d = diet(books), moods = [...new Set(l.flatMap(b => b.g || []))].sort((a, b) => a.localeCompare(b, 'fr'));
    if (!l.length) return page('Pile à lire', '', none('Rien à lire en attente. C\'est rare, profite.', addBtn()));
    const pages = l.reduce((n, b) => n + (b.p || 0), 0);
    return page('Pile à lire', addBtn('Ajouter'), `<div class="two" style="margin-bottom:22px"><div class="panel stack"><h2>Oracle de la PAL</h2><label>Envie de<select id="mood"><option value="">N'importe quoi</option>${moods.map(m => `<option${m === ui.mood ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label><label><span>Pas plus de <span id="maxv">${ui.max}</span> pages</span><input id="max" type="range" min="150" max="1100" step="50" value="${ui.max}"></label><div class="row"><button class="btn" data-act="draw">Tirer un livre</button><button class="btn alt" data-act="blind">À l'aveugle</button></div>${drawn()}</div>
    <div class="panel stack"><h2>Régime PAL</h2><p><span class="big">${d.months ?? '?'}</span> mois pour tout lire à ton rythme</p><p>${pl(d.read, 'livre lu')} sur douze mois, ${pl(d.pal, 'livre')} en attente, ${pages.toLocaleString('fr-FR')} pages.</p><p><strong>${d.months == null ? 'Termine un livre pour lancer le calcul.' : d.months > 9 ? 'Stop aux achats : finis-en deux avant le prochain.' : `Tu peux encore en acheter ${Math.max(1, Math.floor((9 - d.months) * d.read / 12))} sans dépasser neuf mois d'attente.`}</strong></p></div></div>
    <div class="grid">${l.map(b => card(b, `<span class="mut">${b.p ? b.p + ' pages' : ''}${b.date ? `<br>depuis ${pl(days(b.date), 'jour')}` : ''}</span>`)).join('')}</div>`);
  },
  souhaits() {
    const l = of('wish').sort((a, b) => (b.prio || 1) - (a.prio || 1)), url = link();
    return page('Liste de souhaits', addBtn('Ajouter'), `<div class="panel stack" style="margin-bottom:20px"><h2>Ton lien public</h2><p>Tes proches voient seulement cette liste, sans compte. Ils peuvent réserver un livre et l'appli te le cache.</p><div class="row"><input readonly id="url" aria-label="Lien public" value="${esc(url)}" style="flex:1 1 220px"><button class="btn" data-act="copy" data-v="${esc(url)}">Copier</button><a class="btn alt" href="#w-${esc(meta.slug)}">Voir la page</a></div>${S.live ? '<button class="mut" data-act="resetres" style="min-height:44px;text-decoration:underline">Effacer toutes les réservations</button>' : '<p class="mut">Dans cette démo, le lien ouvre la page sur ton appareil. Il marchera pour tout le monde une fois l\'appli en ligne.</p>'}</div>
    ${l.length ? `<div class="lis">${l.map(b => `<div class="li"><button data-act="open" data-id="${esc(b.id)}" aria-label="Ouvrir ${esc(b.t)}">${cover(b)}</button><div><button class="t" data-act="open" data-id="${esc(b.id)}">${esc(b.t)}</button><span class="mut">${esc(b.a)}<br>${PRIO[b.prio || 1]}${b.wn ? ' · ' + esc(b.wn) : ''}</span></div><div class="row"><a class="btn alt" href="${esc(cultura(b))}" target="_blank" rel="noopener">Cultura</a><button class="btn" data-act="bought" data-id="${esc(b.id)}">Je l'ai</button></div></div>`).join('')}</div>` : none('Aucun souhait pour l\'instant.', addBtn())}`);
  },
  reco() {
    const all = recommend(books, [...CATALOG, ...ui.found], meta.no), gs = [...new Set(all.slice(0, 20).flatMap(b => b.g))].slice(0, 9), l = all.filter(b => !ui.chip || b.g.includes(ui.chip)).slice(0, 9), top = l[0];
    if (!all.length) return page('Pour toi', '', none('Note quelques livres : les recommandations partent de tes notes.', `<a class="btn" href="#lus">Noter mes livres</a>`));
    const acts = b => `<div class="row"><button class="btn" data-act="take" data-id="${esc(b.id)}" data-st="pal">+ PAL</button><button class="btn alt" data-act="take" data-id="${esc(b.id)}" data-st="wish">+ Souhait</button></div>`;
    const why = b => `Parce que tu as mis ${String(b.because.r).replace('.', ',')}/5 à <strong>${esc(b.because.t)}</strong>`;
    return page('Pour toi', '', `${chips('chip', [['', 'Tout'], ...gs.map(g => [g, g])], ui.chip)}
    ${top ? `<div class="panel" style="margin-block:18px"><div class="pick" style="margin:0;grid-template-columns:minmax(100px,190px) 1fr">${cover(top)}<div class="stack"><h2>${esc(top.t)}</h2><p>${esc(top.a)}, ${top.y || ''}${top.p ? ` · ${top.p} pages` : ''}</p><p>${why(top)}</p><p class="mut">${esc(top.g.join(', '))}</p>${acts(top)}<button class="mut" data-act="no" data-id="${esc(top.id)}" style="min-height:44px;text-decoration:underline">Pas pour moi</button></div></div></div>` : ''}
    <div class="lis">${l.slice(1).map(b => `<div class="li"><span>${cover(b)}</span><div><strong>${esc(b.t)}</strong><br><span class="mut">${esc(b.a)}<br>${why(b)}</span><br><button class="mut" data-act="no" data-id="${esc(b.id)}" style="min-height:36px;text-decoration:underline">Pas pour moi</button></div>${acts(b)}</div>`).join('')}</div>`);
  },
  labo() {
    const lu = of('lu').filter(b => b.r), rank = [...lu].filter(b => b.elo).sort((a, b) => b.elo - a.elo).slice(0, 5), loans = books.filter(b => b.loan), quotes = books.flatMap(b => (b.quotes || []).map(q => [q, b])), ep = books.filter(b => b.epub);
    if (lu.length > 1 && (!ui.pair || ui.pair.some(i => !get(i)))) { const a = lu[Math.random() * lu.length | 0], r = lu.filter(b => b !== a).sort((x, y) => Math.abs((x.elo || 1000) - (a.elo || 1000)) - Math.abs((y.elo || 1000) - (a.elo || 1000)) || Math.random() - .5); ui.pair = [a.id, r[0].id]; }
    return page('Labo', '', `<div class="two"><div class="panel stack"><h2>Duel de livres</h2>${lu.length > 1 ? `<p>Lequel gardes-tu ?</p><div class="duo">${ui.pair.map(i => `<button class="bk" data-act="win" data-id="${esc(i)}">${cover(get(i))}<strong>${esc(get(i).t)}</strong></button>`).join('<h2>ou</h2>')}</div>${rank.length ? `<ol style="margin:0;padding-left:1.4em">${rank.map(b => `<li>${esc(b.t)} <span class="mut">${b.elo}</span></li>`).join('')}</ol>` : ''}` : '<p>Note au moins deux livres pour lancer un duel.</p>'}</div>
    <div class="panel stack"><h2>Qui a mon livre ?</h2>${loans.length ? loans.map(b => `<div class="row sp"><span><strong>${esc(b.loan.to)}</strong> a ${esc(b.t)}<br><span class="mut">depuis ${pl(days(b.loan.since), 'jour')}</span></span><button class="btn alt" data-act="back" data-id="${esc(b.id)}">Rendu</button></div>`).join('') : '<p>Tous tes livres sont à la maison.</p>'}
    <h2 style="margin-top:10px">Mes EPUB</h2>${ep.length ? ep.map(b => `<div class="row sp"><span><strong>${esc(b.t)}</strong><br><span class="mut">${(b.epub.size / 1e6).toFixed(1).replace('.', ',')} Mo</span></span><button class="btn alt" data-act="open" data-id="${esc(b.id)}">Ouvrir</button></div>`).join('') : '<p>Aucun fichier rangé.</p>'}<button class="btn alt" data-act="add" data-v="epub">Déposer un EPUB</button>
    <h2 style="margin-top:10px">Carnet de citations</h2>${quotes.map(([q, b]) => `<blockquote>${esc(q)}<br><span class="mut">${esc(b.t)}</span></blockquote>`).join('') || '<p>Ajoute une citation depuis la fiche d\'un livre.</p>'}</div></div>
    ${S.live ? `<div class="panel stack" style="margin-top:18px"><h2>Réglages</h2><label>Prénom affiché<input id="name" value="${esc(meta.name)}" maxlength="40"></label></div>` : `<div style="margin-top:34px" class="stack"><h2>15 idées pour Mootybrary</h2><p>Les dix premières marchent déjà ici. Coche celles que tu veux dans la version finale, puis copie ton choix pour me l'envoyer.</p><div class="lis">${IDEAS.map(([t, d, on], i) => `<label class="li" style="grid-template-columns:28px 1fr;color:var(--ink);font-size:16px;cursor:pointer"><input type="checkbox" id="idea${i}" data-vote="${i}"${meta.votes[i] ? ' checked' : ''} style="width:24px;min-height:24px;accent-color:var(--acc)"><span><strong>${esc(t)}</strong><br>${esc(d)}<br><span class="mut">${on ? 'À essayer dans la démo' : 'À construire'}</span></span></label>`).join('')}</div><div class="row"><button class="btn" data-act="copyvote">Copier mon choix</button><button class="btn alt" data-act="skins">Voir les 8 designs</button><button class="btn alt" data-act="resetdemo">Remettre la démo à zéro</button></div></div>`}`);
  }
};
const PRIO = { 1: 'Un jour', 2: 'Envie', 3: 'Très envie' };
const page = (t, right, body) => `<section class="wrap"><div class="row sp"><h1 style="font-size:clamp(24px,calc(4vw*var(--ts)),calc(34px*var(--ts)))">${t}</h1>${right}</div>${body}</section>`;
const link = () => location.href.split('#')[0] + '#w-' + meta.slug;
function drawn() {
  const b = ui.pick && get(ui.pick); if (!b || b.st !== 'pal') return ui.pick === '' ? '<p>Rien ne colle. Élargis un peu.</p>' : '';
  if (ui.blind) return `<div class="stack"><p>Trois indices :</p><ul style="margin:0;padding-left:1.2em"><li>${esc((b.g || []).slice(0, 3).join(', ') || 'genre inconnu')}</li><li>paru vers ${b.y ? Math.floor(b.y / 10) * 10 : '?'}</li><li>${(b.p || 300) < 300 ? 'se lit en un week-end' : (b.p || 300) < 500 ? 'une bonne semaine de lecture' : 'un beau pavé'}</li></ul><div class="row"><button class="btn" data-act="reveal">J'accepte</button><button class="btn alt" data-act="blind">Un autre</button></div></div>`;
  return `<div class="pick" style="margin:0">${cover(b)}<div class="stack"><h3>${esc(b.t)}</h3><p>${esc(b.a)}</p><button class="btn" data-act="start" data-id="${esc(b.id)}">Je commence</button></div></div>`;
}
function groups(l) { const m = new Map(); for (const b of l) { const k = norm(b.a); m.has(k) ? m.get(k).push(b) : m.set(k, [b]); } return [...m.values()]; }
function authors(l) {
  const last = a => a.split(' ').pop();
  return groups(l).sort((x, y) => last(x[0].a).localeCompare(last(y[0].a), 'fr')).map(g => { const r = g.filter(b => b.r); return `<div class="auth"><div><h2>${esc(g[0].a)}</h2><p class="mut">${pl(g.length, 'livre')}${r.length ? `, ${(r.reduce((n, b) => n + b.r, 0) / r.length).toFixed(1).replace('.', ',')} de moyenne` : ''}</p></div><div class="cs">${g.map(b => card(b)).join('')}</div></div>`; }).join('');
}
function galaxy(l) {
  const g = groups(l).sort((a, b) => b.length - a.length), n = g.length, cols = 5, rows = Math.ceil(n / cols), H = rows * 175 + 40; let o = '';
  g.forEach((bs, i) => {
    const r = i / cols | 0, inRow = Math.min(cols, n - r * cols), cx = 1100 / inRow * (i % cols + .5), cy = 95 + r * 175 + hash(bs[0].a) % 26 - 13;
    const pts = bs.map((b, k) => { const a = hash(b.id) % 628 / 100 * .3 + k * 6.28 / bs.length, d = bs.length > 1 ? 40 + bs.length * 3 : 0; return [cx + Math.cos(a) * d * 1.4, cy + Math.sin(a) * d * .8, b]; });
    o += `<path d="M${pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}" fill="none" stroke="var(--line)" stroke-width="1.5"/>` + pts.map(([x, y, b]) => `<g data-act="open" data-id="${esc(b.id)}" tabindex="0" role="button" aria-label="${esc(b.t)}"><title>${esc(b.t)}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="22" fill="transparent" style="fill:transparent"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 + (b.r || 1) ** 1.55}" fill="${b.r >= 4.5 ? 'var(--star)' : 'var(--ink)'}"/></g>`).join('') + `<text x="${cx}" y="${cy + 68}">${esc(bs[0].a)}</text>`;
  });
  return `<div class="gal"><svg viewBox="0 0 1100 ${H}">${o}</svg></div><p class="mut" style="margin-top:8px">Une constellation par auteur. Plus l'étoile est grosse, plus tu as aimé. Touche-la pour ouvrir le livre.</p>`;
}
async function publicPage(sl) {
  document.body.classList.add('pub'); app.innerHTML = '<p class="wrap" style="padding-top:30px">Ouverture de la liste…</p>';
  let w; try { w = await S.wishlist(sl); } catch { app.innerHTML = page('Oups', '', none('La liste n\'a pas pu être chargée. Vérifie ta connexion et recharge la page.')); return; }
  if (!location.hash.startsWith('#w-')) return;
  if (!w) { app.innerHTML = page('Liste introuvable', '', none('Ce lien ne correspond à aucune liste.')); return; }
  ui.pub = sl; const items = [...w.items].sort((a, b) => (b.prio || 1) - (a.prio || 1));
  app.innerHTML = `<div class="hero" style="min-height:300px">${SCENES[meta.skin]()}<div class="wrap"><h1>Les livres qui feraient plaisir à ${esc(w.name)}</h1></div></div><section class="wrap stack"><p>Réserve un livre pour éviter les doublons : ${esc(w.name)} ne verra rien dans son appli.</p><div class="lis">${items.map(b => `<div class="li"><span>${cover(b)}</span><div><strong>${esc(b.t)}</strong><br><span class="mut">${esc(b.a)}<br>${PRIO[b.prio] || PRIO[1]}${b.wn ? ' · ' + esc(b.wn) : ''}</span></div><div class="row"><a class="btn alt" href="${esc(cultura(b))}" target="_blank" rel="noopener">Cultura</a>${w.res[b.id] ? '<span class="chip" style="display:grid;place-items:center">Réservé</span>' : `<button class="btn" data-act="reserve" data-id="${esc(b.id)}">Je l'offre</button>`}</div></div>`).join('') || none('La liste est vide pour l\'instant.')}</div>${S.live ? '' : '<p><a class="btn alt" href="#souhaits">Revenir à l\'appli</a></p>'}</section>`;
}

/* ---------- rendu ---------- */
const tab = () => { const h = location.hash.slice(1); return V[h] ? h : 'lus'; };
function skin(k) { if (!SKINS[k]) k = 'orbite'; meta.skin = k; root.dataset.skin = k; $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim(); }
function render(keep) {
  if (location.hash.startsWith('#w-')) return publicPage(location.hash.slice(3));
  document.body.classList.remove('pub'); if (!ready) return;
  const y = scrollY, t = tab(), f = document.activeElement?.id, pos = document.activeElement?.selectionStart;
  $('#tools').innerHTML = `<button data-act="add" aria-label="Ajouter un livre">${I.plus}</button><button data-act="skins" aria-label="Changer de design">${I.pal2}</button>${S.live ? `<button data-act="logout" aria-label="Se déconnecter">${I.out}</button>` : ''}`;
  $('#nav').innerHTML = [['lus', 'Lus'], ['pal', 'PAL'], ['souhaits', 'Souhaits'], ['reco', 'Pour toi'], ['labo', 'Labo']].map(([k, l]) => `<a href="#${k}"${k === t ? ' aria-current="page"' : ''}>${I[k]}${l}</a>`).join('');
  app.innerHTML = V[t](); scrollTo(0, keep ? y : 0);
  if (keep && f && app.contains(document.getElementById(f))) { const e = document.getElementById(f); e.focus({ preventScroll: true }); try { e.setSelectionRange(pos, pos); } catch { } }
}
const head = t => `<div class="row sp" style="flex-wrap:nowrap"><h2>${t}</h2><button class="x" data-act="close" aria-label="Fermer">×</button></div>`;
const show = h => { const y = sheet.scrollTop; sheet.innerHTML = `<div>${h}</div>`; if (!sheet.open) sheet.showModal(); else sheet.scrollTop = y; };

function book(id) {
  const b = get(id); if (!b) return; ui.id = id; const cap = b.capsule, openCap = cap && cap.open <= today();
  show(`${head('Fiche')}<div class="bh">${cover(b)}<div class="stack" style="align-content:start"><h2>${esc(b.t)}</h2><p>${esc(b.a)}${b.y ? ', ' + b.y : ''}</p><p class="mut">${b.p ? b.p + ' pages' : ''}${b.isbn ? `<br>ISBN ${b.isbn}` : ''}${b.g?.length ? '<br>' + esc(b.g.join(', ')) : ''}</p></div></div>
  <div class="seg">${Object.entries(ST).map(([k, l]) => `<button class="chip" data-act="st" data-v="${k}" aria-pressed="${b.st === k}">${l}</button>`).join('')}</div>
  ${b.st === 'lu' ? `<div><div class="row"><span class="rate" role="group" aria-label="Ma note">${[1, 2, 3, 4, 5].map(n => `<button data-act="rate" data-v="${n}" aria-label="${n} sur 5">${b.r >= n ? '★' : b.r === n - .5 ? '<span class="hf">★</span>' : '☆'}</button>`).join('')}</span><strong>${b.r ? String(b.r).replace('.', ',') + ' / 5' : 'Pas encore noté'}</strong></div><p class="mut">Touche deux fois la même étoile pour une demi-note.</p></div><label>Lu le<input type="date" id="f-date" data-f="date" value="${esc(b.date || '')}" max="${today()}"></label>` : ''}
  ${b.st === 'cours' ? `<div class="row"><label style="flex:1">% affiché par le Kindle<input type="number" inputmode="numeric" id="f-pc" data-f="pc" min="0" max="100" value="${pct(b)}"></label><label style="flex:1">Ou page<input type="number" inputmode="numeric" id="f-page" data-f="page" min="0" value="${b.page || 0}"></label><button class="btn" data-act="st" data-v="lu" style="align-self:end">Terminé !</button></div>` : ''}
  ${b.st === 'wish' ? `<label>Envie<select id="f-prio" data-f="prio">${[3, 2, 1].map(n => `<option value="${n}"${(b.prio || 1) === n ? ' selected' : ''}>${PRIO[n]}</option>`).join('')}</select></label><label>Précision pour qui l'offre<input id="f-wn" data-f="wn" maxlength="120" value="${esc(b.wn || '')}" placeholder="Édition, format…"></label><label>Lien exact de la fiche Cultura (facultatif)<input type="url" id="f-cultura" data-f="cultura" value="${esc(b.cultura || '')}" placeholder="https://www.cultura.com/p-…"></label>` : ''}
  <a class="btn alt" href="${esc(cultura(b))}" target="_blank" rel="noopener">${isCultura(b.cultura) ? 'Voir la fiche Cultura' : 'Chercher sur Cultura'}</a>
  <label>Mes impressions<textarea id="f-note" data-f="note" placeholder="Ce que tu en retiens">${esc(b.note || '')}</textarea></label>
  <div><details${b.epub ? ' open' : ''}><summary>Version EPUB</summary><div>${b.epub ? `<p>${esc(b.epub.name)}, ${(b.epub.size / 1e6).toFixed(1).replace('.', ',')} Mo</p><div class="row">${S.live ? '<button class="btn" data-act="dl">Télécharger</button>' : ''}<a class="btn alt" href="https://www.amazon.fr/sendtokindle" target="_blank" rel="noopener">Envoyer vers Kindle</a><button class="btn alt" data-act="rmepub">Retirer le fichier</button></div>` : drop('Dépose l\'EPUB de ce livre', 'one')}</div></details>
  <details><summary>Citations${b.quotes?.length ? ` (${b.quotes.length})` : ''}</summary><div>${(b.quotes || []).map((q, i) => `<blockquote class="row sp" style="flex-wrap:nowrap"><span>${esc(q)}</span><button class="x" data-act="rmq" data-v="${i}" aria-label="Supprimer la citation">×</button></blockquote>`).join('')}<textarea id="f-q" aria-label="Nouvelle citation" placeholder="Recopie un passage"></textarea><button class="btn alt" data-act="addq">Garder cette citation</button></div></details>
  <details><summary>Prêt${b.loan ? ` à ${esc(b.loan.to)}` : ''}</summary><div>${b.loan ? `<p>Prêté depuis ${pl(days(b.loan.since), 'jour')}.</p><button class="btn alt" data-act="back" data-id="${esc(b.id)}">Il est rendu</button>` : '<div class="row"><input id="f-loan" aria-label="Prêté à" placeholder="Prénom" maxlength="40" style="flex:1"><button class="btn alt" data-act="lend">Prêter</button></div>'}</div></details>
  <details><summary>Capsule temporelle</summary><div>${cap ? (openCap ? `<blockquote>${esc(cap.text)}</blockquote><button class="btn alt" data-act="rmcap">En écrire une autre</button>` : `<p>Scellée jusqu'au ${fr(cap.open)}.</p>`) : '<p>Un mot à toi-même sur ce livre. Il se rouvre dans un an.</p><textarea id="f-cap" aria-label="Message de la capsule"></textarea><button class="btn alt" data-act="seal">Sceller pour un an</button>'}</div></details></div>
  <button data-act="del" style="min-height:44px;text-decoration:underline">Supprimer ce livre</button>`);
}
const drop = (t, k) => `<label class="drop" data-drop="${k}"><strong>${t}</strong><span class="mut">Touche pour choisir un fichier .epub (20 Mo maximum)</span><input type="file" id="epub-${k}" data-epub="${k}" accept=".epub,application/epub+zip"></label>`;

/* ---------- ajout ---------- */
let mode = 'search', results = [], sq = '', seq = 0;
function add(m = mode) {
  stopCam(); mode = m; ui.id = null;
  const body = m === 'search' ? `<input id="sq" type="search" placeholder="Titre, auteur ou ISBN" aria-label="Chercher un livre" value="${esc(sq)}" autocomplete="off"><div id="res" class="stack">${resHtml()}</div>`
    : m === 'scan' ? `<div class="cam" id="cam"><svg viewBox="0 0 200 110" fill="none" stroke="#fff" stroke-width="3"><path d="M4 26V4h26M170 4h26v22M196 84v22h-26M30 106H4V84"/><g stroke-width="4" opacity=".55">${[40, 48, 60, 66, 78, 92, 98, 110, 122, 128, 140, 152, 158].map(x => `<path d="M${x} 30v50"/>`).join('')}</g></svg></div><p id="cammsg">Vise le code-barres au dos du livre. L'image reste sur ton appareil.</p><div class="row"><button class="btn" data-act="cam">${I.scan}Ouvrir la caméra</button><label class="btn alt" style="color:var(--ink);font-size:16px">Lire une photo<input type="file" id="shot" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px;min-height:0"></label>${S.live ? '' : '<button class="btn alt" data-act="fakescan">Simuler un scan</button>'}</div><div class="row"><input id="isbn" inputmode="numeric" placeholder="Ou tape l'ISBN" aria-label="ISBN" style="flex:1"><button class="btn alt" data-act="isbn">Chercher</button></div><div id="res" class="stack"></div>`
      : m === 'epub' ? drop('Dépose un EPUB, je crée la fiche', 'new') + `<p class="mut">${S.live ? 'Le fichier est rangé dans ton espace privé, visible par toi seul.' : 'Dans la démo, le fichier reste dans ce navigateur. En ligne, il sera rangé dans ton espace Firebase privé.'}</p>`
        : m === 'kindle' ? `<p>Branche ton Kindle en USB et choisis le fichier <strong>documents/My Clippings.txt</strong>. J'en tire les livres, tes surlignements et la dernière page marquée. Tu peux le réimporter quand tu veux, sans doublon.</p><label class="drop"><strong>Choisir My Clippings.txt</strong><span class="mut">Lu sur ton appareil</span><input type="file" id="clip" accept=".txt,text/plain"></label><p class="mut">Amazon n'ouvre pas la progression en direct aux autres applis. Au quotidien, tape le pourcentage affiché par le Kindle dans la fiche du livre en cours.</p>`
        : manual();
  show(`${head('Ajouter un livre')}${chips('mode', [['search', 'Chercher'], ['scan', 'Scanner'], ['epub', 'EPUB'], ['kindle', 'Kindle'], ['manual', 'À la main']], m)}${body}`);
  if (m === 'search') $('#sq').focus();
}
const manual = (o = {}) => `<form id="man" class="stack"><label>Titre<input id="m-t" required maxlength="200" value="${esc(o.t || '')}"></label><label>Auteur<input id="m-a" required maxlength="120" value="${esc(o.a || '')}"></label><div class="row"><label style="flex:1">Pages<input id="m-p" type="number" min="1" max="9999"></label><label style="flex:1 1 170px">ISBN<input id="m-i" inputmode="numeric" value="${esc(o.isbn || '')}"></label></div><label>Où le ranger<select id="m-s">${Object.entries(ST).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><button class="btn">Ajouter</button></form>`;
function hit(b) {
  const h = books.find(x => same(x, b));
  return `<div class="li"><span>${cover(b)}</span><div><strong>${esc(b.t)}</strong><br><span class="mut">${esc(b.a)}${b.y ? ', ' + b.y : ''}</span></div>${h ? `<button class="btn alt" data-act="open" data-id="${esc(h.id)}">Déjà là : ${ST[h.st]}</button>` : `<div class="row">${[['lu', 'Lu'], ['pal', 'PAL'], ['wish', 'Souhait']].map(([k, l]) => `<button class="btn alt" data-act="take" data-id="${esc(b.id)}" data-st="${k}">${l}</button>`).join('')}</div>`}</div>`;
}
const resHtml = () => results.length ? results.map(hit).join('') : sq ? `<p>Aucun résultat${S.live ? '' : ' dans le petit catalogue de la démo (une cinquantaine de titres). En ligne, la recherche couvrira des millions de livres'}.</p><button class="btn alt" data-act="mode" data-v="manual">L'ajouter à la main</button>` : `<p class="mut">${S.live ? 'Cherche parmi des millions de livres.' : 'Essaie « Asimov », « Tolkien » ou « Silo ».'}</p>`;
async function search(q) {
  sq = q; const n = ++seq, k = norm(q), code = isbn13(q);
  results = k ? CATALOG.filter(b => k.split(' ').every(w => norm(b.t + ' ' + b.a).includes(w))).slice(0, 12) : [];
  if ($('#res')) $('#res').innerHTML = S.live && k && !results.length ? '<p>Recherche…</p>' : resHtml();
  if (!S.live || k.length < 3) return;
  await new Promise(r => setTimeout(r, 350)); if (n !== seq) return;
  try { const l = await online(q, code); if (n !== seq) return; results = [...l, ...results.filter(c => !l.some(x => same(x, c)))]; if (mode === 'search' && $('#res')) $('#res').innerHTML = resHtml(); }
  catch { if (n === seq && $('#res')) $('#res').innerHTML = resHtml() + '<p>La recherche en ligne ne répond pas. Réessaie dans un instant.</p>'; }
}
async function code(raw) {
  const i = isbn13(raw); if (!i) return toast('Ce code n\'est pas un ISBN valide.');
  stopCam(); navigator.vibrate?.(60); const box = $('#res'); if (!box) return;
  let l = [...books, ...CATALOG].filter(b => b.isbn === i).slice(0, 1);
  if (!l.length && S.live) { box.innerHTML = '<p>Code lu, je cherche le livre…</p>'; try { l = (await online('', i)).slice(0, 3); } catch { toast('La recherche en ligne ne répond pas.'); } }
  results = l; if (!$('#res')) return;
  $('#res').innerHTML = l.length ? hit(l[0]) : `<p><strong>ISBN ${i} bien lu.</strong> ${S.live ? 'Je n\'ai pas trouvé ce livre, complète la fiche.' : 'La démo n\'a pas accès aux bases de livres. En ligne, titre, auteur et couverture se rempliront seuls.'}</p>${manual({ isbn: i })}`;
}
let stream, loop;
function stopCam() { clearTimeout(loop); stream?.getTracks().forEach(t => t.stop()); stream = null; }
const zx = () => globalThis.ZXing ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/zxing.min.js'; s.onload = ok; s.onerror = ko; document.head.append(s); });
async function decode(src, w, h) {
  if ('BarcodeDetector' in globalThis) try { const r = await new BarcodeDetector({ formats: ['ean_13'] }).detect(src); if (r[0]) return r[0].rawValue; } catch { }
  await zx(); const k = Math.min(1, 1200 / Math.max(w, h)), c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  const Z = ZXing, hints = new Map([[Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13]], [Z.DecodeHintType.TRY_HARDER, true]]);
  try { return new Z.MultiFormatReader().decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))), hints).getText(); } catch { return null; }
}
async function cam() {
  try {
    stopCam(); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
    if (!$('#cam')) return s.getTracks().forEach(t => t.stop());
    stream = s; const v = document.createElement('video'); v.playsInline = v.muted = true; v.srcObject = s; $('#cam').prepend(v); await v.play(); $('#cammsg').textContent = 'Caméra active. Approche le code-barres du cadre.';
    const tick = async () => { if (stream !== s || !v.isConnected) return s.getTracks().forEach(t => t.stop()); const r = v.videoWidth && await decode(v, v.videoWidth, v.videoHeight); if (stream !== s) return; if (r && isbn13(r)) { v.remove(); $('#cammsg').textContent = 'Code lu.'; return code(r); } loop = setTimeout(tick, 180); }; tick();
  } catch { if ($('#cammsg')) $('#cammsg').textContent = 'La caméra n\'est pas disponible ici. Prends le code en photo ou tape l\'ISBN.'; }
}
function put(b, st) {
  const n = { ...b, st, date: today() }; delete n.score; delete n.because; if (st === 'wish') n.prio = 2; delete n.elo; if (get(n.id)) n.id += '-' + Date.now().toString(36);
  save(n); return n;
}
async function epub(file, k) {
  if (!file) return; if (!/\.epub$/i.test(file.name)) return toast('Il me faut un fichier .epub.'); if (file.size > 20e6) return toast('Fichier trop lourd : 20 Mo maximum.');
  toast('Lecture de l\'EPUB…'); let b = k === 'one' ? get(ui.id) : null;
  if (!b) { let m; try { m = await readEpub(await file.arrayBuffer()); } catch { return toast('Ce fichier n\'est pas un EPUB lisible.'); } const o = { ...m, t: m.t || file.name.replace(/\.epub$/i, ''), a: m.a || 'Auteur inconnu' }; b = books.find(x => same(x, o)) || put({ id: 'e-' + slug(o.t + ' ' + o.a) + '-' + Date.now().toString(36), g: CATALOG.find(c => same(c, o))?.g || [], ...o }, 'pal'); }
  try { await S.putEpub(b.id, file); b.epub = { name: file.name, size: file.size }; save(b); toast('EPUB rangé.'); } catch { toast('L\'EPUB n\'a pas pu être enregistré.'); }
  render(true); book(b.id);
}
async function kindle(file) {
  if (!file) return; const l = clippings(await file.text()); if (!l.length) return toast('Je ne reconnais pas ce fichier.');
  let neu = 0, q = 0;
  for (const c of l) {
    let b = books.find(x => same(x, c)); if (!b) { const k = CATALOG.find(x => same(x, c)); b = put({ id: 'k-' + slug(c.t + ' ' + c.a), t: c.t, a: c.a, g: k?.g || [], p: k?.p || null, y: k?.y || null }, 'cours'); if (c.date) b.date = c.date; neu++; }
    const add = c.quotes.filter(x => !(b.quotes || []).includes(x)); q += add.length; b.quotes = [...(b.quotes || []), ...add];
    if (b.st === 'cours' && c.page > (b.page || 0)) { b.page = c.page; delete b.pc; }
    save(b);
  }
  sheet.close(); render(); toast(`Kindle importé : ${pl(neu, 'nouveau livre').replace('nouveaus', 'nouveaux')}, ${pl(q, 'citation')}.`);
}
const skins = () => show(`${head('8 designs')}<div class="skins">${Object.entries(SKINS).map(([k, [n, d]]) => `<button data-act="skin" data-v="${k}" aria-pressed="${k === meta.skin}">${SCENES[k]().replace(/id="(\w+)"/g, `id="$1-m"`).replace(/url\(#(\w+)\)/g, 'url(#$1-m)').replace('xMaxYMid', 'xMaxYMid')}<span><strong>${n}</strong>${d}</span></button>`).join('')}</div>`);
const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copié.'); } catch { toast('Copie refusée par le navigateur.'); } };

/* ---------- actions ---------- */
const cur = () => get(ui.id), upd = (b, re = true) => { save(b); render(true); if (re && sheet.open) book(b.id); };
const pickOne = blind => { const l = of('pal').filter(b => (!ui.mood || b.g?.includes(ui.mood)) && (b.p || 0) <= ui.max), o = l.length > 1 ? l.filter(b => b.id !== ui.pick) : l; ui.pick = o[Math.random() * o.length | 0]?.id ?? ''; ui.blind = blind; render(true); };
const A = {
  open: d => { stopCam(); book(d.id); }, close: () => sheet.close(), add: d => add(d.v || 'search'), mode: d => add(d.v), skins, skin: d => { skin(d.v); setMeta({}); render(true); skins(); },
  view: d => { ui.view = d.v; render(true); }, chip: d => { ui.chip = d.v; render(true); }, copy: d => copy(d.v), draw: () => pickOne(false), blind: () => pickOne(true), reveal: () => { ui.blind = false; render(true); },
  start: d => { const b = get(d.id); b.st = 'cours'; b.page = 0; delete b.pc; b.date = today(); upd(b); toast('Bonne lecture !'); },
  st: d => { const b = cur(), was = b.st; if (was === d.v) return; b.st = d.v; if (d.v !== 'wish') b.date = today(); upd(b); if (was === 'wish') publish(); if (was === 'cours' && d.v === 'lu') toast('Et un de plus. Tu lui mets combien ?'); },
  rate: d => { const b = cur(), n = +d.v; b.r = b.r === n ? n - .5 : b.r === n - .5 ? 0 : n; upd(b); },
  take: d => { const b = [...results, ...ui.found, ...CATALOG].find(x => x.id === d.id), n = put(b, d.st); render(true); if (!sheet.open) return toast(`Ajouté : ${ST[d.st]}`); if (d.st === 'lu') return book(n.id); $('#res').innerHTML = results.map(hit).join(''); toast(`Ajouté : ${ST[d.st]}`); },
  no: d => { setMeta({ no: [...meta.no, d.id] }); render(true); }, bought: d => { const b = get(d.id); b.st = 'pal'; b.date = today(); upd(b); publish(); toast('Il rejoint ta PAL.'); },
  win: d => { const w = get(d.id), l = get(ui.pair.find(i => i !== d.id));[w.elo, l.elo] = duel(w, l); save(w); save(l); ui.pair = null; render(true); },
  back: d => { const b = get(d.id); delete b.loan; upd(b); }, lend: () => { const b = cur(), to = $('#f-loan').value.trim(); if (!to) return toast('À qui le prêtes-tu ?'); b.loan = { to, since: today() }; upd(b); },
  addq: () => { const b = cur(), q = $('#f-q').value.trim(); if (!q) return; b.quotes = [...(b.quotes || []), q]; upd(b); toast('Citation gardée.'); }, rmq: d => { const b = cur(); b.quotes.splice(+d.v, 1); upd(b); },
  seal: () => { const b = cur(), text = $('#f-cap').value.trim(); if (!text) return; const y = today(); b.capsule = { text, open: (+y.slice(0, 4) + 1) + (y.slice(4) === '-02-29' ? '-03-01' : y.slice(4)) }; upd(b); toast('Scellée. À dans un an.'); }, rmcap: () => { const b = cur(); delete b.capsule; upd(b); },
  del: (d, el) => { if (!el.dataset.ok) { el.dataset.ok = 1; el.textContent = 'Confirmer la suppression'; return; } const b = cur(); if (b.epub) S.delEpub(b.id).catch(() => { }); S.del(b.id); if (S.live) books = books.filter(x => x !== b); else S.open(x => books = x); if (b.st === 'wish') publish(); sheet.close(); render(true); toast('Livre supprimé.'); },
  rmepub: async () => { const b = cur(); try { await S.delEpub(b.id); delete b.epub; upd(b); } catch { toast('Le fichier n\'a pas pu être retiré.'); } },
  dl: async () => { const b = cur(); try { const f = await S.getEpub(b.id); if (!f) throw 0; const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = b.epub.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } catch { toast('Le fichier est introuvable.'); } },
  cam, isbn: () => code($('#isbn').value), fakescan: () => { const l = CATALOG.filter(b => !b.x), b = l[Math.random() * l.length | 0]; results = [b]; $('#res').innerHTML = hit(b); toast('Scan simulé'); },
  reserve: (d, el) => { const box = el.parentElement; box.innerHTML = `<input id="by" aria-label="Ton prénom" placeholder="Ton prénom" maxlength="40" style="flex:1 1 120px"><button class="btn" data-act="reserve2" data-id="${esc(d.id)}">Réserver</button>`; $('#by').focus(); },
  reserve2: async d => { const by = $('#by').value.trim(); if (!by) return toast('Indique ton prénom.'); try { await S.reserve(ui.pub, d.id, by); toast('Réservé. Motus !'); } catch { toast('Quelqu\'un l\'a peut-être réservé juste avant.'); } publicPage(ui.pub); },
  resetres: async () => { try { await S.resetRes(meta.slug); toast('Réservations effacées.'); } catch { toast('Échec, réessaie.'); } },
  copyvote: () => { const v = IDEAS.filter((_, i) => meta.votes[i]).map(x => x[0]); copy(`Design : ${SKINS[meta.skin][0]}\nIdées retenues : ${v.join(', ') || 'aucune'}`); }, resetdemo: () => S.reset(), login: () => S.login().catch(() => toast('Connexion annulée.')), logout: () => S.logout()
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (el) A[el.dataset.act]?.(el.dataset, el); else if (e.target === sheet) sheet.close(); });
document.addEventListener('keydown', e => { if (e.target.matches?.('g[data-act]') && /^(Enter| )$/.test(e.key)) { e.preventDefault(); book(e.target.dataset.id); } if (e.key === 'Enter' && e.target.id === 'isbn') A.isbn(); });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') { ui.q = t.value; render(true); } if (t.id === 'sq') search(t.value); if (t.id === 'max') { ui.max = +t.value; $('#maxv').textContent = t.value; } });
document.addEventListener('change', async e => {
  const t = e.target, f = t.dataset.f;
  if (t.id === 'sort') { ui.sort = t.value; render(true); } if (t.id === 'mood') ui.mood = t.value; if (t.id === 'name') { setMeta({ name: t.value.trim() || 'Moi' }); publish(); toast('Enregistré.'); }
  if (t.dataset.vote) { meta.votes[t.dataset.vote] = t.checked; setMeta({}); }
  if (t.id === 'clip') kindle(t.files[0]);
  if (t.dataset.epub) epub(t.files[0], t.dataset.epub);
  if (t.id === 'shot' && t.files[0]) { try { const im = await createImageBitmap(t.files[0]), r = await decode(im, im.width, im.height); r ? code(r) : toast('Aucun code-barres lisible sur cette photo.'); } catch { toast('Photo illisible.'); } }
  if (f) { const b = cur(); if (f === 'cultura' && t.value && !isCultura(t.value.trim())) return toast('Il faut un lien https://www.cultura.com/…'); b[f] = f === 'pc' ? Math.min(100, Math.max(0, +t.value || 0)) : f === 'page' || f === 'prio' ? Math.max(0, +t.value || 0) : t.value.trim(); if (f === 'pc' && b.p) b.page = Math.round(b.pc * b.p / 100); if (f === 'page') delete b.pc; save(b); render(true); if (f === 'cultura' || f === 'page' || f === 'pc') book(b.id); }
});
document.addEventListener('submit', e => { if (e.target.id !== 'man') return; e.preventDefault(); const v = i => $('#m-' + i).value.trim(), i = v('i') ? isbn13(v('i')) : null; if (v('i') && !i) return toast('Cet ISBN n\'est pas valide.'); const o = { t: v('t'), a: v('a'), isbn: i }, h = books.find(x => same(x, o)); if (h) { toast('Tu l\'as déjà.'); return book(h.id); } const n = put({ id: 'm-' + slug(o.t) + '-' + Date.now().toString(36), ...o, p: +v('p') || null, g: CATALOG.find(c => same(c, o))?.g || [] }, v('s')); render(true); book(n.id); });
for (const n of ['dragover', 'dragleave', 'drop']) document.addEventListener(n, e => { const d = e.target.closest?.('[data-drop]'); if (n !== 'dragleave' && [...(e.dataTransfer?.types || [])].includes('Files')) e.preventDefault(); d?.classList.toggle('on', n === 'dragover'); if (n === 'drop' && d) epub(e.dataTransfer.files[0], d.dataset.drop); });
sheet.addEventListener('close', stopCam); addEventListener('hashchange', () => { if (sheet.open) sheet.close(); render(); });

(async () => {
  try { S = LIVE ? await fireStore() : demoStore(); } catch { app.innerHTML = page('Mootybrary', '', none('L\'appli n\'arrive pas à joindre Firebase. Vérifie ta connexion et recharge la page.')); return; }
  S.onError = () => toast('Pas enregistré : vérifie ta connexion.');
  if (location.hash.startsWith('#w-')) render();
  S.open((b, m) => { const first = !ready; books = b; meta = m; ready = true; skin(meta.skin); if (first || !(sheet.open || app.contains(document.activeElement))) render(!first); },
    msg => { ready = false; if (location.hash.startsWith('#w-')) return; $('#nav').innerHTML = $('#tools').innerHTML = ''; app.innerHTML = `<div class="hero" style="min-height:70vh">${SCENES[meta.skin]()}<div class="wrap stack"><h1>Tes livres, bien rangés</h1><p>${msg ? esc(msg) : 'Connecte-toi pour ouvrir ta bibliothèque.'}</p><div class="row"><button class="btn" data-act="login">Continuer avec Google</button>${msg ? '<button class="btn alt" data-act="logout">Changer de compte</button>' : ''}</div></div></div>`; });
})();
