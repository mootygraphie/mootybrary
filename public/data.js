// Petit catalogue embarqué : sert à la démo et de vivier aux recommandations.
// titre|auteur|année|pages (environ)|genres
const RAW = `Dune|Frank Herbert|1965|900|sf,space opera,politique,désert
Le Messie de Dune|Frank Herbert|1969|330|sf,space opera,politique,désert
Fondation|Isaac Asimov|1951|420|sf,space opera,politique,classique
Les Robots|Isaac Asimov|1950|290|sf,robots,classique,nouvelles
Hypérion|Dan Simmons|1989|620|sf,space opera,mystère
La Chute d'Hypérion|Dan Simmons|1990|700|sf,space opera,mystère
Neuromancien|William Gibson|1984|320|sf,cyberpunk,noir
Ubik|Philip K. Dick|1969|280|sf,réalité trouble,classique
Le Maître du Haut Château|Philip K. Dick|1962|350|sf,uchronie,politique
Blade Runner|Philip K. Dick|1968|270|sf,robots,noir,réalité trouble
La Horde du Contrevent|Alain Damasio|2004|700|sf,aventure,voyage,français
Les Furtifs|Alain Damasio|2019|690|sf,dystopie,politique,français
La Zone du Dehors|Alain Damasio|1999|650|sf,dystopie,politique,français
Le Problème à trois corps|Liu Cixin|2008|430|sf,premier contact,science,mystère
La Forêt sombre|Liu Cixin|2008|650|sf,premier contact,science
Seul sur Mars|Andy Weir|2011|410|sf,survie,science,humour
Projet Dernière Chance|Andy Weir|2021|480|sf,premier contact,science,humour
La Main gauche de la nuit|Ursula K. Le Guin|1969|350|sf,voyage,politique,société
Les Dépossédés|Ursula K. Le Guin|1974|390|sf,politique,société
1984|George Orwell|1949|400|dystopie,politique,classique
Le Meilleur des mondes|Aldous Huxley|1932|320|dystopie,société,classique
Fahrenheit 451|Ray Bradbury|1953|220|dystopie,société,classique
Chroniques martiennes|Ray Bradbury|1950|320|sf,nouvelles,voyage,classique
La Servante écarlate|Margaret Atwood|1985|520|dystopie,société,politique
Station Eleven|Emily St. John Mandel|2014|480|post-apo,société,voyage
La Route|Cormac McCarthy|2006|250|post-apo,survie,noir
Silo|Hugh Howey|2011|620|post-apo,mystère,sf
Ravage|René Barjavel|1943|310|post-apo,français,classique
La Nuit des temps|René Barjavel|1968|410|sf,romance,français,classique
Des fleurs pour Algernon|Daniel Keyes|1966|310|sf,science,émotion,classique
Le Guide du voyageur galactique|Douglas Adams|1979|310|sf,humour,voyage
L'Éveil du Léviathan|James S. A. Corey|2011|620|sf,space opera,mystère,politique
La Stratégie Ender|Orson Scott Card|1985|380|sf,premier contact,space opera
Annihilation|Jeff VanderMeer|2014|220|sf,mystère,horreur
Solaris|Stanislas Lem|1961|320|sf,premier contact,réalité trouble,classique
2001 : L'Odyssée de l'espace|Arthur C. Clarke|1968|310|sf,premier contact,robots,classique
L'Espace d'un an|Becky Chambers|2014|440|sf,space opera,voyage,cocon
Un psaume pour les recyclés sauvages|Becky Chambers|2021|140|sf,robots,cocon,voyage
Le Nom du vent|Patrick Rothfuss|2007|660|fantasy,aventure,magie
Les Annales du Disque-monde : La Huitième Couleur|Terry Pratchett|1983|290|fantasy,humour,magie
De bons présages|Terry Pratchett|1990|430|fantasy,humour
Le Hobbit|J. R. R. Tolkien|1937|400|fantasy,aventure,voyage,classique
L'Assassin royal : L'Apprenti assassin|Robin Hobb|1995|500|fantasy,politique,magie
Le Château de Hurle|Diana Wynne Jones|1986|410|fantasy,magie,cocon,romance
Shining|Stephen King|1977|570|horreur,classique
Ça|Stephen King|1986|1100|horreur,aventure
22/11/63|Stephen King|2011|930|sf,voyage,uchronie,romance
Le Nom de la rose|Umberto Eco|1980|620|policier,mystère,histoire,classique
Le Crime de l'Orient-Express|Agatha Christie|1934|250|policier,mystère,classique
Le Chien des Baskerville|Arthur Conan Doyle|1902|250|policier,mystère,classique
Pars vite et reviens tard|Fred Vargas|2001|350|policier,mystère,français
Millénium : Les Hommes qui n'aimaient pas les femmes|Stieg Larsson|2005|570|policier,noir,politique
L'Étranger|Albert Camus|1942|190|classique,français,société
Le Petit Prince|Antoine de Saint-Exupéry|1943|100|classique,français,voyage,émotion
Kafka sur le rivage|Haruki Murakami|2002|640|réalité trouble,voyage,émotion
Le Comte de Monte-Cristo|Alexandre Dumas|1846|1500|classique,français,aventure
Vingt mille lieues sous les mers|Jules Verne|1870|620|sf,aventure,français,classique`;
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export const CATALOG = RAW.split('\n').map(l => l.split('|')).filter(l => +l[2]).map(([t, a, y, p, g]) => ({ id: slug(t + ' ' + a), t, a, y: +y, p: +p, g: g.split(',') }));
export const find = t => CATALOG.find(b => b.t === t);

