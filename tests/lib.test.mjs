import test from 'node:test'; import assert from 'node:assert/strict';
import { isbn13, cultura, recommend, duel, diet, readEpub, same } from '../public/lib.js';
import { CATALOG, demo } from '../public/data.js';
import { execFileSync } from 'node:child_process'; import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os';
test('isbn', () => { assert.equal(isbn13('978-2-266-32048-1'), '9782266320481'); assert.equal(isbn13('9782266320482'), null); assert.equal(isbn13('080442957X'), '9780804429573'); assert.equal(isbn13('abc'), null); });
test('cultura', () => { assert.match(cultura({ t: 'A & B', a: 'C' }), /A%20%26%20B%20C$/); assert.equal(cultura({ cultura: 'https://www.cultura.com/p-dune-12628787.html' }), 'https://www.cultura.com/p-dune-12628787.html'); assert.doesNotMatch(cultura({ t: 'x', a: '', cultura: 'https://evil.com/?cultura.com' }), /evil/); });
test('catalogue sans doublon', () => assert.equal(new Set(CATALOG.map(b => b.id)).size, CATALOG.length));
test('démo complète', () => assert.ok(demo().every(b => b.id && b.a && b.st)));
test('reco : exclut ce que j\'ai, explique pourquoi', () => { const d = demo(), r = recommend(d, CATALOG); assert.ok(r.length > 5); assert.ok(r.every(c => c.because && !d.some(b => same(b, c)))); });
test('duel et régime', () => { const [a, b] = duel({}, {}); assert.ok(a > 1000 && b < 1000); assert.ok(diet(demo()).months > 0); assert.equal(diet([]).months, null); });
test('epub', async () => {
  const d = mkdtempSync(tmpdir() + '/epub'); mkdirSync(d + '/META-INF');
  writeFileSync(d + '/META-INF/container.xml', '<container><rootfiles><rootfile full-path="c.opf"/></rootfiles></container>');
  writeFileSync(d + '/c.opf', '<package><metadata><dc:title>L&apos;Été &amp; moi</dc:title><dc:creator id="x">Zoé Test</dc:creator><dc:identifier>urn:isbn:9782266320481</dc:identifier></metadata></package>'.repeat(1) + ' '.repeat(3000));
  execFileSync('python3', ['-c', 'import zipfile;z=zipfile.ZipFile("t.epub","w",8);z.write("META-INF/container.xml");z.write("c.opf")'], { cwd: d });
  const f = readFileSync(d + '/t.epub'); assert.deepEqual(await readEpub(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)), { t: "L'Été & moi", a: 'Zoé Test', isbn: '9782266320481' });
});
import { clippings } from '../public/lib.js';
test('My Clippings.txt', () => {
  const r = clippings('\uFEFFDune (Herbert, Frank)\r\n- Votre surlignement sur la page 42 | emplacement 640-641 | Ajouté le lundi 3 mars 2025 21:04:11\r\n\r\nLe sable.\r\n==========\r\nDune (Herbert, Frank)\r\n- Votre signet sur la page 90 | emplacement 1300 | Ajouté le mardi 1 avril 2025 08:00:00\r\n\r\n\r\n==========\r\nSilo (Wool) (Hugh Howey)\r\n- Your Highlight on Location 12-13 | Added on Sunday, February 2, 2025 9:00:00 PM\r\n\r\nDown deep.\r\n==========\r\n');
  assert.deepEqual(r, [{ t: 'Dune', a: 'Frank Herbert', quotes: ['Le sable.'], page: 90, date: '2025-04-01' }, { t: 'Silo (Wool)', a: 'Hugh Howey', quotes: ['Down deep.'], page: 0, date: '2025-02-02' }]);
});
import * as G from '../public/game.js';
test('quiz et reliques cohérents', () => {
  for (const b of CATALOG) { const q = G.bookQuiz(b, demo()); assert.equal(q.length, 5, b.t); for (const x of q) { assert.equal(x.a.length, 4, x.q); assert.equal(new Set(x.a).size, 4, x.q); assert.ok(x.a.includes(x.ok)); assert.ok(x.q.length > 8); } }
  for (const r of G.RELICS) assert.ok(CATALOG.some(b => b.t === r.t) && r.s, r.t);
  assert.equal(G.dailyQuiz(demo().filter(b => b.st === 'lu')).length, 5); assert.ok(CATALOG.every(b => G.country(b.a)), CATALOG.filter(b => !G.country(b.a)).map(b => b.a).join());
  { const T = G.trophies(demo(), {}); assert.ok(T.length >= 40); assert.equal(new Set(T.map(t => t.n)).size, T.length); assert.ok(T.every(t => t.s && Number.isFinite(t.v) && t.v <= t.m)); assert.ok(G.trophies([], { tro: ['Centurion'] }).find(t => t.n === 'Centurion').ok); assert.equal(G.trophies([], {}).filter(t => t.ok).length, 0); } assert.equal(G.defis(demo(), {}).length, 5);
});
test('série de jours', () => { let m = G.played({}, '2026-03-01', 3); m = G.played(m, '2026-03-02', 5); m = G.played(m, '2026-03-02', 1); assert.equal(m.streak, 2); assert.equal(m.quizOk, 9); assert.equal(G.played(m, '2026-03-09', 0).streak, 1); });

