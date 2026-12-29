// Vivier des suggestions « Pour toi », en plus du petit catalogue de data.js. Titres et auteurs vérifiés un par un dans Open Library ou Apple Livres.
// titre|auteur|première parution|genres|couverture (o… : Open Library, sinon Apple Livres)|ISBN. Pas de nombre de pages : on ne l'invente pas.
import { slug } from './data.js';
const RAW = `Les Cavernes d'acier|Isaac Asimov|1954|sf,robots,policier,classique|o14417285
La Fin de l'éternité|Isaac Asimov|1955|sf,uchronie,classique|o11393749|9782207301050
Les Dieux eux-mêmes|Isaac Asimov|1972|sf,premier contact,science|o15776230|9782207301739
Rendez-vous avec Rama|Arthur C. Clarke|1973|sf,premier contact,science,classique
Les Enfants d'Icare|Arthur C. Clarke|1953|sf,premier contact,classique|Publication211/v4/d7/52/a3/d752a318-06d6-4516-b8b2-27fc03d458b5/9782820512239-001-x.jpeg|9782820512239
Substance Mort|Philip K. Dick|1977|sf,réalité trouble,noir|o14614988|9782207502525
Le Dieu venu du Centaure|Philip K. Dick|1965|sf,réalité trouble|o982024|9782290315415
Coulez mes larmes, dit le policier|Philip K. Dick|1974|sf,réalité trouble,dystopie|o978903|9782264030030
Le Temps désarticulé|Philip K. Dick|1959|sf,réalité trouble
Glissement de temps sur Mars|Philip K. Dick|1964|sf,réalité trouble
Demain les chiens|Clifford D. Simak|1952|sf,robots,classique,nouvelles|o981914|9782290308592
Au carrefour des étoiles|Clifford D. Simak|1963|sf,premier contact,classique|o8577999|9782277118473
Étoiles, garde-à-vous !|Robert A. Heinlein|1959|sf,space opera,politique,classique|o14632340|9782277115625
En terre étrangère|Robert A. Heinlein|1961|sf,société,classique|o14614987|9782221141571
Révolte sur la Lune|Robert A. Heinlein|1966|sf,politique,classique|o14631269|9782253133094
Une porte sur l'été|Robert A. Heinlein|1957|sf,romance,classique|o981701|9782290005101
Tous à Zanzibar|John Brunner|1968|sf,dystopie,politique,classique|o976976|9782253071808
Le Troupeau aveugle|John Brunner|1972|sf,dystopie,politique|o10483750|9782277212331
Sur l'onde de choc|John Brunner|1975|sf,cyberpunk,dystopie|o11819014|9782277213680
La Guerre éternelle|Joe Haldeman|1974|sf,space opera,politique,classique|o12124933|9782290022542
L'Homme démoli|Alfred Bester|1953|sf,policier,classique|Publication221/v4/75/c0/4b/75c04b09-8b32-37a7-a00a-7dbe461e509a/0004094447.jpg
Terminus les étoiles|Alfred Bester|1956|sf,aventure,classique
Un cantique pour Leibowitz|Walter M. Miller|1959|post-apo,sf,classique|o968823|9782070417674
Le Monde inverti|Christopher Priest|1974|sf,réalité trouble,mystère|o968941|9782070421497
Le Prestige|Christopher Priest|1995|sf,mystère,réalité trouble|o973623|9782207251492
La Séparation|Christopher Priest|2002|sf,uchronie,histoire
Les Monades urbaines|Robert Silverberg|1971|sf,dystopie,société|o10779627|9782221000373
L'Oreille interne|Robert Silverberg|1972|sf,société,émotion|o8689408|9782070319374
Les Profondeurs de la Terre|Robert Silverberg|1970|sf,premier contact,voyage|o8762558|9782253025771
Le Château de Lord Valentin|Robert Silverberg|1980|sf,fantasy,voyage,aventure|o977007|9782253072386
Le Monde du fleuve|Philip José Farmer|1971|sf,aventure,voyage
Tschaï|Jack Vance|1968|sf,aventure,voyage
La Planète géante|Jack Vance|1952|sf,aventure,voyage
La Machine à explorer le temps|H. G. Wells|1895|sf,classique,voyage|o2136580|9782070365876
La Guerre des mondes|H. G. Wells|1898|sf,premier contact,classique|o14614995
L'Homme invisible|H. G. Wells|1897|sf,classique,horreur|o2132527|9782013220729
L'Île du docteur Moreau|H. G. Wells|1896|sf,horreur,classique|o14861030|9788003080809
La Planète des singes|Pierre Boulle|1963|sf,aventure,français,classique|o3107947|9782266118323
Malevil|Robert Merle|1972|post-apo,survie,français,classique|o967609|9782070374441
Un animal doué de raison|Robert Merle|1967|sf,politique,français|o967727|9782070377794
Niourk|Stefan Wul|1957|post-apo,sf,français,aventure|o969254|9782070513451
Oms en série|Stefan Wul|1957|sf,français,premier contact|o2144596|9782207250761
La Compagnie des glaces|G.-J. Arnaud|1980|post-apo,français,aventure|o13587836|9782830208313
Le Voyageur imprudent|René Barjavel|1944|sf,voyage,français,classique|o7267304|9782070364855
Le Grand Secret|René Barjavel|1973|sf,romance,français|o13384589|9782266001212
Une rose au paradis|René Barjavel|1981|post-apo,français|o11735213|9782266032582
La Guerre des mouches|Jacques Spitz|1938|sf,français,classique|o988112|9782841420674
Les Guerriers du silence|Pierre Bordage|1993|sf,space opera,français|o13275535|9782841720866
Wang|Pierre Bordage|1996|sf,dystopie,français|o981942|9782290311295
Les Derniers Hommes|Pierre Bordage|2000|post-apo,français|o3111603|9782290314289
Abzalon|Pierre Bordage|1998|sf,space opera,français,voyage|o982102|9782290319932
Aucun homme n'est une île|Christophe Lambert|2014|sf,uchronie,français|o14080148|9782290072219
Le Goût de l'immortalité|Catherine Dufour|2005|sf,dystopie,français|o12639035|9782253119296
Le Déchronologue|Stéphane Beauverger|2009|sf,uchronie,aventure,français|o6921586|9782917157053
Latium|Romain Lucazeau|2016|sf,space opera,français
La Nuit du faune|Romain Lucazeau|2021|sf,voyage,français|o13161212|9782226461582
Le Silence de la cité|Élisabeth Vonarburg|1981|sf,post-apo,français|o14825759|9782354089252
Rosewater|Tade Thompson|2016|sf,premier contact,cyberpunk|o14181580|9782290257890
Binti|Nnedi Okorafor|2015|sf,space opera,voyage
La Parabole du semeur|Octavia E. Butler|1993|post-apo,dystopie,société|o3110086|9782277239482
Liens de sang|Octavia E. Butler|1979|sf,histoire,société
L'Aube|Octavia E. Butler|1987|sf,premier contact|o15239720|9791030705065
Novice|Octavia E. Butler|2005|sf,horreur|o14181790|9782846261241
L'Autre Côté du rêve|Ursula K. Le Guin|1971|sf,réalité trouble|o2151620|9782253072430
La Vallée de l'éternel retour|Ursula K. Le Guin|1985|sf,société,post-apo|o3128549|9782742702985
Terremer|Ursula K. Le Guin|1968|fantasy,magie,voyage,classique|o975122|9782221094617
La Cinquième Saison|N. K. Jemisin|2015|post-apo,fantasy,magie|o15144451|9782290172841
Genèse de la cité|N. K. Jemisin|2020|fantasy,société
La Justice de l'ancillaire|Ann Leckie|2013|sf,space opera,politique|Publication6/v4/17/81/a3/1781a377-d750-7391-b8d2-0d61de7a2a0e/front_cover.jpg|9782290111345
Un souvenir nommé empire|Arkady Martine|2019|sf,space opera,politique|Publication122/v4/13/0a/11/130a1170-b3cc-59b5-0439-956b63ff533e/9782290236253.jpg|9782290236253
Dans la toile du temps|Adrian Tchaikovsky|2015|sf,space opera,science,premier contact|Publication221/v4/ba/20/96/ba20966e-b210-82e2-3664-ef0cc8e6483d/9782207138601.jpg|9782207138601
Chiens de guerre|Adrian Tchaikovsky|2017|sf,science,société|Publication114/v4/31/52/b2/3152b292-e206-68a9-e386-12c94257bf5c/9782207141892.jpg|9782207141892
Vision aveugle|Peter Watts|2006|sf,premier contact,science,horreur|o8691723|9782265087446
Starfish|Peter Watts|1999|sf,science,horreur
Diaspora|Greg Egan|1997|sf,science,voyage
La Cité des permutants|Greg Egan|1994|sf,science,réalité trouble|o976996|9782253072249
Axiomatique|Greg Egan|1995|sf,nouvelles,science
La Tour de Babylone|Ted Chiang|2002|sf,nouvelles,science,premier contact|o10386844|9782207254561
La Ménagerie de papier|Ken Liu|2015|sf,nouvelles,émotion
Mars la rouge|Kim Stanley Robinson|1992|sf,science,politique|o10524925|9782266138345
Chroniques des années noires|Kim Stanley Robinson|2002|uchronie,histoire,sf
Le Ministère du futur|Kim Stanley Robinson|2020|sf,politique,science|o14855388|9791028120863
Aurora|Kim Stanley Robinson|2015|sf,voyage,science
2312|Kim Stanley Robinson|2012|sf,space opera,science|o8542908|9782330075347
Une forme de guerre|Iain M. Banks|1987|sf,space opera,politique|o13332041|9782221103463
L'Homme des jeux|Iain M. Banks|1988|sf,space opera,politique|o8642811|9782221069318
L'Usage des armes|Iain M. Banks|1990|sf,space opera,noir|o8668900|9782221105498
L'Algébriste|Iain M. Banks|2004|sf,space opera|o8746982|9782352940005
L'Espace de la révélation|Alastair Reynolds|2000|sf,space opera,mystère|Publication221/v4/91/ef/1c/91ef1c41-5943-16bd-425f-2813cb3d7fae/9782381632117.jpg|9782381632117
La Pluie du siècle|Alastair Reynolds|2004|sf,uchronie,policier
La Millième Nuit|Alastair Reynolds|2005|sf,space opera,mystère|Publication122/v4/35/a3/9c/35a39c0f-bbe0-1729-ecf7-06d3888c1306/9782381630540.jpg|9782381630540
Un feu sur l'abîme|Vernor Vinge|1992|sf,space opera,premier contact|o976985|9782253072089
Au tréfonds du ciel|Vernor Vinge|1999|sf,space opera,premier contact
Spin|Robert Charles Wilson|2005|sf,premier contact,science|o8794006|9782207258040
Les Chronolithes|Robert Charles Wilson|2001|sf,mystère,politique|o973656|9782207253168
Darwinia|Robert Charles Wilson|1998|sf,uchronie,voyage|o973594|9782207249383
Les Affinités|Robert Charles Wilson|2015|sf,société
Des milliards de tapis de cheveux|Andreas Eschbach|1995|sf,space opera,mystère|Publication221/v4/de/ec/05/deec0509-d8db-417a-8495-c56d5deece7d/cover.jpg|9782841721115
Jésus vidéo|Andreas Eschbach|1998|sf,mystère,aventure|Publication221/v4/46/60/22/46602200-71c8-9603-23db-adf0501b1ded/cover.jpg|9782841721672
Le Samouraï virtuel|Neal Stephenson|1992|sf,cyberpunk,humour|o974968|9782221079461
L'Âge de diamant|Neal Stephenson|1995|sf,cyberpunk,science|o14615002|9782253072102
Anatèm|Neal Stephenson|2008|sf,science,mystère
Cryptonomicon|Neal Stephenson|1999|histoire,science,aventure|o977005|9782253072362
Comte Zéro|William Gibson|1986|sf,cyberpunk,noir|o981940|9782290311264
Gravé sur chrome|William Gibson|1986|sf,cyberpunk,nouvelles|o981728|9782290029404
Identification des schémas|William Gibson|2003|cyberpunk,mystère|o14361767|9782253111139
Carbone modifié|Richard Morgan|2002|sf,cyberpunk,policier,noir|o14856993|9782914370424
Water Knife|Paolo Bacigalupi|2015|sf,dystopie,noir
Player One|Ernest Cline|2011|sf,aventure,dystopie|o9367521|9782749917726
Artémis|Andy Weir|2017|sf,science,aventure,humour|Publication126/v4/ea/12/4a/ea124a68-4343-47f0-95f8-1ca7ad7bfc7f/9791028108816-001-x.jpeg|9791028108816
Dark Matter|Blake Crouch|2016|sf,réalité trouble,science
Récursion|Blake Crouch|2019|sf,réalité trouble,science|o15676573|9782290233153
Wayward Pines|Blake Crouch|2012|sf,mystère,horreur
Le Vieil Homme et la guerre|John Scalzi|2005|sf,space opera,humour
Redshirts|John Scalzi|2012|sf,space opera,humour|o8747739|9782841726264
Apprendre, si par bonheur|Becky Chambers|2019|sf,voyage,science|o12996465|9782367935423
La Voix des morts|Orson Scott Card|1986|sf,premier contact,société|o14494294|9782290312926
Le Septième Fils|Orson Scott Card|1987|fantasy,uchronie,magie|o968753|9782070415748
Endymion|Dan Simmons|1996|sf,space opera,voyage|o10752231|9782266175050
Ilium|Dan Simmons|2003|sf,space opera,aventure|o10765134|9782266149150
Terreur|Dan Simmons|2007|horreur,histoire,survie|o15208704|9782298025767
L'Échiquier du mal|Dan Simmons|1989|horreur,mystère|o968761|9782070415885
Nuit d'été|Dan Simmons|1991|horreur,mystère|o12929826|9782226065001
Drood|Dan Simmons|2009|horreur,histoire,mystère|o12286341|9782221114001
Simetierre|Stephen King|1983|horreur|o10712850|9782724278484
Misery|Stephen King|1987|horreur,noir|o14652997|9782724247497
Le Fléau|Stephen King|1978|horreur,post-apo|o14657541|9782709610209
Carrie|Stephen King|1974|horreur|o15091654|9782277118350
Salem|Stephen King|1975|horreur,classique|o14651947|9782266029612
Dead Zone|Stephen King|1979|horreur,politique|o14656791|9782709603041
La Ligne verte|Stephen King|1996|émotion,mystère,noir|o14652781|9782290051573
Le Pistolero|Stephen King|1982|fantasy,aventure,horreur|o14655690|9782290138922
Marche ou crève|Stephen King|1979|dystopie,horreur,survie|o14654080|9782724281934
Running Man|Stephen King|1982|dystopie,sf|o14653007|9782290026946
Joyland|Stephen King|2013|policier,mystère,émotion|o15240953|9782253183969
Billy Summers|Stephen King|2021|policier,noir
L'Institut|Stephen King|2019|horreur,sf|o11950606|9782226443274
Dôme|Stephen King|2009|sf,horreur|o14652456|9782226220592
Je suis une légende|Richard Matheson|1954|horreur,post-apo,classique|o10348437|9782070418077
L'Homme qui rétrécit|Richard Matheson|1956|sf,survie,classique|o3075987|9782070415816
Le Jeune Homme, la mort et le temps|Richard Matheson|1975|sf,romance,voyage|o968769|9782070416141
Dracula|Bram Stoker|1897|horreur,classique|o10749906|9782211074384
Hantise|Shirley Jackson|1959|horreur,classique
La Maison des feuilles|Mark Z. Danielewski|2000|horreur,réalité trouble|o14636088|9782381960647
Entretien avec un vampire|Anne Rice|1976|horreur,romance|Publication125/v4/e5/a0/ca/e5a0ca29-9712-e0bd-b28a-fb8b52351849/9782259218429.jpg|9782259218429
Notre part de nuit|Mariana Enriquez|2019|horreur,politique
La Foire des ténèbres|Ray Bradbury|1962|horreur,fantasy,classique|o973823|9782207500712
L'Homme illustré|Ray Bradbury|1951|sf,nouvelles,classique
World War Z|Max Brooks|2006|post-apo,horreur,politique
Je suis Pilgrim|Terry Hayes|2013|policier,noir,politique|o10401188|9782709645805
Le Passage|Justin Cronin|2010|post-apo,horreur,survie|o10411353|9782266218573
Dans la forêt|Jean Hegland|1996|post-apo,survie,émotion|o15158060|9782351786444
Le Mur invisible|Marlen Haushofer|1963|survie,réalité trouble,classique|o991513|9782868698322
L'Aveuglement|José Saramago|1995|dystopie,société,classique|o964350|9782020403436
Auprès de moi toujours|Kazuo Ishiguro|2005|sf,émotion,dystopie|o14615020|9782848930190
Klara et le Soleil|Kazuo Ishiguro|2021|sf,robots,émotion|o14629298|9782073002310
Le Géant enfoui|Kazuo Ishiguro|2015|fantasy,voyage,émotion|o10777343|9782762138986
Cartographie des nuages|David Mitchell|2004|sf,voyage,histoire|o12898672|9782879294858
L'Orange mécanique|Anthony Burgess|1962|dystopie,société,classique|Publication221/v4/d5/ff/a9/d5ffa92f-3f6d-807f-15a2-b7fbc82e26ba/9782221130339.jpg|9782221130339
Le Berceau du chat|Kurt Vonnegut|1963|sf,humour,classique|o964449|9782020485012
Le Maître et Marguerite|Mikhaïl Boulgakov|1967|classique,humour,réalité trouble
Stalker|Arkadi Strougatski|1972|sf,premier contact,classique
Il est difficile d'être un dieu|Arkadi Strougatski|1964|sf,politique,classique|Publication126/v4/63/c0/8e/63c08e32-46c9-f2ec-3af9-29d746024873/6610000468416.jpg
Métro 2033|Dmitry Glukhovsky|2005|post-apo,survie,horreur
La Cyberiade|Stanislas Lem|1965|sf,robots,humour,nouvelles|o973756|9782207301098
L'Invincible|Stanislas Lem|1964|sf,premier contact,robots
Sa Majesté des mouches|William Golding|1954|survie,société,classique|o15213857|9782070374809
Le Complot contre l'Amérique|Philip Roth|2004|uchronie,politique,histoire|o15213846|9782070337903
Fatherland|Robert Harris|1992|uchronie,policier,politique|o3108116|9782266124904
La Ferme des animaux|George Orwell|1945|dystopie,politique,classique|o12707888
Les Testaments|Margaret Atwood|2019|dystopie,société,politique|o14339095|9782221254547
Le Dernier Homme|Margaret Atwood|2003|post-apo,dystopie,sf|o13801015|9782221101018
L'Hôtel de verre|Emily St. John Mandel|2020|mystère,société
L'Anomalie|Hervé Le Tellier|2020|sf,français,mystère|o12947545|9782072965821
Le Pouvoir|Naomi Alderman|2016|dystopie,société,politique|o15653435|9782702163405
Vox|Christina Dalcher|2018|dystopie,société|o15695182|9782841119882
Le Dernier Magicien|Megan Lindholm|1986|fantasy,magie,société
Le Silmarillion|J. R. R. Tolkien|1977|fantasy,classique|o13179766|9782267047080
Le Trône de fer|George R. R. Martin|1996|fantasy,politique,aventure|o15123760|9782756402154
Le Voyage de Haviland Tuf|George R. R. Martin|1986|sf,humour,nouvelles
Riverdream|George R. R. Martin|1982|horreur,histoire|o15123761|9782915159530
Elric des dragons|Michael Moorcock|1972|fantasy,magie,classique|o11958133|9782266033077
La Voie des rois|Brandon Sanderson|2010|fantasy,magie,aventure
Elantris|Brandon Sanderson|2005|fantasy,magie,politique
Warbreaker|Brandon Sanderson|2009|fantasy,magie,politique
L'Empire ultime|Brandon Sanderson|2006|fantasy,magie,aventure|o13912186|9782253023609
Premier sang|Joe Abercrombie|2006|fantasy,noir,aventure
Servir froid|Joe Abercrombie|2009|fantasy,noir,aventure|o10242324|9782352946373
Le Dernier Vœu|Andrzej Sapkowski|1993|fantasy,nouvelles,magie,aventure|Publication221/v4/b6/ee/80/b6ee8019-05c1-be2a-60c2-e16b3eb9d4ba/9782820507082-001-x.jpeg|9782820507082
Jonathan Strange et Mr Norrell|Susanna Clarke|2004|fantasy,magie,histoire|o15275375|9782221104040
Piranèse|Susanna Clarke|2020|fantasy,mystère,réalité trouble
American Gods|Neil Gaiman|2001|fantasy,voyage,mystère|o14847782|9782290330418
Neverwhere|Neil Gaiman|1996|fantasy,aventure|o11223210|9782290303344
Coraline|Neil Gaiman|2002|fantasy,horreur|o12052953|9782226453587
Stardust|Neil Gaiman|1999|fantasy,romance,aventure
L'Océan au bout du chemin|Neil Gaiman|2013|fantasy,émotion|o13661987|9782290091777
Mortimer|Terry Pratchett|1987|fantasy,humour|o15161269|9782841726912
Au guet !|Terry Pratchett|1989|fantasy,humour,policier|o14088743|9782841720453
La Longue Terre|Terry Pratchett|2012|sf,voyage,aventure|o14648706|9782841726370
Le Prieuré de l'oranger|Samantha Shannon|2019|fantasy,magie,romance|o15261900|9782290255858
Déracinée|Naomi Novik|2015|fantasy,magie,romance
Babel|R. F. Kuang|2022|fantasy,politique,histoire,magie
Gagner la guerre|Jean-Philippe Jaworski|2009|fantasy,politique,français,aventure
Même pas mort|Jean-Philippe Jaworski|2013|fantasy,histoire,français|o14840955|9782361831004
Janua vera|Jean-Philippe Jaworski|2007|fantasy,nouvelles,français|o8785080|9782915793284
Les Fiancés de l'hiver|Christelle Dabos|2013|fantasy,magie,français|o8598143|9782070653768
La Forêt des Mythagos|Robert Holdstock|1984|fantasy,mystère|o10595284|9782070316700
Les Royaumes du Nord|Philip Pullman|1995|fantasy,aventure,magie|o15172996|9782070348190
Princess Bride|William Goldman|1973|fantasy,humour,romance
L'Histoire sans fin|Michael Ende|1979|fantasy,aventure,classique|o14591187|9782234015524
Momo|Michael Ende|1973|fantasy,classique,société|o8751329|9782747024693
Perdido Street Station|China Miéville|2000|fantasy,noir,horreur|o8740575|9782266165402
The City and the City|China Miéville|2009|policier,réalité trouble,politique
Les Voies d'Anubis|Tim Powers|1983|fantasy,uchronie,histoire,aventure|o982317|9782290336939
Borne|Jeff VanderMeer|2017|post-apo,sf,horreur
1Q84|Haruki Murakami|2009|réalité trouble,mystère,romance
Cent ans de solitude|Gabriel García Márquez|1967|classique,réalité trouble,histoire|o963821|9782020238113
Fictions|Jorge Luis Borges|1944|nouvelles,réalité trouble,classique|o12715740|9782070366149
La Métamorphose|Franz Kafka|1915|classique,réalité trouble|o11664004|9782092833384
Le Procès|Franz Kafka|1925|classique,dystopie,réalité trouble|o9823922|9782070378401
Si par une nuit d'hiver un voyageur|Italo Calvino|1979|réalité trouble,humour,classique|o963859|9782020251570
Le Baron perché|Italo Calvino|1957|classique,humour,aventure|o12132141|9782020055093
Le Désert des Tartares|Dino Buzzati|1940|classique,réalité trouble,désert|o15254194|9782253003755
Le K|Dino Buzzati|1966|nouvelles,réalité trouble,classique|o980365|9782266122351
L'Écume des jours|Boris Vian|1947|classique,français,réalité trouble,romance|o15255290|9782264009326
La Peste|Albert Camus|1947|classique,français,société|Publication122/v4/54/6f/f1/546ff1eb-d2aa-b896-6361-26d0afe78983/9782072442193.jpg|9782072442193
Le Rivage des Syrtes|Julien Gracq|1951|classique,français|o7266577|9782714303592
La Vie devant soi|Romain Gary|1975|classique,français,émotion|o10374575|9782070420315
Les Racines du ciel|Romain Gary|1956|classique,français,aventure|o11669864
La Promesse de l'aube|Romain Gary|1960|classique,français,émotion|o15125969|9782070363735
Voyage au bout de la nuit|Louis-Ferdinand Céline|1932|classique,français,noir|o15253442|9782070360284
Le Parfum|Patrick Süskind|1985|noir,histoire,classique|o15253453|9782253044901
L'Ombre du vent|Carlos Ruiz Zafón|2001|mystère,histoire,romance|o10833361|9782246631613
Marina|Carlos Ruiz Zafón|1999|mystère,horreur|o14591461
Les Trois Mousquetaires|Alexandre Dumas|1844|aventure,histoire,français,classique|Publication7/v4/0a/01/fd/0a01fdfd-0d18-14cd-a9bc-29e710e58505/coverArt.b12215.jpg
Moby Dick|Herman Melville|1851|aventure,voyage,classique|o11023042|9782266010184
L'Île au trésor|Robert Louis Stevenson|1883|aventure,voyage,classique|o12819023|9782070577118
Martin Eden|Jack London|1909|classique,société|o15252384|9782752905536
Le Talon de fer|Jack London|1908|dystopie,politique,classique|o988052|9782841092055
Croc-Blanc|Jack London|1906|aventure,classique,survie|o12030049|9782261008568
Des souris et des hommes|John Steinbeck|1937|classique,société,émotion|o15153616|9782070306473
Les Raisins de la colère|John Steinbeck|1939|classique,société,voyage|o15003492
Gatsby le Magnifique|F. Scott Fitzgerald|1925|classique,romance,société|o10757874|9782253176725
L'Attrape-cœurs|J. D. Salinger|1951|classique,société|o14577327|9782266125352
Ne tirez pas sur l'oiseau moqueur|Harper Lee|1960|classique,société|o15153502|9782877065504
Méridien de sang|Cormac McCarthy|1985|noir,histoire|o964446|9782020484954
Ils étaient dix|Agatha Christie|1939|policier,mystère,classique|Publication211/v4/41/15/79/41157930-ddcd-836c-5223-82b9480eaaf1/9782702436776-001-x.jpeg|9782702436776
Le Meurtre de Roger Ackroyd|Agatha Christie|1926|policier,mystère,classique|Publication/v4/51/59/5d/51595df3-e45c-4c8c-2519-c9d6a9ccae66/9782702436769-X.jpg|9782702436769
Mort sur le Nil|Agatha Christie|1937|policier,mystère,classique,voyage|Publication211/v4/4e/6d/55/4e6d55bb-cf6d-bc0e-7f67-e84fa6195d88/9782702436615-001-x.jpeg|9782702436615
Une étude en rouge|Arthur Conan Doyle|1887|policier,mystère,classique|Publication49/v4/62/87/3d/62873def-07ec-4b83-7ae1-8b3dc0ca783d/cover.jpg
Le Monde perdu|Arthur Conan Doyle|1912|aventure,sf,classique|Publication211/v4/97/24/17/972417dd-cc55-7bbf-0120-297ded8e22b5/cover.jpg|9782010139239
Le Grand Sommeil|Raymond Chandler|1939|policier,noir,classique|o968459|9782070406470
Le Dahlia noir|James Ellroy|1987|policier,noir,histoire|o15229634|9782744196614
Shutter Island|Dennis Lehane|2003|policier,mystère,réalité trouble|o13518212|9782743629380
Mystic River|Dennis Lehane|2001|policier,noir,émotion|o10635661|9782743612818
Le Silence des agneaux|Thomas Harris|1988|policier,horreur|o10612193|9782266120159
Le Poète|Michael Connelly|1996|policier,noir|o963938|9782020285339
Les Égouts de Los Angeles|Michael Connelly|1992|policier,noir|o963804|9782020235259
Meurtriers sans visage|Henning Mankell|1991|policier,noir,société|o13157623|9782267011050
La Princesse des glaces|Camilla Läckberg|2003|policier,mystère|o8379576|9782742775477
Le Bonhomme de neige|Jo Nesbø|2007|policier,noir|o8313809|9782070427987
La Femme en vert|Arnaldur Indridason|2001|policier,noir,émotion|Publication211/v4/dc/40/64/dc4064ac-9276-eee0-6b17-fc43ffff7c1d/cover.jpg
Miséricorde|Jussi Adler-Olsen|2007|policier,noir|o11681161|9782298057959
Smilla et l'amour de la neige|Peter Høeg|1992|policier,mystère|o10640611|9782020215367
L'Homme aux cercles bleus|Fred Vargas|1991|policier,mystère,français|o982070|9782290318324
Debout les morts|Fred Vargas|1995|policier,mystère,français,humour|o992634|9782878580686
Sous les vents de Neptune|Fred Vargas|2004|policier,mystère,français|o11517687|9782878581904
Un long dimanche de fiançailles|Sébastien Japrisot|1991|histoire,romance,français,mystère|o968041|9782070387366
Les Rivières pourpres|Jean-Christophe Grangé|1998|policier,noir,français|o9657640|9782253171676
La Chambre des morts|Franck Thilliez|2005|policier,noir,français
Le Syndrome E|Franck Thilliez|2010|policier,science,français|o13913767|9782266211727
Travail soigné|Pierre Lemaitre|2006|policier,noir,français|o12198490|9782702433621
Au revoir là-haut|Pierre Lemaitre|2013|histoire,français,société|o8376020|9782226249678
Alex|Pierre Lemaitre|2011|policier,noir,français|o12283721|9782253166443
La Vérité sur l'affaire Harry Quebert|Joël Dicker|2012|policier,mystère|o15264036|9782877068635
Nymphéas noirs|Michel Bussi|2011|policier,mystère,français|o10453520|9782298104783
Glacé|Bernard Minier|2011|policier,noir,français|Publication111/v4/8f/a9/89/8fa9898e-f67d-7d18-795b-ec104216090b/9782845635357.jpg|9782845635357
Les Apparences|Gillian Flynn|2012|policier,noir,mystère|o11567631|9782355841170
Le Maître des illusions|Donna Tartt|1992|mystère,noir|o15262746|9782724276886
Le Pendule de Foucault|Umberto Eco|1988|mystère,histoire|o15252663|9782253059493
Les Piliers de la Terre|Ken Follett|1989|histoire,aventure|o10546686|9782253059530
La Chute des géants|Ken Follett|2010|histoire,romance,politique|o10546260|9782253125952
Le Chardonneret|Donna Tartt|2013|émotion,mystère|o11429910|9782266250764
Circé|Madeline Miller|2018|fantasy,magie,émotion|o15391788|9782919547579
La Voleuse de livres|Markus Zusak|2005|histoire,émotion|o15267026|9782266175968
Le Problème Spinoza|Irvin Yalom|2012|histoire|o7267049|9782351761519
Orgueil et Préjugés|Jane Austen|1813|classique,romance,société|o14534647|9782352875109
Jane Eyre|Charlotte Brontë|1847|classique,romance|o11003229|9782266033695
Les Hauts de Hurlevent|Emily Brontë|1847|classique,romance,noir
Rebecca|Daphné du Maurier|1938|classique,mystère,romance|o15049587
Tè Mawon|Michael Roch|2022|sf,français,société|o12750116|9782370491893
Quitter les monts d'Automne|Émilie Querbalec|2020|sf,space opera,français,voyage|o14547396|9782253103448
Vita Nostra|Marina et Sergueï Diatchenko|2007|fantasy,magie,réalité trouble
La Maison au milieu de la mer céruléenne|TJ Klune|2020|fantasy,cocon,romance,magie
La Maison dans laquelle|Mariam Petrosyan|2009|réalité trouble,fantasy
Un gars et son chien à la fin du monde|C. A. Fletcher|2019|post-apo,voyage,émotion|o15208302|9782290367001
Les Sept Morts d'Evelyn Hardcastle|Stuart Turton|2018|policier,mystère,réalité trouble
Les Quinze Premières Vies d'Harry August|Claire North|2014|sf,mystère,voyage|o15596102|9782370720047
Demain, et demain, et demain|Gabrielle Zevin|2022|émotion,société|o15228986|9782265155602
Replay|Ken Grimwood|1986|sf,voyage,romance,émotion|o15151341|9782020321266
Sphère|Michael Crichton|1987|sf,science,mystère|o10618430|9782221054536
Jurassic Park|Michael Crichton|1990|sf,science,aventure|o979451|9782266005661
La Variété Andromède|Michael Crichton|1969|sf,science|o13076558|9782266061667
Contact|Carl Sagan|1985|sf,premier contact,science|o979830|9782266079990
Le Papillon des étoiles|Bernard Werber|2006|sf,voyage,français|o9085333|9782226173492
Les Fourmis|Bernard Werber|1991|sf,science,français,aventure|o11068519|9782226052575
Les Thanatonautes|Bernard Werber|1994|sf,français,voyage|o7387946|9782253139225
La Possibilité d'une île|Michel Houellebecq|2005|sf,français,société|o12374342|9782213625478`;
const art = c => !c ? null : /^o\d+$/.test(c) ? `https://covers.openlibrary.org/b/id/${c.slice(1)}-L.jpg` : `https://is1-ssl.mzstatic.com/image/thumb/${c}/2000x3200bb.jpg`;
export const POOL = RAW.split('\n').map(l => l.split('|')).map(([t, a, y, g, c, isbn]) => ({ id: slug(t + ' ' + a), t, a, y: +y, fy: 1, yv: 1, p: null, g: g.split(','), cover: art(c), isbn: isbn || null }));