const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function demo() {
  const mk = (t, o) => ({ ...find(t), ...o });
  const lu = [['Dune', 5, 20], ['La Horde du Contrevent', 5, 44], ['Hypérion', 5, 71], ['Le Problème à trois corps', 4.5, 96], ['Projet Dernière Chance', 5, 118], ['Seul sur Mars', 4, 150], ['Fondation', 4, 171], ['Les Robots', 4, 190], ['Ubik', 4.5, 214], ['Blade Runner', 3.5, 239], ['Neuromancien', 3, 262], ['Les Furtifs', 4, 290], ['1984', 5, 330], ['Fahrenheit 451', 4, 352], ['La Nuit des temps', 4.5, 380], ['Des fleurs pour Algernon', 5, 401], ['Le Guide du voyageur galactique', 4.5, 430], ['Le Messie de Dune', 3.5, 455], ['Chroniques martiennes', 4, 480], ['Le Crime de l\'Orient-Express', 3, 505], ['Shining', 3.5, 540], ['Le Petit Prince', 4, 570]]
    .map(([t, r, d]) => mk(t, { st: 'lu', r, date: day(d) }));
  Object.assign(lu[0], { note: 'Relu avant le film. Encore meilleur que dans mon souvenir.', quotes: ['La peur est la petite mort.'] });
  Object.assign(lu[2], { loan: { to: 'Camille', since: day(63) } });
  Object.assign(lu[4], { note: 'Rocky, meilleur personnage de l\'histoire des personnages.' });
  return [mk('La Chute d\'Hypérion', { st: 'cours', page: 412, date: day(6) }), ...lu,
    ...['La Forêt sombre', 'Les Dépossédés', 'Solaris', 'Silo', 'Annihilation', 'L\'Espace d\'un an', 'Un psaume pour les recyclés sauvages', 'Kafka sur le rivage', 'Le Nom de la rose'].map((t, i) => mk(t, { st: 'pal', date: day(12 + i * 37) })),
    ...[['L\'Éveil du Léviathan', 3, 'En poche si possible'], ['La Main gauche de la nuit', 3, ''], ['Station Eleven', 2, ''], ['Le Nom du vent', 2, ''], ['La Zone du Dehors', 1, ''], ['22/11/63', 1, 'Pas pressé']].map(([t, prio, wn], i) => mk(t, { st: 'wish', prio, wn, date: day(5 + i * 9) }))];
}
// Les 15 idées. demo = 1 : utilisable dès maintenant.
export const IDEAS = [
  ['Oracle de la PAL', 'Une envie, un temps de lecture : il tire ton prochain livre au sort.', 1],
  ['Rendez-vous à l\'aveugle', 'Un livre de ta PAL caché derrière trois indices. Tu acceptes avant de savoir.', 1],
  ['Galaxie de lectures', 'Chaque auteur est une constellation, chaque livre une étoile plus grosse si tu l\'as aimé.', 1],
  ['Duel de livres', 'Deux livres, un seul survit. Au fil des duels, ton vrai top se dessine.', 1],
  ['Cadeaux sans gaffe', 'Tes proches réservent un souhait depuis le lien public. L\'appli te le cache.', 1],
  ['Alerte doublon', 'Scanne en magasin : tu sais tout de suite si tu l\'as déjà, dans la PAL ou en souhait.', 1],
  ['Régime PAL', 'À ton rythme, combien de mois pour finir la pile, et combien de livres tu peux encore acheter.', 1],
  ['Capsule temporelle', 'Écris-toi un mot sur un livre. Il se rouvre dans un an.', 1],
  ['Qui a mon livre ?', 'Le nom de l\'emprunteur et le nombre de jours écoulés, sans rancune.', 1],
  ['EPUB reconnu tout seul', 'Dépose le fichier : titre et auteur sont lus dedans et la fiche se crée.', 1],
  ['Citations en photo', 'Photographie une page, surligne : la phrase rejoint ton carnet.', 0],
  ['Rétrospective de l\'année', 'Ton année en dix images à partager, façon générique de film.', 0],
  ['Passeport de lecture', 'Un tampon par pays d\'auteur, et des idées pour les cases vides.', 0],
  ['Bande-son', 'Une ambiance sonore par genre : pont de vaisseau, pluie, bibliothèque.', 0],
  ['Lecture à deux', 'Tu lis le même livre qu\'un ami. Ses commentaires se débloquent quand tu atteins sa page.', 0]];
