// Deux implémentations de la même interface : démo (ce navigateur) et Firebase.
import { demo } from './data.js';
import { sameWork, norm, bare, firstYear, birthYear, possible, isFr } from './lib.js';
const net = u => fetch(u, { signal: AbortSignal.timeout(7000) });
const KEY = 'mootybrary2';
const idb = () => new Promise((ok, ko) => { const r = indexedDB.open('mootybrary', 1); r.onupgradeneeded = () => r.result.createObjectStore('epub'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const tx = async (m, f) => { const d = await idb(); return new Promise((ok, ko) => { const t = d.transaction('epub', m), r = f(t.objectStore('epub')); t.oncomplete = () => ok(r.result); t.onerror = () => ko(t.error); }); };

export function demoStore() {
  let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { }
  s ??= { books: demo(), meta: { slug: 'mooty', name: 'Mooty', no: [], quizOk: 31, streak: 0 }, res: {} };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { } };
  // La démo simule la connexion : même écran, même effet, sans compte.
  const IN = 'mootybrary-in'; let inn; try { inn = localStorage.getItem(IN); } catch { } let go = () => { };
  return {
    live: false,
    async open(cb, out) { go = () => inn ? cb(s.books, s.meta) : out(); go(); },
    async login() { inn = '1'; try { localStorage.setItem(IN, '1'); } catch { } go(); }, async logout() { inn = null; try { localStorage.removeItem(IN); } catch { } go(); },
    put(b) { const i = s.books.findIndex(x => x.id === b.id); i < 0 ? s.books.unshift(b) : s.books[i] = b; save(); },
    putAll(l) { s.books.unshift(...l.filter(b => !s.books.includes(b))); save(); },
    del(id) { s.books = s.books.filter(b => b.id !== id); save(); },
    meta(m) { s.meta = m; save(); },
    guests(cb) { cb(s.acc ??= []); },
    async guest(email, on) { s.acc = s.acc.filter(g => g.email !== email); if (on) s.acc.push({ email, at: new Date().toISOString().slice(0, 10) }); save(); this.guests(this.onGuests); },
    putEpub: (id, file) => tx('readwrite', o => o.put(file, id)), getEpub: id => tx('readonly', o => o.get(id)), delEpub: id => tx('readwrite', o => o.delete(id)),
    async publish() { }, async wishlist() { return { name: s.meta.name, items: s.books.filter(b => b.st === 'wish').map(b => ({ ...b, d: b.date || b.added })), res: s.res }; },
    async reserve(slug, id, by) { s.res[id] = { by }; save(); }, async resetRes() { s.res = {}; save(); },
    reset() { try { localStorage.removeItem(KEY); } catch { } location.reload(); }
  };
}

const V = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', CHUNK = 700_000;
export async function fireStore() {
  const [A, U, F, cfg] = await Promise.all([import(V + 'app.js'), import(V + 'auth.js'), import(V + 'firestore.js'),
    fetch('/__/firebase/init.json').then(r => { if (!r.ok) throw Error('config'); return r.json(); })]);
  const app = A.initializeApp(cfg), auth = U.getAuth(app);
  const db = F.initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  if (location.hostname === 'localhost') { U.connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, 'localhost', 8080); }
  let uid, books = [], meta = null, stop = [];
  const at = (...p) => F.doc(db, 'users', uid, ...p), chunks = id => F.collection(db, 'users', uid, 'epubs', id, 'chunks');
  const wl = slug => F.doc(db, 'wishlists', slug), res = slug => F.collection(db, 'wishlists', slug, 'res');
  return {
    live: true, auth, onError: () => { },
    login: () => { const p = new U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return U.signInWithPopup(auth, p); },
    // La copie locale de Firestore sert à tous les comptes du navigateur : on la vide en partant, sauf s'il reste des livres à envoyer.
    async logout() {
      const sent = await Promise.race([F.waitForPendingWrites(db).then(() => true, () => false), new Promise(r => setTimeout(r, 4000, false))]);
      try { localStorage.removeItem('mooty-vivier'); } catch { } await U.signOut(auth); if (sent) await F.terminate(db).then(() => F.clearIndexedDbPersistence(db)).catch(() => { }); history.replaceState(null, '', location.pathname); location.reload();
    },
    open(cb, out) {
      U.onAuthStateChanged(auth, u => {
        stop.forEach(f => f()); stop = []; books = []; meta = null;
        if (!u) return out();
        if (uid && uid !== u.uid) return location.reload(); // autre compte : rien du précédent ne reste en mémoire
        uid = u.uid; let b0 = false;
        const go = () => b0 && meta && cb(books, meta), err = e => out(e.code === 'permission-denied' ? { closed: u.email } : { fail: true });
        stop = [F.onSnapshot(F.collection(db, 'users', uid, 'books'), q => { books = q.docs.map(d => d.data()).sort((x, y) => (y.date || '').localeCompare(x.date || '')); b0 = true; go(); }, err),
          F.onSnapshot(at('meta', 'main'), d => { meta = d.data() || { slug: 'w' + crypto.randomUUID().replace(/-/g, '').slice(0, 12), name: (u.displayName || 'Moi').split(' ')[0], no: [] }; if (!d.exists()) F.setDoc(at('meta', 'main'), meta).catch(this.onError); go(); }, err)];
      });
    },
    // Adresses activées. La base ne les donne qu'au propriétaire : pour tout autre compte, cb n'est jamais appelé.
    async guests(cb) { const c = F.collection(db, 'acces'); try { await F.getDocsFromServer(c); } catch { return; } stop.push(F.onSnapshot(c, q => cb(q.docs.map(d => ({ email: d.id, ...d.data() }))), () => { })); },
    guest: (email, on) => on ? F.setDoc(F.doc(db, 'acces', email), { at: new Date().toISOString().slice(0, 10) }) : F.deleteDoc(F.doc(db, 'acces', email)),
    put(b) { F.setDoc(at('books', b.id), b).catch(this.onError); },
    // Import : par paquets, pour que l'écran ne se redessine pas à chaque livre
    putAll(l) { for (let i = 0; i < l.length; i += 400) { const w = F.writeBatch(db); l.slice(i, i + 400).forEach(b => w.set(at('books', b.id), b)); w.commit().catch(this.onError); } },
    del(id) { F.deleteDoc(at('books', id)).catch(this.onError); }, meta(m) { F.setDoc(at('meta', 'main'), m).catch(this.onError); },
    // L'EPUB est découpé en morceaux de 700 Ko : gratuit, sans Cloud Storage ni carte bancaire.
    async putEpub(id, file) {
      await this.delEpub(id); const u = new Uint8Array(await file.arrayBuffer());
      for (let i = 0; i * CHUNK < u.length; i++) await F.setDoc(F.doc(chunks(id), String(i).padStart(4, '0')), { b: F.Bytes.fromUint8Array(u.slice(i * CHUNK, (i + 1) * CHUNK)) });
    },
    async getEpub(id) { const q = await F.getDocs(chunks(id)); return q.empty ? null : new Blob(q.docs.map(d => d.data().b.toUint8Array()), { type: 'application/epub+zip' }); },
    async delEpub(id) { for (const d of (await F.getDocs(chunks(id))).docs) await F.deleteDoc(d.ref); },
    // Copie publique : seulement les champs utiles à qui veut offrir un livre.
    publish: (m, items) => F.setDoc(wl(m.slug), { owner: uid, name: m.name, ids: items.map(b => b.id), items: items.map(b => ({ id: b.id, t: b.t, a: b.a, y: b.y || null, isbn: b.isbn || null, cover: b.cover || null, v: b.v || null, col: b.col || null, cultura: b.cultura || null, prio: b.prio || 1, wn: b.wn || '', nf: b.nf || null, cy: b.cy || null, cn: b.cn ?? null, d: b.date || b.added || null })) }),
    async wishlist(slug) { const d = await F.getDoc(wl(slug)); if (!d.exists()) return null; const q = await F.getDocs(res(slug)); return { ...d.data(), res: Object.fromEntries(q.docs.map(x => [x.id, x.data()])) }; },
    reserve: (slug, id, by) => F.setDoc(F.doc(res(slug), id), { by, at: F.serverTimestamp() }),
    async resetRes(slug) { for (const d of (await F.getDocs(res(slug))).docs) await F.deleteDoc(d.ref); }
  };
}

// Recherche en ligne (version déployée) : Google Livres si une clé est configurée, sinon Open Library.
let key; const conf = () => key ??= fetch('config.json').then(r => r.ok ? r.json() : {}).then(c => c.booksKey || '').catch(() => '');
export async function online(q, isbn) {
  const k = await conf();
  if (k) try {
    const ask = async fr => { const r = await net(`https://www.googleapis.com/books/v1/volumes?maxResults=20&country=FR${fr ? '&langRestrict=fr' : ''}&q=${encodeURIComponent(isbn ? 'isbn:' + isbn : q)}&key=${k}`); return r.ok ? (await r.json()).items || [] : null; };
    // Les éditions françaises d'abord ; les autres langues seulement pour compléter une liste courte.
    let items = await ask(!isbn); const isFr = i => i.volumeInfo.language === 'fr'; if (items && !isbn && items.filter(isFr).length < 6) { const more = await ask(false).catch(() => null) || []; items = [...items, ...more.filter(m => !items.some(i => i.id === m.id))]; }
    if (items) { const l = items.sort((x, y) => isFr(y) - isFr(x)).map(({ id, volumeInfo: v }) => ({ id: 'g-' + id, t: v.title + (v.subtitle && v.title.length < 12 ? ' : ' + v.subtitle : ''), a: v.authors?.join(', ') || 'Auteur inconnu', y: (y => y > 1450 && (y % 100 || y > 1900) ? y : null)(+(v.publishedDate || '').slice(0, 4)), p: v.pageCount || null, g: genres(v.categories), isbn: isbn || v.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier || null, cover: v.imageLinks ? `https://books.google.com/books/content?id=${id}&printsec=frontcover&img=1&zoom=3` : null, lg: v.language || null })); if (l.length) return l; }
  } catch { }
  const r = await net(`https://openlibrary.org/search.json?limit=20&fields=key,title,author_name,first_publish_year,number_of_pages_median,cover_i,subject,editions,editions.title,editions.language,editions.cover_i,editions.isbn${isbn ? '' : '&lang=fr'}&q=${encodeURIComponent(isbn ? 'isbn:' + isbn : q)}`);
  if (!r.ok) throw Error('réseau');
  const FR = d => d.editions?.docs?.find(e => e.language?.includes('fre'));
  return ((await r.json()).docs || []).map(d => [d, isbn ? null : FR(d)]).sort((x, y) => !!y[1] - !!x[1]).map(([d, f]) => ({ id: 'o-' + d.key.split('/').pop(), t: (f?.title || d.title).trim(), a: d.author_name?.[0] || 'Auteur inconnu', y: d.first_publish_year || null, p: d.number_of_pages_median || null, g: genres(d.subject), isbn: isbn || f?.isbn?.find(i => /^97[89]\d{10}$/.test(i)) || null, cover: f?.cover_i || d.cover_i ? `https://covers.openlibrary.org/b/id/${f?.cover_i || d.cover_i}-L.jpg` : null, lg: f ? 'fr' : null, fy: d.first_publish_year ? 1 : 0 }));
}
/** Apple Livres : éditions françaises, images de 1400 à 2000 px, lisibles par l'appli donc comparables à la photo. Limité à une vingtaine de recherches par minute. */
export async function apple(q) {
  try {
    const r = await net(`https://itunes.apple.com/search?entity=ebook&country=fr&limit=40&term=${encodeURIComponent(q)}`); if (!r.ok) return [];
    return ((await r.json()).results || []).filter(d => d.artworkUrl100 && d.trackName).map(d => ({ id: 'ap-' + d.trackId, tn: d.trackName, t: d.trackName.replace(/ - (Tome|Prix|Grand Prix|L'intégrale|Edition|Édition).*$/i, ''), a: d.artistName || 'Auteur inconnu', y: +(d.releaseDate || '').slice(0, 4) || null, g: genres(d.genres), cover: d.artworkUrl100.replace(/\/[^/]+$/, '/2000x3200bb.jpg'), isbn: d.artworkUrl100.match(/\/(97[89]\d{10})/)?.[1] || null, pub: 'Apple Livres' }));
  } catch { return []; }
}
/** Les livres d'un auteur chez Apple Livres, avec résumé et nombre d'avis. null : pas de réponse. */
export async function byAuthor(a) {
  try {
    const r = await net(`https://itunes.apple.com/search?entity=ebook&country=fr&limit=80&attribute=authorTerm&term=${encodeURIComponent(a)}`); if (!r.ok) return null;
    return ((await r.json()).results || []).filter(d => d.artworkUrl100 && d.trackName).map(d => ({ t: d.trackName, a: d.artistName || '', d: d.description || '', pop: d.userRatingCount || 0, g: genres(d.genres), cover: d.artworkUrl100.replace(/\/[^/]+$/, '/2000x3200bb.jpg'), isbn: d.artworkUrl100.match(/\/(97[89]\d{10})/)?.[1] || null }));
  } catch { return null; }
}
const births = new Map();
async function birth(who) {
  const k = norm(who); if (births.has(k)) return births.get(k);
  const r = await net(`https://openlibrary.org/search/authors.json?limit=8&q=${encodeURIComponent(who)}`); if (!r.ok) throw Error('réseau');
  const y = birthYear((await r.json()).docs, who); births.set(k, y); return y;
}
/** Année de la toute première édition (y) et naissance de l'auteur (n), pour écarter les dates impossibles. y null : introuvable. Lève une erreur si le réseau ne répond pas. */
export async function born(b) {
  const who = b.a.split(',')[0].trim(), last = norm(who).split(' ').pop(), n = await birth(who);
  for (const t of bare(b.t)) {
    const r = await net(`https://openlibrary.org/search.json?limit=10&fields=title,author_name,first_publish_year,publish_year,edition_count&q=${encodeURIComponent(t + ' ' + last)}`); if (!r.ok) throw Error('réseau');
    const docs = (await r.json()).docs, y = firstYear(docs, who, n, b.t), last0 = [...(docs || [])].filter(d => d.first_publish_year > 0).sort((x, y) => (y.edition_count || 0) - (x.edition_count || 0)); if (y) return { y, n, was: last0.map(d => d.first_publish_year) };
  }
  const k = await conf(); if (!k) return { y: null, n }; // Sinon, la plus ancienne édition connue de Google
  const r = await net(`https://www.googleapis.com/books/v1/volumes?maxResults=40&country=FR&q=${encodeURIComponent(`intitle:"${bare(b.t)[0]}" inauthor:"${last}"`)}&key=${k}`); if (!r.ok) throw Error('réseau');
  const Y = ((await r.json()).items || []).filter(({ volumeInfo: v }) => bare(v.title).includes(bare(b.t)[0])).map(({ volumeInfo: v }) => +(v.publishedDate || '').slice(0, 4)).filter(y => y > 1450 && y % 100 && possible(y, n)).sort((x, y) => x - y);
  while (Y.length > 1 && Y[1] - Y[0] > 60) Y.shift(); return { y: Y[0] || null, n };
}
/** Thèmes d'un livre selon les bibliothèques (Open Library, en anglais), pour choisir sa relique */
export async function themes(b) {
  const last = norm(b.a.split(',')[0]).split(' ').pop(), junk = /reading|librar|braille|blind|type books|translat|criticism|literature|media tie|study and|award|bestseller|language/i;
  for (const t of bare(b.t)) try {
    const r = await net(`https://openlibrary.org/search.json?limit=5&lang=fr&fields=key,title,author_name,edition_count,subject,editions,editions.title&q=${encodeURIComponent(t + ' ' + last)}`); if (!r.ok) continue;
    const d = sameWork((await r.json()).docs, t, last).find(d => d.subject); if (d) return d.subject.filter(s => !junk.test(s));
  } catch { }
  return [];
}
/** Résumés d'éditeur trouvés en ligne : [{t, a, isbn, d}] */
export async function plots(b) {
  const q = b.t + ' ' + b.a, k = await conf(), get = async (u, f) => { try { const r = await net(u); if (!r.ok) throw 0; const l = f(await r.json()); ok = true; return l; } catch { all = false; return []; } }; let ok = false, all = true;
  const g = q => k ? get(`https://www.googleapis.com/books/v1/volumes?maxResults=20&country=FR&langRestrict=fr&q=${encodeURIComponent(q)}&key=${k}`, j => (j.items || []).map(({ volumeInfo: v }) => ({ t: v.title + (v.subtitle ? ' : ' + v.subtitle : ''), a: v.authors?.join(', ') || '', isbn: v.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier, d: v.description }))) : [];
  const l = (await Promise.all([get(`https://itunes.apple.com/search?entity=ebook&country=fr&limit=20&term=${encodeURIComponent(q)}`, j => (j.results || []).map(d => ({ t: d.trackName || '', a: d.artistName || '', isbn: d.artworkUrl100?.match(/\/(97[89]\d{10})/)?.[1], d: d.description }))), g(q), b.isbn ? g('isbn:' + b.isbn) : []])).flat().filter(x => x.d && isFr(x.d.replace(/<[^>]+>/g, ' ')));
  l.ok = ok; l.all = all; return l; // ok : au moins une source a répondu
}
/** Même édition (ISBN) chez Google : souvent l'original de l'éditeur, 1500 px et plus */
export async function byIsbn(isbn) { const k = await conf(); if (!k || !isbn) return null; try { const r = await net(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}&country=FR&key=${k}`), v = r.ok && (await r.json()).items?.find(i => i.volumeInfo.imageLinks); return v ? `https://books.google.com/books/content?id=${v.id}&printsec=frontcover&img=1&zoom=3` : null; } catch { return null; } }
/** Toutes les couvertures officielles d'un titre : [{cover, pub, y, isbn, fr}] */
export async function editions(t, a) {
  const k = await conf(), last = a.split(',')[0].trim().split(/\s+/).pop(), out = [];
  await Promise.allSettled([k && (async () => {
    const r = await net(`https://www.googleapis.com/books/v1/volumes?maxResults=40&country=FR&q=${encodeURIComponent(`intitle:"${t}" inauthor:"${last}"`)}&key=${k}`); if (!r.ok) return;
    for (const { id, volumeInfo: v } of (await r.json()).items || []) if (v.imageLinks) out.push({ cover: `https://books.google.com/books/content?id=${id}&printsec=frontcover&img=1&zoom=3`, pub: v.publisher || '', y: (v.publishedDate || '').slice(0, 4), isbn: v.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier || null, fr: v.language === 'fr' });
  })(), (async () => {
    const r = await net(`https://openlibrary.org/search.json?limit=2&fields=key&q=${encodeURIComponent(t + ' ' + a)}`); if (!r.ok) return;
    for (const w of (await r.json()).docs || []) { const e = await net(`https://openlibrary.org${w.key}/editions.json?limit=200`); if (!e.ok) continue; for (const d of (await e.json()).entries || []) if (d.covers?.[0] > 0) out.push({ cover: `https://covers.openlibrary.org/b/id/${d.covers[0]}-L.jpg`, pub: d.publishers?.[0] || '', y: (d.publish_date || '').match(/\d{4}/)?.[0] || '', isbn: d.isbn_13?.[0] || null, fr: !!d.languages?.some(l => /fre/.test(l.key)) }); }
  })(), (async () => {
    for (const d of await apple(t + ' ' + last)) if (norm(d.t).includes(norm(t)) && norm(d.a).includes(norm(last))) out.push({ cover: d.cover, pub: d.pub, y: String(d.y || ''), isbn: d.isbn, fr: true });
  })()]);
  const seen = new Set(); return out.filter(e => !seen.has(e.cover) && seen.add(e.cover)).sort((x, y) => y.fr - x.fr).slice(0, 60);
}
const MAP = { sf: /science.?fiction/i, fantasy: /fantasy/i, dystopie: /dystop/i, policier: /detective|myster|crime|polic/i, horreur: /horror|horreur/i, romance: /romance|love stor/i, histoire: /histor/i, humour: /humo/i, aventure: /adventure|aventure/i, classique: /classic/i, 'space opera': /space opera|interplanetary/i, robots: /robot/i };
const genres = s => { const j = (s || []).join('|'); return Object.keys(MAP).filter(k => MAP[k].test(j)); };
