// Fonctions pures, testées dans tests/lib.test.mjs
import { slug } from './data.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, ' ').trim();
export const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 13)) >>> 0; };
export function isbn13(raw) {
  const s = String(raw ?? '').toUpperCase().replace(/[^0-9X]/g, '');
  const key = d => (10 - [...d].reduce((n, c, i) => n + c * (i % 2 ? 3 : 1), 0) % 10) % 10;
  if (/^97[89]\d{10}$/.test(s)) return key(s.slice(0, 12)) === +s[12] ? s : null;
  if (/^\d{9}[\dX]$/.test(s)) {
    if ([...s].reduce((n, c, i) => n + (c === 'X' ? 10 : +c) * (10 - i), 0) % 11) return null;
    const d = '978' + s.slice(0, 9); return d + key(d);
  }
  return null;
}
/** `t0` : le titre d'avant sa remise au propre, sous lequel un import ou une recherche peut le retrouver */
const named = (x, y) => norm(x.t) === norm(y.t) || !!x.t0 && norm(x.t0) === norm(y.t) || !!y.t0 && norm(y.t0) === norm(x.t);
export const same = (x, y) => (x.isbn && x.isbn === y.isbn) || (named(x, y) && norm(who(x.a)) === norm(who(y.a)));
// Titres sous lesquels le même livre peut être rangé (titre original, ancienne traduction)
const ALT = new Map(`blade runner=les androides revent ils de moutons electriques/do androids dream of electric sheep|1984=nineteen eighty four/mil neuf cent quatre vingt quatre|shining=l enfant lumiere/the shining|projet derniere chance=project hail mary|seul sur mars=the martian|le probleme a trois corps=the three body problem|la foret sombre=the dark forest|le messie de dune=dune messiah|la chute d hyperion=the fall of hyperion|fondation=foundation|les robots=i robot|neuromancien=neuromancer|le maitre du haut chateau=the man in the high castle|la main gauche de la nuit=the left hand of darkness|les depossedes=the dispossessed|le meilleur des mondes=brave new world|chroniques martiennes=the martian chronicles|la servante ecarlate=the handmaid s tale|la route=the road|silo=wool|des fleurs pour algernon=flowers for algernon|le guide du voyageur galactique=the hitchhiker s guide to the galaxy/h2g2|l eveil du leviathan=leviathan wakes/the expanse|la strategie ender=ender s game/le cycle d ender|2001 l odyssee de l espace=2001 a space odyssey|l espace d un an=the long way to a small angry planet|un psaume pour les recycles sauvages=a psalm for the wild built|le nom du vent=the name of the wind/chronique du tueur de roi|la huitieme couleur=the colour of magic|de bons presages=good omens|le hobbit=the hobbit/bilbo le hobbit/bilbo|l apprenti assassin=assassin s apprentice|le chateau de hurle=howl s moving castle/le chateau ambulant|ca=it|22 11 63=11 22 63|le nom de la rose=il nome della rosa|le crime de l orient express=murder on the orient express|le chien des baskerville=the hound of the baskervilles|les hommes qui n aimaient pas les femmes=the girl with the dragon tattoo|l etranger=the stranger|le petit prince=the little prince|kafka sur le rivage=kafka on the shore|vingt mille lieues sous les mers=20 000 lieues sous les mers/20000 lieues sous les mers
|les cavernes d acier=the caves of steel|la fin de l eternite=the end of eternity|les dieux eux memes=the gods themselves|rendez vous avec rama=rendezvous with rama/rama|les enfants d icare=childhood s end/la fin de l enfance|substance mort=a scanner darkly|le dieu venu du centaure=the three stigmata of palmer eldritch|coulez mes larmes dit le policier=flow my tears the policeman said/le prisme du neant|le temps desarticule=time out of joint|glissement de temps sur mars=martian time slip|demain les chiens=city|au carrefour des etoiles=way station|etoiles garde a vous=starship troopers|en terre etrangere=stranger in a strange land|revolte sur la lune=the moon is a harsh mistress|une porte sur l ete=the door into summer|tous a zanzibar=stand on zanzibar|le troupeau aveugle=the sheep look up|sur l onde de choc=the shockwave rider|la guerre eternelle=the forever war|l homme demoli=the demolished man|terminus les etoiles=the stars my destination/tiger tiger|un cantique pour leibowitz=a canticle for leibowitz|le monde inverti=inverted world/the inverted world/le monde inverse|le prestige=the prestige|la separation=the separation|les monades urbaines=the world inside|l oreille interne=dying inside|les profondeurs de la terre=downward to the earth|le chateau de lord valentin=lord valentine s castle|le monde du fleuve=to your scattered bodies go/riverworld|tschai=planet of adventure|la planete geante=big planet|la machine a explorer le temps=the time machine|la guerre des mondes=the war of the worlds|l homme invisible=the invisible man|l ile du docteur moreau=the island of doctor moreau/the island of dr moreau|la planete des singes=planet of the apes|la parabole du semeur=parable of the sower|liens de sang=kindred|l aube=dawn/xenogenesis|novice=fledgling|l autre cote du reve=the lathe of heaven|la vallee de l eternel retour=always coming home|terremer=earthsea/a wizard of earthsea/le sorcier de terremer|la cinquieme saison=the fifth season|genese de la cite=the city we became|la justice de l ancillaire=ancillary justice|un souvenir nomme empire=a memory called empire|dans la toile du temps=children of time|chiens de guerre=dogs of war|vision aveugle=blindsight|la cite des permutants=permutation city|axiomatique=axiomatic|la tour de babylone=stories of your life and others/stories of your life/arrival/premier contact|la menagerie de papier=the paper menagerie|mars la rouge=red mars|chroniques des annees noires=the years of rice and salt|le ministere du futur=the ministry for the future|une forme de guerre=consider phlebas|l homme des jeux=the player of games|l usage des armes=use of weapons|l algebriste=the algebraist|l espace de la revelation=revelation space|la pluie du siecle=century rain|la millieme nuit=the thousandth night|un feu sur l abime=a fire upon the deep|au trefonds du ciel=a deepness in the sky|les chronolithes=the chronoliths|les affinites=the affinities|des milliards de tapis de cheveux=the carpet makers|jesus video=l affaire jesus/das jesus video|le samourai virtuel=snow crash|l age de diamant=the diamond age|anatem=anathem|comte zero=count zero|grave sur chrome=burning chrome|identification des schemas=pattern recognition|carbone modifie=altered carbon|water knife=the water knife|player one=ready player one|wayward pines=revelation/pines|le vieil homme et la guerre=old man s war|apprendre si par bonheur=to be taught if fortunate|la voix des morts=speaker for the dead|le septieme fils=seventh son|terreur=the terror|l echiquier du mal=carrion comfort|nuit d ete=summer of night|simetierre=pet sematary|le fleau=the stand|salem=salem s lot|dead zone=the dead zone/l accident|la ligne verte=the green mile|le pistolero=the gunslinger|marche ou creve=the long walk|l institut=the institute|dome=under the dome|je suis une legende=i am legend|l homme qui retrecit=the shrinking man/the incredible shrinking man|le jeune homme la mort et le temps=bid time return/somewhere in time|hantise=the haunting of hill house/maison hantee/la maison hantee|la maison des feuilles=house of leaves|entretien avec un vampire=interview with the vampire|notre part de nuit=nuestra parte de noche/our share of night|la foire des tenebres=something wicked this way comes|l homme illustre=the illustrated man|je suis pilgrim=i am pilgrim|le passage=the passage|dans la foret=into the forest|le mur invisible=die wand/the wall|l aveuglement=blindness|aupres de moi toujours=never let me go|klara et le soleil=klara and the sun|le geant enfoui=the buried giant|cartographie des nuages=cloud atlas|l orange mecanique=a clockwork orange|le berceau du chat=cat s cradle|le maitre et marguerite=the master and margarita|stalker=roadside picnic/pique nique au bord du chemin|il est difficile d etre un dieu=hard to be a god|metro 2033=metro 2033|l invincible=the invincible|sa majeste des mouches=lord of the flies|le complot contre l amerique=the plot against america|la ferme des animaux=animal farm|les testaments=the testaments|le dernier homme=oryx and crake|l hotel de verre=the glass hotel|le pouvoir=the power|le dernier magicien=wizard of the pigeons|le silmarillion=the silmarillion|le trone de fer=a game of thrones/game of thrones|le voyage de haviland tuf=tuf voyaging|riverdream=fevre dream|elric des dragons=elric of melnibone/elric|la voie des rois=the way of kings|l empire ultime=the final empire/mistborn/fils des brumes|premier sang=the blade itself|servir froid=best served cold|le dernier voeu=the last wish/le sorceleur/sorceleur/the witcher|jonathan strange et mr norrell=jonathan strange mr norrell/jonathan strange and mr norrell|piranese=piranesi|l ocean au bout du chemin=the ocean at the end of the lane|mortimer=mort|au guet=guards guards|la longue terre=the long earth|le prieure de l oranger=the priory of the orange tree|deracinee=uprooted|la foret des mythagos=mythago wood|les royaumes du nord=northern lights/the golden compass/a la croisee des mondes|l histoire sans fin=the neverending story|les voies d anubis=the anubis gates|cent ans de solitude=cien anos de soledad/one hundred years of solitude|fictions=ficciones|la metamorphose=die verwandlung/the metamorphosis|le proces=der prozess/the trial|le baron perche=the baron in the trees|le desert des tartares=the tartar steppe/il deserto dei tartari|le parfum=das parfum/perfume|l ombre du vent=the shadow of the wind/la sombra del viento|l ile au tresor=treasure island|le talon de fer=the iron heel|croc blanc=white fang|des souris et des hommes=of mice and men|les raisins de la colere=the grapes of wrath|gatsby le magnifique=the great gatsby/gatsby|l attrape coeurs=the catcher in the rye|ne tirez pas sur l oiseau moqueur=to kill a mockingbird|meridien de sang=blood meridian|ils etaient dix=dix petits negres/and then there were none|le meurtre de roger ackroyd=the murder of roger ackroyd|mort sur le nil=death on the nile|une etude en rouge=a study in scarlet|le monde perdu=the lost world|le grand sommeil=the big sleep|le dahlia noir=the black dahlia|le silence des agneaux=the silence of the lambs|le poete=the poet|les egouts de los angeles=the black echo|les apparences=gone girl|le maitre des illusions=the secret history|le pendule de foucault=foucault s pendulum|les piliers de la terre=the pillars of the earth|la chute des geants=fall of giants|le chardonneret=the goldfinch|circe=circe|la voleuse de livres=the book thief|le probleme spinoza=the spinoza problem|orgueil et prejuges=pride and prejudice|les hauts de hurlevent=wuthering heights/hurlevent|la maison au milieu de la mer ceruleenne=the house in the cerulean sea|un gars et son chien a la fin du monde=a boy and his dog at the end of the world|les sept morts d evelyn hardcastle=the seven deaths of evelyn hardcastle/the 7 1 2 deaths of evelyn hardcastle|les quinze premieres vies d harry august=the first fifteen lives of harry august|demain et demain et demain=tomorrow and tomorrow and tomorrow|sphere=sphere|la variete andromede=the andromeda strain`.replace(/\n/g, '').split('|').map(l => l.split('=')).map(([k, v]) => [k, v.split('/')]));
const NOISE = /^((tome|livre|volume|vol|t|partie|episode|numero|n) ?\d*|[ivx]+|\d{1,2}|l? ?integrale.*|roman|poche|edition.*|nouvelle (edition|traduction).*|texte integral|collector.*|coffret.*|illustree?)$/;
export const segs = t => String(t || '').split(/\s*[:(),;/[\]–—|]\s*|\s+-\s+|\.\s+/).map(x => norm(x).replace(/ (tome|livre|volume|vol|t) ?\d+$/, '').replace(/ (l )?integrale$/, '').replace(/(?<=[a-z]) \d$/, '')).filter(x => x && !NOISE.test(x));
/** Titres à chercher : le volume d'abord (« Cycle, tome 2 : Titre »), puis le début (« Titre : sous-titre ») */
export const bare = t => { const s = segs(t); return s.length ? [...new Set([s.at(-1), s[0]])] : [norm(t)]; };
/** La fiche Open Library de ce livre précis : même auteur et même titre (original ou français). Un autre livre du même auteur ne compte pas. */
export function sameWork(docs, t, last) {
  const key = x => x.replace(/^(le|la|les|l|the|a|an) /, ''), names = d => [d.title, ...(d.editions?.docs || []).map(e => e.title)].flatMap(x => [norm(x), ...bare(x)]).map(key);
  return (docs || []).filter(d => d.author_name?.some(a => norm(a).includes(last)) && names(d).includes(key(norm(t)))).sort((x, y) => (y.edition_count || 0) - (x.edition_count || 0));
}
/** Pour les suggestions : ai-je déjà ce livre, sous n'importe quel titre d'éditeur ? Dans le doute, on ne le propose pas. */
const LE = /^(le|la|les|l|un|une|the|a|an) /, TAIL = /^( (roman|poche|illustree?|collector|edition|nouvelle|integrale|l integrale|texte|version|tome|livre|volume|vol|t|n) ?.*| \d{1,2})$/;
export function owned(b, c) {
  if (same(b, c) || b.t0 && owned({ ...b, t: b.t0, t0: null }, c)) return true;
  const T = norm(b.t), W = T.split(' '), C0 = norm(c.t); if (W.length > 2 && T === C0) return true; // même titre de trois mots et plus : l'auteur est sans doute écrit autrement
  const who = x => norm(x).split(' ').filter(w => w.length > 2), A = who(b.a), C = who(c.a); if (A.length && norm(b.a) !== 'auteur inconnu' && !A.some(w => C.includes(w))) return false;
  const key = x => x.replace(LE, ''), mine = new Set([T, ...segs(b.t)].map(key)), S = segs(c.t), core = S.at(-1) || C0, names = [C0, core, ...(ALT.get(C0) || []), ...(ALT.get(core) || [])].map(key);
  if (names.some(n => mine.has(n)) || b.cy && (b.cn ?? 1) === 1 && key(norm(b.cy)) === key(core)) return true; // « Terremer » quand j'ai le premier tome de Terremer
  // Mention collée au titre (« Ubik édition poche »), titre complet au milieu d'un autre, ou une faute de frappe
  if (names.some(n => key(T).startsWith(n) && TAIL.test(key(T).slice(n.length)) || n.split(' ').length > 2 && ` ${T} `.includes(` ${n} `))) return true;
  const typo = x => { const a = key(x).split(' '), z = key(core).split(' '); return a.length === z.length && a.every((w, i) => near(w, z[i])); }; if ([T, ...segs(b.t)].some(typo)) return true;
  const B = segs(b.t); if (S.length > 1 && B.length === 1 && B[0] === S[0]) return true;
  return /integrale|cycle|coffret|trilogie/.test(T) && ` ${T} `.includes(` ${core} `);
}
/** Année de première parution d'après Open Library : l'œuvre de cet auteur qui a le plus d'éditions. Les titres français y sont souvent des fiches isolées, datées de la réédition. */
export function firstYear(docs, a, birth, t = '') {
  const who = norm(a).split(' ').filter(w => w.length > 2), T = t ? bare(t) : [];
  // La réponse la plus pertinente, et les autres fiches du même titre. Une année ronde du passé (1800, 1900) veut souvent dire « inconnue ».
  const year = d => { const f = d.first_publish_year; if (possible(f, birth) && (f % 100 || f > 1999)) return f; const l = [d.first_publish_year, ...(d.publish_year || [])].filter(y => possible(y, birth)), sure = l.filter(y => y % 100 || y > 1999); return Math.min(...(sure.length ? sure : l)); };
  const mine = (docs || []).filter(d => d.author_name?.some(x => norm(x).split(' ').some(w => who.includes(w)))).filter(d => year(d) < 1 / 0);
  return mine.length ? Math.min(...mine.filter((d, i) => !i || T.includes(norm(d.title))).map(year)) : null;
}
/** Une année possible : pas dans le futur, et personne ne publie avant ses 12 ans */
export const possible = (y, birth) => y > 0 && y <= new Date().getFullYear() && (!birth || y >= birth + 12);
/** Année de naissance d'un auteur : même nom exactement, le plus d'œuvres d'abord */
export function birthYear(docs, a) {
  const key = x => norm(x).split(' ').sort().join(' '), k = key(a), y = d => +(String(d.birth_date || '').match(/\b(1\d{3}|20\d\d)\b/)?.[1] || 0);
  return (docs || []).filter(d => key(d.name) === k && y(d)).map(d => [y(d), d.work_count || 0]).sort((x, y) => y[1] - x[1])[0]?.[0] || null;
}
/** Entre l'année de la fiche et celle trouvée : la plus ancienne, sauf si elle est fausse. Les bases mettent souvent 1800 ou 1900 quand elles ne savent pas. */
export const settle = (old, y, birth) => old && old < y && old % 100 && (birth ? possible(old, birth) : y - old <= 80) ? old : y;
// Classiques dont la date est sûre (nom d'auteur|titre|année)
const SURE = `vian|l ecume des jours|1947;vian|l arrache coeur|1953;vian|l automne a pekin|1947;camus|la peste|1947;camus|la chute|1956;camus|caligula|1944;camus|le mythe de sisyphe|1942;maupassant|bel ami|1885;maupassant|une vie|1883;maupassant|le horla|1887;hugo|les miserables|1862;hugo|notre dame de paris|1831;hugo|le dernier jour d un condamne|1829;zola|germinal|1885;zola|l assommoir|1877;zola|nana|1880;zola|au bonheur des dames|1883;zola|therese raquin|1867;zola|la bete humaine|1890;flaubert|madame bovary|1857;stendhal|le rouge et le noir|1830;stendhal|la chartreuse de parme|1839;balzac|le pere goriot|1835;balzac|eugenie grandet|1833;balzac|la peau de chagrin|1831;dumas|les trois mousquetaires|1844;dumas|vingt ans apres|1845;dumas|la reine margot|1845;verne|le tour du monde en quatre vingts jours|1872;verne|voyage au centre de la terre|1864;verne|l ile mysterieuse|1875;verne|michel strogoff|1876;verne|de la terre a la lune|1865;verne|cinq semaines en ballon|1863;asimov|fondation et empire|1952;asimov|seconde fondation|1953;asimov|les cavernes d acier|1954;asimov|la fin de l eternite|1955;london|croc blanc|1906;london|martin eden|1909;london|l appel de la foret|1903;orwell|la ferme des animaux|1945;boulle|la planete des singes|1963;celine|voyage au bout de la nuit|1932;proust|du cote de chez swann|1913;saint exupery|vol de nuit|1931;saint exupery|terre des hommes|1939;sartre|la nausee|1938;sartre|huis clos|1944;gary|la vie devant soi|1975;gary|la promesse de l aube|1960;gary|les racines du ciel|1956;pagnol|la gloire de mon pere|1957;pagnol|le chateau de ma mere|1957;alain fournier|le grand meaulnes|1913;barjavel|le grand secret|1973;barjavel|le voyageur imprudent|1944;barjavel|l enchanteur|1984;tolkien|la communaute de l anneau|1954;tolkien|les deux tours|1954;tolkien|le retour du roi|1955;voltaire|candide|1759;laclos|les liaisons dangereuses|1782;perec|la disparition|1969;queneau|zazie dans le metro|1959;radiguet|le diable au corps|1923;kafka|la metamorphose|1915;kafka|le proces|1925;leroux|le mystere de la chambre jaune|1907;leroux|le fantome de l opera|1910;leblanc|arsene lupin gentleman cambrioleur|1907;collins|hunger games|2008;collins|hunger games 2|2009;collins|hunger games 3|2010;collins|hunger games tome 2|2009;collins|hunger games tome 3|2010;collins|l embrasement|2009;collins|la revolte|2010;collins|la ballade du serpent et de l oiseau chanteur|2020;collins|lever de soleil sur la moisson|2025;crouch|dark matter|2016;crouch|recursion|2019;crouch|upgrade|2022;crichton|jurassic park|1990;crichton|le monde perdu|1995;crichton|sphere|1987;crichton|la variete andromede|1969;crichton|l homme terminal|1972;crichton|congo|1980;crichton|prisonniers du temps|1999;crichton|la proie|2002;doyle|le monde perdu|1912;doyle|une etude en rouge|1887;doyle|le signe des quatre|1890;doyle|le chien des baskerville|1902;doyle|les aventures de sherlock holmes|1892;doyle|la vallee de la peur|1915;lovecraft|l appel de cthulhu|1928;lovecraft|les montagnes hallucinees|1936;lovecraft|dans l abime du temps|1936;lovecraft|le cauchemar d innsmouth|1936;lovecraft|la couleur tombee du ciel|1927;lovecraft|l affaire charles dexter ward|1941;lovecraft|l abomination de dunwich|1929;lovecraft|celui qui chuchotait dans les tenebres|1931;shelley|frankenstein|1818;shelley|frankenstein ou le promethee moderne|1818;stoker|dracula|1897;stevenson|l ile au tresor|1883;stevenson|l etrange cas du docteur jekyll et de m hyde|1886;stevenson|docteur jekyll et mister hyde|1886;wilde|le portrait de dorian gray|1890;wells|la guerre des mondes|1898;wells|la machine a explorer le temps|1895;wells|l homme invisible|1897;wells|l ile du docteur moreau|1896;weir|seul sur mars|2011;weir|artemis|2017;weir|projet derniere chance|2021;king|carrie|1974;king|salem|1975;king|shining|1977;king|shining l enfant lumiere|1977;king|le fleau|1978;king|dead zone|1979;king|charlie|1980;king|cujo|1981;king|le pistolero|1982;king|differentes saisons|1982;king|simetierre|1983;king|christine|1983;king|ca|1986;king|misery|1987;king|la part des tenebres|1989;king|bazaar|1991;king|jessie|1992;king|dolores claiborne|1992;king|insomnie|1994;king|rose madder|1995;king|la ligne verte|1996;king|desolation|1996;king|sac d os|1998;king|dreamcatcher|2001;king|cellulaire|2006;king|histoire de lisey|2006;king|duma key|2008;king|dome|2009;king|22 11 63|2011;king|joyland|2013;king|docteur sleep|2013;king|mr mercedes|2014;king|revival|2014;king|l outsider|2018;king|l institut|2019;king|billy summers|2021;king|conte de fees|2022;king|holly|2023;king|marche ou creve|1979;king|running man|1982;rowling|harry potter a l ecole des sorciers|1997;rowling|harry potter et la chambre des secrets|1998;rowling|harry potter et le prisonnier d azkaban|1999;rowling|harry potter et la coupe de feu|2000;rowling|harry potter et l ordre du phenix|2003;rowling|harry potter et le prince de sang mele|2005;rowling|harry potter et les reliques de la mort|2007;tolkien|le hobbit|1937;tolkien|bilbo le hobbit|1937;tolkien|la fraternite de l anneau|1954;tolkien|le seigneur des anneaux|1954;tolkien|le silmarillion|1977;herbert|dune|1965;herbert|le messie de dune|1969;herbert|les enfants de dune|1976;herbert|l empereur dieu de dune|1981;herbert|les heretiques de dune|1984;herbert|la maison des meres|1985;asimov|fondation|1951;asimov|fondation foudroyee|1982;asimov|terre et fondation|1986;asimov|prelude a fondation|1988;asimov|l aube de fondation|1993;asimov|les robots|1950;asimov|i robot|1950;asimov|face aux feux du soleil|1957;asimov|les robots de l aube|1983;asimov|les robots et l empire|1985;asimov|les dieux eux memes|1972;dick|ubik|1969;dick|blade runner|1968;dick|le maitre du haut chateau|1962;dick|substance mort|1977;dick|glissement de temps sur mars|1964;dick|le dieu venu du centaure|1965;dick|siva|1981;dick|coulez mes larmes dit le policier|1974;orwell|1984|1949;huxley|le meilleur des mondes|1932;bradbury|fahrenheit 451|1953;bradbury|chroniques martiennes|1950;simmons|hyperion|1989;simmons|la chute d hyperion|1990;simmons|endymion|1996;simmons|l eveil d endymion|1997;simmons|l echiquier du mal|1989;simmons|terreur|2007;simmons|ilium|2003;simmons|olympos|2005;liu|le probleme a trois corps|2008;liu|la foret sombre|2008;liu|la mort immortelle|2010;damasio|la zone du dehors|1999;damasio|la horde du contrevent|2004;damasio|les furtifs|2019;barjavel|ravage|1943;barjavel|la nuit des temps|1968;boulle|le pont de la riviere kwai|1952;matheson|je suis une legende|1954;matheson|l homme qui retrecit|1956;keyes|des fleurs pour algernon|1966;gibson|neuromancien|1984;adams|le guide du voyageur galactique|1979;adams|h2g2|1979;haldeman|la guerre eternelle|1974;card|la strategie ender|1985;card|la voix des morts|1986;card|xenocide|1991;scalzi|le vieil homme et la guerre|2005;roth|divergente|2011;roth|l insurrection|2012;roth|allegeance|2013;dashner|le labyrinthe|2009;dashner|la terre brulee|2010;dashner|le remede mortel|2011;lowry|le passeur|1993;atwood|la servante ecarlate|1985;atwood|les testaments|2019;mccarthy|la route|2006;mandel|station eleven|2014;golding|sa majeste des mouches|1954;saint exupery|le petit prince|1943;christie|le crime de l orient express|1934;christie|dix petits negres|1939;christie|ils etaient dix|1939;christie|mort sur le nil|1937;christie|le meurtre de roger ackroyd|1926;harris|dragon rouge|1981;harris|le silence des agneaux|1988;larsson|les hommes qui n aimaient pas les femmes|2005;larsson|la fille qui revait d un bidon d essence et d une allumette|2006;larsson|la reine dans le palais des courants d air|2007;flynn|les apparences|2012;brown|anges et demons|2000;brown|da vinci code|2003;brown|le symbole perdu|2009;brown|inferno|2013;brown|origine|2017;eco|le nom de la rose|1980;suskind|le parfum|1985;werber|les fourmis|1991;werber|le jour des fourmis|1992;werber|les thanatonautes|1994;werber|la revolution des fourmis|1996;werber|l empire des anges|2000;werber|nous les dieux|2004;werber|le papillon des etoiles|2006;thilliez|la chambre des morts|2005;thilliez|le syndrome e|2010;thilliez|gataca|2011;thilliez|atomka|2012;thilliez|puzzle|2013;thilliez|pandemia|2015;thilliez|sharko|2017;thilliez|luca|2019;thilliez|il etait deux fois|2020;thilliez|1991|2021;grange|le vol des cigognes|1994;grange|les rivieres pourpres|1998;grange|l empire des loups|2003;musso|et apres|2004;musso|central park|2014;musso|la jeune fille et la nuit|2018;levy|et si c etait vrai|2000;dicker|la verite sur l affaire harry quebert|2012;martin|le trone de fer|1996;pullman|les royaumes du nord|1995;pullman|la tour des anges|1997;pullman|le miroir d ambre|2000;riordan|le voleur de foudre|2005;meyer|fascination|2005;meyer|tentation|2006;meyer|hesitation|2007;meyer|revelation|2008;paolini|eragon|2003;paolini|l aine|2005;paolini|brisingr|2008;hobb|l apprenti assassin|1995;hobb|l assassin du roi|1996;pratchett|la huitieme couleur|1983;pratchett|de bons presages|1990;gaiman|de bons presages|1990;gaiman|neverwhere|1996;gaiman|stardust|1999;gaiman|american gods|2001;gaiman|coraline|2002;murakami|kafka sur le rivage|2002;le guin|la main gauche de la nuit|1969;le guin|les depossedes|1974;lem|solaris|1961;vandermeer|annihilation|2014;corey|l eveil du leviathan|2011;rothfuss|le nom du vent|2007;chambers|l espace d un an|2014;chambers|un psaume pour les recycles sauvages|2021;clarke|les enfants d icare|1953;clarke|2001 l odyssee de l espace|1968;clarke|rendez vous avec rama|1973;verne|vingt mille lieues sous les mers|1870;dumas|le comte de monte cristo|1844;cline|player one|2011;tchaikovsky|dans la toile du temps|2015;haig|la bibliotheque de minuit|2020`.split(';').map(l => l.split('|')).reduce((m, [a, t, y]) => m.set(t, [...(m.get(t) || []), [a, +y]]), new Map());
export const sureYear = b => { for (const t of [norm(b.t), ...bare(b.t)]) { const s = SURE.get(t)?.find(s => norm(b.a).includes(s[0])); if (s) return s[1]; } return null; };
// Lien Cultura : le lien exact s'il a été collé, sinon une recherche (ISBN de préférence).
export function cultura(b) {
  if (isCultura(b.cultura)) return b.cultura;
  return 'https://www.cultura.com/search/results?search_query=' + encodeURIComponent(b.isbn || `${b.t} ${b.a}`);
}
export function isCultura(u) { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)cultura\.com$/.test(x.hostname); } catch { return false; } }
const words = a => norm(a).split(' ').filter(w => w.length > 2);
export function recommend(books, pool, no = []) {
  // Seuls les livres du même auteur (ou d'auteur inconnu) peuvent être le même livre : on ne compare que ceux-là.
  const by = new Map(), any = [], titles = new Map(books.map(b => [norm(b.t), b])), isbns = new Set(books.map(b => b.isbn).filter(Boolean)), out = new Set(no), tags = new Map();
  for (const b of books) { const W = words(b.a); if (!W.length || norm(b.a) === 'auteur inconnu') any.push(b); for (const w of W) by.set(w, [...(by.get(w) || []), b]); }
  const mine = c => { const W = words(c.a); const t = titles.get(norm(c.t)); return W.length ? [...new Set([...(t ? [t] : []), ...any, ...W.flatMap(w => by.get(w) || [])])] : books; };
  // Un livre sans genre connu emprunte ceux de son auteur dans le vivier
  for (const c of pool) { const k = norm(who(c.a)); if (c.g?.length) tags.set(k, new Set([...(tags.get(k) || []), ...c.g])); }
  const read = books.filter(b => b.st === 'lu' && b.r).map(b => { const k = norm(who(b.a)); return { b, k, g: b.g?.length ? b.g : [...(tags.get(k) || [])] }; });
  const l = pool.filter(c => !out.has(c.id) && !isbns.has(c.isbn) && !mine(c).some(b => owned(b, c))).map(c => {
    let score = 0, best = null, top = 0; const k = norm(who(c.a)), G = c.g || [];
    for (const { b, k: kb, g } of read) {
      const common = G.filter(x => g.includes(x)).length, sim = common / Math.max(1, g.length + G.length - common) + (k === kb ? .6 : 0);
      const v = sim * (b.r - 2.5); score += v;
      if (v > top) { top = v; best = b; }
    }
    return { ...c, score: top + score / Math.max(3, Math.sqrt(read.length)), because: best };
  }).filter(c => c.because).sort((x, y) => y.score - x.score);
  // Pas dix livres du même auteur à la suite : chaque livre suivant d'un auteur descend dans la liste
  const seen = new Map(); return l.map(c => { const k = norm(who(c.a)), n = seen.get(k) || 0; seen.set(k, n + 1); return [c, c.score * .72 ** n]; }).sort((x, y) => y[1] - x[1]).map(([c]) => c);
}
/** Les auteurs les mieux notés (4 et plus), pour chercher leurs autres livres */
export function loved(books, max = 12) {
  const m = new Map(); for (const b of books) if (b.st === 'lu' && b.r && words(b.a).length && norm(b.a) !== 'auteur inconnu') { const a = who(b.a), k = norm(a), e = m.get(k) || { a, n: 0, s: 0, g: new Set() }; e.n++; e.s += b.r; (b.g || []).forEach(x => e.g.add(x)); m.set(k, e); }
  return [...m.values()].filter(e => e.s / e.n >= 4).sort((x, y) => (y.s / y.n + Math.min(4, y.n) * .15) - (x.s / x.n + Math.min(4, x.n) * .15)).slice(0, max).map(e => ({ a: e.a, g: [...e.g] }));
}
const NOT = /\b(integrales?|coffrets?|collection|anthologie|oeuvres|trilogie|tetralogie|cycle complet|fiche|analyse|resume|extraits?|etude (de|sur)|commentaire|bilingue|roman graphique|bande dessinee|bd|manga|scenario|carnet|guide de lecture|decryptage|biographie|super pack|(nouvelles|romans|oeuvre) completes?|toutes les|bifrost|manuel|tracts|conferences|discours|lettres a|\d+ (romans|livres|histoires)|tomes \d)\b/;
/** « Cycle (Tome 1) - Titre (Prix Hugo) » -> « Titre » */
export function tidy(t, a = '') {
  t = t.replace(/\u00ad/g, ''); const m = t.match(/^(.*?)[\s,(–—-]*\b(?:tome|t|vol|volume|livre)\.?\s*(?:0?1|I)\b\)?\s*(?:[-:–—.]\s*(.+)?)?$/i); let s = m ? m[2] || m[1] : t;
  s = s.replace(/\s*[([][^)\]]*[)\]]/g, '').trim(); const p = s.split(/\s+[-–]\s+/); if (p.length > 1 && a && norm(p.at(-1)) === norm(a)) s = p.slice(0, -1).join(' - ');
  return s.replace(/\s+/g, ' ').replace(/[\s,:–—-]+$/, '').trim();
}
/** Livres d'un auteur chez Apple Livres -> suggestions : en français, écrits par lui, un seul volume, ni suite ni livre sur le livre */
export function fromAuthor(l, a, g, skip = []) {
  const me = norm(who(a)), out = [];
  const lus = l.filter(d => d.pop > 0); // les livres sans aucun avis sont souvent des nouvelles isolées ou des recueils mal nommés
  for (const d of [...(lus.length > 2 ? lus : l)].sort((x, y) => (y.pop || 0) - (x.pop || 0))) {
    const A = String(d.a).split(/\s*[,&;]\s*/)[0]; if (norm(A) !== norm(a) && norm(who(A)) !== me) continue; // le premier nom : les suivants sont souvent des traducteurs
    const vol = norm(d.t).match(/\b(?:tome|livre|volume|vol|episode|partie|t) ?(\d+|[ivx]+)\b/)?.[1]; if (vol && !/^0*1$|^i$/.test(vol)) continue;
    if (NOT.test(norm(d.t)) || !d.d || !isFr(plain(d.d))) continue;
    const t = tidy(d.t, a), c = { id: slug(t + ' ' + a), t, a, y: null, p: null, g: [...new Set([...g, ...d.g])], isbn: d.isbn, cover: d.cover };
    if (!t || t.length > 70 || [...skip, ...out].some(o => owned(o, c) || owned(c, o))) continue; out.push(c);
  }
  return out;
}
export function duel(win, lose) {
  const a = win.elo || 1000, b = lose.elo || 1000, k = 32 * (1 - 1 / (1 + 10 ** ((b - a) / 400)));
  return [Math.round(a + k), Math.round(b - k)];
}
export function diet(books, now = new Date()) {
  const from = new Date(now); from.setFullYear(from.getFullYear() - 1);
  const read = books.filter(b => b.st === 'lu' && b.date && new Date(b.date + 'T12:00') > from).length, pal = books.filter(b => b.st === 'pal').length;
  return { read, pal, months: read ? Math.ceil(pal / (read / 12)) : null };
}
// EPUB = zip. On lit seulement l'index puis les fichiers utiles.
async function unzip(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder();
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw Error('zip');
  const files = {}; let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n--;) {
    const nl = v.getUint16(p + 28, true);
    files[dec.decode(u.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at: v.getUint32(p + 42, true) };
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const text = async name => {
    const f = files[name]; if (!f) throw Error('epub');
    const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = u.subarray(s, s + f.size);
    return f.m ? new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw);
  };
  const root = (await text('META-INF/container.xml')).match(/full-path="([^"]+)"/)[1];
  return { files, text, root, opf: await text(root) };
}
/** Texte des chapitres, dans l'ordre de lecture. Vide si le fichier est protégé ou illisible. */
export async function epubText(buf) {
  const { files, text, root, opf } = await unzip(buf), dir = root.replace(/[^/]*$/, ''), at = (s, n) => s.match(new RegExp(`\\s${n}="([^"]*)"`))?.[1] || '';
  const item = new Map([...opf.matchAll(/<(?:opf:)?item\s[^>]*>/g)].map(([s]) => [at(s, 'id'), at(s, 'href')])), out = [];
  for (const [s] of opf.matchAll(/<(?:opf:)?itemref\s[^>]*>/g)) {
    let h = (item.get(at(s, 'idref')) || '').replace(/#.*/, '').replace(/&amp;/g, '&'); try { h = decodeURIComponent(h); } catch { }
    const name = (dir + h).split('/').reduce((o, x) => (x === '..' ? o.pop() : x !== '.' && o.push(x), o), []).join('/'); if (!files[name]) continue;
    try { out.push((await text(name)).replace(/<(head|style|script|sup)\b[\s\S]*?<\/\1>/gi, '').replace(/\s+/g, ' ').replace(/<(br|\/p|\/div|\/h\d|\/li)[^>]*>/gi, '\n')); } catch { }
  }
  return out;
}
export async function readEpub(buf) {
  const { opf } = await unzip(buf);
  const clean = s => (s || '').replace(/<[^>]+>/g, '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
  const tag = n => clean(opf.match(new RegExp(`<dc:${n}[^>]*>([\\s\\S]*?)</dc:${n}>`))?.[1]);
  const isbn = [...opf.matchAll(/<dc:identifier[^>]*>([\s\S]*?)<\/dc:identifier>/g)].map(m => isbn13(clean(m[1]))).find(Boolean) || null;
  const d = tag('description'); return { t: tag('title'), a: tag('creator'), isbn, ...(d && { d }) };
}
// « My Clippings.txt » du Kindle : surlignements, signets et leur position. Interface en français ou en anglais.
const MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' '), MONTHS = 'january february march april may june july august september october november december'.split(' ');
export function clippings(txt) {
  const out = new Map();
  for (const part of txt.replace(/\uFEFF/g, '').split(/^={6,}\s*$/m)) {
    const l = part.trim().split(/\r?\n/); if (l.length < 2) continue;
    const m = l[0].match(/^(.*?)\s*\(([^()]*)\)\s*$/), t = (m ? m[1] : l[0]).trim(); let a = (m?.[2] || 'Auteur inconnu').split(';')[0].trim();
    if (/^[^,]+,[^,]+$/.test(a)) a = a.split(',').reverse().map(s => s.trim()).join(' ');
    const k = norm(t + ' ' + a), o = out.get(k) || { t, a, quotes: [], page: 0, date: '' }, info = l[1].toLowerCase(), body = l.slice(2).join(' ').trim();
    o.page = Math.max(o.page, +(info.match(/page (\d+)/)?.[1] || 0));
    const y = info.match(/\b(20\d\d)\b/)?.[1], w = info.split(/[^\p{L}\d]+/u), mi = w.findIndex(x => MOIS.includes(x) || MONTHS.includes(x));
    if (y && mi > 0) { const mo = Math.max(MOIS.indexOf(w[mi]), MONTHS.indexOf(w[mi])) + 1, d = [w[mi - 1], w[mi + 1]].find(x => /^\d{1,2}(er)?$/.test(x)); if (d) { const s = `${y}-${String(mo).padStart(2, '0')}-${String(parseInt(d)).padStart(2, '0')}`; if (s > o.date) o.date = s; } }
    if (body && !/signet|bookmark/.test(info) && !o.quotes.includes(body)) o.quotes.push(body);
    out.set(k, o);
  }
  return [...out.values()];
}

/** « Ursula K. Le Guin » -> ['Le Guin', 'Ursula K.'] ; les noms chinois gardent leur ordre */
const PART = new Set('le la du des van von der den mc mac saint'.split(' ')), CHINE = new Set('liu wang zhang li chen mo yu cao jin gu chi hao'.split(' '));
let FAM = new Map(); // choix faits à la main : nom complet → [nom, prénom]
export function surname(a) {
  const own = FAM.get(norm(a)); if (own) return own;
  const w = a.split(',')[0].trim().split(/\s+/).filter((x, i, l) => !(i && i === l.length - 1 && /^(jr|sr|ii|iii)\.?$/i.test(x)));
  if (w.length === 2 && CHINE.has(norm(w[0])) && !/^mo (?!yan)/.test(norm(a))) return [w[0], w[1]];
  let i = w.length - 1; while (i > 1 && PART.has(norm(w[i - 1]))) i--;
  return [w.slice(i).join(' '), w.slice(0, i).join(' ')];
}
// Un auteur s'écrit de dix façons selon l'éditeur : initiales, majuscules, « Nom, Prénom », traducteur ou illustrateur à la suite.
const FAMOUS = 'H. P. Lovecraft|J. K. Rowling|George R. R. Martin|H. G. Wells|C. S. Lewis|J. D. Salinger|D. H. Lawrence|F. Scott Fitzgerald|T. S. Eliot|P. D. James|E. E. Schmitt|R. L. Stine|M. R. Carey|V. E. Schwab|Edgar Allan Poe|Robert Louis Stevenson|Robert E. Howard|Robert A. Heinlein|Kim Stanley Robinson|Joyce Carol Oates|Gabriel García Márquez|Mary Higgins Clark'.split('|');
let NAMES = new Map(), KIN = new Map(), sig = '';
const bag = a => norm(a).split(' ').filter(Boolean);
const INIT = /^[B-DF-HJ-NP-TV-XZ]{2,4}$/, CAPS = v => /\p{L}{2}/u.test(v) && v === v.toUpperCase() && !/\./.test(v) && !INIT.test(v) || /^Ma?c\p{Lu}{2,}$/u.test(v);
const cap = v => /^(DE|DU|DES|VAN|VON|DER)$/.test(v) ? v.toLowerCase() : /^Ma?c/.test(v) ? v.replace(/^(Ma?c)(.)(.*)$/, (_, m, c, r) => m + c + r.toLowerCase()) : v.toLowerCase().replace(/(^|[-'’])\p{L}/gu, c => c.toUpperCase());
/** Un nom sans majuscules criardes : « Howard Philips LOVECRAFT » → « Howard Philips Lovecraft », « LOVECRAFT, Howard » → « Howard Lovecraft » */
export function neat(a) {
  let P = String(a || '').trim().replace(/\s+/g, ' ').split(/\s*,\s*/).filter(Boolean); const loud = s => s.split(' ').every(CAPS), quiet = s => !s.split(' ').some(CAPS);
  if (P.length === 2 && loud(P[0]) && quiet(P[1])) P = [P[1] + ' ' + P[0]];
  return P.map(s => { let w = s.split(' '); const n = w.findIndex(v => !CAPS(v)); if (n > 0 && quiet(w.slice(n).join(' '))) w = [...w.slice(n), ...w.slice(0, n)]; if (s === s.toLowerCase()) return w.map(v => /^(de|du|des|la|van|von|der|et)$/.test(v) ? v : cap(v)).join(' '); return w.map(v => CAPS(v) ? cap(v) : v).join(' '); }).join(', ');
}
/** Premier auteur cité, remis à l'endroit : « LOVECRAFT, Howard Phillips » → « Howard Phillips Lovecraft » */
function lead(a, known) {
  let P = String(a || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').split(/\s*[;/&|]\s*|\s+(?:et|and|avec|with)\s+/i)[0].split(/\s*,\s*/).map(x => x.trim()).filter(Boolean); if (!P.length) return String(a || '');
  const [x, y] = P, one = !/\s/.test(x) || /^(de|du|le|la|von|van)\s\S+$/i.test(x); let s = x;
  if (y && P.length === 2 && one && (!/\s/.test(y) || /(^|[\s.-])\p{L}\.|\s(de|du|von|van)$/iu.test(y) || known?.has(norm(x)))) s = y + ' ' + x;
  return neat(s).replace(/(\p{Lu})\.(?=\p{Lu}\.?)/gu, '$1. ').split(' ').flatMap((v, i, z) => !i && z.length > 1 && INIT.test(v) ? [...v].map(c => c + '.') : v).join(' ');
}
const typo = (a, b) => a.length === b.length && a.length > 6 && [...a].filter((c, i) => c !== b[i]).length === 1;
/** Prénoms compatibles : « H. P. », « Howard P. » et « Howard Phillips » oui, « Frank » et « Brian » non, « François » et « Françoise » non plus */
function kin(x, y) {
  if (!x.length || !y.length) return true; const [s, l] = x.length > y.length ? [y, x] : [x, y], ok = (a, b, i) => a === b || (a.length === 1 || b.length === 1) && a[0] === b[0] || (i ? near(a, b) : typo(a, b));
  if (!ok(s[0], l[0], 0)) return false; let j = 1; for (let i = 1; i < s.length; i++) { while (j < l.length && !ok(s[i], l[j], i)) j++; if (j++ >= l.length) return false; } return true;
}
/** Prénom, nom et coauteurs, pour la fiche */
export function parts(b) {
  const n = lead(b.a), P = String(b.a || '').split(/\s*[,;/&|]\s*|\s+(?:et|and|avec|with)\s+/i).filter(Boolean), [l, f] = b.nf && norm(n).endsWith(norm(b.nf)) ? [b.nf, n.slice(0, n.length - b.nf.length).trim()] : surname(n);
  return { f, l, more: norm(P[0]) === norm(n) ? P.slice(1).join(', ') : '' };
}
/** De A à Z : un cycle se range à son nom, ses tomes ensemble et dans l'ordre (`cy` nom du cycle, `cn` numéro ; sans numéro, à la fin). `k` prépare les noms avant de les comparer. */
const FR = new Intl.Collator('fr', { sensitivity: 'base', numeric: true });
export const az = (x, y, k = s => s) => FR.compare(k(x.cy || x.t), k(y.cy || y.t)) || (x.cn ?? Infinity) - (y.cn ?? Infinity) || FR.compare(k(x.t), k(y.t));
/** Numéro d'un tome sur deux chiffres : 03, 12, 02,5 */
export const deux = n => String(n).replace('.', ',').replace(/^\d(?!\d)/, '0$&');
/** « Dune - 02 » ; vide si le livre n'est pas dans un cycle */
export const cycle = b => b.cy ? b.cy + (b.cn == null ? '' : ` - ${deux(b.cn)}`) : '';
/** Liste d'envies filtrée par niveaux (`on`, vide : tout) et triée. `d` : jour d'ajout ; une vieille copie publique n'en a pas, l'ordre de la liste, du plus récent au plus ancien, le remplace. */
export function wishes(items, { on = [], k = 'prio', asc = false } = {}) {
  const t = (x, y) => x.localeCompare(y, 'fr', { sensitivity: 'base', numeric: true }), nom = b => { const { f, l } = parts(b); return l + ' ' + f; }, l = items.map((b, i) => ({ b, i, p: b.prio || 1 })).filter(x => !on.length || on.includes(x.p)), dated = l.every(x => x.b.d);
  const by = { prio: (x, y) => x.p - y.p, date: (x, y) => dated && x.b.d.localeCompare(y.b.d) || y.i - x.i, titre: (x, y) => az(x.b, y.b), auteur: (x, y) => t(nom(x.b), nom(y.b)) || az(x.b, y.b) }[k];
  return l.sort((x, y) => (asc ? 1 : -1) * by(x, y) || x.i - y.i).map(x => x.b);
}
/** Livres à l'affiche : ceux choisis (`ids`, dans l'ordre du choix) encore dans la liste, sinon ceux du plus haut niveau présent, les plus récents d'abord ; `max` au plus */
export function affiche(items, ids, max = 5) {
  const own = (ids || []).map(id => items.find(b => b.id === id)).filter(Boolean); if (own.length) return own.slice(0, max);
  const top = Math.max(...items.map(b => b.prio || 1)); return wishes(items.filter(b => (b.prio || 1) === top).map(b => ({ b, t: b.t, a: b.a, d: b.date || b.added })), { k: 'date' }).slice(0, max).map(x => x.b);
}
/** Rassemble les écritures d'un même auteur. `sure` : noms de référence, préférés pour l'affichage. `fixed` : livres dont le nom a été réglé à la main, qui passent avant tout. */
export function gather(list, sure = [], fixed = []) {
  const s = list.join('|') + sure.length + fixed.map(b => b.a + '>' + b.nf).join('|'); if (s === sig) return; sig = s;
  FAM = new Map(); const mine = new Set(); for (const b of fixed) { const { f, l } = parts(b), k = norm(f + ' ' + l); FAM.set(k, [l, f]); mine.add(k); } const known = new Set([...list.filter(a => !a.includes(',') && / /.test(a.trim())).map(a => norm(surname(a)[0])), ...[...sure, ...FAMOUS].map(a => norm(surname(a)[0]))]);
  const N = new Map(), put = (raw, ref) => { const n = lead(raw, known), k = norm(n), e = N.get(k) || { n, k, raws: new Set([k]), c: 0, ref: false }; if (ref) { e.ref = true; e.n = n; } else e.c++; e.raws.add(norm(raw)); N.set(k, e); };
  [...sure, ...FAMOUS].forEach(a => put(a, true)); list.forEach(a => put(a)); const by = new Map(), turn = new Map(), firsts = new Set([...sure, ...FAMOUS].map(a => norm(a).split(' ')[0]));
  for (const e of N.values()) { e.mine = mine.has(e.k); const k = bag(e.k).sort().join(' '); turn.set(k, [...(turn.get(k) || []), e]); } // « Crouch Blake » et « Blake Crouch »
  for (const L of turn.values()) if (L.length > 1) { const [top, ...rest] = L.sort((x, y) => y.mine - x.mine || y.ref - x.ref || firsts.has(y.k.split(' ')[0]) - firsts.has(x.k.split(' ')[0]) || y.c - x.c); for (const e of rest) { top.c += e.c; e.raws.forEach(r => top.raws.add(r)); N.delete(e.k); } }
  for (const e of N.values()) { const [l, f] = surname(e.n), k = bag(l).filter((w, i, z) => z.length === 1 || /^(mc|mac)$/.test(w) || !PART.has(w)).join(''); e.f = bag(f).filter(w => !PART.has(w)); by.set(k, [...(by.get(k) || []), e]); }
  NAMES = new Map(); KIN = new Map();
  for (const L of by.values()) {
    const G = []; for (const e of L.sort((x, y) => y.f.join('').length - x.f.join('').length)) { const fit = G.filter(g => g.every(o => kin(o.f, e.f))).sort((x, y) => y.reduce((n, o) => n + o.c, 0) - x.reduce((n, o) => n + o.c, 0)); if (fit.length && (e.f.length || fit.length === 1)) fit[0].push(e); else G.push([e]); }
    for (const g of G) { const best = [...g].sort((x, y) => y.mine - x.mine || y.ref - x.ref || y.c - x.c || y.n.length - x.n.length)[0].n, raws = g.flatMap(e => [...e.raws]); raws.forEach(r => NAMES.set(r, best)); KIN.set(norm(best), raws); }
  }
}
/** Nom sous lequel ranger cet auteur */
export const who = a => NAMES.get(norm(a)) || lead(a);
/** Toutes ses écritures connues */
export const spellings = a => [...new Set([norm(who(a)), norm(a), ...(KIN.get(norm(who(a))) || [])])];
/** Part des mots du titre et de l'auteur retrouvés dans un texte lu, à une faute près (0..1) */
const near = (a, b) => { if (a === b) return true; if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) if (a[i] === b[j]) i++, j++; else { if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else i++, j++; } return e + a.length - i + b.length - j <= 1; };
export function heard(text, b) {
  const T = [...new Set(norm(text).split(' '))], f = s => { const w = norm(s).split(' ').filter(x => x.length > 2 || /\d/.test(x)); return w.length ? w.reduce((n, x) => n + (T.some(t => near(x, t)) ? x.length : 0), 0) / w.reduce((n, x) => n + x.length, 0) : 0; };
  return f(b.t) * .6 + f(surname(b.a)[0]) * .4;
}

/** Texte lu sur une couverture (deux passes) -> quelques recherches courtes, les mots les plus sûrs d'abord */
export function asks(text) {
  const ok = w => w.length > 2 && /[aeiouy]/.test(w) && /[bcdfghj-np-tvwxz]/.test(w), L = [...new Set(text.split('\n').map(s => norm(s).split(' ').filter(ok).join(' ')).filter(s => s.length > 3))];
  const all = norm(text).split(' ').filter(w => w.length > 3 && ok(w)), twice = [...new Set(all)].filter(w => all.filter(x => x === w).length > 1 && !/^(roman|prix|lectrices|edition|tome|policier|traduit)$/.test(w)), long = [...L].sort((x, y) => y.length - x.length);
  return [...new Set([twice.slice(0, 5).join(' '), L.slice(0, 4).join(' '), long.slice(0, 2).join(' '), long[0], long[1]].filter(Boolean))].slice(0, 4);
}

const MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
/** Chiffres d'une année ('' = depuis toujours) sur les livres lus */
export function stats(all, y, today) {
  const l = all.filter(b => !y || b.date?.startsWith(y)), sum = f => l.reduce((n, b) => n + (f(b) || 0), 0), rated = l.filter(b => b.r), P = l.filter(b => b.p), dated = l.filter(b => b.date).map(b => b.date).sort();
  const tally = f => { const m = new Map(); for (const b of l) for (const k of [f(b)].flat().filter(Boolean)) m.set(k, (m.get(k) || 0) + 1); return [...m]; }, desc = m => m.sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(b[0], 'fr')).slice(0, 6);
  const from = y ? `${y}-01-01` : dated[0] || today, to = y && y < today.slice(0, 4) ? `${y}-12-31` : today, days = Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5) + 1), pages = sum(b => b.p), by = (a, f) => [...a].sort(f)[0];
  const years = dated.length ? Array.from({ length: +today.slice(0, 4) - +dated[0].slice(0, 4) + 1 }, (_, i) => String(+dated[0].slice(0, 4) + i)).slice(-10) : [];
  const bars = y ? MO.map((name, i) => { const k = `${y}-${String(i + 1).padStart(2, '0')}`; return { k, s: name[0].toUpperCase(), name: `${name} ${y}`, l: l.filter(b => b.date?.startsWith(k)) }; }) : years.map(k => ({ k, s: k, name: k, l: l.filter(b => b.date?.startsWith(k)) }));
  return { n: l.length, pages, mean: rated.length ? +(sum(b => b.r) / rated.length).toFixed(1) : 0, avg: P.length ? Math.round(pages / P.length) : 0, ppd: Math.round(pages / days), pm: +(l.length / Math.max(1, days / 30.44)).toFixed(1),
    bars: bars.map(b => ({ ...b, n: b.l.length })), genres: desc(tally(b => b.g)), authors: desc(tally(b => who(b.a))), decades: tally(b => b.y && Math.floor(b.y / 10) * 10).sort((a, b) => a[0] - b[0]).map(([k, n]) => [`Années ${k}`, n]),
    long: by(P, (a, b) => b.p - a.p), short: by(P, (a, b) => a.p - b.p), old: by(l.filter(b => b.y), (a, b) => a.y - b.y), best: by(rated, (a, b) => b.r - a.r || (b.elo || 0) - (a.elo || 0)), countries: f => new Set(l.map(f).filter(Boolean)).size };
}

// Français ou pas : mots propres à chaque langue. Les mots communs au français et à d'autres (« la », « un », « il », « de »…) ne prouvent rien.
const FRW = new Set('le les des du une et est dans qui pour sur avec elle ils elles au aux ne pas ce cette ces sa ses leur leurs mais où sont ont été être plus comme par sans tout tous après depuis lorsque quand même deux alors jusqu nous vous je lui chez entre contre bien son ses fait'.split(' '));
const XXW = new Set('di che è della del dello delle degli dei con per una uno gli nel nella alla allo sono suo sua suoi loro anche più quando ma ed lo el los las y por para como pero su sus muy más está este esta es al o os uma um não com do da dos das em no na ao mais seu e i the and of to is his her with that from was by it for in at he she they und der die das den dem ein eine ist nicht mit von zu auf im sich het een van voor niet zijn haar met dat och att det som är på av till ett han hon og af er på jest nie się w z do'.split(' ').filter(w => !FRW.has(w)));
/** Vrai si le texte est en français, même court ; un nom ou un mot étranger isolé ne suffit pas à l'écarter */
export function isFr(s) {
  const W = String(s).toLowerCase().match(/\p{L}+/gu) || [], f = W.filter(w => FRW.has(w)).length, x = W.filter(w => XXW.has(w)).length + (/[¿¡ßłąęőåøãõìòñ]/i.test(s) ? 1 : 0) + (/[\u0370-\u05ff\u0600-\u06ff\u3040-\u9fff\uac00-\ud7af]/.test(s) ? 9 : 0);
  return f > 0 && f > x * 2;
}

/** Texte simple d'un résumé en HTML, paragraphes gardés */
export function plain(s) {
  const E = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', icirc: 'î', ucirc: 'û', ugrave: 'ù', rsquo: '’', lsquo: '‘', laquo: '«', raquo: '»', hellip: '…', mdash: '—', ndash: '–', oelig: 'œ' };
  const un = s => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => { const c = h ? parseInt(h, 16) : +d; return n ? E[n] ?? m : c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; }), strip = s => s.replace(/(?<=[\p{L},;:.])(?=<(?:i|em)>)|(?<=[\p{L}]<\/(?:i|em)>)(?=\p{L})/gu, ' ').replace(/<br[^>]*>|<\/(p|div|li|h\d)>/gi, '\n').replace(/<\/?[a-z][^>]*>/gi, '');
  return strip(un(strip(String(s || '')))).replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').replace(/ \? (?=\p{Ll})/gu, ' – ').trim();
}
/** Le résumé qui ressemble le plus à un 4e de couverture, parmi ceux trouvés en ligne : bon livre, en français, qui raconte l'histoire. '' si aucun ne convient. */
export function blurb(list, b, same) {
  const spam = /^extraits? ?:|texte intégral|édition numérique|typographi|fiche de lecture|\ben vo\b|mise en page|liseuse|table des matières|cette édition (contient|comprend)|domaine public/i, praise = /chef[- ]d.(œ|oe)uvre|best-?seller|l.auteur|écrivain|préface|roman (original|culte|bouleversant)|est un (roman|livre|récit)|traduction/gi;
  const me = norm(b.t), by = norm(b.a).split(' ').at(-1), tail = x => me.includes(' ') && by && norm(x.t).endsWith(' ' + me) && norm(x.a).includes(by); // « Jurassic Park - Tome 2 Le Monde perdu »
  const l = list.map((x, i) => { const d = plain(x.d), n = d.length; return { d, ok: n > 119 && isFr(d) && !spam.test(d) && (b.isbn && x.isbn === b.isbn || same(b, x.t, x.a) || tail(x)), s: (b.isbn && x.isbn === b.isbn ? 4 : 0) + (n < 250 ? -2 : n <= 1800 ? 2 : 0) - Math.min(3, (d.match(praise) || []).length) - i * .05 }; }).filter(x => x.ok).sort((x, y) => y.s - x.s);
  const d = l[0]?.d || ''; return d.length > 4000 ? d.slice(0, 3990).replace(/\s+\S*$/, '') + '…' : d;
}
