// Refait les captures de l'aide (public/aide/*.webp) et la place des repères numérotés (public/aide/plans.js).
// Usage : node tools/captures.mjs <dossier des couvertures> <photo d'un livre> [noms…]   (Playwright et Python/Pillow requis)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [covers, photo, ...only] = process.argv.slice(2), ROOT = new URL('../public/', import.meta.url).pathname, OUT = ROOT + 'aide/', TMP = '/tmp/aide-captures/';
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
// L'appli en mode démo, sans ses mentions de démo ; la recherche en ligne est coupée
const srv = createServer(async (q, r) => {
  const p = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html');
  try { let f = await readFile(p.startsWith('/covers/') ? join(covers, p.slice(8)) : ROOT + p.slice(1)); if (p === '/store.js') f = String(f).replace('live: false', 'live: true').replace('export async function online(', 'export const online = () => new Promise(() => { }); async function online0('); r.writeHead(200, { 'content-type': TYPE[extname(p)] || 'application/octet-stream' }); r.end(f); } catch { r.writeHead(404); r.end(); }
}).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
const URL0 = `http://127.0.0.1:${srv.address().port}/`;

// Bibliothèque d'exemple : celle de la démo, complétée pour montrer chaque fonction
async function seed() {
  const D = await import('/data.js'), books = D.demo(), get = t => books.find(b => b.t === t), day = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  get('Hypérion').sum = 'Sept pèlerins partent pour les Tombeaux du Temps, où les attend une créature que personne n\'a su expliquer. En chemin, chacun raconte son histoire.';
  get('Dune').sum = 'Sur une planète de sable, une épice vaut plus que tout le reste. Le jeune Paul Atréides y perd sa famille, puis découvre le peuple du désert.';
  get('L\'Éveil du Léviathan').sum = 'Un cargo disparaît dans la ceinture d\'astéroïdes, et tout le système solaire se met à trembler.';
  get('Solaris').sum = 'Une station flotte au-dessus d\'un océan qui semble penser. Les trois savants à bord ne sont plus tout à fait seuls.';
  get('Dune').epub = { name: 'dune.epub', size: 2400000 }; get('Silo').epub = { name: 'silo.epub', size: 1900000 }; get('Ubik').epub = { name: 'ubik.epub', size: 800000 };
  get('1984').loan = { to: 'Camille', since: day(12) }; delete get('Hypérion').loan;
  for (const [t, w] of [['Le Problème à trois corps', 2], ['Seul sur Mars', 5], ['Neuromancien', 1]]) { get(t).won = day(7 - w); get(t).lock = Date.now() + w * 864e5; }
  delete get('Neuromancien').medal; delete get('Neuromancien').won;
  const { classe } = await import('/cycles.js'); books.forEach(b => classe(b, books)); // déjà rangés : pas de récapitulatif par-dessus les captures
  const days = Array.from({ length: 6 }, (_, i) => day(6 - i)), meta = { slug: 'mooty', name: 'Mooty', no: [], quizOk: 31, streak: 6, bestStreak: 6, days };
  meta.rec = { fr: 3, got: { 'legendes-0': day(9), 'legendes-1': day(3) }, jk: 1, v: 1, col: 0, xp: 30, dec: ['c-aurore', 'c-givre', 'p-vitrail', 'p-marbre-blanc', 'f-filet-d-or', 'f-art-deco', 't-lavande', 't-aurore', 't-bleu-givre'], box: [], td: [], opt: [], cf: { k: day(6) + '|0', n: [3] } };
  const G = await import('/game.js'); const R = get('Les Robots'); R.qz = { qs: G.bookQuiz(R), i: 4, ok: 4, log: ['ok', 'ok', 'ok', 'ok'], v: 2 }; meta.tro = G.trophies(books, meta).filter(t => t.ok).map(t => t.n);
  localStorage.setItem('mootybrary2', JSON.stringify({ books, meta, res: { 'station-eleven-emily-st-john-mandel': { by: 'Camille' } } })); localStorage.setItem('mootybrary-in', '1'); localStorage.setItem('mooty-pose', 'fait'); // sans le volet « Installe l'appli »
}
const tap = s => async p => { await p.locator(s).first().click(); await p.waitForTimeout(350); }, act = (a, v) => tap(`[data-act="${a}"]${v ? `[data-v="${v}"]` : ''}`);
const open = t => p => p.evaluate(async t => { const b = JSON.parse(localStorage.getItem('mootybrary2')).books.find(b => b.t === t), e = document.createElement('button'); e.dataset.act = 'open'; e.dataset.id = b.id; document.body.append(e); e.click(); e.remove(); }, t);
const to = (s, top = 90) => p => p.evaluate(([s, top]) => { const e = document.querySelector(s), d = document.querySelector('#sheet'); (d.open ? d : window).scrollBy(0, e.getBoundingClientRect().top - top - (d.open ? 0 : 62)); }, [s, top]); // 62 : la barre du haut, qui reste visible
const h2 = (t, top) => p => p.evaluate(([t, top]) => { const e = [...document.querySelectorAll('#app h2,#sheet h2')].find(e => e.textContent.startsWith(t)), d = document.querySelector('#sheet'); (d.open ? d : window).scrollBy(0, e.getBoundingClientRect().top - top - (d.open ? 0 : 62)); }, [t, top ?? 24]);
const wait = n => p => p.waitForTimeout(n), fill = (s, v) => p => p.fill(s, v);
/** Finit par une bonne réponse le quiz déjà commencé de la bibliothèque d'exemple */
const finish = p => p.evaluate(() => { const q = JSON.parse(localStorage.getItem('mootybrary2')).books.find(b => b.qz).qz.qs[4]; [...document.querySelectorAll('.ans button')].find(e => e.dataset.v === q.ok).click(); });
/** Joue le quiz du jour sans faute */
const jour = async p => { await p.locator('.dgo').first().click(); for (let i = 0; i < 5; i++) { await p.waitForSelector('.ans button:not(:disabled)'); await p.evaluate(() => { const { dq } = JSON.parse(localStorage.getItem('mootybrary2')).meta, q = dq?.qs?.[dq.i], l = [...document.querySelectorAll('.ans button')]; (l.find(e => e.dataset.v === q?.ok) || l[0]).click(); }); await p.waitForTimeout(1900); } await p.waitForSelector('.gain'); };
/** Un décor à choisir, toujours les trois mêmes */
const offre = async p => { await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('mootybrary2')); Object.assign(o.meta.rec, { td: ['n'], opt: ['c-nebuleuse', 'p-bibliotheque', 'f-paon'] }); localStorage.setItem('mootybrary2', JSON.stringify(o)); }); await p.reload(); await p.waitForSelector('.but'); await p.evaluate(() => { document.querySelector('#boot').hidden = true; }); };
// nom : [page, étapes, repères (sélecteur, ou [sélecteur, x, y] en fraction de l'élément), hauteur]
const S = {
  accueil: ['accueil', [], ['.now .ni', '.dgo', '.but', '.chf', ['.stl[href="#souhaits"]', .5, 1.2], ['.stl[href="#compte"]', .5, 1.2], '#nav button', '#nav a'], 960],
  tiroirs: ['accueil', [h2('Mes tiroirs', 40)], ['.tir .loans', '.tir .quotes', '.tir .epubs'], 522],
  chercher: ['accueil', [act('add'), fill('#sq', 'asimov'), wait(700), p => p.evaluate(() => document.activeElement.blur())], ['#sheet .chips', '#sq', '.cv1', '[data-v="scan"]:not(.chip)', '.hit .dup, .hit .row'], 780],
  scan: ['accueil', [act('add'), act('mode', 'scan'), wait(900)], ['.cam', '#sheet .row .btn', '#isbn'], 620],
  verifier: ['accueil', [act('add'), fill('#sq', 'ravage'), wait(700), tap('[data-act="prep"]')], ['.chc', '.whr .switch', '#e-t', '[data-act="swap"]', '#e-y'], 780],
  coins: ['accueil', [act('add'), act('mode', 'photo'), p => p.setInputFiles('#cov-new', photo), wait(1500)], [['.cropper button', -.2, -.2], '#sheet .btn'], 780],
  trouve: ['accueil', [act('add'), act('mode', 'photo'), p => p.setInputFiles('#cov-new', photo), wait(1500), act('cropped'), p => p.waitForSelector('.pick', { timeout: 40000 }), wait(700)], ['.best', '#sheet .btn', '.yours'], 780],
  kindle: ['accueil', [act('add'), act('mode', 'kindle')], [], 560],
  fiche: ['accueil', [open('Dune'), wait(400)], ['.chg', '.rq', '.seg4', '.vol2', '.fin [data-act="edit"]'], 1030],
  encours: ['accueil', [open('La Chute d\'Hypérion'), to('.fi .seg4', 80)], ['#f-pcr', '#f-pc', '#f-page', '[data-act="st"][data-v="lu"].btn'], 520],
  resume: ['accueil', [open('Dune'), tap('#tl-epub'), to('.vol2', 70)], ['#sum h2 .lk', '#tl-epub', '.rac a'], 560],
  plis: ['accueil', [open('Dune'), tap('#side-lire'), tap('#tl-cit'), to('.tls', 60)], ['blockquote', '.tp label.btn', '#f-q', '[data-act="addq"]'], 560],
  pret: ['accueil', [open('Dune'), tap('#side-lire'), to('.vol2', 70)], ['.rate button', '[data-act="avis"]', '#tl-pret', '#tl-caps'], 560],
  vitrine: ['biblio', [], [], 780], accordeon: ['biblio', [act('view', 'accordeon')], [], 780], mosaique: ['biblio', [act('view', 'mosaique')], [], 780], carrousel: ['biblio', [act('view', 'carrousel'), p => p.evaluate(() => { document.querySelector('.rail').scrollLeft = 264; }), wait(500)], [], 780], journal: ['biblio', [act('view', 'journal')], [], 780], auteurs: ['biblio', [act('view', 'auteurs')], [], 780],
  filtrer: ['biblio', [act('view', 'mosaique'), tap('[data-act="find"]'), act('withpal', '1')], ['.switch', ['[data-act="find"]', -.12, .5], '#q', '[data-act="sort"]', '[data-act="withpal"]'], 780],
  cycles: ['biblio', [act('view', 'cycles'), wait(400)], [], 780],
  auteur: ['biblio', [act('view', 'auteurs'), p => p.locator('.au', { hasText: 'Asimov' }).click(), wait(400)], [], 620],
  pal: ['pal', [act('more'), to('.v-pal>.lib', 24)], ['.switch', '#pq', ['.ly:nth-child(2)', 0, .5], ['.ly:nth-child(3) i', 1.5, .5], '.all'], 622],
  choisir: ['pal', [to('.acts2', 16)], ['[data-act="oracle"]', '[data-act="blind"]', '[data-act="deck"]', '.gauge'], 682],
  oracle: ['pal', [act('oracle'), act('draw'), wait(1200)], ['.cards3', '[data-act="mood"]', '#max', '[data-act="start"]'], 780],
  aveugle: ['pal', [act('blind')], ['.pack', '#sheet .btn.alt'], 620],
  pourtoi: ['pal', [act('deck'), wait(300)], ['[data-v="no"]', '[data-act="sw"][data-v="wish"]', '[data-act="sw"][data-v="pal"]'], 780],
  reliques: ['reliques', [], ['.ring', '.podium .mt3', '.hunt summary'], 860],
  question: ['reliques', [tap('.wins>button:nth-child(2)'), p => p.waitForSelector('.ans'), wait(500)], ['.steps', '.ans'], 700],
  relique: ['reliques', [act('quiz'), p => p.waitForSelector('.ans'), finish, p => p.waitForSelector('.reveal'), wait(2600)], [], 700],
  gains: ['accueil', [jour, wait(300)], [], 800],
  collections: ['reliques', [h2('Collections', 30)], ['.enc', '.cof3', '.cla .au'], 860],
  coffre: ['accueil', [jour, tap('#sheet [data-act="coffre"]'), act('ouvre'), wait(500)], [], 780],
  decor: ['accueil', [offre, tap('.but'), wait(300)], [], 700],
  agagner: ['reliques', [h2('Reliques à gagner', 40)], ['#wq, .wins>button'], 482],
  retenter: ['reliques', [h2('À retenter', 40)], ['.late b'], 392],
  defis: ['reliques', [h2('Défis', 30)], ['.defis', '[data-act="duel"]'], 622],
  duel: ['reliques', [act('duel'), wait(200), async p => { for (let i = 0; i < 4; i++) { await p.locator('.duel button').first().click(); await p.waitForTimeout(600); } }], [], 780],
  passeport: ['reliques', [h2('Passeport', 30)], [], 522],
  trophees: ['reliques', [h2('Trophées', 30)], [], 662],
  envies: ['souhaits', [], ['.aff .rail button', '#affb', '#affp', '.wlb .chip:not(:disabled)', '#wl-k', '.wl .niv', '.afb', '.wl a.btn', '.wl [data-act="bought"]'], 1090],
  affiche: ['souhaits', [act('affs'), wait(400)], ['.gri button', '#mots [data-v="auto"]', '#mots [data-v="fini"]'], 780],
  souhait: ['souhaits', [open('L\'Éveil du Léviathan'), to('#sum', 70)], ['#f-prio', '#f-wn', '#f-cultura'], 700],
  proches: ['w-mooty', [wait(400), p => p.evaluate(() => scrollTo(0, 130))], ['.wlb .chip', '[data-act="reserve"]', '.resv'], 880],
  compte: ['compte', [], ['#vol-reglages', '#vol-stats', '#vol-retro', '[data-act="aide"]', '#vol-sortie'], 620],
  reglages: ['compte', [act('volet', 'reglages'), to('#vol-reglages', 20)], ['#ro-g', '#ddb-theme', '#ddb-tint', '#ro-f', '#ro-p', '#ro-c', '#name'], 1500],
  accent: ['compte', [act('volet', 'reglages'), act('genre', 'fantasy'), wait(900), h2('Thème', 30), act('deroule', 'gacc'), wait(400)], [], 780],
  royaume: ['compte', [act('volet', 'reglages'), act('genre', 'fantasy'), p => p.evaluate(() => { location.hash = 'accueil'; }), wait(900), p => p.evaluate(() => scrollTo(0, 0)), wait(300)], [], 780],
  symboles: ['compte', [act('volet', 'reglages'), act('genre', 'fantasy'), wait(900), h2('Symbole', 30)], ['#ro-c', '.evo'], 450],
  nuit: ['accueil', [p => p.evaluate(() => { document.documentElement.dataset.theme = 'nuit'; document.documentElement.dataset.c = 'menthe'; })], [], 780],
  stats: ['compte', [act('volet', 'stats'), wait(500), to('.sts', 70)], ['[data-act="year"]', '.cols'], 682],
  retro: ['compte', [act('volet', 'retro'), act('retro'), tap('.z.r'), tap('.z.r')], [], 780]
};
await mkdir(OUT, { recursive: true }); await mkdir(TMP, { recursive: true });
let plans = {}; try { plans = (await import(OUT + 'plans.js')).PLANS; } catch { }
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream'] }), todo = Object.keys(S).filter(k => !only.length || only.includes(k)), bad = [];
async function shot(k) {
  const [hash, steps, marks, h] = S[k], c = await b.newContext({ viewport: { width: 390, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'fr-FR', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(15000);
  // Fausse caméra : le dos d'un livre avec son code-barres
  await p.addInitScript(() => { navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 960; c.height = 720; const x = c.getContext('2d'), d = () => { x.fillStyle = '#6a7f86'; x.fillRect(0, 0, 960, 720); x.fillStyle = '#fff'; x.fillRect(250, 210, 460, 290); x.fillStyle = '#111'; let a = 285; for (let i = 0; a < 670; i++) { const w = 3 + (i * 7 % 4) * 3; x.fillRect(a, 240, w, i % 9 ? 190 : 215); a += w + 4 + (i * 5 % 3) * 3; } x.font = '30px sans-serif'; x.fillText('9 782070 000000', 370, 482); }; d(); setInterval(d, 100); return c.captureStream(10); }; });
  try {
    await p.goto(URL0 + 'icon.svg'); await p.goto(URL0 + 'vide'); await p.setContent('<p>'); await p.evaluate(seed);
    await p.goto(URL0 + '#' + hash); await p.waitForFunction(() => document.querySelector('#app')?.children.length); await p.evaluate(async () => { document.querySelector('#boot').hidden = true; const s = document.createElement('style'); s.textContent = '#toast,.vol:has(#vol-invites){display:none!important}::-webkit-scrollbar{display:none}' + (innerHeight < 780 ? '#nav{opacity:0}body::after{display:none!important}' : ''); document.head.append(s); await document.fonts.ready; }); await p.waitForTimeout(500);
    for (const f of steps) await f(p);
    await p.evaluate(() => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); return Promise.race([Promise.all([...document.images].map(i => i.decode?.().catch(() => { }))), new Promise(r => setTimeout(r, 4000))]); }); await p.waitForTimeout(300);
    const m = []; for (const s of marks) { const [q, fx, fy] = Array.isArray(s) ? s : [s], r = await p.evaluate(([q, sheet]) => { const e = [...document.querySelectorAll(q)].find(e => e.offsetWidth && (!document.querySelector('#sheet').open || e.closest('#sheet'))), r = e?.getBoundingClientRect(); return r && [r.left, r.top, r.width, r.height, /INPUT|SELECT/.test(e.tagName) ? .5 : 0]; }, [q]); if (!r || r[1] > h || r[1] + r[3] < 0) { bad.push(`${k} : ${q}`); m.push([-1, -1]); continue; } m.push([Math.max(14, Math.min(376, r[0] + r[2] * (fx ?? 0))), Math.max(14, Math.min(h - 14, r[1] + r[3] * (fy ?? r[4])))].map((v, i) => +(v / (i ? h : 390) * 100).toFixed(1))); }
    await p.screenshot({ path: TMP + k + '.png', clip: { x: 0, y: 0, width: 390, height: h } }); plans[k] = { h, m };
  } catch (e) { bad.push(`${k} : ${e.message.split('\n')[0]}`); } await c.close();
}
await Promise.all(Array.from({ length: 4 }, async () => { while (todo.length) await shot(todo.shift()); })); await b.close(); srv.close();
execFileSync('python3', ['-c', `import sys,glob,os
from PIL import Image
for f in glob.glob('${TMP}*.png'):
    Image.open(f).convert('RGB').save('${OUT}'+os.path.basename(f)[:-4]+'.webp',quality=78,method=4)`]); await rm(TMP, { recursive: true });
await writeFile(OUT + 'plans.js', '// Généré par tools/captures.mjs : hauteur de chaque capture (sur 390 de large) et place des repères, en %\nexport const PLANS = {\n' + Object.keys(S).filter(k => plans[k]).map(k => `  ${k}: ${JSON.stringify(plans[k])}`).join(',\n') + '\n};\n');
console.log(bad.length ? 'À revoir :\n' + bad.join('\n') : 'Tout est bon');