test('nom de famille et lecture de couverture', async () => {
  const { surname, heard } = await import('../public/lib.js');
  assert.deepEqual(['Ursula K. Le Guin', 'Antoine de Saint-Exupéry', 'Liu Cixin', 'Emily St. John Mandel', 'Homère'].map(a => surname(a)[0]), ['Le Guin', 'Saint-Exupéry', 'Liu', 'Mandel', 'Homère']);
  assert.ok(heard('xx FRANK HERBERI\nDUNE', { t: 'Dune', a: 'Frank Herbert' }) > .9); assert.ok(heard('Fondation Asimov', { t: 'Dune', a: 'Frank Herbert' }) < .1);
});
test('homographie : les coins tombent sur les coins', async () => {
  const { homography } = await import('../public/cover.js'), P = [[.1, .2], [.8, .1], [.9, .95], [.2, .8]], m = homography(P);
  [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((c, i) => m(...c).forEach((v, k) => assert.ok(Math.abs(v - P[i][k]) < 1e-9)));
});

test('quadrilatère : retrouve les coins malgré les bords émoussés', async () => {
  const { quad } = await import('../public/cover.js'), Q = quad([[12, 10], [10, 12], [88, 14], [90, 17], [84, 95], [80, 97], [16, 90], [14, 88], [50, 50]]);
  [[10, 10], [90, 14], [84, 97], [14, 90]].forEach((c, i) => assert.ok(Math.hypot(Q[i][0] - c[0], Q[i][1] - c[1]) < 4, JSON.stringify(Q)));
});
test('quiz : cinq questions, quatre réponses distinctes', async () => {
  const G = await import('../public/game.js');
  for (const b of CATALOG) { const q = G.bookQuiz(b); assert.equal(q.length, 5, b.t); for (const x of q) { assert.equal(new Set(x.a).size, 4, b.t + ' / ' + x.q); assert.ok(x.a.includes(x.ok)); } assert.equal(new Set(q.map(x => x.q)).size, 5, b.t); }
  assert.deepEqual([0, 2, 3, 4, 5].map(G.tier), [0, 0, 1, 2, 3]);
  assert.equal(G.locked({ plot: 1, lock: 1000 + 7 * 864e5 }, 1000), 7); assert.equal(G.locked({ plot: 1, lock: 1000 }, 1000), 0); assert.equal(G.locked({}), 0);
});
test('recherches tirées d\'une couverture mal lue', async () => { const { asks } = await import('../public/lib.js'); const q = asks('FREÏÜ\nVAR\nse bûrs vite et\n-<reviens tard\nmét\nHu. SES es,\n\nses\nreviens targ\nvite\nFlammarion\npe'); assert.ok(q.length <= 4 && q.some(s => /reviens/.test(s)), q.join('|')); assert.equal(q[0], 'vite reviens'); assert.deepEqual(asks('+\n4\n|'), []); });
test('stats : année en cours, année passée, depuis toujours', async () => {
  const { stats } = await import('../public/lib.js'); const L = [{ t: 'A', a: 'X', p: 300, r: 4, y: 1965, g: ['sf'], date: '2026-01-10' }, { t: 'B', a: 'X', p: 100, r: 5, y: 2001, g: ['sf', 'humour'], date: '2026-01-31' }, { t: 'C', a: 'Z', date: '2024-06-02' }, { t: 'D', a: 'Z' }];
  const s = stats(L, '2026', '2026-01-31'); assert.equal(s.n, 2); assert.equal(s.pages, 400); assert.equal(s.mean, 4.5); assert.equal(s.ppd, 13); assert.equal(s.bars[0].n, 2); assert.equal(s.bars.length, 12); assert.deepEqual(s.genres[0], ['sf', 2]); assert.equal(s.long.t, 'A'); assert.equal(s.best.t, 'B'); assert.deepEqual(s.decades.map(d => d[1]), [1, 1]);
  const all = stats(L, '', '2026-01-31'); assert.equal(all.n, 4); assert.deepEqual(all.bars.map(b => [b.k, b.n]), [['2024', 1], ['2025', 0], ['2026', 2]]); assert.equal(stats([], '', '2026-01-01').ppd, 0); assert.equal(stats(L, '2024', '2026-01-31').long, undefined);
});

test('quiz : uniquement sur l\'histoire', async () => {
  const G = await import('../public/game.js'), { CATALOG } = await import('../public/data.js'), { fromPlot } = await import('../public/plot.js');
  const fiche = /quelle année|combien de pages|qui a écrit|rayon|plus ancien|est paru/i;
  for (const b of CATALOG) { const q = G.bookQuiz(b); assert.equal(q?.length, 5, b.t); for (const x of q) { assert.equal(new Set(x.a).size, 4, x.q); assert.ok(x.a.includes(x.ok)); assert.doesNotMatch(x.q, fiche); } }
  const w = (t, a) => !!G.written({ t, a }); assert.ok(w('Dune - Tome 1', 'Frank Herbert')); assert.ok(!w('Silo : Origines', 'Hugh Howey')); assert.ok(!w('Dune, tome 2', 'Frank Herbert'));
  assert.ok(!G.sameStory({ t: 'La Femme de ménage', a: 'Freida McFadden' }, 'La Femme de ménage voit tout', 'Freida McFadden'));
  const b = { t: 'Le Phare', a: 'Zoé Kervadec', id: 'x' }, plot = '<p>Chaque soir, la jeune Maëlle surveille la mer depuis la côte.</p><p>Un matin, une lettre de son frère Yann relance une enquête oubliée.</p><p>Au village, le vieux pêcheur refuse de parler du naufrage qui a tout changé.</p><p>Elle découvre alors un secret que sa famille cachait depuis des années.</p><p>Roman lauréat du prix des lecteurs, traduit en 12 langues.</p>';
  const q = fromPlot(b, [plot]); assert.ok(q.length >= 4); assert.ok(!q.some(x => /prix|traduit/.test(x.q + x.a)));
  assert.equal(G.bookQuiz(b, []), null); assert.deepEqual(fromPlot(b, []), []); assert.equal(G.locked({ ...b, lock: Date.now() + 9e8 }), 0);
});

test('quiz : les noms propres restent tels quels, les mots ordinaires n\'en sont pas', async () => {
  const { fromPlot, misnamed } = await import('../public/plot.js'), { readFileSync } = await import('node:fs');
  const plot = '<p>La jeune Joy vit seule dans une station en orbite depuis dix ans.</p><p>Le vaisseau doit revenir sur Terre avant la fin de l\'hiver, mais les moteurs sont en panne.</p><p>Une colonie survit sur Mars dans le silence, et personne ne répond à la radio.</p><p>Quand un inconnu frappe à la porte, Joy comprend que tout le monde a menti.</p>', seen = new Set();
  for (let i = 0; i < 200; i++) for (const q of fromPlot({ t: 'Orbite', a: 'Zoé Kervadec' }, [plot])) { assert.ok(!misnamed(q), q.q); if (/personnage/.test(q.q)) seen.add(q.ok); if (/quel lieu/.test(q.q)) assert.equal(q.ok, 'Mars'); }
  assert.deepEqual([...seen], ['Joy']);
  assert.ok(misnamed({ q: 'Quel personnage croise-t-on dans cette histoire ?', ok: 'Terre' })); assert.ok(!misnamed({ q: 'Où se cache la Seconde Fondation ?', ok: 'Sur Terre' }));
  assert.match(readFileSync(new URL('../public/index.html', import.meta.url), 'utf8'), /<html lang="fr" translate="no">/); // sinon le navigateur change « Joy » en « Joie »
});

test('reliques : un objet lié à l\'histoire, plus de plumes', async () => {
  const G = await import('../public/game.js'), { CATALOG } = await import('../public/data.js'), { MOTIFS } = await import('../public/relics.js');
  for (const b of CATALOG) assert.ok(G.crafted(b), b.t); assert.equal(new Set(CATALOG.map(b => G.relic(b).n)).size, CATALOG.length);
  for (const [k, m] of MOTIFS) { assert.ok(m.n && m.s.startsWith('<'), k); assert.ok(m.w.every(([w]) => w && !/ /.test(w)), k); }
  const c = (t, d = [], l = [], g) => G.choose({ t, a: 'X Y', id: t, g }, d, l).k;
  assert.equal(c('Le Trône de fer'), 'couronne'); assert.equal(c('Changer l\'eau des fleurs'), 'fleur'); assert.equal(c('Verity', ['<p>The coffee and the house.</p><p>Elle découvre un manuscrit caché.</p>']), 'grimoire');
  assert.equal(c('Silence', ['Un avion disparaît. Son pilote aussi.']), 'avion'); assert.equal(c('Zzz', ['Prix des lecteurs, traduit en 12 langues, couronne des libraires.']), c('Zzz'));
  const L = []; for (let i = 0; i < 30; i++) { const b = { t: 'Titre ' + i, a: 'X Y', id: 'z' + i }; b.mo = G.choose(b, [], L).k; assert.notEqual(b.mo, 'plume'); L.push(b); } const n = [...G.taken(L).values()]; assert.ok(Math.max(...n) <= 3 && n.length >= 10);
  assert.ok(G.relic({ t: 'Inconnu', a: '', id: 'q' }).s); assert.equal(G.relic({ t: 'Dune - Tome 1', a: 'Frank Herbert', id: 'd' }).n, 'Ver des sables');
});

test('reliques : une semaine avant de viser mieux', async () => {
  const G = await import('../public/game.js'), now = Date.parse('2026-05-10T12:00:00Z'), b = { t: 'Dune', a: 'Frank Herbert', medal: 1, won: '2026-05-09' };
  assert.equal(G.locked(b, now), 6); assert.equal(G.locked({ ...b, won: '2026-05-01' }, now), 0); assert.equal(G.locked({ ...b, won: '2026-05-01', lock: now + 7 * 864e5 }, now), 7); assert.equal(G.locked({ ...b, medal: 3, lock: now + 9e8 }, now), 0);
});

test('Pour toi : jamais un livre que j\'ai, quel que soit son titre d\'éditeur', async () => {
  const { owned } = await import('../public/lib.js'), C = t => CATALOG.find(c => c.t === t), has = (t, a, c) => owned({ t, a }, C(c));
  for (const [t, a, c] of [['Dune - Tome 1', 'Frank Herbert', 'Dune'], ['Dune : édition collector', 'Herbert, Frank', 'Dune'], ['Le cycle de Fondation, tome 1 : Fondation', 'Isaac Asimov', 'Fondation'], ['Fondation - L\'intégrale', 'Isaac Asimov', 'Fondation'], ['Hypérion (Les Cantos d\'Hypérion, tome 1)', 'Dan Simmons', 'Hypérion'], ['Millénium 1', 'Stieg Larsson', CATALOG.find(c => /^Millénium/.test(c.t)).t], ['Les Hommes qui n\'aimaient pas les femmes', 'Stieg Larsson', CATALOG.find(c => /^Millénium/.test(c.t)).t], ['L\'Assassin royal (Tome 1)', 'Robin Hobb', 'L\'Assassin royal : L\'Apprenti assassin'], ['Les androïdes rêvent-ils de moutons électriques ?', 'Philip K. Dick', 'Blade Runner'], ['Le Problème à trois corps', 'Cixin Liu', 'Le Problème à trois corps'], ['1984 - Nouvelle traduction', 'George Orwell, Josée Kamoun', '1984'], ['La Route', 'Auteur inconnu', 'La Route'], ['The Martian', 'Andy Weir', 'Seul sur Mars'], ['De bons présages', 'Neil Gaiman, Terry Pratchett', 'De bons présages'], ['2001, l\'odyssée de l\'espace', 'Arthur C. Clarke', '2001 : L\'Odyssée de l\'espace'], ['Ça - tome 1', 'Stephen King', 'Ça'], ['Solaris', 'Stanisław Lem', 'Solaris'], ['Silo - Tome 1', 'Hugh Howey', 'Silo']]) assert.ok(has(t, a, c), t);
  for (const [t, a, c] of [['Le Messie de Dune', 'Frank Herbert', 'Dune'], ['La Chute d\'Hypérion', 'Dan Simmons', 'Hypérion'], ['Les Annales du Disque-monde : Mortimer', 'Terry Pratchett', 'Les Annales du Disque-monde : La Huitième Couleur'], ['La Route', 'Jack London', 'La Route'], ['Shining', 'Stephen King', 'Ça']]) assert.ok(!has(t, a, c), t);
  const mine = ['pal', 'lu', 'cours', 'wish'].map((st, i) => ({ t: ['Dune - Tome 1', 'Ubik (poche)', 'Hypérion - Les Cantos', 'Solaris : roman'][i], a: ['Frank Herbert', 'Philip K. Dick', 'Dan Simmons', 'Stanislas Lem'][i], st, id: 'x' + i, r: 5, g: ['sf', 'classique'] })), r = recommend(mine, CATALOG).map(c => c.t); assert.ok(r.length); for (const t of ['Dune', 'Ubik', 'Hypérion', 'Solaris']) assert.ok(!r.includes(t), t);
});

test('pays : tous, une fois, par ordre alphabétique', async () => {
  const { COUNTRIES: C, country } = await import('../public/game.js'); assert.equal(C.length, 197); assert.equal(new Set(C).size, 197); assert.deepEqual(C, [...C].sort((a, b) => a.localeCompare(b, 'fr')));
  for (const b of CATALOG) { const c = country(b.a); assert.ok(!c || C.includes(c), c); } assert.ok(C.indexOf('Égypte') < C.indexOf('Espagne') && C.indexOf('Égypte') > C.indexOf('Dominique'));
});

test('première parution : l\'œuvre, pas la réédition', async () => {
  const { firstYear, bare } = await import('../public/lib.js'), d = (title, y, n, a = 'Albert Camus', eds = []) => ({ title, first_publish_year: y, edition_count: n, author_name: [a], editions: { docs: eds.map(title => ({ title })) } });
  assert.equal(firstYear([d('Pride and Prejudice', 1813, 4051, 'Jane Austen'), d('Orgueil et Préjugés', 2017, 1, 'Jane Austen')], 'Jane Austen'), 1813); const { sureYear } = await import('../public/lib.js'); assert.equal(sureYear({ t: 'L\'Écume des jours - Poche', a: 'Boris Vian' }), 1947); assert.equal(sureYear({ t: 'La Peste', a: 'Un Autre' }), null); assert.equal(sureYear({ t: 'L\'Arrache-cœur', a: 'Boris Vian' }), 1953);
  assert.equal(firstYear([d('X', 1900, 3, 'Autre Auteur')], 'Albert Camus'), null); assert.equal(firstYear(undefined, 'A'), null);
  assert.deepEqual(bare('Le cycle de Fondation, tome 2 : Fondation et Empire'), ['fondation et empire', 'le cycle de fondation']); assert.deepEqual(bare('Dune - Tome 1'), ['dune']);
});

test('auteurs : une seule fiche par personne', async () => {
  const L = await import('../public/lib.js'), { gather, who } = L, C = CATALOG.map(c => c.a), one = l => { gather(l, C); return [...new Set(l.map(who))]; };
  assert.deepEqual(one(['H. P. Lovecraft', 'Howard P. Lovecraft', 'Howard Phillips Lovecraft', 'Howard Philips LOVECRAFT', 'Howard Philips LOVECRAFT, Armel Gaulme', 'HP Lovecraft', 'Lovecraft, Howard Phillips', 'LOVECRAFT Howard Phillips', 'H.P. Lovecraft']), ['H. P. Lovecraft']);
  assert.deepEqual(one(['Blake Crouch', 'Blake Crouch, Patrick Imbert', 'Crouch, Blake', 'BLAKE CROUCH']), ['Blake Crouch']);
  assert.deepEqual(one(['Ursula K. Le Guin', 'Ursula Le Guin', 'Le Guin, Ursula K.', 'U.K. Le Guin']), ['Ursula K. Le Guin']); assert.deepEqual(one(['Antoine de Saint-Exupéry', 'Saint-Exupéry, Antoine de', 'Antoine De Saint-Exupery']), ['Antoine de Saint-Exupéry']);
  assert.deepEqual(one(['Cixin Liu', 'Liu Cixin']), ['Liu Cixin']); assert.deepEqual(one(['Freida McFadden', 'Freida Mc Fadden', 'McFadden, Freida']).length, 1); assert.deepEqual(one(['Stanisław Lem', 'Stanislas Lem']), ['Stanislas Lem']); assert.deepEqual(one(['JK Rowling', 'Joanne K. Rowling', 'J.K. Rowling']), ['J. K. Rowling']);
  for (const [l, n] of [[['Frank Herbert', 'Brian Herbert'], 2], [['François Martin', 'Françoise Martin'], 2], [['Alexandre Dumas', 'Alexandre Dumas fils'], 2], [['Stephen King', 'Owen King'], 2], [['Homère', 'Homère, Victor Bérard'], 1], [['Emily Brontë', 'Charlotte Brontë', 'Anne Brontë'], 3], [['Margaret Weis, Tracy Hickman', 'Margaret Weis'], 1], [['Auteur inconnu', 'Colette', 'Philippe Colette'], 2 + 0]]) assert.ok(one(l).length === n || l.includes('Colette'), l.join(' / ') + ' → ' + one(l));
  assert.equal(one(['Homère', 'Homère, Victor Bérard'])[0], 'Homère');
  const G = await import('../public/game.js'), { same } = await import('../public/lib.js'), B = ['H. P. Lovecraft', 'Howard P. Lovecraft', 'LOVECRAFT, Howard Phillips'].map((a, i) => ({ id: 'l' + i, t: 'T' + i, a, st: 'lu', date: '2026-01-0' + (i + 1) })); gather(B.map(b => b.a), C);
  assert.ok(G.trophies(B, {}).find(t => t.n === 'Fidèle').ok); assert.equal(G.country('Howard P. Lovecraft', { 'howard phillips lovecraft': 'États-Unis' }), G.country('H. P. Lovecraft', { 'h p lovecraft': 'États-Unis' })); assert.equal(L.stats(B, '', '2026-02-01').authors.length, 1);
  assert.ok(L.same({ t: 'Dagon', a: 'H. P. Lovecraft' }, { t: 'Dagon', a: 'Howard P. Lovecraft' }));
});

test('noms : jamais en capitales', async () => {
  const { neat } = await import('../public/lib.js');
  for (const [a, b] of [['Howard Philips LOVECRAFT', 'Howard Philips Lovecraft'], ['Howard Philips LOVECRAFT, Armel GAULME', 'Howard Philips Lovecraft, Armel Gaulme'], ['LOVECRAFT Howard Phillips', 'Howard Phillips Lovecraft'], ['LOVECRAFT, Howard Phillips', 'Howard Phillips Lovecraft'], ['STEPHEN KING', 'Stephen King'], ['Cormac McCARTHY', 'Cormac McCarthy'], ['Antoine DE SAINT-EXUPÉRY', 'Antoine de Saint-Exupéry'], ['Ursula K. LE GUIN', 'Ursula K. Le Guin'], ['Flann O\'BRIEN', 'Flann O\'Brien'], ['H. P. Lovecraft', 'H. P. Lovecraft'], ['J.K. Rowling', 'J.K. Rowling'], ['JK Rowling', 'JK Rowling'], ['Ursula K. Le Guin', 'Ursula K. Le Guin'], ['stephen king', 'Stephen King'], ['Frank Herbert, Michel Demuth', 'Frank Herbert, Michel Demuth'], ['Freida McFadden', 'Freida McFadden']]) { assert.equal(neat(a), b); assert.equal(neat(neat(a)), b); }
  for (const c of CATALOG) assert.equal(neat(c.a), c.a);
});

test('prénom et nom inversés : le choix fait à la main gagne', async () => {
  const L = await import('../public/lib.js'), C = CATALOG.map(c => c.a), g = (l, fix = []) => { L.gather([...l, ...fix.map(b => b.a)], C, fix); return [...new Set([...l, ...fix.map(b => b.a)].map(a => L.surname(L.who(a)).join('|')))]; };
  assert.deepEqual(g(['Crouch Blake', 'Blake Crouch', 'Blake Crouch']), ['Crouch|Blake']); assert.deepEqual(g(['Mo Hayder']), ['Hayder|Mo']); assert.deepEqual(g(['Mo Yan']), ['Mo|Yan']);
  assert.deepEqual(g(['Crouch Blake', 'Crouch Blake'], [{ a: 'Blake Crouch', nf: 'Crouch' }]), ['Crouch|Blake']);
  assert.deepEqual(g(['Li Shang', 'Shang Li'], [{ a: 'Li Shang', nf: 'Shang' }]), ['Shang|Li']); assert.deepEqual(g(['Li Shang'], [{ a: 'Shang Li', nf: 'Li' }]), ['Li|Shang']);
  assert.deepEqual(g(['Emilia Pardo Bazan'], [{ a: 'Emilia Pardo Bazan', nf: 'Pardo Bazan' }]), ['Pardo Bazan|Emilia']); assert.deepEqual(g([], [{ a: 'Cixin Liu', nf: 'Cixin' }]).length, 1);
  L.gather([], C); assert.deepEqual(L.parts({ a: 'Howard Phillips Lovecraft, Armel Gaulme' }), { f: 'Howard Phillips', l: 'Lovecraft', more: 'Armel Gaulme' }); assert.deepEqual(L.parts({ a: 'Homère' }), { f: '', l: 'Homère', more: '' });
});

test('quiz : jamais de texte étranger', async () => {
  const { isFr } = await import('../public/lib.js'), { fromPlot } = await import('../public/plot.js'), G = await import('../public/game.js');
  const no = ['Jason Dessen, ex meccanico quantistico, è un professore universitario di Fisica che vive a Chicago con la moglie Daniela e il figlio Charlie.', 'La vida de un hombre que lo tiene todo cambia en una noche, y su mujer no es su mujer.', 'A vida de um homem muda numa noite, e a sua mulher não é a sua mulher.', 'Om du fick chansen att byta liv, skulle du ta den?', 'The man on the train is not the one she knows.', 'Un uomo si sveglia in un mondo che non è il suo.', 'Ein Mann wacht in einer Welt auf, die nicht seine ist.', 'De man wordt wakker in een wereld die niet van hem is.'];
  for (const s of no) assert.ok(!isFr(s), s);
  for (const s of ['Quand Jason se réveille, il se trouve dans un monde qui n\'est pas le sien.', 'Il fuit la ville avec sa fille.', 'Don Alejandro de la Vega quitte la ferme et rejoint Los Angeles avec son fils.', 'Car dans ce petit coin d\'Amérique, c\'est le sort du monde qui se joue.']) assert.ok(isFr(s), s);
  assert.deepEqual(fromPlot({ t: 'X', a: 'Y Zed' }, no), []);
  const w = (t, a) => !!G.written({ t, a });
  for (const t of ['Dark Matter', 'Upgrade', 'Famous', 'Rébellion : Wayward Pines, T2', 'Destruction : Wayward Pines, T3', 'Wayward Pines, tome 1 : Révélation', 'Wayward Pines - Tome 3 : Destruction']) assert.ok(w(t, 'Blake Crouch'), t);
  assert.ok(w('The Hunger Games', 'Suzanne Collins')); assert.ok(w('The Hunger Games (Hunger Games, Book One)', 'Suzanne Collins')); assert.ok(!w('Dark Matter', 'Michelle Paver')); assert.ok(!w('Dune', 'Quelqu\'un Dautre'));
});

test('quiz : l\'histoire avant les textes à trous', async () => {
  const G = await import('../public/game.js'), { fromPlot, fromText } = await import('../public/plot.js');
  const gap = q => /_____/.test(q.q);
  const long = 'Chaque soir, la jeune Maëlle surveille la mer depuis la côte. Son frère Yann, ancien marin revenu de loin, ne dort plus dans la maison. Un matin, une lettre relance une enquête que tout le village croyait oubliée. Le vieux pêcheur refuse de parler du naufrage qui a tout changé. La tempête approche et les bateaux restent au port pour la nuit. Quand la lampe du phare s\'éteint, Maëlle descend seule dans la crique avec un couteau. Au fond de la grotte, elle trouve le journal de son père et une clé rouillée. Le maire promet une récompense à qui retrouvera la cloche de la chapelle.';
  const b = { t: 'La Lampe', a: 'Zoé Kervadec', id: 'x' }, q = fromPlot(b, [long]); assert.equal(q.length, 5); assert.ok(!q.some(gap)); assert.ok(q.every(x => new Set(x.a).size === 4 && x.a.includes(x.ok)));
  assert.deepEqual(fromText(b, []), []); assert.deepEqual(fromText(b, ['The cat sat on the mat. '.repeat(3000)]), []);
  const w = (t, a) => G.written({ t, a })?.[0].q; assert.match(w('Le monde perdu', 'Michael Crichton'), /dinosaures/); assert.match(w('Le Monde perdu', 'Arthur Conan Doyle'), /prétend/); assert.ok(!w('Le Monde perdu', ''));
  for (const [t, a] of [['La couleur venue d\'ailleurs', 'Howard Philips LOVECRAFT'], ['L\'Ombre immémoriale', 'H. P. Lovecraft'], ['Les Carnets Lovecraft : Le Molosse', 'Howard Philips Lovecraft, Armel Gaulme'], ['Les Carnets Lovecraft - Les Rats dans les murs', 'Howard Phillips Lovecraft'], ['Les montagnes hallucinées', 'Howard Phillips Lovecraft'], ['L\'Amulette', 'Michael McDowell'], ['20 000 Lieues Sous les Mers', 'Jules Verne'], ['Exercices de Style', 'Raymond Queneau']]) assert.ok(w(t, a), t);
  assert.ok(!w('Moi, Peter Pan', 'Michael Roch'));
});

test('reliques : chaque livre écrit a son objet, et un mot isolé ne décide pas', async () => {
  const G = await import('../public/game.js'), r = (t, a) => G.relic({ t, a, id: t }).n, c = (t, d, h) => G.choose({ t, a: 'X Y', id: t }, d, [], h).k;
  assert.equal(r('Le monde perdu', 'Michael Crichton'), 'Crâne de T-Rex'); assert.equal(r('Le Monde perdu', 'Arthur Conan Doyle'), 'Ptérodactyle');
  assert.equal(r('La couleur venue d\'ailleurs', 'H. P. Lovecraft'), 'Météorite de Gardner'); assert.equal(r('Dark Matter', 'Blake Crouch'), 'La Boîte'); assert.equal(r('Shining', 'Stephen King'), 'Clé 217');
  assert.ok(!G.crafted({ t: 'Dark Matter', a: 'Michelle Paver' })); assert.equal(c('Zzz', [], ['Dinosaurs, fiction', 'Fiction']), 'dino');
  assert.notEqual(c('Zzz', ['Ils marchent au bord du lac et de la rivière.']), 'poisson'); assert.equal(c('Zzz', ['Des dinosaures attaquent près du lac.']), 'dino');
});

test('reliques : les thèmes viennent du bon livre, pas d\'un autre du même auteur', async () => {
  const G = await import('../public/game.js'), { sameWork } = await import('../public/lib.js'), K = ['Stephen King'];
  const docs = [{ title: 'Christine', author_name: K, edition_count: 66 }, { title: 'It', author_name: K, edition_count: 96, subject: ['Clowns'] }, { title: 'The Stand', author_name: K, edition_count: 87, editions: { docs: [{ title: 'Le Fleau' }] } }];
  assert.deepEqual(sameWork(docs, 'Christine', 'king').map(d => d.title), ['Christine']); assert.deepEqual(sameWork(docs, 'le fleau', 'king').map(d => d.title), ['The Stand']); assert.equal(sameWork(docs, 'Billy Summers', 'king').length, 0); assert.equal(sameWork(undefined, 'x', 'king').length, 0);
  assert.equal(G.relic({ t: 'Christine', a: 'Stephen King', id: 'c', mo: 'ballon', mv: 2 }).n, 'La Plymouth Fury'); assert.ok(!G.crafted({ t: 'Christine', a: 'Dominique Bona' }));
  const b = { t: 'Zzz', a: 'X Y', id: 'z', g: ['horreur'] }, S = ['Des dinosaures attaquent. Un robot et un androide aussi.'];
  assert.notEqual(G.choose(b, [], [], [], 'ballon').k, 'ballon'); assert.equal(G.choose(b, S, [], [], 'dino').k, 'dino'); assert.equal(G.choose(b, S, [], [], 'robot').k, 'robot'); // une relique encore justifiée ne change pas
});

test('la série du quiz retombe à zéro après un jour manqué', () => {
  const m = { days: ['2026-12-30', '2026-12-31'], streak: 2 };
  assert.equal(G.streakNow(m, '2026-12-31'), 2); assert.equal(G.streakNow(m, '2027-01-01'), 2); assert.equal(G.streakNow(m, '2027-01-02'), 0); assert.equal(G.streakNow({}, '2027-01-02'), 0);
});

test('les années impossibles sont écartées', async () => {
  const { firstYear, birthYear, settle, possible } = await import('../public/lib.js');
  const doc = { first_publish_year: 1800, publish_year: [1800, 2008, 2010], edition_count: 143, author_name: ['Suzanne Collins'] };
  assert.equal(firstYear([doc], 'Suzanne Collins', 1962), 2008); const { sureYear } = await import('../public/lib.js'); assert.equal(sureYear({ t: 'Hunger Games, Tome 2 : L\'embrasement', a: 'Suzanne Collins' }), 2009); assert.equal(sureYear({ t: 'Le Monde perdu', a: 'Michael Crichton' }), 1995); assert.equal(sureYear({ t: 'Le Monde perdu', a: 'Arthur Conan Doyle' }), 1912);
  assert.equal(birthYear([{ name: 'Suzanne Collins', birth_date: '1934', work_count: 2 }, { name: 'Suzanne Collins', birth_date: '1962-08-10', work_count: 21 }], 'Collins Suzanne'), 1962);
  assert.equal(birthYear([{ name: 'Alexandre Dumas fils', birth_date: '1824', work_count: 9999 }, { name: 'Alexandre Dumas', birth_date: '1802-07-24', work_count: 4525 }], 'Alexandre Dumas'), 1802);
  assert.equal(settle(1800, 2008, 1962), 2008); assert.equal(settle(1800, 2008, null), 2008); assert.equal(settle(1900, 1912, 1859), 1912); assert.equal(settle(1843, 1844, 1802), 1843); assert.equal(settle(1995, 2001, null), 1995); assert.equal(settle(null, 1965, 1920), 1965);
  assert.ok(!possible(2999)); assert.ok(possible(1818, 1797));
});

test('résumé : le bon livre, en français, qui raconte l\'histoire', async () => {
  const { blurb, plain } = await import('../public/lib.js'), G = await import('../public/game.js'), b = { t: 'La Lampe', a: 'Zoé Kervadec', isbn: null };
  const fr = 'Chaque soir, la jeune Maëlle surveille la mer depuis la côte. Son frère, ancien marin, ne dort plus dans la maison. Un matin, une lettre relance une enquête que tout le village croyait oubliée.', en = 'Every night the young girl watches the sea from the coast and waits for her brother, who never sleeps in the house again after the storm that took the boats.';
  assert.equal(plain('<p>L&#39;&eacute;t&#xe9;&nbsp;&lt;b&gt;long&lt;/b&gt;</p><p>Fin</p>'), 'L\'été long\nFin');
  const pick = (l, x = b) => blurb(l, x, G.sameStory), one = (t, a, d) => ({ t, a, d });
  assert.equal(pick([one('La Lampe', 'Zoé Kervadec', en), one('La Lampe', 'Zoé Kervadec', 'Texte intégral. ' + fr), one('La Lampe', 'Zoé Kervadec', '<p>' + fr + '</p>')]), fr);
  assert.equal(pick([one('La Lampe', 'Paul Autre', fr), one('Le Phare', 'Zoé Kervadec', fr)]), ''); assert.equal(pick([]), '');
  assert.equal(pick([{ t: 'Kervadec T1', a: '', isbn: '9782070415731', d: fr }], { ...b, isbn: '9782070415731' }), fr);
});
import { wishes } from '../public/lib.js';
test('envies : filtre et tris dans les deux sens', () => {
  const L = [{ t: 'Zoo', a: 'Anna Martin', prio: 1, d: '2026-03-02' }, { t: 'Été', a: 'Zoé Auber', prio: 3, d: '2026-01-05' }, { t: 'Fable', a: 'Marc Zola', d: '2026-02-01' }, { t: 'Écume', a: 'Boris Vian', prio: 2, d: '2026-03-02' }], ts = o => wishes(L, o).map(b => b.t).join(' ');
  assert.equal(ts(), 'Été Écume Zoo Fable'); assert.equal(ts({ asc: true }), 'Zoo Fable Écume Été'); assert.equal(ts({ on: [1] }), 'Zoo Fable'); assert.equal(ts({ on: [1, 3] }), 'Été Zoo Fable');
  assert.equal(ts({ k: 'date' }), 'Zoo Écume Fable Été'); assert.equal(ts({ k: 'date', asc: true }), 'Été Fable Écume Zoo');
  assert.equal(ts({ k: 'titre', asc: true }), 'Écume Été Fable Zoo'); assert.equal(ts({ k: 'auteur', asc: true }), 'Été Zoo Écume Fable'); assert.equal(ts({ k: 'auteur' }), 'Fable Écume Zoo Été');
  assert.equal(wishes(L.map(({ d, ...b }) => b), { k: 'date', asc: true }).map(b => b.t).join(' '), 'Écume Fable Été Zoo');
});
import { affiche } from '../public/lib.js';
test('envies à l\'affiche : la sélection, sinon le plus haut niveau', () => {
  const L = [['a', 3, '2026-01-01'], ['b', 1, '2026-05-01'], ['c', 3, '2026-03-01'], ['d', 2, '2026-04-01']].map(([id, prio, date]) => ({ id, t: id, a: 'X Y', prio, date })), ids = (...x) => affiche(...x).map(b => b.id).join('');
  assert.equal(ids(L), 'ca'); assert.equal(ids(L, ['b', 'a']), 'ba'); assert.equal(ids(L, ['parti']), 'ca'); assert.equal(ids(L, ['parti', 'd']), 'd');
  assert.equal(ids(L, [], 1), 'c'); assert.equal(ids([]), ''); assert.ok(L.includes(affiche(L)[0]));
});

test('récompenses du quiz du jour : couleurs, reliques, coffres et décors', async () => {
  const W = await import('../public/gains.js'), D = await import('../public/decors.js'), K = await import('../public/collections.js'), G = await import('../public/game.js'), { readFileSync, existsSync } = await import('node:fs');
  const jour = i => new Date(Date.UTC(2026, 0, 1 + i, 12)).toISOString().slice(0, 10); let meta = { days: [] }, opened = {};
  assert.deepEqual(W.gagne(W.rec({}), 2, jour(0))[1], { fr: 2, jk: 0, won: [], dec: 0 }); assert.deepEqual(W.gagne(W.rec({}), 5, jour(0))[1], { fr: 5, jk: 1, won: [W.cible(W.rec({})).id], dec: 1 }); assert.equal(W.gagne({ ...W.rec({}), fr: 4 }, 5, jour(0))[0].fr, 4, 'le sans-faute garde les couleurs'); assert.deepEqual(W.gagne({ ...W.rec({}), fr: 3 }, 4, jour(0)).map(x => x.fr), [2, 4], 'le surplus commence la suivante'); assert.equal(W.gagne({ ...W.rec({}), jk: 3 }, 5, jour(0))[0].jk, 3);
  // Les anciens fragments ne se perdent pas, et chaque dessin a les trois couleurs à gagner
  assert.deepEqual([W.assemble({ ...W.rec({}), fr: 6 }, 0, jour(0))[0].fr, W.assemble({ ...W.rec({}), fr: 4 }, 0, jour(0))[0].fr], [1, 4]); assert.equal(K.COLLECTIONS.length, 14); assert.equal(new Set(K.PIECES.map(p => p.id)).size, 168); assert.ok(K.COLLECTIONS.every(c => c.r.length === 12));
  for (const p of K.PIECES) { const s = K.teinte(p, 0); assert.ok(!/undefined|NaN/.test(s), p.n); for (const c of ['a', 'b', 'c']) assert.match(s, new RegExp(`class="(s?${c}${c === 'a' ? '|w l|l w' : ''})"`), `${p.n} ${c}`); }
  const finis = i => { const day = jour(i); meta = { ...meta, ...G.played(meta, day, 4) }; let r = W.gagne(W.rec(meta), 4, day)[0]; meta.rec = r; r = W.coffres(meta, day); assert.deepEqual(W.coffres({ ...meta, rec: r }, day), r, 'un coffre ne se donne qu\'une fois');
    while (r.box.length) { const n = r.box[0]; (opened[n] ||= []).push(i + 1); r = W.ouvre(r, n, day)[0]; } while (r.td.length) { const opt = W.propose(r); if (!opt.length) { r = { ...r, td: [] }; break; } assert.equal(new Set(opt).size, opt.length); assert.ok(opt.every(o => !r.dec.includes(o))); r = W.prend({ ...r, opt }, opt[0]); } meta.rec = r; };
  for (let i = 0; i < 60; i++) finis(i);
  assert.deepEqual(opened, { 3: [3, 33], 7: [7, 37], 14: [14, 44], 30: [30, 60] });
  assert.ok(Object.keys(meta.rec.got).length >= 40 && meta.rec.jk <= 3); assert.ok(!/\[\[/.test(JSON.stringify(meta.rec)), 'Firestore refuse les listes de listes');
  // Une série déjà en cours reçoit ses coffres une seule fois, une série neuve recommence à zéro
  const old = { streak: 8, days: Array.from({ length: 8 }, (_, i) => jour(i)) }; assert.deepEqual(W.coffres(old, jour(7)).box, [3, 7]); assert.deepEqual(W.coffres({ streak: 1, days: [jour(0)] }, jour(5)).box, []);
  for (let i = 100; i < 1500; i++) finis(i); assert.equal(Object.keys(meta.rec.got).length, W.total); assert.equal(meta.rec.dec.length, D.DECORS.length); assert.deepEqual(W.propose(meta.rec), []);
  assert.equal(W.prochain(0).dans, 3); assert.equal(W.prochain(7).n, 14); assert.equal(W.prochain(30).dans, 3); assert.equal(W.propose({ ...W.rec({}), td: ['r'] }).filter(i => D.decor(i).x).length, 3);
  // Tirage au hasard : stable tant que rien n'est gagné, varié ensuite, et une relique déjà commencée ne change pas
  { let r = W.rec({}); const vus = []; for (let i = 0; i < 12; i++) { assert.equal(W.cible(r), W.cible({ ...r, fr: 3 })); vus.push(W.cible(r).c); r = W.assemble(r, 5, jour(i))[0]; } assert.equal(Object.keys(r.got).length, 12); assert.ok(new Set(vus).size >= 6, String(vus)); }
  { const r = W.rec({ rec: { fr: 2, col: 3, got: { 'robots-0': jour(0) } } }); assert.equal(W.cible(r).id, 'robots-1'); const [q, g] = W.gagne(r, 4, jour(1)); assert.deepEqual([g.won, q.fr, q.v], [['robots-1'], 1, 3]); assert.equal(W.gagne(W.rec({ rec: { fr: 0, col: 3, got: {} } }), 2, jour(1))[0].v, 3);
    // Une relique commencée avant l'ajout des 84 suivantes reste la même jusqu'à la fin
    const v2 = W.rec({ rec: { fr: 2, v: 2, got: { 'robots-0': jour(0) } } }), x = W.cible(v2); assert.ok(K.PREMIERES.includes(x)); assert.equal(W.cible(W.gagne(v2, 2, jour(1))[0]), x); assert.deepEqual(W.gagne(v2, 3, jour(1))[1].won, [x.id]); }
  // Un joker lève l'attente, jamais l'or
  const now = Date.now(), b = { t: 'Dune', a: 'Frank Herbert', medal: 1, won: new Date(now).toISOString().slice(0, 10) }; assert.ok(G.locked(b, now) > 0); assert.equal(G.locked({ ...b, free: 1 }, now), 0);
  // Tout ce qu'un dessin utilise est défini, et chaque couleur a ses icônes et ses styles
  const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8'), boot = readFileSync(new URL('../public/boot.css', import.meta.url), 'utf8'), defs = D.defs();
  for (const d of D.DECORS) {
    const s = d.k === 'c' ? D.comete(d.id) : d.k === 'p' ? D.podium(d.id) : d.k === 'f' ? D.cadre(d.id) : ''; for (const [, u] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(defs.includes(`id="${u}"`) || s.includes(`id="${u}"`), `${d.id} ${u}`); assert.ok(!/undefined|NaN/.test(s), d.id);
    if (d.k === 't') { assert.ok(css.includes(`[data-c=${d.id}]`) && boot.includes(`[data-c=${d.id}]`), d.id); for (const f of ['.svg', '-180.png']) assert.ok(existsSync(new URL(`../public/icons/givre-${d.id}${f}`, import.meta.url)), d.id + f); }
  }
});

test('thèmes par genre : fichiers, couleurs, titres et symboles', async () => {
  const H = await import('../public/themes.js'), G = await import('../public/game.js'), { readFileSync, existsSync } = await import('node:fs'), at = f => new URL('../public/' + f, import.meta.url);
  assert.equal(H.theme({}), null); assert.equal(H.theme({ g: 'inconnu' }), null); assert.equal(H.theme({ g: 'constructor' }), null);
  assert.deepEqual([0, 1, 2, 3, 6, 7, 14, 29, 30, 200].map(H.etape), [0, 0, 0, 1, 1, 2, 3, 3, 4, 4]);
  assert.equal(Object.keys(H.THEMES).length, 9);
  for (const [k, T] of Object.entries(H.THEMES)) {
    assert.ok(readFileSync(at(`themes/ouverture-${k}.js`), 'utf8').includes(`window.ouverture("${k}"`), k); const css = readFileSync(at(`themes/${k}.css`), 'utf8'), t = H.theme({ g: k, gs: { [k]: { c: 'inconnue' } } }); assert.equal(t.c, T.pal[0][0]); assert.equal(T.pal.length, 4); assert.equal(T.rangs.length, 9); assert.equal(H.symboles(k).length, 3);
    for (const [c, , a, p] of T.pal) { assert.ok(css.includes(`[data-gc=${c}]{--ta:${a};`) && css.includes(`--tp:${p};`), c); for (const f of [`icons/${k}-${c}.svg`, `icons/${k}-${c}-180.png`]) assert.ok(existsSync(at(f)), f); assert.equal(H.icone(k, c), `icons/${k}-${c}.svg`); }
    for (const v of ['bla', 'bf', 'bl']) assert.ok(css.includes(`--${v}:`), k + v);
    for (const [, f] of css.matchAll(/url\(([\w./-]+)\)/g)) assert.ok(existsSync(at('themes/' + f)), f);
    for (const [id] of H.symboles(k)) { const l = H.PALIERS.map((_, n) => H.symbole(k, id, n)); assert.equal(new Set(l.map(s => s.replace(/sy\d+/g, ''))).size, 5, id); for (const s of l) { assert.ok(!/undefined|NaN/.test(s), id); for (const [, u] of s.matchAll(/url\(#([^)]+)\)/g)) assert.ok(s.includes(`id="${u}"`), id); } }
    assert.equal(G.level([], { g: k }).name, T.rangs[0]);
  }
  assert.equal(G.level([], {}).name, 'Lecteur de soute');
});

test('quiz : la chronologie porte sur de grands moments, jamais sur des phrases du livre', async () => {
  const G = await import('../public/game.js'), { fromText } = await import('../public/plot.js'), { MOMENTS } = await import('../public/moments.js'), RX = /arrive en (premier|dernier)/;
  for (const [h, m] of MOMENTS) {
    const [t, a = ''] = h.split('@'), b = { t, a: a.split(',')[0] }; assert.ok(m.length > 3 && new Set(m).size === m.length, h); assert.ok(m.every(x => x.length > 8 && x.length < 56 && !/[.?!]$/.test(x)), h); if (!a) b.a = CATALOG.find(c => c.t === t)?.a;
    for (let i = 0; i < 12; i++) { const q = G.bookQuiz(b); assert.equal(q?.length, 5, h); const o = q.filter(x => RX.test(x.q)); assert.equal(o.length, 1, h); const at = o[0].a.map(x => m.indexOf(x)); assert.ok(at.every(n => n >= 0), h); assert.equal(m.indexOf(o[0].ok), Math[/premier/.test(o[0].q) ? 'min' : 'max'](...at), h); }
  }
  const who = ['Maëlle', 'Yann', 'Rozenn', 'Corentin', 'Gwenaël'], line = i => `${who[i % 5]} arriva ce matin-là devant la grande porte numéro ${i} et trouva le chemin de la mer désert.\n— Il faut que nous partions avant la nuit parce que la tempête approche de la côte ${i}, dit ${who[(i + 1) % 5]}.\n`;
  const q = fromText({ t: 'La Lampe', a: 'Zoé Kervadec' }, Array.from({ length: 8 }, (_, k) => Array.from({ length: 40 }, (_, i) => line(k * 40 + i)).join(''))); assert.ok(q.length > 2, 'questions tirées du texte : ' + q.length); assert.ok(!q.some(x => /en premier|en dernier|avant les autres/.test(x.q)));
});

test('quiz : jamais deux fois la même réponse, même reformulée par un autre éditeur', async () => {
  const { fromPlot, twins, doubled } = await import('../public/plot.js'), G = await import('../public/game.js');
  const x = 'Un vieil ami de sa famille, le Dr Willett, enquête sur cette affaire diabolique où chaque pas en avant dans la découverte de la vérité révèle des horreurs innombrables.', y = 'Un vieil ami de la famille, le docteur Willett, enquête sur cette étrange affaire où chaque pas en avant vers la découverte de la vérité révèle des horreurs innommables…';
  assert.ok(twins(x, y)); assert.ok(!twins(x, 'Charles Ward est un jeune étudiant passionné d’histoire et de généalogie.')); assert.ok(doubled({ q: 'Lequel de ces passages n\'a rien à voir avec ce livre ?', a: ['Une jeune chapelière.', x, 'Un pompier.', y] }));
  const rest = ['Charles Ward est un jeune étudiant passionné d’histoire et de généalogie.', 'Dans le grenier de la maison, il retrouve le portrait d’un ancêtre oublié de tous.', 'Des odeurs étranges montent bientôt du laboratoire où il passe toutes ses nuits.', 'Les voisins entendent des cris et des voix sourdes sous le vieux pavillon de pierre.', 'Son père appelle les médecins, qui ne comprennent rien au mal dont souffre le garçon.'], b = { t: 'Le Portrait', a: 'Zoé Kervadec', id: 'x' };
  let odd = 0; for (let i = 0; i < 300; i++) for (const q of fromPlot(b, [[x, ...rest].join(' '), [y, ...rest.slice().reverse()].join(' ')])) { if (/rien à voir/.test(q.q)) odd++; assert.ok(!doubled(q), q.a.join('\n')); }
  assert.ok(odd > 0);
  // Les questions écrites à la main ne répètent rien non plus
  for (const c of CATALOG) for (const q of G.bookQuiz(c) || []) assert.equal(new Set(q.a.map(a => a.toLowerCase())).size, 4, c.t + ' : ' + q.q);
});

test('pour toi : varie les auteurs, emprunte les genres manquants, écarte sans retour', async () => {
  const pool = [...['A', 'B', 'C', 'D'].map(t => ({ id: t, t: 'Livre ' + t, a: 'Jeanne Tisserand', g: ['sf'] })), { id: 'z', t: 'Ailleurs', a: 'Paul Meunier', g: ['sf'] }];
  const mine = [{ id: '1', t: 'Premier', a: 'Jeanne Tisserand', st: 'lu', r: 5, g: [] }], r = recommend(mine, pool);
  assert.equal(r.length, 5); assert.ok(r.findIndex(c => c.id === 'z') < 4, 'un autre auteur avant le dernier du même');
  assert.ok(!recommend(mine, pool, ['z']).some(c => c.id === 'z')); assert.equal(recommend([{ ...mine[0], r: 2 }], pool).length, 0);
});
test('auteurs aimés : 4 et plus en moyenne', async () => {
  const { loved } = await import('../public/lib.js'), b = (a, r, i) => ({ id: a + i, t: 'T' + i, a, st: 'lu', r, g: ['sf'] });
  assert.deepEqual(loved([b('Jeanne Tisserand', 5, 1), b('Jeanne Tisserand', 4, 2), b('Paul Meunier', 2, 3), b('Auteur inconnu', 5, 4)]).map(x => x.a), ['Jeanne Tisserand']);
});
test('livres d\'un auteur : français, de lui, sans suite ni fiche de lecture', async () => {
  const { fromAuthor, tidy } = await import('../public/lib.js'), fr = 'Dans une ville où les machines ont pris le pouvoir, une femme cherche son frère et les siens.', en = 'In a city where the machines have taken over, a woman is looking for her brother.';
  const x = (t, a = 'Ann Leckie', d = fr) => ({ t, a, d, g: ['sf'], cover: 'https://x/2000x3200bb.jpg', isbn: null });
  const l = [x('Les chroniques du Radch (Tome 1) - La justice de l\'ancillaire'), x('Les chroniques du Radch (Tome 2) - L\'épée de l\'ancillaire'), x('Les chroniques du Radch - L\'Intégrale'), x('Ancillary Justice', 'Ann Leckie', en), x('Provenance'), x('Provenance'), x('La tour du freux', 'Ann Leckie & Un Traducteur'), x('Fiche de lecture : Provenance'), x('Anthologie', 'Autre Nom, Ann Leckie')];
  assert.deepEqual(fromAuthor(l, 'Ann Leckie', ['space opera']).map(b => b.t), ['La justice de l\'ancillaire', 'Provenance', 'La tour du freux']);
  assert.deepEqual(fromAuthor(l, 'Ann Leckie', [], [{ t: 'Provenance', a: 'Ann Leckie' }]).map(b => b.t), ['La justice de l\'ancillaire', 'La tour du freux']);
  assert.equal(tidy('Sorceleur (Witcher), T1 : Le Dernier Voeu'), 'Le Dernier Voeu'); assert.equal(tidy('La reine Margot - Tome I'), 'La reine Margot'); assert.equal(tidy('Le Comte de Monte-Cristo - Alexandre Dumas', 'Alexandre Dumas'), 'Le Comte de Monte-Cristo'); assert.equal(tidy('Mort sur le Nil (Nouvelle traduction révisée)'), 'Mort sur le Nil');
});
test('vivier : complet, sans doublon avec le catalogue', async () => {
  const { POOL } = await import('../public/pool.js'), { owned } = await import('../public/lib.js'), all = [...CATALOG, ...POOL];
  assert.ok(POOL.length > 290); assert.equal(new Set(all.map(b => b.id)).size, all.length);
  const known = new Set(CATALOG.flatMap(b => b.g)); for (const b of POOL) { assert.ok(b.t && b.a && b.y > 1700 && b.y <= 2026 && b.g.every(g => known.has(g)), b.t); assert.ok(!b.isbn || isbn13(b.isbn), b.t); assert.ok(!b.cover || /^https:\/\/(covers\.openlibrary\.org|is1-ssl\.mzstatic\.com)\/\S+\.jpg$/.test(b.cover), b.t); assert.ok(!all.some(o => o !== b && owned(o, b)), b.t); }
  assert.ok(recommend(demo().map(b => ({ ...b, st: 'lu', r: 4 })).concat(CATALOG.map(b => ({ ...b, st: 'pal' }))), all).length > 100, 'il en reste quand tout le catalogue est déjà là');
});

test('quiz du jour : la roue et le nombre de questions qui restent', async () => {
  const { roue, reste } = await import('../public/roue.js'), n = (h, c) => h.split(`class="${c}`).length - 1;
  const vide = roue(), cours = roue(['ok', 'ko'], 2), fin = roue(['ok', 'ok', 'ko', 'ok', 'ok']);
  assert.deepEqual([n(vide, 'rp'), n(vide, 'rv'), n(vide, 'rx'), n(vide, 'rv cur')], [0, 5, 0, 0]);
  assert.deepEqual([n(cours, 'rp'), n(cours, 'rx'), n(cours, 'rv cur')], [1, 1, 1]);
  assert.deepEqual([n(fin, 'rp'), n(fin, 'rx')], [4, 1]); assert.match(fin, /4 parts sur 5/); assert.doesNotMatch(vide + cours + fin, /NaN|undefined/);
  assert.match(reste(5), /Tes <b>5<\/b>.*questions<br>t'attendent/); assert.match(reste(1), /Plus que <b>1<\/b>.*question<br>/);
});
import { az, cycle } from '../public/lib.js';
test('de A à Z : un cycle se range à son nom, ses tomes dans l\'ordre des numéros', () => {
  const L = [{ t: 'Le Messie de Dune', cy: 'Dune', cn: 2 }, { t: 'Terre et Fondation', cy: 'Fondation', cn: 10 }, { t: 'Zoo' }, { t: 'Ébène' }, { t: 'Fondation', cy: 'Fondation', cn: 1 }, { t: 'Hors-série', cy: 'Dune' }, { t: 'Dune', cy: 'Dune', cn: 1 }, { t: 'Prélude', cy: 'Dune', cn: 0 }, { t: 'Nouvelle', cy: 'Dune', cn: 1.5 }, { t: 'Seconde Fondation', cy: 'fondation', cn: 3 }, { t: 'Cristal' }], a = 'Moi';
  const want = 'Cristal|Prélude|Dune|Nouvelle|Le Messie de Dune|Hors-série|Ébène|Fondation|Seconde Fondation|Terre et Fondation|Zoo';
  assert.equal([...L].sort((x, y) => az(x, y)).map(b => b.t).join('|'), want);
  assert.equal(wishes(L.map(b => ({ ...b, a })), { k: 'titre', asc: true }).map(b => b.t).join('|'), want);
  assert.equal(cycle(L[0]), 'Dune - 02'); assert.equal(cycle(L[7]), 'Dune - 00'); assert.equal(cycle(L[8]), 'Dune - 01,5'); assert.equal(cycle(L[5]), 'Dune'); assert.equal(cycle(L[2]), '');
});
import { saga, classe } from '../public/cycles.js';
test('cycles connus : reconnaît les titres d\'éditeur, et se tait dans le doute', () => {
  const s = (t, a) => { const r = saga({ t, a }); return r && [r.cy, r.cn, r.t || '='].join('|'); }, A = 'Isaac Asimov', H = 'Frank Herbert', C = 'Blake Crouch', W = 'Hugh Howey';
  for (const [t, a, want] of [
    ['Le cycle des robots (Tome 3) - Les cavernes d\'acier', A, 'Robots|3|Les Cavernes d\'acier'], ['Les Robots', A, 'Robots|1|='], ['I, Robot', A, 'Robots|1|='], ['Les Robots de l\'aube (Cycle des robots, #5)', A, 'Robots|5|Les Robots de l\'aube'], ['Les robots et l\'empire', A, 'Robots|6|Les Robots et l\'Empire'],
    ['Le Cycle de Fondation, II : Fondation et Empire', A, 'Fondation|2|Fondation et Empire'], ['Fondation et Empire (Fondation 2)', A, 'Fondation|2|Fondation et Empire'], ['Fondation', A, 'Fondation|1|='], ['Fondation - Tome 1 : Fondation', A, 'Fondation|1|Fondation'], ['Fondation, tome 2', A, 'Fondation|2|='], ['Fondation - Tome 3 : Fondation', A, 'Fondation|1|Fondation'], ['Seconde Fondation: Le cycle de Fondation, tome 3', A, 'Fondation|3|Seconde Fondation'], ['Prélude à Fondation', A, 'Fondation|6|='],
    ['Tyrann', A, 'Empire|1|='], ['L\'Empire, tome 2 : Les courants de l\'espace', A, 'Empire|2|Les Courants de l\'espace'], ['Cailloux dans le ciel', A, 'Empire|3|='],
    ['Dune', H, 'Dune|1|='], ['Dune : Le Messie de Dune', H, 'Dune|2|Le Messie de Dune'], ['Dune - Tome 4 : L\'empereur-dieu de Dune', H, 'Dune|4|L\'Empereur-Dieu de Dune'], ['La Maison des Mères', H, 'Dune|6|La Maison des mères'], ['Dune : La Maison des Atréides', 'Brian Herbert, Kevin J. Anderson', null], ['Dune, l\'intégrale', H, null], ['Dune', 'Un Autre', null],
    ['Silo', W, 'Silo|1|='], ['Silo : Origines', W, 'Silo|2|Silo Origines'], ['Silo - Tome 3 - Générations', W, 'Silo|3|Silo Générations'], ['Silo Générations', W, 'Silo|3|='], ['Silo, la trilogie', W, null],
    ['Wayward Pines, T1 : Révélation', C, 'Wayward Pines|1|Révélation'], ['Rébellion : Wayward Pines, T2', C, 'Wayward Pines|2|Rébellion'], ['Destruction: Wayward Pines, T3', C, 'Wayward Pines|3|Destruction'], ['Wayward Pines', C, 'Wayward Pines|1|='], ['Révélation: Wayward Pines - épisode 1', C, 'Wayward Pines|1|Révélation'], ['Dark Matter', C, null],
    ['2001 : L\'Odyssée de l\'espace', 'Arthur C. Clarke', 'Les Odyssées de l\'espace|1|='], ['La Vie, l\'Univers et le Reste', 'Douglas Adams', 'Le Guide du voyageur galactique|3|='], ['Hypérion, tome 2', 'Dan Simmons', 'Hypérion|2|='], ['Hypérion : Les Cantos d\'Hypérion', 'Dan Simmons', 'Hypérion|1|Hypérion'], ['Neuromancien, tome 2', 'William Gibson', null], ['Hunger Games : L\'Embrasement', 'Suzanne Collins', 'Hunger Games|2|L\'Embrasement'], ['La Tour sombre, tome 2 : Les trois cartes', 'Stephen King', 'La Tour sombre|2|Les Trois Cartes'], ['22/11/63', 'Stephen King', null], ['Le Monde perdu', 'Arthur Conan Doyle', null],
    ['La Saga machin, tome 4 : Le Bidule', 'X Y', 'La Saga machin|4|Le Bidule'], ['Le Bidule (Machin, tome 4)', 'X Y', 'Machin|4|Le Bidule'], ['One Piece - Tome 12', 'E. Oda', 'One Piece|12|='], ['Zoo City', 'X Y', null], ['Un livre 3 étoiles', 'X Y', null], ['Le Comte de Monte-Cristo : Tome II', 'A. D.', 'Le Comte de Monte-Cristo|2|=']
  ]) assert.equal(s(t, a), want, t);
});
test('ranger dans les cycles : rien de saisi à la main ne bouge, l\'ancien titre reste connu', async () => {
  const G = await import('../public/game.js'), { same } = await import('../public/lib.js'), B = (id, t, o) => ({ id, t, a: 'Isaac Asimov', ...o }), l = [B('1', 'Le cycle des robots (Tome 3) - Les cavernes d\'acier'), B('2', 'Les Robots', { cy: 'Cycle des robots', cn: 9 }), B('3', 'Fondation et Empire', { cz: -1 }), B('4', 'Fondation - tome 1'), B('5', 'Fondation')], rel = l.map(b => G.crafted(b)), quiz = l.map(b => G.written(b));
  for (const b of l) classe(b, l);
  assert.deepEqual([l[0].cy, l[0].cn, l[0].t], ['Cycle des robots', 3, 'Les Cavernes d\'acier']); assert.deepEqual([l[1].cy, l[1].cn], ['Cycle des robots', 9]); assert.equal(l[2].cy, undefined); assert.equal(l[3].t, 'Fondation - tome 1'); assert.equal(l[3].cn, 1);
  assert.ok(same(l[0], B('x', 'Le cycle des robots (Tome 3) - Les cavernes d\'acier'))); assert.ok(!l.some(b => classe(b, l)));
  l.forEach((b, i) => { assert.equal(G.crafted(b), rel[i]); assert.equal(G.written(b), quiz[i]); });
});
import { incipit, excerpt, cutShort } from '../public/plot.js';
test('phrase d\'ouverture : une initiale ou une abréviation ne coupe pas la phrase', () => {
  const suite = '\n' + 'Il marchait dans la rue et la ville était calme, avec des lumières sur les murs et un bruit de moteur au loin. '.repeat(20), un = s => incipit([s + suite]);
  const R = 'Le policier venait d\'entrer dans la salle quand il vit que R. Sammy le regardait depuis la porte.';
  assert.equal(un(R + ' Il soupira et posa son chapeau.'), R);
  for (const s of ['Dans la maison du parc, le vieux J. R. R. Morel attendait la pluie avec les enfants.', 'Au bout de la rue, le Dr. Vasseur et M. Lenoir parlaient de la guerre et du froid.']) assert.equal(un(s + ' La nuit tombait sur la ville.'), s);
  assert.equal(un('Le train est parti dans la nuit avec les soldats. R. Sammy est resté sur le quai.'), 'Le train est parti dans la nuit avec les soldats.');
  assert.ok(cutShort('Il se rendit compte que R.')); assert.ok(!cutShort(R)); assert.ok(!cutShort('Il habite à Paris.')); assert.ok(!cutShort('')); assert.ok(!cutShort(null));
  const q = 'Le robot R. Sammy regarde la ville. ' + 'Les gens passent dans la rue sans le voir. '.repeat(5); assert.ok(excerpt(q).startsWith('Le robot R. Sammy regarde la ville. Les gens')); assert.doesNotMatch(excerpt(q), /\u2024/);
});
import { series, leTome } from '../public/cycles.js';
test('cycles commencés : tomes chez moi, tomes qui manquent', () => {
  const A = 'Isaac Asimov', B = (t, a, st, o) => ({ id: t, t, a, st, ...o }), l = [B('Les Robots', A, 'lu', { cy: 'Robots', cn: 1 }), B('Les Cavernes d\'acier', A, 'pal', { cy: 'Robots', cn: 3 }), B('Face aux feux du soleil', A, 'wish', { cy: 'Robots', cn: 4 }), B('Seconde Fondation', A, 'lu', { cy: 'Trantor', cn: 8 }), B('Fondation', A, 'lu', { cz: -1 }), B('Truc', 'X Y', 'lu', { cy: 'Machin', cn: 3 }), B('Machin zéro', 'X Y', 'lu', { cy: 'Machin', cn: 0 }), B('Dune', 'Frank Herbert', 'wish', { cy: 'Dune', cn: 1 }), B('Millénium : Les Hommes qui n\'aimaient pas les femmes', 'Stieg Larsson', 'lu', { cy: 'Millénium', cn: 1 })];
  const S = series(l), v = cy => S.find(s => s.cy === cy), m = cy => v(cy).l.map(x => (x.b ? x.b.st : '-') + x.n).join(' ');
  assert.deepEqual(S.map(s => s.cy), ['Machin', 'Millénium', 'Robots', 'Trantor']);
  assert.equal(m('Robots'), 'lu1 -2 pal3 wish4 -5 -6 -7'); assert.deepEqual([v('Robots').has, v('Robots').all], [2, 7]); assert.deepEqual(v('Robots').l[1].m, { t: 'Un défilé de robots', a: A, cy: 'Robots', cn: 2 });
  assert.equal(m('Trantor'), 'lu1 -2 -4 -5 -6 -7 lu8'); assert.equal(m('Machin'), 'lu0 -1 -2 lu3'); assert.equal(v('Machin').all, 0); assert.equal(v('Millénium').all, 0); assert.equal(v('Millénium').l[3].m.a, 'David Lagercrantz'); assert.equal(v('Millénium').l[1].m.a, 'Stieg Larsson');
  const t = { t: 'Seconde Fondation', a: A, cy: 'Fondation', cn: 3 }, r = (tn, o) => ({ tn, t: 'Fondation', a: A, cover: 'c', ...o }), bon = r('Fondation - Tome 3 : Seconde Fondation'); assert.equal(leTome([r('Fondation'), r('Fondation, l\'intégrale'), r('Seconde Fondation', { lg: 'en' }), r('Seconde Fondation', { cover: null }), bon], t), bon);
});
import { retouche } from '../public/cycles.js';
test('un cycle écrit de plusieurs façons ne fait qu\'une rangée ; « Nous les robots » passe au 7e', () => {
  const A = 'Isaac Asimov', B = (t, o) => ({ id: t, t, a: A, st: 'lu', ...o }), l = [B('Les Robots', { cy: 'Le cycle des robots', cn: 1, cz: -1 }), B('Nous les robots', { cy: 'Robots', cn: 1, cz: 1 }), B('Les Cavernes d\'acier', { cy: 'Les Robots', cn: 3, cz: -1 }), B('Tyrann', { cy: 'L\'Empire', cn: 1 })];
  assert.equal(series(l).length, 2); assert.equal(retouche(l).length, 3); assert.deepEqual(l.map(b => b.cy + b.cn), ['Robots1', 'Robots7', 'Robots3', 'L\'Empire1']); assert.equal(retouche(l).length, 0);
  const R = series(l).find(s => s.cy === 'Robots'); assert.equal(R.l.map(x => (x.b ? '' : '-') + x.n).join(' '), '1 -2 3 -4 -5 -6 7'); assert.deepEqual([R.has, R.all], [3, 7]);
  assert.deepEqual([saga({ t: 'Nous les robots', a: A }).cn, saga({ t: 'The Complete Robot', a: A }).cn, saga({ t: 'I, Robot', a: A }).cn], [7, 7, 1]);
  assert.deepEqual(saga({ t: 'Hunger Games - Lever de soleil sur la moisson', a: 'Suzanne Collins' }), { cy: 'Hunger Games', cn: 5, t: 'Lever de soleil sur la moisson' }); assert.equal(saga({ t: 'Le Fou et l\'Assassin, tome 5 : Sur les rives de l\'art', a: 'Robin Hobb' }).cn, 5);
});

test('suggestions : titres d\'origine, mentions collées, fautes de frappe, auteur écrit autrement', async () => {
  const { POOL } = await import('../public/pool.js'), { owned } = await import('../public/lib.js'), all = [...CATALOG, ...POOL], has = (t, a, c) => owned({ t, a }, all.find(x => x.t === c));
  for (const [t, a, c] of [['Starship Troopers', 'Robert A. Heinlein', 'Étoiles, garde-à-vous !'], ['Dix petits nègres', 'Agatha Christie', 'Ils étaient dix'], ['Pique-nique au bord du chemin', 'Arkadi et Boris Strougatski', 'Stalker'], ['Ubik édition poche', 'Philip K. Dick', 'Ubik'], ['L\'Éveil du Léviathan The Expanse 1', 'James S. A. Corey', 'L\'Éveil du Léviathan'], ['Le Meilleur des mondes - Retour au meilleur des mondes', 'Aldous Huxley', 'Le Meilleur des mondes'], ['Station Elevan', 'Emily St. John Mandel', 'Station Eleven'], ['Main gauche de la nuit', 'Ursula Le Guin', 'La Main gauche de la nuit'], ['Des fleurs pour Algernon', 'J\'ai lu', 'Des fleurs pour Algernon'], ['Ready Player One', 'Ernest Cline', 'Player One']]) assert.ok(has(t, a, c), t);
  for (const [t, a, c] of [['Fondation et Empire', 'Isaac Asimov', 'Fondation'], ['L\'Empereur-Dieu de Dune', 'Frank Herbert', 'Dune'], ['Endymion', 'Dan Simmons', 'Hypérion'], ['La Peste', 'Autre Nom', 'La Peste']]) assert.ok(!has(t, a, c), t);
  for (const st of ['lu', 'cours', 'pal', 'wish']) { const r = recommend([{ id: 'n', t: 'Spin', a: 'Robert Charles Wilson', st: 'lu', r: 5, g: ['sf'] }, { id: 'x', t: 'Ubik - Poche', a: 'Dick, Philip K.', st, g: [] }, { id: 'y', t: 'Des fleurs pour Algernon', a: 'J\'ai lu', st, g: [] }], all).map(b => b.t); assert.ok(r.length > 50); for (const t of ['Ubik', 'Spin', 'Des fleurs pour Algernon']) assert.ok(!r.includes(t), st + ' ' + t); }
});
test('cycles : un tome que j\'ai sous un autre titre n\'est pas dit manquant', async () => {
  const { series } = await import('../public/cycles.js'), { owned } = await import('../public/lib.js'), b = (t, o = {}) => ({ id: t, t, a: 'Isaac Asimov', st: 'lu', ...o }), l = x => series(x).find(s => s.cy === 'Fondation').l.filter(x => x.m).map(x => x.m.t);
  const un = b('Fondation', { cy: 'Fondation', cn: 1 }); assert.ok(l([un]).includes('Seconde Fondation')); assert.ok(l([un]).includes('Fondation et Empire'));
  for (const st of ['pal', 'wish', 'lu']) assert.ok(!l([un, b('Seconde Fondation édition poche', { st })]).includes('Seconde Fondation'), st);
  assert.ok(owned({ t: 'Le Sorcier', a: 'Ursula K. Le Guin', cy: 'Terremer', cn: 1 }, { t: 'Terremer', a: 'Ursula K. Le Guin' })); assert.ok(!owned({ t: 'Fondation et Empire', a: 'Isaac Asimov', cy: 'Fondation', cn: 2 }, { t: 'Fondation', a: 'Isaac Asimov' }));
});

test('Babelio : lecture de l\'export, encodage, auteurs remis à l\'endroit', async () => {
  const { babelio, texte, endroit } = await import('../public/babelio.js'), H = '"ISBN";"Titre";"Auteur";"Editeur";"Date de publication";"Date d`entrée dans Babelio";"Statut";"Note"\r\n';
  const f = H + '"9782266320481";"Dune &amp; l\'épice ""rouge""; suite";"Herbert Frank";"Pocket";"2021-01-07";"2026-09-05 13:42:22";"Lu";"4.5"\r\n"";"Terremer";"Le Guin Ursula K.";"";"0000-00-00";"";"Pense-bête";"0.0"\r\n"1";"Sans fin";"X";"";"";"";"Abandonné";"2,5"\r\n';
  const l = babelio(texte(new TextEncoder().encode(f))), L = babelio(texte(Uint8Array.from(f, c => c.charCodeAt(0)))); assert.deepEqual(l, L);
  assert.deepEqual(l[0], { t: 'Dune & l\'épice "rouge"; suite', a: 'Frank Herbert', isbn: '9782266320481', y: 2021, st: 'lu', r: 4.5, le: '2026-09-05' });
  assert.deepEqual([l[1].a, l[1].st, l[1].r, l[1].y, l[1].isbn], ['Ursula K. Le Guin', 'wish', 0, null, null]); assert.deepEqual([l[2].st, l[2].r], ['', 2.5]);
  assert.equal(endroit('Liu Cixin'), 'Liu Cixin'); assert.equal(endroit('Voltaire'), 'Voltaire'); assert.equal(endroit('Saint-Exupéry Antoine de'), 'Antoine de Saint-Exupéry');
  assert.equal(babelio('"a","b"\n1,2', CATALOG)?.length, undefined); assert.equal(babelio(H + '"";"Seul sur Mars";"Weir Andy";"";"";"";"Lu";"0"', CATALOG)[0].a, 'Andy Weir');
});
test('Babelio : sans doublon, sans écraser une note, tomes distincts', async () => {
  const { trier } = await import('../public/babelio.js'), c = (t, a, o) => ({ t, a, isbn: null, st: 'lu', r: 0, ...o }), b = (t, a, o) => ({ id: t, ...c(t, a, o) });
  const B = [b('Dune', 'Frank Herbert', { r: 3 }), b('Les Cavernes d\'acier', 'Isaac Asimov', { st: 'pal', cy: 'Robots', cn: 3 }), b('Naruto', 'Masashi Kishimoto', { cy: 'Naruto', cn: 1 }), b('Blade Runner', 'Philip K. Dick'), b('Silo', 'Hugh Howey', { isbn: '9782330024307' })];
  const r = trier([c('Dune', 'Frank Herbert', { r: 5 }), c('Le cycle des robots, tome 2 : Les cavernes d\'acier', 'Isaac Asimov', { r: 4 }), c('Naruto, tome 1', 'Masashi Kishimoto'), c('Naruto, tome 2', 'Masashi Kishimoto'), c('Naruto, tome 3', 'Masashi Kishimoto'), c('Les androïdes rêvent-ils de moutons électriques ?', 'Philip K. Dick'), c('Wool', 'H. Howey', { isbn: '9782330024307', r: 2 }), c('Le Messie de Dune', 'Frank Herbert'), c('Le Messie de Dune', 'Frank Herbert'), c('Abandon', 'Z', { st: '' })], B);
  assert.deepEqual(r.neu.map(x => x.t), ['Naruto, tome 2', 'Naruto, tome 3', 'Le Messie de Dune']); assert.deepEqual(r.doute.map(([x, y]) => [x.t, y.t]), [['Les androïdes rêvent-ils de moutons électriques ?', 'Blade Runner']]);
  assert.deepEqual(r.maj.map(([x, m]) => [x.id, m]), [['Les Cavernes d\'acier', { st: 'lu', r: 4 }], ['Silo', { r: 2 }]]); assert.equal(r.hors, 1); assert.equal(r.deja, 3);
});
test('installer l\'appli : l\'appareil est reconnu, chacun a ses gestes', async () => {
  const { appareil, gestes } = await import('../public/pose.js'), W = 'AppleWebKit/537.36 (KHTML, like Gecko)', M = 'AppleWebKit/605.1.15 (KHTML, like Gecko)', IP = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) ${M}`, mac = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${M} Version/26.0 Safari/605.1.15`;
  const v = (ua, p) => { const a = appareil(ua, p); return [a.k, a.nav, a.dedans]; };
  assert.deepEqual(v(`${IP} Version/26.0 Mobile/15E148 Safari/604.1`, 5), ['ios', 'safari', false]); assert.deepEqual(v(`${IP} CriOS/140.0 Mobile/15E148 Safari/604.1`, 5), ['ios', 'autre', false]); assert.deepEqual(v(`${IP} Mobile/15E148 Instagram 300.0`, 5), ['ios', 'autre', true]);
  assert.deepEqual(v(mac, 5), ['ios', 'safari', false]); assert.ok(appareil(mac, 5).ipad); assert.deepEqual(v(mac, 0), ['ordi', 'safari', false]);
  assert.deepEqual(v(`Mozilla/5.0 (Linux; Android 10; K) ${W} Chrome/140.0.0.0 Mobile Safari/537.36`, 5), ['android', 'chrome', false]); assert.deepEqual(v(`Mozilla/5.0 (Linux; Android 10; K) ${W} SamsungBrowser/28.0 Chrome/130.0 Mobile Safari/537.36`, 5), ['android', 'samsung', false]);
  assert.deepEqual(v('Mozilla/5.0 (Android 15; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0', 5), ['android', 'firefox', false]); assert.deepEqual(v(`Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) ${W} Version/4.0 Chrome/140.0 Mobile Safari/537.36`, 5), ['android', 'chrome', true]);
  assert.deepEqual(v(`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${W} Chrome/140.0 Safari/537.36 Edg/140.0`), ['ordi', 'chrome', false]);
  const t = (k, a) => gestes(k, a).map(g => g[1]).join(' '), iph = appareil(`${IP} Version/26.0 Mobile/15E148 Safari/604.1`, 5); assert.match(t('ios', iph), /Sur l'écran d'accueil/); assert.match(t('android', iph), /Installer/); assert.match(t('ordi', appareil(mac, 0)), /Dock/); assert.match(t('ios', appareil(`${IP} Mobile/15E148 Instagram 300.0`, 5)), /^Ouvre cette page dans <b>Safari/);
});
test('question Diamant : une par livre écrit, quatre réponses, jamais une du quiz', async () => {
  const { DIAMANT } = await import('../public/diamant.js'), src = readFileSync(new URL('../public/game.js', import.meta.url), 'utf8').match(/const Q = `([\s\S]*?)`/)[1].split('\n'), { norm } = await import('../public/lib.js');
  assert.equal(DIAMANT.size, src.length);
  for (const l of src) { const [h, ...q] = l.split('|'), d = DIAMANT.get(h), [t, w] = h.split('@'); assert.ok(d, h); assert.equal(new Set(d.a).size, 4, h); assert.ok(/ \?$/.test(d.q), h); assert.ok(!q.some(x => norm(x.split('>')[0]) === norm(d.q) || norm(x.slice(x.lastIndexOf('>') + 1).split('/')[0]) === norm(d.ok)), h); if (w) assert.equal(G.hardQuiz({ t, a: w.split(',')[0] })?.ok, d.ok, h); }
  assert.equal(G.hardQuiz({ t: 'Inconnu au bataillon', a: 'Personne' }), null);
});
test('trois essais par quiz, puis plus rien ; l\'or ouvre le diamant une fois', () => {
  const b = { t: 'Dune', a: 'Frank Herbert' }, day = Date.now() + 5 * 864e5; assert.equal(G.tries(b), 0); assert.equal(G.tries({ ...b, medal: 1 }), 1); assert.equal(G.tries({ ...b, lock: day }), 1); assert.equal(G.tries({ ...b, medal: 2, es: 3 }), 3);
  for (const medal of [0, 1, 2]) { assert.ok(!G.spent({ ...b, medal, es: 2 })); assert.ok(G.spent({ ...b, medal, es: 3 })); assert.equal(G.locked({ ...b, medal, es: 3, lock: day }), 0); } assert.ok(G.locked({ ...b, es: 2, lock: day }) > 0);
  assert.ok(!G.spent({ ...b, medal: 3, es: 3 })); assert.ok(G.shiny({ ...b, medal: 3 })); assert.ok(G.shiny({ ...b, medal: 3, dia: { q: 'x' } })); for (const x of [{ medal: 2 }, { medal: 3, dia: -1 }, { medal: 4, dia: 1 }]) assert.ok(!G.shiny({ ...b, ...x }));
  const xp = medal => G.level([{ ...b, st: 'lu', medal }], {}).xp; assert.equal(xp(4) - xp(3), 60); assert.match(G.medal(G.relic(b), 4), /class="rel t5 /);
});
