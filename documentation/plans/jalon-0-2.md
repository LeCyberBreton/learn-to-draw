# Suivi du jalon 0.2

Cette note garde le fil du jalon 0.2 d'une session à l'autre
([TAC-001 à TAC-005](../specs/14_taches_longues.md)). Elle est supprimée avec le lot 24.

## Objectif

Préparer une image chargée avant la leçon (recadrage, analyse, score de complexité), et obtenir un
dessin où la photo se reconnaît (tons, traits, rendu final, étapes expliquées, zoom, voix). Les
exigences sont dans [Préparation et analyse de l'image](../application/analyse_image.md),
[Méthode de dessin](../application/methode_dessin.md) et
[Interface et qualité](../application/interface.md).

## Étapes

Un lot est une pull request. Chaque lot met à jour les spécifications, les notes de version et
cette note, puis passe `npm run check`.

| Lot | Sujet | Branche | Exigences | État |
| --- | ----- | ------- | --------- | ---- |
| 1 | Spécifier le jalon | `docs/milestone-0-2` | FON-001, FON-009, FON-010, TAC-001 | Fait |
| 2 | Bandeau de mise à jour | `feat/update-banner` | HL-03, OFF-03, OFF-04, ACC-10 | Fait |
| 3 | Garde-fous de vie privée | `security/connect-src` | PRV-01 à PRV-03, NF-01, NF-04, TST-01 | Fait |
| 4 | Textes par langue | `refactor/french-texts` | I18N-01 à I18N-03, I18N-05, I18N-07 | Fait |
| 5 | Ton et vocabulaire par âge | `feat/age-wording` | ENF-01, ENF-03, NIV-09, SEN-03, UX-05 | Fait |
| 6 | Base accessible | `feat/accessible-base` | ACC-06 à ACC-08, ACC-11, SEN-01, UX-12 | Fait |
| 7 | Accueil et réglages | `feat/home-settings` | UX-01, ENF-02, SEN-06 | Fait |
| 8 | Vie privée et état hors connexion | `feat/privacy-screen` | PRV-05, ENF-05, OFF-01, OFF-02, OFF-05 | Fait |
| 9 | Image de travail | `feat/working-image` | PRJ-01, ANA-01, PERF-08 | Fait |
| 10 | Cadre de recadrage | `feat/crop-frame` | PHO-06, CAD-01, CAD-02, ACC-05, SEN-05 | Fait |
| 11 | Rapports et rotation | `feat/crop-ratios` | CAD-03, CAD-04 | Fait |
| 12 | Banc d'images | `test/synthetic-bench` | TST-03, TST-05, ANA-04 | Fait |
| 13 | Calcul et réglages | `feat/analysis-pipeline` | ANA-05, ANA-06, ANA-08, ANA-09, ANA-17 | Fait |
| 14 | Avancement et annulation | `feat/analysis-worker` | ANA-02, ANA-03, ANA-07, ANA-16, PLT-02 | Fait |
| 15 | Tons de gris | `feat/tone-levels` | NIV-06, ANA-10, ANA-11 | Fait |
| 16 | Échelle de gris | `feat/grey-scale` | NIV-07, NIV-13 | Fait |
| A | Contours fidèles | `feat/faithful-outlines` | ANA-12, ANA-13, ANA-18, ANA-21 | Fait |
| B | Rendu final | `feat/target-drawing` | IMG-11 à IMG-14 | Fait |
| C | Étapes et sous-étapes | `feat/layered-steps` | ANA-22, ETA-07 à ETA-11, ETA-17 à ETA-19, ERR-01 à ERR-04 | Fait |
| E | Réglage « Dessin » | `feat/drawing-mode` | PRJ-19, ANA-19, ANA-20 | Fait |
| F | Zoom | `feat/lesson-zoom` | UX-11, UX-13, PERF-04, PERF-05, NF-02 | En relecture |
| G | Lecture à voix haute | `feat/read-aloud` | VOI-01 à VOI-06 | En relecture |
| 17 | Guide de crayons | `feat/pencil-guide` | NIV-08, NIV-14, NIV-15 | En relecture |
| 18 | Score | `feat/complexity-score` | CPX-01, CPX-02, CPX-07 | En relecture |
| 19 | Page de calibrage locale | `chore/calibration-page` | ANA-08 | En relecture |
| 20 | Résultat et conseils | `feat/complexity-advice` | CPX-03, CAD-06, ENF-04 | En relecture |
| 21 | Feuille et grille adaptées | `feat/adaptive-grid` | PRJ-06, CPX-05, NIV-10 | En relecture |
| D | Case par case | `feat/cell-by-cell` | ETA-12 à ETA-16 | En relecture |
| 22 | Score pendant le recadrage | `feat/live-crop-score` | CAD-05 | Reporté après la 0.2 |
| 23 | Disposition tablette | `feat/tablet-layout` | UX-09 | En relecture |
| 24 | Version 0.2.0 | `chore/release-0-2-0` | ANA-15, PERF-01, PERF-02, PERF-04 à PERF-06, OFF-06, PLT-01, ACC-14, ARC-02 | Commencé : mesures, réglages et liste d'essais. Restent les essais et la publication |

TST-04 vaut pour tous les lots. Les lots 13 à 16, A, B, C et E se suivent strictement,
comme les lots 18, 20, 21 et D. Les lots F et G suivent le lot C.
CPX-06 est reporté avec le lot 22.

## Essais à faire à la main

À faire sur la version en ligne, une fois les pull requests fusionnées. Noter ici ce qui échoue, sans photo ni nom.

**Sur le téléphone de référence** (Samsung Galaxy A42 5G, PLT-01), avec une photo de l'appareil :

1. Ouvrir la photo, valider un cadre, lancer l'analyse. L'écran répond toujours ; noter la durée du score (3 secondes au plus) et de
   l'analyse (ANA-15, PERF-05).
2. À l'étape des ombres, changer le nombre de gris : l'image suit en une seconde environ (ANA-15).
3. Agrandir à deux doigts et déplacer : c'est fluide (PERF-04).
4. Ouvrir cinq cases de suite : la page ne se ferme pas (PERF-06), les yeux ou une bouche se dessinent (ETA-16).
5. Fermer l'application, couper le réseau, la rouvrir : utilisable en moins de 2 secondes (PERF-02). Écouter une étape (VOI-02).
6. Avec TalkBack, puis avec le texte du système au plus grand : déplacer le cadre et suivre une étape (ACC-14, SEN-01).

**Sur une tablette** :

7. Dans la leçon, faire défiler au doigt à côté de l'image, puis dessus : l'image reste visible (UX-09).
8. Tourner la tablette pendant une étape : l'étape et le zoom sont gardés.

**Sur un iPhone ou un iPad**, si possible :

9. Ouvrir une photo et finir une leçon dans Safari, puis déplacer le cadre avec VoiceOver (PLT-01, ACC-14).
10. Installer l'application, puis suivre l'écran « Vie privée » pour tout effacer (PRV-05).

**Sur papier** :

11. Dessiner une photo simple sur une A4, du début à la fin : les gestes, les durées et l'ordre des paliers conviennent (ETA-07).
12. Refaire les ombres avec les crayons conseillés, puis avec un seul HB : les gris se distinguent (NIV-08, NIV-14).

## Décisions

1. Le dépôt décrit seulement le jalon en cours.
2. Le site est publié au fil de l'eau en 0.1.x, sans rien d'inachevé à l'écran, puis en 0.2.0.
3. L'impression (GRI-05) et le miroir (IMG-07) sortent du jalon.
4. L'affichage se vérifie à la main, sans outil de test dans un navigateur (I18N-05).
5. L'accueil montre seulement les actions disponibles (UX-01).
6. Le retour au recadrage est possible, avec l'image d'origine en mémoire vive (ANA-01, CAD-06).
7. Les ados et les seniors ont 4 tons d'office, réglables de 3 à 5 (NIV-06, NIV-13).
8. Les enfants gardent trois étapes ; leurs tons sont dans « Les grandes formes » (NIV-06).
9. Les feuilles proposées sont A5, A4 et A3 (PRJ-06).
10. Les durées se mesurent sur un seul appareil de référence (PLT-01).
11. Les schémas et l'image d'exemple dessinés par le code sont acceptés (PRI-06).
12. Toute la méthode de fidélité à la photo entre dans la 0.2 (lots A à D) ; CAD-05 et CPX-06 sont
    reportés.
13. Un réglage « Dessin » s'ajoute au réglage « Photo » (lot E) ; la personne choisit à l'import.
14. Les traits sont triés et des repères de construction s'ajoutent ; chaque sous-étape a quatre
    explications, de 7 à 80 ans (ANA-21, ANA-22, ETA-17).
15. Le zoom (lot F) et la lecture à voix haute (lot G) entrent dans la 0.2.
16. Pour une photo, l'ancienne sous-étape « Nuances » devient quatre
    paliers, donc quinze sous-étapes ; un dessin en garde douze (ETA-07, ETA-19).
17. La limite de 300 Ko porte sur le poids compressé, celui que l'hébergeur envoie (NF-02).
18. « Une case remplit l'écran » veut dire qu'elle remplit le cadre de l'image, sans mode plein écran (UX-11, ETA-12).

## Problèmes rencontrés

- Sur le banc d'images, la leçon 0.1 garde 50 % des contours de l'affiche chargée (S05), 64 % du dessin (S15) et aucun
  entre deux couleurs de même clarté (S14). Le lot 13 passe à 70 %, 83 % et 100 %.
  La longueur à tracer de S05 augmente de 18 % : le lot 15 retire les petites taches, mais passe
  à 5 tons. Le lot A garde 69 % des contours de S05 au lieu de 66 %, avec une longueur en baisse de 4 %.
- Avec 3 tons, un sujet gris clair peut se fondre dans un fond blanc à l'étape des valeurs (deuxième disque de S03) :
  c'est le prix du ton le plus proche (ANA-10). Aucun âge n'y a 3 tons d'office, mais le sélecteur de NIV-13 les propose.
- Sur S05, retirer les taches de moins de 3 mm fait passer les contours gardés de 70 % à 66 % en 5 tons, et à 63 % en 4 tons : les blocs de traits,
  plus fins que 2 mm sur la feuille, disparaissent. La case agrandie garde des détails deux fois et demie plus petits (ETA-16).
- Le score du lot 18 est réglé sur le banc et une vingtaine d'images d'essai libres, hors du dépôt : une tasse de café obtient 47, un
  portrait devant un décor 71, une moto dans un atelier 89. Peu sont des photos de tous les jours.
- Le calibrage sur 30 photos, avec l'avis d'une seule personne, a déplacé une seule borne : « Chargé » commence à 41 au lieu de 51. Le conseil
  (continuer ou recadrer) suit l'avis pour 27 photos au lieu de 23, et le niveau exact pour 19 au lieu de 17. En réglant sur 29
  photos et en vérifiant sur la trentième, à tour de rôle, le conseil reste juste 26 fois sur 30.
- Aucune de ces 30 photos n'est jugée « Simple » : la borne de 25 n'est pas vérifiée. « Chargé » et « Très chargé » se recouvrent beaucoup dans
  les avis, et aucune borne ne les sépare mieux que 75. Les poids ne changent pas : 30 photos ne suffisent pas à les régler.
- Une photo floue ou une texture sans sujet (herbe, gravier) est mesurée comme telle : l'herbe obtient 100. Le score ne sait pas ce
  que l'image représente.
- Une image de moins de 480 pixels a un score un peu plus bas que la même en grand : l'affiche passe de 80 à 62 à 300 pixels.
- Le mélange de gris est choisi pour l'image entière : deux couleurs peuvent encore se confondre si d'autres, plus
  nombreuses, demandent un autre mélange. Les limites par la couleur (ANA-12) complètent à l'étape des contours.
- Sur six photos d'essai et sans réglage par photo, la leçon 0.1 recopiée parfaitement garde
  43 % des contours en moyenne ; les cinq tons à tracer de la nouvelle méthode en gardent 69 %.
  Un essai sur papier reste à faire.
- Sur dix dessins d'essai, le réglage « Dessin » garde 96 % des contours dans les tons à tracer,
  contre 79 % avec le réglage « Photo ». Le gain porte sur les traits, pas sur la justesse des tons.
- Dans l'application, au détail moyen et avec cinq gris, les dix dessins d'essai gardent 91 % de leurs contours en moyenne avec « Dessin »,
  contre 80 % avec « Photo ». Un dessin peint, très chargé, donne encore beaucoup de traits : « Détails » les réduit.
- Le tri des traits retire 45 % de leur longueur sur les photos et 39 % sur les dessins. La part des
  contours conservés, mesurée à l'étape 4, passe de 69 % à 63 % et de 96 % à 90 % : c'est le prix
  d'un dessin plus simple à construire. Les foules et les feuillages en fleurs restent chargés.
- Sur les photos d'essai, passer de 5a au rendu final demandait d'éclaircir 55 % de la page, ce
  qu'un crayon ne sait pas faire. Avec des gris de départ plus clairs, il en reste environ 2 %
  (IMG-13).
- Dans l'application, mesurée après 5a, au plus 2,7 % de la page reste à éclaircir sur le banc, et au plus 4,9 % sur huit images
  d'essai libres, hors du dépôt. Deux images du banc en sont exclues, car leurs textures sont plus fines que 3 mm : S02 (50 %)
  et S04 (14 %).
- Après le lot F, le site pèse 117 Ko compressé, pour une limite de 300 Ko (NF-02), et 313 Ko brut. OFF-06 (lot 24) limitera
  aussi le poids brut, gardé dans le cache.
- Un essai en ligne de la 0.1.33 a montré une fin de leçon « magique » : tous les détails venaient d'un coup à « Préciser », et les
  textures de 5a disparaissaient à 5b. La 0.1.34 sépare petites ombres, petits traits et lumières, et colore chaque ajout. Sur quatre images
  d'essai, hors du dépôt, 5e demande d'éclaircir 2 à 6 % de la page. Un essai sur papier reste à faire.
- L'enveloppe d'une image chargée (feuillage, foule) reste difficile à lire : recadrer aide (CPX-03).
- Les gestes, l'ordre des paliers et les durées par sous-étape viennent des specs : un essai sur papier reste à faire.
- La disposition en deux colonnes n'a été essayée que dans Chromium, à la taille d'une tablette : le défilement au doigt, à côté de l'image et
  dessus, reste à essayer sur une vraie tablette (ACC-14, lot 24).
- Entre 600 et 767 px de large, l'image d'une photo en largeur est petite, car elle partage l'écran en deux : « Case par case » et le zoom aident.
- La qualité des voix locales dépend de l'appareil : elle reste à essayer sur le téléphone de
  référence, réseau coupé, avec la lecture de chaque étape et un lecteur d'écran (ACC-14, lot 24).
- Chrome sur Android déclare locales toutes les voix du système (VOI-02) : si le moteur vocal du téléphone lit en ligne, le site ne
  peut pas le savoir. Il ne reçoit que les consignes affichées.
- L'aide pour ajouter une voix fait chercher « synthèse vocale » dans les réglages : les chemins exacts changent selon l'appareil.
- Le crayon de chaque gris, la pression et le nombre de couches viennent des specs et de l'usage courant : un essai sur papier
  reste à faire. Avec un seul HB, le ton le plus foncé reste plus clair qu'à l'écran ; le guide le dit.
- Les photos d'essai du lot A sont des images libres, hors du dépôt. Un feuillage très contrasté garde des limites sinueuses, et
  un visage de petite taille perd ses traits : la case agrandie les retrouve (ETA-16).
- Une détection automatique confond certains dessins avec des photos : elle est écartée (PRJ-19).
- Le prototype calcule en 5 à 10 secondes par photo sur un ordinateur, au-dessus des budgets
  d'ANA-15. Les budgets ne changent pas : le calcul est à optimiser (lots 13, 15, A et B).
- Les petits éléments lointains, les yeux et la bouche se perdent à l'échelle de la page. La case
  agrandie les retrouve (ETA-16).
- Analyser chaque case à part décalerait les traits et les gris d'une case à l'autre : ce qui traverse les cases vient de la page (ETA-13).
- Un petit trait trouvé dans une case n'est pas gardé pour la page, et n'a pas de point de passage s'il touche le bord.
- La case agrandie n'a été essayée que sur des images dessinées par le code : à vérifier sur de vraies photos, au téléphone et sur papier. Une grande
  photo est relue par morceaux compressés, sans être décodée en entier (PERF-06).
- Le mode case par case n'a pas « + » ni « − » : la case remplit déjà le cadre.
- Seule la taille de texte réglée dans le navigateur est suivie (SEN-01). La taille de texte du système,
  sur iPhone et Android, reste à essayer sur de vrais appareils, avec les lecteurs d'écran (ACC-14, lot 24).
- Les données d'une application installée sur iPhone sont peut-être séparées de celles de Safari : l'effacement
  décrit par l'écran « Vie privée » reste à essayer sur un vrai appareil (PRV-05, lot 24).
- Les rapports d'erreur réseau de Cloudflare ne semblent pas pouvoir être coupés sur une adresse `workers.dev`. Un
  domaine propre au site le permettrait : piste pour plus tard, sans lot (PRV-05).
- Une photo de 24 mégapixels décodée occupe environ 96 Mo : le lot 9 garde le fichier choisi, dans
  `st.img.file`, plutôt que l'image décodée. Le recadrage le relit (`cropPhoto`) ; la case agrandie lit ses morceaux
  compressés (`cropPieces`).
- Le cadre validé et son rapport sont gardés jusqu'à l'ouverture de la leçon, puis oubliés (la case agrandie garde sa propre copie du cadre et des quarts de tour) : on revient au recadrage depuis
  le résultat, pas depuis la leçon (CAD-06).
- Le score passe avant la feuille, et le reste de l'analyse après : changer de feuille ou recadrer selon le conseil ne coûte pas une analyse entière.
- La taille de case minimale l'emporte souvent : sur une A4 en hauteur, un enfant garde 3 colonnes même pour une image chargée. Le conseil n'annonce
  des cases plus petites que si elles le sont.
- Avec peu de colonnes, l'ajustement aux cases carrées coupe plus les bords. L'écran de la feuille montre l'image coupée.
- Les poignées du cadre sont des boutons dans un SVG : à essayer avec TalkBack et VoiceOver (ACC-14, lot 24).
- Le numéro d'un ton manque sur une tache trop petite pour le contenir : son gris et l'échelle suffisent. La case agrandie
  garde l'échelle et place ses numéros dans la case.
- PERF-05, dans Chromium sans carte graphique, ralenti quatre fois, avec une photo de 24 mégapixels, au format téléphone : ouvrir la photo
  prenait 257 ms d'une traite et valider le cadre 213 ms ; plus aucune tâche n'y dépasse 50 ms. Restaient quitter le mode case par case (57 ms, 93 sur
  tablette) et quelques images du zoom sur tablette (50 à 60 ms). Le lissage et des dessins en double en étaient la cause. Sur une autre machine, deux fois
  plus lente, quitter le mode passe de 120 à environ 50 ms, et de 200 à 80 sur tablette ; une image du zoom sur tablette, de 86 à 40 ms (médiane).
  Le reste est l'affichage par le navigateur, sans carte graphique ici. À mesurer sur l'appareil de référence.
- PERF-04, mesuré au lot F sur un ordinateur ralenti quatre fois, à 1 600 pixels : 60 images par seconde (médiane), et au moins 30 pour 95 % d'entre
  elles. À mesurer sur l'appareil de référence.
- PERF-02, même machine que PERF-05, serveur coupé, cinq ouvertures : premier affichage en 40 ms au plus et application utilisable en 78 ms au plus ; ralentie quatre
  fois, 128 et 293 ms.
- PERF-06, même photo, mémoire ajoutée par l'application à celle de la page vide, d'après le système. Ouvrir cinq cases de suite prenait 297 Mo sur la machine de
  mesure (320 au premier relevé) ; il en faut 207. Sur une leçon entière, case ouverte à chaque étape, le plus haut passe d'environ 350 à 225 Mo au format
  téléphone, et l'ouverture d'une case de 370 à 260 au format tablette : la limite de 250 Mo y reste un peu dépassée.
- La photo décodée une seconde fois n'était qu'une partie du problème. Le reste venait de l'analyse de la case : des tableaux de travail jamais réutilisés, des
  workers au repos, et une copie valeur par valeur de chaque vue avant son envoi. Environ 50 Mo de cette mesure sont le code du navigateur lui-même.
- La case tirée des morceaux compressés a été comparée à celle du fichier, sur une photo et un dessin fabriqués : sur vingt cases, tous les traits se retrouvent
  au détail le plus fin (98,6 % dans la moins bonne), et moins de 0,1 % des tons changent.
- ANA-15, sur un ordinateur non ralenti, avec Node, à 1 200 × 800 : score en 80 ms au plus, un autre nombre de tons en 480 ms (870 avant), rendu final en
  310 ms, et 620 pour un dessin. Un appareil plus de deux fois plus lent dépasserait donc une seconde pour les tons d'une photo.
- Une image très longue, à une seule ligne de cases, s'agrandit quand même trois fois : sa case remplit déjà la hauteur.
- Le zoom de la page à deux doigts ne marche plus au-dessus d'une image de la leçon, car il agrandit cette image. Il marche partout ailleurs.
