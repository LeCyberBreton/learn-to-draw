# Architecture

[Spécifications](specifications.md) › Architecture

Comment l'application est construite. Ce qu'elle doit faire est dans les
[spécifications](specifications.md).

## Fichiers

| Chemin                         | Rôle                                                                                     |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| `site/index.html`              | La page unique : onze écrans (niveau, accueil, réglages, vie privée, photo, recadrage, analyse, analyse impossible, rendu final, leçon, fin), les icônes des boutons, le rendu final en grand et la fenêtre d'installation. |
| `site/css/app.css`             | Les styles. Les couleurs du thème « Clair ».                                                 |
| `site/js/app.js`               | L'état, les écrans, le dessin de chaque vue et de la grille.                             |
| `site/js/screens.js`           | Le passage d'un écran à l'autre : fonctions pures, testées sans navigateur.              |
| `site/js/levels.js`            | Les réglages des âges et de l'expérience, sans texte.                                    |
| `site/js/texts.js`             | Le choix du ton, les emplacements, les pluriels et les nombres.                          |
| `site/js/texts/fr.js`          | Tous les textes en français, langue de référence (I18N-02).                              |
| `site/js/image.js`             | Le traitement d'image : fonctions pures, testées sans navigateur.                        |
| `site/js/target.js`            | Le rendu final, au crayon gris ou en couleurs : fonctions pures, testées sans navigateur. |
| `site/js/tuning.js`            | Les réglages de l'analyse, chacun expliqué par une ligne (ANA-08).                       |
| `site/js/analysis.js`          | L'analyse d'une image : gris préparés, vues calculées une seule fois, résultat à copier. |
| `site/js/runner.js`            | Le lancement de l'analyse, dans un worker ou par tranches : avancement, arrêt, vues gardées. |
| `site/js/worker.js`            | L'analyse dans le worker, hors du fil principal.                                         |
| `site/js/photo.js`             | L'ouverture d'une photo : dimensions, refus, image de travail réduite, partie gardée, rotation. |
| `site/js/crop.js`              | Le cadre de recadrage et la vue : fonctions pures, testées sans navigateur.              |
| `site/js/cropper.js`           | Le cadre à l'écran : dessin et gestes.                                                   |
| `site/js/examples.js`          | Les exemples dessinés de chaque étape, en SVG dans le code.                              |
| `site/js/sample.js`            | L'image d'exemple, dessinée sur un canvas.                                               |
| `site/js/install.js`           | Le bouton « Installer ».                                                                 |
| `site/js/update.js`            | L'enregistrement du service worker et l'annonce d'une nouvelle version.                  |
| `site/js/offline.js`           | La question posée au service worker : combien de fichiers sont gardés.                   |
| `site/sw.js`                   | Le service worker : cache hors ligne.                                                    |
| `site/manifest.webmanifest`    | Le manifeste de l'application installable.                                               |
| `site/_headers`                | Les en-têtes HTTP servis par Cloudflare (le fichier lui-même n'est pas publié).          |
| `test/app/`                    | Les tests de l'application (`npm test`). `test/privacy`, `test/docs` et `test/github` sont ceux du modèle. |
| `tools/make_icons.mjs`         | Les icônes PNG, tirées de `site/icons/icon.svg`.                                        |

Pas de bibliothèque ni d'étape de construction (NF-01) : des modules JavaScript standards,
servis tels quels.

## Le niveau

`AGES` et `EXPS` (`levels.js`) portent tous les réglages du § 3 des spécifications. L'âge est
posé en `data-age` sur `<html>` : la CSS en tire la taille du texte et des cibles, et les couleurs plus
contrastées des seniors. `test/app/accessibility.test.mjs` calcule contrastes et tailles depuis ces
variables : une couleur s'ajoute dans `:root`, puis dans la liste du test (ACC-06, ACC-07). Les textes
sont uniques, ou déclinés par âge ou en deux tons (`t` pour tutoyer, `v` pour vouvoyer) ;
`pick()` choisit.
Le niveau est gardé dans `localStorage` (clé `dessin-profil`). C'est la seule donnée gardée.

## Les écrans

`screens.js` dit quel écran s'ouvre au lancement, après le choix du niveau et en quittant les réglages ;
`app.js` l'affiche et place le focus sur son titre. Les réglages s'ouvrent depuis l'accueil ou l'en-tête,
et ramènent à l'écran de départ (NIV-03). La vie privée s'ouvre depuis le niveau ou les réglages, et y
ramène aussi (PRV-05).

Les icônes sont des `<symbol>` SVG en tête de `index.html`, repris par `<use>` dans chaque bouton. Elles
prennent la couleur du texte et sont cachées aux lecteurs d'écran : le mot suffit (ENF-02).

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
   600 px (ANA-01). L'image décodée est libérée aussitôt : à 24 mégapixels, elle occupe 96 Mo. Seul le
   fichier choisi reste en mémoire vive, avec la leçon. Rien n'est envoyé ni enregistré (PHO-04).
2. L'écran de recadrage montre cette image réduite (CAD-01). Si la personne garde une partie de la photo,
   `cropPhoto()` relit le fichier et en tire une nouvelle image de travail, plus nette que l'aperçu agrandi.
   Si la relecture échoue, `cropPreview()` prend la partie dans l'aperçu.
3. `prepare()` ajuste au centre au rapport colonnes / lignes, pour des cases carrées
   (PHO-03).
4. L'écran d'analyse montre l'avancement, puis l'écran du rendu final s'ouvre, avant la leçon ([L'analyse hors du fil principal](#lanalyse-hors-du-fil-principal)).
   Chaque vue est calculée une seule fois, tant que la photo ne change pas (IMG-06, ANA-17). Mesure sur ordinateur, avec Node, à 1 200 × 800 pixels : gris préparés
   100 ms, une seule fois, et rendu final 200 ms de plus, puis formes 115 ms, contours 300 ms, valeurs 245 ms ; à 1 600 × 1 067 : 170 ms, puis 240,
   300 et 500 ms. Un autre détail des contours prend ensuite moins de 10 ms.
5. `draw()` peint la vue dans le canvas, avec une marge pour les lettres et les numéros, puis
   la grille. La marge et l'épaisseur des traits dépendent de la largeur affichée : la vue est redessinée
   quand la fenêtre change. « À l'envers » est une classe CSS qui tourne tout le canvas.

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

## L'analyse hors du fil principal

`openAnalysis()` (`runner.js`) copie l'image de travail vers un worker de module (`worker.js`), puis lui demande le
résultat entier. Les longs calculs d'`image.js`, d'`outlines.js`, de `target.js` et d'`analysis.js` sont des générateurs : après chaque morceau, ils
rendent la part déjà faite. Le worker l'envoie à la page, et la barre avance (ANA-02, ANA-03).

- **Annuler** : `close()` termine le worker, sans attendre la fin du morceau. La photo en recadrage reste ouverte
  jusqu'à la leçon, pour y revenir avec le même cadre.
- **Sans worker de module** : si le worker ne démarre pas, la page fait avancer les mêmes générateurs, un morceau à la
  fois, et répond entre deux. Le résultat est donc le même (PLT-02).
- **Pendant la leçon** : le worker garde les gris et la liste des traits, avec le détail à partir duquel chacun se montre. Un autre détail des contours, ou un autre nombre de tons, lui est demandé ; l'ancienne
  vue reste affichée en attendant.
- **Échec** : l'écran « Analyse impossible » propose la suite. « Commencer quand même » calcule chaque vue à son étape,
  dans la page ; une vue qui échoue laisse voir la photo en gris pâle (ANA-07). La leçon s'ouvre alors sans l'écran du rendu final,
  qui s'affiche à côté des étapes dès qu'il est calculé.
- **Mémoire** : un test mesure 6 images de travail au plus pendant le calcul, à 4 octets par pixel. La photo et ses gris,
  gardés par la page, en ajoutent 2 : 8 en tout (ANA-16).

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
| Grille          | La photo en gris pâle, en clarté naturelle, comme le fond des contours.                                         |
| Grandes formes  | Flou en boîte (3 passes, proche d'un flou gaussien), rayon 1/70 de l'image, puis 3 tons et retrait des petites taches ; frontières soulignées. |
| Contours        | Limites des surfaces et bords droits, cherchés dans les couleurs ([Les traits](#les-traits-outlinesjs)).          |
| Valeurs         | 3 à 5 tons selon l'âge ou le choix de la personne (`nearestTones()`), puis chaque pixel prend le ton le plus fréquent autour de lui (`settle()`) et les petites taches sont retirées (`mergeSpecks()`). |

Les tons sont numérotés du plus clair, 0, au plus foncé. Ils sont choisis de deux façons :

- **Grandes formes** : par k-moyennes sur l'histogramme, et non à surfaces égales. Un sujet de ton moyen ne se fond pas
  dans un grand fond clair (IMG-01).
- **Valeurs** : `toneScale()` espace les tons également en clarté perçue, L\* (NIV-07). Les ombres sont éclaircies par une
  courbe, puis l'écart de chaque pixel à son voisinage est augmenté. Ce voisinage vient de `smooth()`, qui garde les bords
  nets : presque aucun halo ne les suit. Chaque pixel prend ensuite le ton le plus proche (ANA-10).

L'échelle de gris (NIV-07) peint ses pastilles avec les gris de l'image, par la même fonction, `toneGreys()` (`app.js`).
`toneSpots()` cherche le point de chaque tache le plus loin de son bord : `draw()` y écrit le numéro du ton, si la tache est
assez grande. Un autre nombre de tons (NIV-13) est demandé au worker, qui part des gris déjà préparés ; l'ancienne vue reste
affichée en attendant, et revient avec son nombre si le calcul échoue. Le choix est dans `st.img`, oublié avec l'image.

`mergeSpecks()` donne à une tache trop petite le ton qui la borde le plus (ANA-11). Il commence par les plus petites,
qui se réunissent parfois en une tache assez grande, et s'arrête quand il n'en reste plus. La taille de 3 mm devient des
pixels avec `cellSize()`, la taille des cases à tracer sur la feuille.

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
trait (`LINE`) : grande masse, surface voisine ou bord droit. L'écran ne les distingue pas encore.

## Le rendu final (`target.js`)

Il se calcule en même temps que les gris, car il part de ce qui n'est pas gardé ensuite : les gris étirés mais pas
encore lissés, ou les couleurs entières pour les enfants (`colored` dans `AGES`).

1. **Contraste** : l'écart de chaque point à son voisinage est renforcé, comme pour les tons. Le rendu et les valeurs restent
   ainsi proches (IMG-13).
2. **Épaisseur** (`thickenSteps()`) : un flou gaussien change un point en une tache large comme un trait de crayon, 0,7 mm sur
   la feuille (IMG-14). Le rendu en couleurs commence ici.
3. **Hachures** (`hatching()`) : un grain en biais, sans hasard (ANA-04). Il disparaît sur le papier blanc.

`paintGoal()` (`app.js`) peint le résultat une seule fois, sur l'écran qui précède la leçon. La petite image à côté de l'étape et
« Agrandir » en sont des copies. Le grand dessin suit la grille et le sens de l'étape. Tout est libéré avec la photo.

Les gris à poser (`laidScale()`) sont plus clairs que les tons d'un quart de l'écart entre deux tons (`lift`), sauf le blanc.
Sur le banc, sans S02 ni S04, il reste ainsi au plus 2,7 % de la page à éclaircir, contre 17 % sans cet écart.

## Le banc d'images

`test/app/bench.mjs` dessine les images de test (S01 à S15) à partir d'une graine fixe : aucun fichier image n'est
versionné. `bench.test.mjs` y lance les vues de la leçon et les compare à `references.mjs` :

- **Empreintes** (TST-03) : celles de l'image, des « Grandes formes » et des « Valeurs ». Les contours n'en ont pas :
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
