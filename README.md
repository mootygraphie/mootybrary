# Mootybrary

Bibliothèque personnelle : livres lus et notés, pile à lire, liste de souhaits partageable avec liens Cultura, scan de code-barres, recommandations, stockage d'EPUB, quiz, reliques à collectionner et citations lues en photo. Pensé pour le téléphone, avec une mise en page adaptée aux tablettes et aux ordinateurs.

Pages statiques sur Firebase Hosting, données dans Firestore, connexion Google réservée au propriétaire et aux comptes qu'il active. Chaque compte a sa propre bibliothèque, sans aucun lien avec les autres. Hors de Firebase, l'appli s'ouvre en mode démo et garde tout dans le navigateur. Tant que personne n'est connecté, seul l'écran de connexion s'affiche ; la liste d'envies partagée reste lisible par son lien.

**Aucune adresse e-mail ni donnée personnelle ne doit être ajoutée à ce dépôt.**

## Installer

1. Ouvre https://shell.cloud.google.com avec le compte Google qui aura accès à l'appli.
2. Connecte GitHub : `gh auth login` (GitHub.com, HTTPS, puis le navigateur).
3. Récupère le dépôt avec `git clone`, puis entre dans son dossier.
4. Lance `bash installer.sh` (ou `bash installer.sh autre-nom` pour une autre adresse que mootybrary.web.app).

Le script crée le projet Firebase, la base, les règles, la connexion Google et la clé Google Livres, met le site en ligne, puis branche le déploiement : chaque modification sur `main` est publiée.
Après une modification de `firestore.rules`, lance `bash regles.sh` dans Google Cloud Shell : GitHub ne publie que le site.

Pour ouvrir l'appli à quelqu'un : Mon compte, Comptes invités, puis son adresse Google. Les adresses activées sont gardées dans Firestore (`acces/`), lisibles du seul propriétaire.

## Bon à savoir

- Les EPUB sont découpés en morceaux de 700 Ko dans Firestore, privés, 20 Mo maximum par fichier. Pas besoin de Cloud Storage ni de carte bancaire. L'offre gratuite de Firestore plafonne à 1 Go au total.
- La liste de souhaits publique ne contient que les livres souhaités et le prénom affiché. Seul qui a le lien peut la lire.
- Le code-barres est lu sur l'appareil (BarcodeDetector ou ZXing, Apache 2.0, dans `public/vendor/`).

- Photo d'une couverture : elle sert uniquement à retrouver l'édition. L'appareil repère les bords, redresse l'image, lit le texte, puis compare aux couvertures d'Apple Livres, de Google Livres et d'Open Library et retient l'image officielle la plus grande (1400 px de large et plus chez Apple). La photo ne quitte pas l'appareil ; seuls les mots lus servent à la recherche. Apple limite à une vingtaine de recherches par minute.
- Quiz d'un livre : cinq questions, relique à partir de trois bonnes réponses (3 bronze, 4 argent, 5 or). Trois essais par livre, réussis ou ratés (`b.es`), avec une semaine d'attente entre deux. En or, une question très dure, écrite dans `public/diamant.js`, peut changer la relique en diamant : une seule chance (`b.dia`). Un quiz quitté en route reprend où il en était.
- Quiz du jour : chaque bonne réponse pose une couleur sur une relique de collection grise. Cinq couleurs la finissent, le surplus commence la suivante, tirée au hasard dans toutes les collections, et chaque relique offre un décor au choix. Un sans-faute donne aussi un joker. Il donne des jokers qui effacent l'attente d'un quiz de livre, et des coffres à 3, 7, 14 et 30 jours de suite. Règles dans `public/gains.js`, dessins dans `public/collections.js`, `public/dessins.js`, `public/renfort.js` et `public/decors.js`. Les décors se choisissent dans Réglages.
- Thèmes par genre littéraire : la liste, les couleurs, les titres de niveau et les symboles de série sont dans `public/themes.js`, l'habillage commun dans `public/themes/base.css`, celui de chaque genre dans `public/themes/<genre>.css` (chargés seulement si un thème est choisi), les icônes dans `public/icons/<genre>-<couleur>.svg` et `-180.png`, l'icône animée de l'écran d'ouverture dans `public/themes/ouverture-<genre>.js`. Un test vérifie que tout est là. Polices Google Fonts, licence OFL.
- Installer l'appli : dans un navigateur, un petit volet le propose sur l'écran de connexion et l'accueil. `public/pose.js` reconnaît l'appareil et donne les gestes ; Chrome et Edge installent en un toucher quand ils le permettent.
- Les photos de pages sont lues sur l'appareil (Tesseract, Apache 2.0, dans `public/ocr/`).
- Les couvertures viennent d'Apple Livres, de Google Livres et d'Open Library. Quand il n'y en a pas, l'appli en dessine une. Le dossier `public/covers/`, utilisé par la seule démo, n'est pas dans le dépôt.

## Développer

- Tests : `node --test tests/*.test.mjs`
- Règles d'accès : `npx firebase-tools emulators:exec --only firestore --project demo-mooty "node tools/regles.mjs"`
- En local : `npx firebase-tools emulators:start --project demo-mooty`, puis http://localhost:5000
- Captures de l'aide (`public/aide/`) : `node tools/captures.mjs <dossier des couvertures> <photo d'un livre>`, à relancer quand un écran change. Les textes sont dans `public/aide.js`.
