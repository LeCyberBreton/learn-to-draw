# Architecture

[Spécifications](specifications.md) › Architecture

Comment l'application est construite. Ce qu'elle doit faire est dans les
[spécifications](specifications.md).

## Fichiers

| Chemin                         | Rôle                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| `site/index.html`              | La page unique : dix-huit écrans (niveau, accueil, réglages, vie privée, crayons, photo, recadrage, analyse, analyse impossible, résultat, feuille, rendu final, zones, leçon, pause, fin, mes dessins, un dessin), les icônes des boutons, le rendu final en grand et les fenêtres : garder, nommer une zone, effacer le projet ou un dessin, installer. |
| `site/css/app.css`             | Les styles. Les couleurs du thème « Clair ».                                                 |
| `site/js/app.js`               | L'état, les écrans, et ce que chaque image doit montrer.                                 |
| `site/js/screens.js`           | Le passage d'un écran à l'autre : fonctions pures, testées sans navigateur.              |
| `site/js/trail.js`             | Le bouton « retour » de l'appareil : l'historique du navigateur suit les écrans ; testé sans navigateur. |
| `site/js/awake.js`             | L'écran allumé pendant la leçon : demande, abandon et heure sans geste ; testé sans navigateur. |
| `site/js/session.js`           | Le temps de dessin : chronomètre et pauses proposées ; testé sans navigateur.            |
| `site/js/project.js`           | Le projet gardé : contenu, vérification à la relecture, copie de la photo sans notes : fonctions pures, testées sans navigateur. |
| `site/js/store.js`             | Le projet dans la base de données du navigateur : garder, mettre à jour, relire, effacer ; testé avec une fausse base. |
| `site/js/gallery.js`           | Les dessins finis, dans leur propre base : lister, lire, ajouter, effacer ; testé avec une fausse base. |
| `site/js/album.js`             | « Mes dessins » à l'écran : ajouter, lister, comparer au modèle, effacer. |
| `site/js/backup.js`            | La copie de tous les dessins : contenu du fichier, et sa relecture ; testé sans navigateur. |
| `site/js/zip.js`               | Le format .zip, sans compression ; testé sans navigateur. |
| `site/js/keeper.js`            | « Reprendre plus tard » : suit la leçon gardée, la rouvre et dit ce que les écrans montrent ; testé sans navigateur. |
| `site/js/growth.js`            | Moins d'aides au fil des leçons : compte et proposition ; fonctions pures, testées sans navigateur. |
| `site/js/levels.js`            | Les réglages des âges et de l'expérience, les parcours et leurs sous-étapes, sans texte. |
| `site/js/texts.js`             | Le choix du ton, les emplacements, les pluriels et les nombres.                          |
| `site/js/texts/fr.js`          | Tous les textes en français, langue de référence (I18N-02).                              |
| `site/js/image.js`             | Le traitement d'image : fonctions pures, testées sans navigateur.                        |
| `site/js/grid.js`              | Les feuilles, la grille d'une image et la taille d'une case : fonctions pures, testées sans navigateur. |
| `site/js/layers.js`            | Les couches de gris, de la première ombre au rendu final, et la carte d'aide : fonctions pures, testées sans navigateur. |
| `site/js/guides.js`            | Les repères de l'enveloppe et la carte des ombres : fonctions pures, testées sans navigateur. |
| `site/js/ink.js`               | L'encrage d'un dessin, et sa réunion avec les limites des surfaces : fonctions pures, testées sans navigateur. |
| `site/js/target.js`            | Le rendu final, au crayon gris ou en couleurs : fonctions pures, testées sans navigateur. |
| `site/js/tuning.js`            | Les réglages de l'analyse, chacun expliqué par une ligne (ANA-08).                       |
| `site/js/analysis.js`          | L'analyse d'une image : gris préparés, vues calculées une seule fois, résultat à copier. |
| `site/js/complexity.js`        | Le score de complexité, ses cinq mesures et son niveau : fonctions pures, testées sans navigateur. |
| `site/js/runner.js`            | Le lancement de l'analyse, dans un worker ou par tranches : avancement, arrêt, vues gardées. |
| `site/js/worker.js`            | L'analyse dans le worker, hors du fil principal.                                         |
| `site/js/photo.js`             | L'ouverture d'une photo : dimensions, refus, image de travail réduite, partie gardée, rotation. |
| `site/js/reducer.js`           | La réduction d'une grande photo dans un worker, hors du fil principal.                   |
| `site/js/pieces.js`            | La grande photo gardée en morceaux compressés, pour relire une case sans tout décoder.    |
| `site/js/pause.js`             | La pause qui laisse la page répondre entre deux tâches.                                  |
| `site/js/paint.js`             | L'image de chaque sous-étape, peinte par morceaux : fonctions pures, testées sans navigateur. |
| `site/js/zoom.js`              | Le zoom de la leçon, ses limites et la case au centre : fonctions pures, testées sans navigateur. |
| `site/js/viewer.js`            | Une image de la leçon à l'écran : grille, repères, numéros et gestes du zoom.             |
| `site/js/cells.js`             | Le mode case par case : place d'une case, traits et taches de la page, points de passage : fonctions pures, testées sans navigateur. |
| `site/js/zones.js`             | Les zones d'une image chargée, faites de cases entières : fonctions pures, testées sans navigateur. |
| `site/js/zoneplan.js`          | Les zones telles que la personne les veut : déplacer une case, nommer, relire ; fonctions pures, testées sans navigateur. |
| `site/js/zoneway.js`           | Le chemin de la leçon par zone : suite, retour, choix d'une zone, cadrage ; fonctions pures, testées sans navigateur. |
| `site/js/zoneviewer.js`        | Les zones sur l'image : bords, numéros, case choisie, gestes et clavier ; le voile autour de la zone en cours. |
| `site/js/cellviewer.js`        | La case agrandie à l'écran : voisines en pâle, points de passage, sous-grille et gestes.   |
| `site/js/voice.js`             | La voix de l'appareil : son choix, les phrases et leur lecture, sans la page ; testé sans navigateur. |
| `site/js/reader.js`            | La lecture à voix haute à l'écran : boutons, textes à lire, phrase surlignée.            |
| `site/js/crop.js`              | Le cadre de recadrage et la vue : fonctions pures, testées sans navigateur.              |
| `site/js/cropper.js`           | Le cadre à l'écran : dessin et gestes.                                                   |
| `site/js/examples.js`          | Les exemples dessinés de chaque sous-étape et le schéma de l'échauffement, en SVG dans le code. |
| `site/js/sample.js`            | L'image d'exemple, dessinée sur un canvas.                                               |
| `site/js/install.js`           | Le bouton « Installer ».                                                                 |
| `site/js/update.js`            | L'enregistrement du service worker et l'annonce d'une nouvelle version.                  |
| `site/js/offline.js`           | La question posée au service worker : combien de fichiers sont gardés.                   |
| `site/sw.js`                   | Le service worker : cache hors ligne.                                                    |
| `site/manifest.webmanifest`    | Le manifeste de l'application installable.                                               |
| `site/_headers`                | Les en-têtes HTTP servis par Cloudflare (le fichier lui-même n'est pas publié).          |
| `test/app/`                    | Les tests de l'application (`npm test`). `test/privacy`, `test/docs` et `test/github` sont ceux du modèle. |
| `tools/calibration/`           | La page de calibrage du score et son serveur local ([La page de calibrage](#la-page-de-calibrage)). Rien n'en est publié. |
| `tools/make_icons.mjs`         | Les icônes PNG, tirées de `site/icons/icon.svg`, en 64 couleurs, pour rester légères (NF-02). |

Pas de bibliothèque ni d'étape de construction (NF-01) : des modules JavaScript standards,
servis tels quels.

## Le niveau

`AGES` et `EXPS` (`levels.js`) portent tous les réglages du § 3 des spécifications. L'âge est
posé en `data-age` sur `<html>` : la CSS en tire la taille du texte et des cibles, et les couleurs plus
contrastées des seniors. `test/app/accessibility.test.mjs` calcule contrastes et tailles depuis ces
variables : une couleur s'ajoute dans `:root`, puis dans la liste du test (ACC-06, ACC-07). Les textes
sont uniques, ou déclinés par âge ou en deux tons (`t` pour tutoyer, `v` pour vouvoyer) ;
`pick()` choisit.
Le niveau est gardé dans `localStorage` (clé `dessin-profil`) : âge, expérience, parcours, « Tout afficher », « Lire chaque étape », « J'ai un seul crayon » et nombre de leçons terminées avec cette expérience (ETA-05). C'est la
seule donnée gardée sans demande ; l'autre est [le projet](#le-projet-gardé).

## La leçon

`lessonOf()` (`levels.js`) rend la liste des sous-étapes, du début à la fin, selon le parcours, le nombre de tons et le type d'image (ETA-07).
Chacune porte sa place, le ton à poser et si l'on peut s'arrêter là (ETA-11). `app.js` ne garde que ce rang : `renderStep()`
remplit l'écran avec `stepTexts()`, et `VIEWS` (`paint.js`) dit quelles vues du calcul l'image demande. Un autre nombre de tons refait la
liste et garde la place : la même sous-étape, ou la plus proche.

« Pourquoi ? », « Si ça coince » et « Avant de continuer » sont des `<details>`, ouverts d'office avec « Tout afficher »
(ETA-17). Les conseils se montrent un par un (ERR-03).

Trois couleurs séparent ce qui se dessine : violet pour les traits à ajouter, gris pour les traits déjà posés (ETA-09), bleu
pour les repères, qui ne restent pas (ANA-22). L'épaisseur ou le pointillé les double.

## Les écrans

`screens.js` dit quel écran s'ouvre au lancement, après le choix du niveau et en quittant les réglages ;
`app.js` l'affiche et place le focus sur son titre. Les réglages s'ouvrent depuis l'accueil ou l'en-tête,
et ramènent à l'écran de départ (NIV-03). La vie privée s'ouvre depuis le niveau ou les réglages, et y
ramène aussi (PRV-05). Le guide de crayons s'ouvre depuis les réglages ou la leçon ; au retour, `showTones()` réécrit les
consignes, car le choix du crayon a pu changer, et garde la sous-étape, le zoom et les boutons (NIV-14).

Les icônes sont des `<symbol>` SVG en tête de `index.html`, repris par `<use>` dans chaque bouton. Elles
prennent la couleur du texte et sont cachées aux lecteurs d'écran : le mot suffit (ENF-02).

### Le retour de l'appareil

`previous()` (`screens.js`) dit où mène le retour depuis chaque écran, et `depthOf()` compte les retours jusqu'à la sortie (UX-03).
`trail.js` garde autant de pages dans l'historique du navigateur : `trail.sync()` en ajoute ou en retire après chaque changement
d'écran. Un retour appelle `goBack()` (`app.js`), qui utilise les fonctions des boutons « Retour ». L'adresse ne change pas, et
l'historique ne garde qu'un rang, jamais la photo ni le niveau.

- **Pourquoi une page par écran** : Chrome [saute les pages ajoutées sans geste](https://chromium.googlesource.com/chromium/src/+/main/docs/history_manipulation_intervention.md).
  Une seule page, remise après chaque retour, laisserait donc deux retours de suite fermer l'application. Rien n'est ajouté pendant un retour.
- **Fenêtre ouverte** : elle compte pour une page. Si le navigateur la ferme lui-même, l'événement `close` remet l'historique au bon rang.
- **Longue leçon** : un navigateur garde environ 50 pages, et une leçon par zone peut compter plus de sous-étapes. `MOST_PAGES` limite les pages ;
  le retour avance toujours d'un pas, et le geste suivant dans la page rend les retours utilisés.
- **Rechargement** : l'ancien rang est encore dans l'historique ; l'application revient à sa première page.
- **Depuis la première sous-étape** : `st.source`, `st.photo` et `st.img` restent ouverts. « Commencer » rouvre alors la même leçon,
  avec ses cases faites ; changer de feuille en commence une autre.

### L'écran allumé

`keepAwake()` (`awake.js`) demande au navigateur un verrou d'écran (*Screen Wake Lock*) tant que l'écran de la leçon est affiché, et le
rend dès qu'un autre s'ouvre : `show()` appelle `awake.sync()` (PRJ-16). Aucune autorisation n'est demandée à la personne.

- **Page cachée** : le navigateur reprend le verrou de lui-même ; il est redemandé au retour.
- **Une heure sans geste** : le verrou est rendu. Le geste suivant le redemande et relance le compte.
- **Refus** : [Safari n'accepte la première demande que dans un geste](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/Modules/screen-wake-lock/WakeLock.cpp),
  et un appareil peut refuser pour économiser sa batterie. Le conseil `#sleep-help` s'affiche, et chaque geste redemande.

### Le chronomètre et les pauses

`createSession()` (`session.js`) compte, chaque seconde, le temps où l'écran de la leçon est affiché : `show()` appelle `session.sync()`,
et une page cachée ne compte pas. Un trou d'une minute entre deux secondes veut dire que l'appareil dormait : il est ignoré.
Le temps reste en mémoire vive (MIN-02).

- **Place du message** : `.rest` est entre l'image et la suite, donc avant la consigne. Collé en bas de l'écran (`sticky`), il se voit
  quand on regarde l'image ; plus bas dans la page, il reste à sa place et ne couvre jamais la consigne (MIN-03).
- **Un seul message à la fois** : il attend la fin de la lecture, la fermeture du rendu final en grand et celle du message hors
  connexion, qui l'attend aussi.
- **Reprendre** : `endRest()` n'appelle pas `renderStep()`, qui remettrait la grille et la carte d'office. L'image, la case et le zoom
  sont restés dans `st` (MIN-04).

### Les dessins gardés

`createGallery()` (`gallery.js`) parle à une base à part, `dessins` : effacer le projet gardé supprime la base `dessin` entière et ne doit pas
emporter la galerie (DON-09).
`setupAlbum()` (`album.js`) remplit les écrans. Le fichier choisi est réduit, puis oublié ; le modèle est une copie du dessin à atteindre
déjà peint. Les images s'affichent par des adresses `blob:`, rendues dès qu'elles ne servent plus.

| Magasin | Contenu | Lecture |
| ------- | ------- | ------- |
| `fiches` | Format, numéro, jour de l'ajout, vignette de 320 pixels | Toutes, pour la liste |
| `images` | La photo du dessin et le dessin à atteindre, en JPEG de 1 600 pixels au plus | Une à la fois |

La clé est un numéro qui monte à chaque ajout : il donne l'ordre des dessins d'un même jour, sans garder l'heure (DON-10).

### La copie des dessins

`backupOf()` (`backup.js`) fait un .zip sans compression : les JPEG n'y gagneraient rien, et le code reste court, sans bibliothèque (NF-01).

| Fichier | Contenu |
| ------- | ------- |
| `donnees.json` | `app`, `format` (1) et `drawings`, du plus ancien au plus récent : `day`, `photo` et `model`, qui est le chemin d'une image ou `null` |
| `images/` | `1-dessin.jpg`, `1-modele.jpg`, `2-dessin.jpg`… les octets gardés, tels quels |
| `LISEZMOI.txt` | Ce que contient le fichier |

À l'ouverture (EXP-04, EXP-08), `restore()` lit deux fois le fichier, un dessin à la fois pour ménager la mémoire :

1. Il vérifie tout : table du .zip, sommes de contrôle, liste, puis chaque photo, qu'il ouvre pour refaire sa vignette. Au premier doute,
   il s'arrête sans rien ajouter.
2. Il ajoute les dessins absents, chacun dans sa transaction. Si la place manque, ceux déjà ajoutés restent ; rouvrir la copie ajoute la suite.

Un dessin est déjà là s'il a le même jour et les mêmes octets. Un .zip défait puis refait par un autre logiciel est compressé : il est refusé.

Les dates internes du .zip sont fixes : il ne dit pas l'heure de la copie. Chrome ne partage pas de .zip par le système : le fichier est alors
téléchargé (EXP-02).

### Le projet gardé

`createKeeper()` (`keeper.js`) garde la leçon ouverte à la demande, puis récrit la place 0,4 seconde après chaque geste, ou aussitôt
si la page se cache ou si la leçon se ferme (SUI-02). `createStore()` (`store.js`) parle à IndexedDB, base `dessin` :

| Magasin | Contenu | Écriture |
| ------- | ------- | -------- |
| `projet` | Format, niveau, feuille, grille, réglages, score, sous-étape, cases faites, zones et chemin suivi (`projectOf()`) | À chaque changement |
| `images` | Les pixels de l'image de la leçon, et la copie JPEG | Une fois |

- **Reprendre** : `reopen()` (`app.js`) lit le projet avec `keeper.open()`, refait l'état avec `lessonFrom()`, l'inverse de `projectOf()`, puis
  relance l'analyse, qui redonne les mêmes traits (ANA-04). `img.resumed` dit qu'il n'y a plus ni feuille ni cadre : le retour mène à l'accueil.
  La copie JPEG remplace la photo d'origine pour les cases ; gardée de nouveau, elle n'est pas recompressée.
- **Autre niveau** : `img.age` et `img.exp` retiennent celui du départ. `keepLevel()` ne touche pas à une leçon commencée, et `guideAge()`
  (`levels.js`) dit à quel âge parlent ses consignes (NIV-12).
- **Tout ou rien** : une seule transaction écrit les deux magasins (DON-07). Chercher un projet ne crée pas la base.
- **Deux onglets** : chaque projet a un numéro au hasard. Écrire par-dessus un autre numéro demande un accord ; une mise à jour qui ne trouve plus
  le sien, ou qui le trouve plus loin que sa dernière écriture, s'arrête et le dit.
- **Relecture** : `readProject()` recopie chaque champ après l'avoir vérifié. `format` augmente quand un champ change, avec une fonction
  dans `UPGRADES` pour lire l'ancien (DON-02).
- **Pixels tels quels** : un JPEG changerait un peu les traits. Ils prennent 4 à 10 Mo selon l'écran, et l'analyse, toujours la même
  (ANA-04), n'est pas gardée.
- **Copie d'une grande photo** : `pictureOf()` (`app.js`) la tire des morceaux compressés. `shrinkPieces()` (`pieces.js`) les réduit par bandes, sans
  réunir la photo, et chaque bande déborde un peu sur ses voisines pour éviter un raccord (PERF-06). Sans morceaux, `cropPhoto()` relit le fichier.
- **Notes de la photo** : la copie est redessinée, puis `bareJpeg()` en retire tout segment de notes : Exif, XMP, IPTC, commentaires (DON-08).

Taille de la copie (DON-06), mesurée dans Chromium sur l'affiche du banc (S05) à 4 000 × 3 000 pixels, avec du grain. Les traits de 12 cases,
tirés de la copie, sont comparés à ceux tirés de l'original :

| Grand côté, qualité | Poids | Traits retrouvés | Traits justes |
| ------------------- | ----- | ---------------- | ------------- |
| 1 200, 85 % | 0,2 Mo | 94 % | 96 % |
| 2 400, 85 % | 0,8 Mo | 95 % | 95 % |
| 3 200, 85 % (choisi) | 1,5 Mo | 99 % | 99 % |
| 4 000, 92 % | 4,6 Mo | 99 % | 99 % |

À 6 000 × 4 000 pixels, la copie choisie pèse 1 Mo et retrouve 96 % des traits.

### Une ou deux colonnes

Les écrans qui montrent l'image ont la classe `split` (UX-09). Leurs parties directes sont `.head`, le titre, `.pane`, l'image, et une ou
deux autres, qui vont à droite. En dessous de 600 px, la page se lit dans l'ordre du fichier.

- **L'image reste visible** : `.pane` est collée en haut de l'écran et sa hauteur est limitée. `--head` est la place de l'en-tête, et
  `--under` celle des boutons sous l'image. Si elle est trop haute, elle défile à part.
- **Téléphone couché** : sous 480 px de haut, le titre passe à droite et l'en-tête défile avec la page.
- **Ordre de la leçon** : `arrangeLesson()` (`app.js`) place la consigne avant les outils quand il y a deux colonnes. Elle change la page, et
  pas seulement l'écran, pour que le clavier suive l'ordre visible (ACC-11). `putFirst()` (`screens.js`) ne déplace jamais la partie qui a le focus.

## Les textes

`site/js/texts/fr.js` contient tous les textes, et rien d'autre (I18N-01). `index.html` n'en a aucun :
`data-t` donne la clé du contenu d'un élément, `data-t-label` celle de son nom pour les lecteurs
d'écran, et `fillTexts()` les remplit au démarrage et quand le niveau change. Le titre, la
description et le manifeste sont lus sans JavaScript : ils répètent le fichier de langue.

`createTexts()` (`texts.js`) reçoit une langue et rend les fonctions qui choisissent le ton,
remplissent les emplacements `{nom}`, accordent les quantités (`Intl.PluralRules`) et écrivent les
nombres (`Intl.NumberFormat`). Un test lui donne une pseudo-langue, tirée du français par
`test/app/pseudo.mjs` : accents ajoutés, textes allongés de 30 % (I18N-05).

`terms` donne le mot de chaque âge pour un terme de dessin (NIV-09). `stepTexts()` cherche ce mot dans
les étapes et rend son explication à la première qui l'emploie, pour les adultes et les seniors
(SEN-03). `errors` sépare chaque message en trois parties, que `errorText()` réunit (UX-05).

## Le parcours d'une photo

1. `openPhoto()` (`photo.js`) lit d'abord les dimensions, sans décoder l'image, et refuse celles qui ne
   conviennent pas (PERF-08). `createImageBitmap` décode ensuite le fichier, orientation comprise, et
   l'image de travail en est tirée : 1 200 pixels au plus grand côté, 1 600 à partir d'un écran de
   600 px (ANA-01). `drawAway()` la réduit dans un worker (`reducer.js`), ou dans la page si le navigateur ne sait pas le faire :
   réduire 24 mégapixels fige un appareil lent (PERF-05). À 24 mégapixels, l'image décodée occupe 96 Mo.
   Au-delà de 4 mégapixels, le même worker en tire donc des morceaux de 1 024 pixels de côté, en JPEG de la meilleure qualité (`pieces.js`), puis la libère et s'arrête ; sinon, elle est libérée aussitôt.
   Le découpage continue pendant le recadrage, et l'analyse attend sa fin. Le fichier choisi et ses morceaux, environ 10 Mo, restent en mémoire vive avec la leçon, pour relire une case ([Case par case](#case-par-case)). Rien n'est envoyé, ni enregistré sans demande (PHO-04).
2. L'écran de recadrage montre cette image réduite (CAD-01). Si la personne garde une partie de la photo,
   `cropPhoto()` relit le fichier et en tire une nouvelle image de travail, plus nette que l'aperçu agrandi.
   Si la relecture échoue, `cropPreview()` prend la partie dans l'aperçu.
3. `rateImage()` calcule le score seul, puis l'écran du résultat s'ouvre. `st.source` garde la partie choisie tant que le projet est ouvert (UX-03).
   L'écran de la feuille appelle `prepare()` : `gridFor()` (`grid.js`) choisit la grille selon l'âge, le score et la feuille, et l'image
   est ajustée au centre au rapport colonnes / lignes, pour des cases carrées (PHO-03, NIV-10). Changer de feuille refait
   seulement cet ajustement.
4. « Continuer » lance `analyse()`, une seule fois par feuille. L'écran d'analyse montre l'avancement, avant le rendu final et la leçon ([L'analyse hors du fil principal](#lanalyse-hors-du-fil-principal)).
   Chaque vue est calculée une seule fois, tant que la photo ne change pas (IMG-06, ANA-17). Mesure sur ordinateur, avec Node, à 1 200 × 800 pixels : gris préparés
   et rendu final 310 ms, une seule fois, puis tons et couches 460 ms, formes 80 ms, contours 260 ms. Les repères prennent au plus 30 ms, et un autre détail des contours moins de 10 ms.
5. `paintSteps()` (`paint.js`) peint la vue, et `viewer.js` la montre avec sa marge, sa grille et ses numéros
   ([Le zoom de la leçon](#le-zoom-de-la-leçon)). « À l'envers » est une classe CSS qui tourne tout le canvas ; « Miroir » se
   dessine, pour garder des lettres lisibles.

## Le cadre de recadrage

Le cadre est en pixels entiers de la photo d'origine. Le doigt, le clavier et les boutons appellent les mêmes
fonctions de `crop.js`, `moveFrame()` et `zoomTo()` : le résultat est donc le même (ACC-05). La vue (zoom et
position) suit le cadre, qui reste toujours visible en entier.

Un rapport (`FORMATS`) se passe à ces mêmes fonctions : le coin tiré suit alors la diagonale du cadre. Chaque
changement de rapport repart du dernier cadre placé à la main ; essayer plusieurs rapports ne le réduit donc pas
(CAD-03). Quand la photo est tournée, le cadre et la taille sont ceux de la photo tournée. L'aperçu et le fichier ne
changent pas : `drawTurned()` (`photo.js`) tourne au moment de dessiner, et `turnFrame()` ramène le cadre à la photo
d'origine avant de la relire (CAD-04).

`cropper.js` dessine la photo sur un canvas, et le cadre en SVG par-dessus : ses positions sont des attributs,
car les styles en ligne sont interdits. Le cadre et ses quatre poignées sont cinq boutons, nommés pour les
lecteurs d'écran. Autour d'un petit cadre, `handlePair()` écarte les poignées ; un trait les relie au coin.

## Les crayons

`shadeOf()` (`levels.js`) dit comment poser un ton : avec quel crayon, pris parmi ceux de l'âge, ou avec quelle pression si la
personne n'en a qu'un. `shadeText()` (`texts.js`) en fait une phrase, la même dans le guide et sous le geste de la sous-étape
(NIV-08, NIV-14). Un conseil qui demande un autre crayon a une seconde version, `stuckOne`, dans les textes.

## Le zoom de la leçon

Chaque vue est peinte une fois, à la taille de l'image de travail, sur un canvas hors de la page (`sheets`). Un `viewer`
en recopie la partie montrée, puis dessine par-dessus la grille, les repères et les numéros, dont les traits et les lettres
gardent leur taille. Agrandir ne recalcule donc rien (PERF-04), et la marge garde le nom de chaque case visible. `redraw()` (`app.js`) dessine une seule fois
par image de l'écran, et `smoothingFor()` garde le lissage lourd aux fortes réductions : ces deux points faisaient l'essentiel des blocages (PERF-05).

Le regard, `st.look`, vaut pour toutes les images : l'agrandissement et le point du centre, en parts de l'image. L'étape, le petit
rendu final et sa version en grand montrent ainsi le même endroit (UX-13). Seuls une nouvelle image et le début d'une leçon le
remettent à zéro. Les doigts, la souris, le clavier et les boutons passent par les fonctions de `zoom.js` (ACC-05). `turnKey()`
sert aux touches comme aux boutons, recopiés sous chaque image depuis un `<template>`. À l'envers, elle inverse les flèches.

Le miroir (IMG-07) ne change ni le regard, ni les cases, ni les zones : ils restent en parts de l'image, donc les noms aussi. Seul le dessin change.
`turnOver()` (`viewer.js`) retourne la copie de l'image, et `across`, l'échelle de gauche à droite, devient négative pour la grille, les
repères, les numéros et le voile d'une zone : un texte change de place sans se retourner. `onImage()` (`zoom.js`) traduit une flèche ou un
glissement de l'écran, à l'envers et dans le miroir. `renderStep()` éteint le miroir, qui n'est pas gardé avec le projet.

La CSS laisse le navigateur faire défiler la page sous un doigt tant que l'image est entière (`touch-action`). Deux doigts
agrandissent toujours l'image, jamais la page.

Peindre une vue de 1 600 pixels prend de 15 à 670 ms sur un ordinateur, selon l'étape. `inTurns()` (`runner.js`) enchaîne donc
les morceaux de `paintSteps()` par tranches de 8 ms ; entre deux, la page répond, et l'ancienne vue reste affichée (PERF-05). Changer
d'étape abandonne la vue en cours. `drawSoon()` (`app.js`) remet l'image à la tâche suivante, après les textes et la mise en page.

## Case par case

`goToCell()` (`app.js`) ouvre une case (ETA-12). `st.cells` garde le choix de la personne ; sans choix, `opensCells()` (`levels.js`) décide.

1. **Tout de suite** : la case montre la page déjà peinte, agrandie. C'est aussi ce qui reste si la suite échoue (ANA-07).
2. **Relire** : `inPhoto()` (`cells.js`) retrouve la case dans la photo d'origine, à partir du cadre et des quarts de tour gardés dans
   `st.img.origin`. `cropPieces()` décode seulement les morceaux de la photo qu'elle touche (PERF-06). Pour une petite photo, ou si cela échoue,
   `cropPhoto()` relit le fichier. L'image d'exemple, sans fichier, vient de l'image de travail.
3. **Analyser** : la case a sa propre analyse, dans son propre worker, avec l'option `page` de `createAnalysis()`. Une seule est gardée à la fois ;
   changer de case l'arrête. `closeTuning()` (`tuning.js`) y garde des détails plus petits.
4. **Peindre** : `cellViewSteps()` réunit les vues, et `paintSteps()` les peint comme celles de la page.

Deux analyses séparées décaleraient les traits et les gris d'une case à l'autre. Ce qui traverse les cases vient donc de la page :

| Vue | Origine |
| --- | ------- |
| Traits | Ceux de la page (`cropOutline()`), redessinés nets. `addNear()` y ajoute ceux que la case est seule à montrer (`LINE.near`, ou `LINE.small` pour un dessin). |
| Grandes formes, taches de l'étape 3, parties foncées, repères | La page, agrandie (`enlargeSteps()`). |
| Tons de l'étape 4, couches de l'étape 5, rendu final | La case, avec le mélange de gris et l'étendue de la page (vue `scale`). |
| Points de passage (ETA-13) | La page : `crossings()` les cherche une fois par ligne de la grille, donc deux voisines ont les mêmes. |

`isBusyCell()` (`complexity.js`) compte les contours de la case à l'échelle du score, pour la sous-grille (ETA-14). Sur un ordinateur, une case
est prête environ une seconde après son ouverture.

## La lecture à voix haute

Un texte à lire porte `data-read` dans `index.html`. `reader.js` prend ceux qui sont ouverts, le geste d'abord, et `voice.js` les
dit phrase par phrase, avec la synthèse vocale du navigateur (VOI-01). La phrase lue est mise dans un `<mark>`, retiré ensuite (VOI-04).

- **Pourquoi phrase par phrase** : Chrome sur Android n'annonce pas les mots lus, et sa pause arrête tout. « Pause » arrête donc la
  voix et retient la phrase ; « Reprendre » la relit depuis son début, partout de la même façon (VOI-03).
- **Le choix de la voix** : `pickVoice()` écarte toute voix qui n'est pas déclarée locale (VOI-02). Les voix arrivent parfois
  après la page : `sync()` refait le choix quand elles changent et à chaque écran, et montre les commandes ou l'aide (VOI-06).
- **La lecture automatique** part dans le geste qui change de sous-étape : certains navigateurs refusent de parler sans lui (VOI-05).

## L'analyse hors du fil principal

`openAnalysis()` (`runner.js`) copie l'image de travail vers un worker de module (`worker.js`), puis lui demande le
résultat entier. Les longs calculs d'`image.js`, d'`outlines.js`, d'`ink.js`, de `target.js` et d'`analysis.js` sont des générateurs : après chaque morceau, ils
rendent la part déjà faite. Le worker l'envoie à la page, et la barre avance (ANA-02, ANA-03).

- **Annuler** : `close()` termine le worker, sans attendre la fin du morceau. La photo à recadrer reste ouverte
  tant que le projet l'est, pour y revenir avec le même cadre, depuis l'analyse, le résultat ou la leçon (CAD-06, UX-03).
- **Sans worker de module** : si le worker ne démarre pas, la page fait avancer les mêmes générateurs, un morceau à la
  fois, et répond entre deux. Le résultat est donc le même (PLT-02).
- **Pendant la leçon** : le worker garde les gris et la liste des traits, avec le détail à partir duquel chacun se montre. Un autre détail des contours, ou un autre nombre de tons, lui est demandé ; l'ancienne
  vue reste affichée en attendant.
- **Échec** : l'écran « Analyse impossible » propose la suite. « Commencer quand même » calcule chaque vue à son étape,
  dans la page ; une vue qui échoue laisse voir la photo en gris pâle (ANA-07). La leçon s'ouvre alors sans l'écran du rendu final,
  qui s'affiche à côté des étapes dès qu'il est calculé.
- **Mémoire** : un test mesure 6 images de travail au plus pendant le calcul, à 4 octets par pixel. La photo et la vue peinte,
  gardées par la page, en ajoutent 2 : 8 en tout (ANA-16). Les tons et leurs couches, qui en prennent le plus, passent en premier. Le
  worker garde une copie du rendu au crayon, un octet par pixel, pour refaire les couches avec un autre nombre de tons.
  L'aperçu à recadrer et la partie gardée restent aussi ouverts pendant la leçon, comme ils l'étaient déjà pendant l'analyse : deux images de plus au plus.
- **Sommeil** : un worker sans calcul retient des dizaines de Mo que le navigateur ne libère pas. Il rend donc à la page ce qu'il garde (`save()`) et s'arrête,
  dès la fin de l'analyse entière, puis une seconde après chaque demande. La demande suivante ouvre un autre worker, qui reprend la suite (PERF-06).
- **Tableaux de travail** : `scratch()` (`image.js`) les fait resservir d'un calcul à l'autre, et `free()` rend leur mémoire sans attendre le
  navigateur. Un navigateur sans `ArrayBuffer.prototype.transfer` attend, pour le même résultat.

## Le traitement d'image (`image.js`)

Sans IA (PRI-02), sur des tableaux de niveaux de gris (`Float32Array`, 0 à 255). Tous les seuils sont dans `tuning.js`.

Les gris sont d'abord préparés, une fois par image (`prepareGreys()`, ANA-09) :

1. **Mélange** (`greyMix()`) : 66 mélanges de rouge, de vert et de bleu sont essayés sur des paires de points voisins.
   Le meilleur garde visibles en gris les écarts de couleur, sans trop s'éloigner de la clarté naturelle. Une paire
   dont le clair et le foncé seraient échangés ne compte pas.
2. **Étirement** (`stretch()`) : les centiles 1 et 99 deviennent le noir et le blanc. Une image unie n'est pas étirée.
3. **Lissage** (`smooth()`) : un filtre guidé par l'image elle-même. Une zone presque unie prend son gris moyen, un bord
   net reste net.


| Vue             | Traitement                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| Grille          | La photo en gris pâle, en clarté naturelle, plus pâle encore sous les traits.                                        |
| Grandes formes  | Flou en boîte (3 passes, proche d'un flou gaussien), rayon 1/70 de l'image, puis 3 tons et retrait des petites taches ; frontières soulignées. |
| Traits          | Limites des surfaces et bords droits, cherchés dans les couleurs ([Les traits](#les-traits-outlinesjs)).          |
| Tons            | 3 à 5 tons selon l'âge ou le choix de la personne (`nearestTones()`), puis chaque pixel prend le ton le plus fréquent autour de lui (`settle()`) et les petites taches sont retirées (`mergeSpecks()`). |

Les tons sont numérotés du plus clair, 0, au plus foncé. Ils sont choisis de deux façons :

- **Grandes formes** : par k-moyennes sur l'histogramme, et non à surfaces égales. Un sujet de ton moyen ne se fond pas
  dans un grand fond clair (IMG-01).
- **Valeurs** : `toneScale()` espace les tons également en clarté perçue, L\* (NIV-07). Les ombres sont éclaircies par une
  courbe, puis l'écart de chaque pixel à son voisinage est augmenté. Ce voisinage vient de `smooth()`, qui garde les bords
  nets : presque aucun halo ne les suit. Chaque pixel prend ensuite le ton le plus proche (ANA-10).

L'échelle de gris (NIV-07) peint ses pastilles avec les gris de l'image, par la même fonction, `toneGreys()` (`paint.js`).
`toneSpots()` cherche le point de chaque tache le plus loin de son bord : `viewer.js` y écrit le numéro du ton, si la tache est
assez grande à l'écran : agrandir en montre donc plus. Un autre nombre de tons (NIV-13) est demandé au worker, qui part des gris déjà préparés ; l'ancienne vue reste
affichée en attendant, et revient avec son nombre si le calcul échoue. Le choix est dans `st.img`, oublié avec l'image.

`mergeSpecks()` donne à une tache trop petite le ton qui la borde le plus (ANA-11). Il commence par les plus petites,
qui se réunissent parfois en une tache assez grande, et s'arrête quand il n'en reste plus. La taille de 3 mm devient des
pixels avec `cellSize()`, la taille des cases à tracer sur la feuille.

## Le score de complexité (`complexity.js`)

`complexityOf()` rend un score, son niveau et ses cinq mesures (CPX-01). Il se calcule seul, dans sa propre analyse, car la grille
en dépend (CPX-05) ; l'analyse de la leçon le reçoit au lieu de le refaire. L'écran du résultat montre le niveau, jamais le score (CPX-07) :
`adviceFor()` dit quelle action passe en premier, et `fillResult()` (`app.js`) écrit le conseil et place les boutons (CPX-03).

- **Taille fixe** : `reduce()` ramène l'image à 480 points de grand côté, avec la moyenne exacte de chaque surface. `shrinkColors()`
  arrondit au pixel : une image à peine plus grande que la trame y changerait trop. Le mélange de gris et l'étirement sont refaits
  sur cette petite image, pour ne pas dépendre de la taille non plus.
- **Contours** : la pente d'un gris à peine flouté, avec un seuil fixe, amincie à un point. Les traits de la leçon ne
  conviennent pas : ils sont déjà triés pour rester peu nombreux.
- **Petite image** : elle n'est pas agrandie. Ses contours et ses textures sont ramenés à la trame, car une même longueur de trait
  y couvre une plus grande part des points.
- **Case par case** (CPX-04) : `tallySteps()` compte ce que chaque case de la grille apporte aux mesures, avec les mêmes gris que la page. `gather()`
  les additionne pour une zone, et `effortOf()` en tire son facteur de durée. Déplacer une case ne remesure donc rien. L'analyse le fait avant de
  libérer l'image, et seulement si elle est assez chargée pour avoir des zones (vue `tally`).

## Les zones (`zones.js`)

`zoneCount()` dit combien de zones proposer, ou 0 (ZON-02, ZON-03). `zoneSteps()` les calcule par morceaux et rend, pour chacune, les noms
de ses cases, dans l'ordre de travail. `proposeZones()` (`app.js`) l'appelle à la fin de l'analyse, avant le rendu final.

1. **Mesurer** (`cellMeasures()`) : chaque case a sa clarté, ses deux écarts de couleur, sa texture et sa place. La texture est l'écart des
   points dans de petits carreaux, à toute taille d'image.
2. **Réunir** (`joinCells()`) : les groupes voisins qui se ressemblent le plus sont réunis deux à deux (méthode de Ward), les trop petits
   d'abord (ZON-04), sans jamais dépasser la moitié des cases. La place compte aussi, pour des zones ramassées.
3. **Ajuster** (`adjust()`) : une case du bord passe à la zone voisine si elle lui ressemble plus, tant que chaque zone reste d'un seul morceau.
4. **Secours** (`blocksOf()`) : si la réunion n'atteint pas le nombre voulu, la grille est coupée en rectangles (ZON-06).

Une case entière ne peut pas suivre un contour : un visage à cheval sur deux cases très différentes peut être coupé, et la personne corrige
(PRJ-08). Augmenter `compact` (`tuning.js`) donne des zones plus rondes ; le baisser, des zones qui suivent plus l'image, mais plus découpées.

### L'écran « Zones » (`zoneplan.js`, `zoneviewer.js`)

- **Trois champs de `st.img`** : `proposed`, les zones calculées ; `zones`, celles de la personne ; `zoned`, vrai si elle les a acceptées. Refusées,
  elles restent en mémoire, pour changer d'avis pendant la leçon, mais ne sont pas gardées avec le projet.
- **Changer** : `moveCell()` et `nameZone()` rendent de nouvelles zones ; `st.zoning.past` garde les précédentes pour « Annuler », le temps de la visite.
- **Relire** : `readZones()` refuse des zones qui ne couvrent pas la grille. Le projet garde le reste, et de nouvelles zones sont proposées.
  Les zones proposées ne sont pas gardées : la même image les redonne (ZON-09).

### La leçon par zone (`zoneway.js`)

`lessonOf()` ne change pas : la leçon garde la liste des sous-étapes, et `st.at` son rang. `st.way` y ajoute les zones traversées, dont la dernière est
celle en cours (PRJ-09). `spanOf()` dit quelles sous-étapes se font zone par zone : les étapes 2 à 4 du parcours long.

- **Avancer et revenir** : `stepOn()` et `stepBack()` rendent l'endroit suivant ou précédent, que `moveTo()` (`app.js`) applique. `previous()`
  (`screens.js`) appelle le même `stepBack()` : l'appareil et l'écran reviennent donc au même endroit (UX-03).
- **Choisir** : `enterZone()` ouvre une zone là où elle a été laissée ; son champ `step` le retient tant qu'elle est « En cours ».
- **Changer d'avis** : `joinZones()` accepte les zones en route. `followWay()` corrige `st.way` quand un déplacement change les numéros.
- **Montrer** : `homeLook()` cadre la zone, et `drawAround()` estompe le reste par-dessus la grille et les repères. Rien n'est repeint (PERF-04).
- **Durée** : `zoneMinutes()` donne le temps d'une zone (MIN-01), que `showZones()` et `showDuration()` écrivent. Il n'est pas gardé avec le projet :
  la même image le redonne.
- **Tons** : `img.shaded` les fige à la première ombre d'une zone (NIV-13).
- **Relire** : `isSpot()` refuse un endroit impossible ; les zones sont alors proposées de nouveau.

## La page de calibrage

`npm run calibrate` sert `tools/calibration/` sur `http://127.0.0.1:8001/`, sur le poste seulement (ANA-08). On y choisit ses
photos, on donne son avis sur chacune, puis on compare. Le score n'apparaît qu'après l'avis, pour ne pas l'influencer.

- **Même calcul** : la page ouvre une photo avec `openPhoto()` et la mesure avec `complexityOf()`, comme l'application. Seule
  différence : l'application coupe ensuite un peu les bords, pour des cases carrées.
- **Essayer des réglages** : un autre poids ou une autre borne passe par `rate()`, qui repart des mesures. Les autres réglages
  du score (trame, pente, taille d'une surface…) changent les mesures : il faut modifier `tuning.js` et recharger la page.
- **Proposer des bornes** : `suggestLevels()` essaie toutes les bornes et garde le plus petit écart total avec les avis. Les
  poids se règlent à la main.
- **Vie privée** : les photos ne sont gardées qu'en vignettes, dans la page, dont la politique de sécurité interdit toute connexion.
  Le tableau exporté, `calibrage.local.csv`, a un nom que Git ignore.

Pour appliquer un réglage, reporter les valeurs dans `tuning.js`, puis lancer `npm test` : les scores de `references.mjs` et les niveaux
attendus du banc diront ce qui change.

## Les traits (`outlines.js`)

Les traits viennent des couleurs, pas des gris. `shrinkColors()` réduit l'image à 480 points de grand côté, soit 0,6 mm
sur une feuille A4 : c'est assez fin pour un crayon, et la même image donne les mêmes traits à toutes les tailles.

1. **Médiane** (`medianSteps()`) : elle efface ce qui est plus fin qu'environ 2 mm (texte, feuilles, encre) et laisse les
   bords en place. Ce qu'elle efface mesure la texture, qui s'ajoute aux trois couleurs.
2. **Bassins** (`basins()`) : une ligne de partage des eaux coupe l'image en petites surfaces.
3. **Réunion** (`mergeSteps()`) : les surfaces voisines sont réunies deux à deux, en commençant par la limite la plus
   faible. La force d'une limite dépend de l'écart mesuré de chaque côté, des couleurs moyennes, de la texture, de la taille et de
   la forme. Une surface de moins de 3 mm de large rejoint d'abord sa voisine la plus semblable (ANA-21). Chaque limite garde la
   force à laquelle elle a disparu : les limites les plus fortes entourent donc toujours des surfaces entières (ANA-13).
4. **Lissage** (`smoothArcs()`) : les limites deviennent des lignes, dont les dentelures sont lissées.
5. **Bords droits** (`straightEdges()`) : des points voisins de même direction forment un segment. Une limite proche se pose dessus ;
   un segment sans limite devient un trait à part (ANA-18).
6. **Choix** (`ranked()`) : les traits les plus forts passent d'abord, tant que leur force et la longueur totale conviennent au
   détail. Augmenter le détail ne fait qu'en ajouter.

`drawLines()` dessine ensuite les traits d'un détail à la taille de l'image de travail. Chaque pixel garde le rang de son
trait (`LINE`) : grande masse, surface voisine ou bord droit. Les deux premiers se tracent à la sous-étape 1c, les bords droits
à l'étape 2.

## L'encrage d'un dessin (`ink.js`)

Avec « Dessin » (PRJ-19), `st.img.drawing` passe à l'analyse. Les surfaces se cherchent comme pour une photo, puis l'encre s'y ajoute (ANA-19) :

1. **Lignes sombres** (`darkLines()`) : un point ressort s'il est plus foncé que ce qui reste une fois effacé tout ce qui est plus
   étroit que 2,4 mm. La recherche se fait sur 960 points de grand côté : une ligne est plus fine qu'une surface.
2. **Milieu** (`thin()`, `pieces()`, `strokesOf()`) : les lignes sont amincies à un point, suivies, puis chaque morceau continue avec
   celui qui le prolonge le mieux à un croisement. On retrouve ainsi les traits de plume.
3. **Tri** (`inkSteps()`) : sous 2 mm, un trait est retiré ; sous 12 mm, il attend l'étape 4 (`LINE.small`).
4. **Réunion** (`inkOver()`) : une limite à moins de 2 mm d'une ligne d'encre est remplacée par elle. L'encre qui borde une grande masse
   (`LINE.border`) se montre dès 1c, puis se repasse à l'étape 2. L'enveloppe garde les masses entières.

Les tons viennent de `flatTones()` (`image.js`, ANA-20) : les clartés proches de la même bosse de l'histogramme prennent le même ton, celui
de leur sommet. Un aplat un peu bruité n'est donc pas coupé, même si sa clarté est entre deux tons. Les couches `blend`, `model` et `patches` ne
sont pas calculées : après les textures vient le rendu final.

## Les repères (`guides.js`)

- **Enveloppe** (`envelope()`) : chaque limite des grandes masses est coupée aux lignes de la grille. Un point marque chaque
  passage, et des lignes droites les relient ; deux points trop proches n'en font qu'un. Pour le parcours court, l'enveloppe suit
  les grandes formes, avec moins de points, tous numérotés.
- **Carte des ombres** (`shadowMap()`) : le tour lissé des parties au moins aussi foncées que le gris foncé (`darkTone()`).

## Les couches de gris (`layers.js`)

Chaque couche repart de la précédente, pour que la personne ajoute au même dessin. La vue `layers` les calcule ensemble :

| Couche | Sous-étape | Calcul |
| ------ | ---------- | ------ |
| `coarse` | 3b à 3e | Les tons de l'étape 4, en taches plus rondes et plus grandes. Chaque sous-étape montre ceux déjà posés. |
| `tones` | 4 | Les tons entiers ([ci-dessus](#le-traitement-dimage-imagejs)). |
| `blend` | 5a | Les gris étalés sur 3 mm sans franchir les bords du rendu final (`spreadSteps()`). |
| `model` | 5b | L'écart qui reste avec le rendu final, étalé sur 14 mm, puis ajouté. |
| `patches` | 5c | Le rendu final sans rien de plus fin que 2 mm (`softenSteps()`), là où il est plus foncé que 5b. Il ne dépasse le rendu final que de 6 de clarté, pour ne pas déborder sur une forme claire. |
| `texture` | 5a d'un dessin | Un petit trait là où le rendu final est plus foncé que son voisinage et que le gris posé, jamais plus foncé que lui. |

5d se déduit au moment de peindre (`detailGreys()`) : le rendu final sans ses noirs les plus forts, et jamais plus clair que ce qui est
déjà foncé. 5e est le rendu final. La carte d'aide compare chaque palier au précédent : par grandes zones à 5b (`helpMap()`), point par
point de 5c à 5e (`added()`).

Le parcours court n'a pas ces couches : `dark` y marque les parties foncées du rendu en couleurs, coloriées en dernier.

## Le rendu final (`target.js`)

Il se calcule en même temps que les gris, car il part de ce qui n'est pas gardé ensuite : les gris étirés mais pas
encore lissés, ou les couleurs entières pour le parcours court (`colored`).

1. **Contraste** : l'écart de chaque point à son voisinage est renforcé, comme pour les tons. Le rendu et les valeurs restent
   ainsi proches (IMG-13).
2. **Épaisseur** (`thickenSteps()`) : un flou gaussien change un point en une tache large comme un trait de crayon, 0,7 mm sur
   la feuille (IMG-14). Le rendu en couleurs commence ici.
3. **Hachures** (`hatching()`) : un grain en biais, sans hasard (ANA-04). Il disparaît sur le papier blanc.

`paintGoal()` (`app.js`) peint le résultat une seule fois. L'écran qui précède la leçon, la petite image à côté de l'étape et
« Agrandir » en montrent des copies. Le grand dessin suit la grille et le sens de l'étape. Tout est libéré avec la photo.

Les gris à poser (`laidScale()`) sont plus clairs que les tons d'un quart de l'écart entre deux tons (`lift`), sauf le blanc.
Sur le banc, sans S02 ni S04, il reste ainsi au plus 2,7 % de la page à éclaircir après l'étape 4. À 5e, l'image demande
d'en rouvrir au plus 2,3 %.

## Le banc d'images

`test/app/bench.mjs` dessine les images de test (S01 à S15) à partir d'une graine fixe : aucun fichier image n'est
versionné. `bench.test.mjs` y lance les vues de la leçon et les compare à `references.mjs` :

- **Empreintes** (TST-03) : celles de l'image, des « Grandes formes » et des « Valeurs », avec le score de complexité. Les contours n'en ont pas :
  ils passent par des racines et des moyennes, dont l'arrondi peut changer d'une version de Node à l'autre.
- **Contours conservés** (TST-05) : `fidelity.mjs` cherche les contours visibles dans les couleurs de l'image, sans
  employer `image.js`. Il compte ceux qui ont, à moins de 1/200 du grand côté (1,5 mm sur une feuille A4), un trait ou
  une limite entre deux tons. Il mesure aussi la longueur à tracer, pour qu'un gain obtenu en couvrant la page de traits se voie.

Un test qui échoue affiche les nouvelles valeurs. Elles se recopient dans `references.mjs` seulement si le changement
est voulu, et la pull request l'explique. Une hausse compte aussi : la référence suit, pour qu'une baisse ultérieure se voie.

## Hors connexion

`sw.js` met en cache tous les fichiers du site à l'installation (un test vérifie que la
liste est complète). Il répond **réseau d'abord**, cache en secours :
en ligne, on a toujours la dernière version (HL-02). La page est gardée sous `./` seulement :
Cloudflare redirige `/index.html` vers `/`, et une réponse redirigée ne peut pas servir une
page. Le cache s'appelle `dessin-<VERSION>`
et l'activation supprime les autres caches `dessin-…`.

Une nouvelle version s'installe à côté de l'ancienne, puis attend (OFF-04). `update.js` prévient
`app.js`, qui montre le bandeau hors de la leçon. « Recharger » envoie le message `activate` au
service worker en attente ; la page se recharge quand il a pris la main. Les autres onglets ouverts
ne sont pas rechargés. Une nouvelle version est cherchée à l'ouverture et à chaque retour sur
l'application.

Les réglages demandent l'état des fichiers gardés (OFF-02) : `offline.js` envoie le message `files` au
service worker, qui compte ceux de sa liste présents dans son cache, puis télécharge ceux qui manquent.
Une version en attente répond à la place de l'ancienne. Sans réponse en 3 secondes, l'état est « non »,
sans nombre. Le message « Hors connexion : tout fonctionne » suit l'évènement `offline` du navigateur et
ne s'affiche que si tout est gardé (OFF-05).

## Installation

`install.js` garde l'évènement `beforeinstallprompt` : le bouton « Installer » ouvre alors la
fenêtre du navigateur. Sinon (Safari, Firefox), il montre les étapes de l'appareil. Le bouton
est caché quand l'application tourne depuis son icône (`display-mode: standalone`).
